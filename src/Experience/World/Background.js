import gsap from "gsap";
import { Vector2 } from "three/webgpu";
import {
  Fn,
  dot,
  float,
  mix,
  pow,
  sRGBTransferEOTF,
  screenUV,
  smoothstep,
  time,
  uniform,
  vec3,
  vec4,
  viewportSize,
} from "three/tsl";

import Experience from "../Experience";
import getCssColors from "../Utils/CssColors";
import { filmGrain, hasImpreciseSin } from "../Utils/FilmGrain";
import { simplexNoise3d } from "../Utils/SimplexNoise";

const CURSOR_HOLE_RADIUS = 0.015;

export default class Background {
  constructor() {
    this.experience = new Experience();
    this.debug = this.experience.debug;
    this.scene = this.experience.scene;
    this.canvas = this.experience.canvas;
    this.inputEvents = this.experience.inputEvents;
    this.sizes = this.experience.sizes;
    this.time = this.experience.time;

    this.prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // no mouse to follow on phones and tablets, so no hole in the blobs there
    this.isTouch = window.matchMedia(
      "(hover: none), (pointer: coarse)",
    ).matches;

    // Windows and phone/tablet GPUs make a moiré pattern with the sin grain
    const useSinGrain = !hasImpreciseSin();

    // Options
    this.options = {
      grainStrength: 0.1,
      uGrainStrength: uniform(0.1),
      useSinGrain: useSinGrain,
      uUseSinGrain: uniform(useSinGrain ? 1 : 0),
      uPointer: uniform(new Vector2(0.5, 0.5)),
      uMouseInteraction: uniform(this.isTouch ? 0 : 1),
    };

    // where the mouse really is, the hole slowly catches up with it
    this.pointerTarget = new Vector2(0.5, 0.5);

    // Setup
    this.setBackground();
    this.setPointer();
    this.fadeIn();

    // Debug
    this.setDebug();
  }

  setBackground() {
    const [skyTop, skyMiddle, skyBottom, blobOneColor, blobTwoColor] =
      getCssColors([
        "--sky-8",
        "--sky-7",
        "--sky-6",
        "--blob-night-1",
        "--blob-night-2",
      ]).map((cssColor) => vec3(cssColor.r, cssColor.g, cssColor.b));

    const backgroundShader = Fn(() => {
      // stretch x so the blobs stay round on wide screens
      const aspect = viewportSize.x.div(viewportSize.y);
      const roundUv = screenUV.toVar();
      roundUv.x.assign(roundUv.x.mul(aspect));

      const distanceFromTop = screenUV.y;
      const upperSky = mix(
        skyTop,
        skyMiddle,
        distanceFromTop.div(0.55).saturate(),
      );
      const skyColor = mix(
        upperSky,
        skyBottom,
        distanceFromTop.sub(0.55).div(0.45).saturate(),
      );

      // the noise scrolls through time, frozen when motion is reduced
      const elapsed = this.prefersReducedMotion ? float(0) : time;
      const noise = simplexNoise3d(vec3(roundUv.mul(0.8), elapsed.mul(0.3)));

      // distance to the mouse, with y squashed so the hole stays round
      const toPointer = screenUV.sub(this.options.uPointer).toVar();
      toPointer.y.assign(toPointer.y.div(aspect));

      // 0 right under the mouse, 1 further away
      const cursorHole = smoothstep(
        0.0,
        CURSOR_HOLE_RADIUS,
        pow(dot(toPointer, toPointer), 0.6).mul(0.1),
      );
      const blobHole = mix(1.0, cursorHole, this.options.uMouseInteraction);

      // negative noise is cut off, so only the peaks show up as blobs
      const blobAmount = noise.mul(0.8).mul(blobHole).saturate();

      const blobColor = mix(
        blobTwoColor,
        blobOneColor,
        smoothstep(0.1, 1.0, noise.oneMinus()),
      );
      const skyWithBlobs = mix(skyColor, blobColor, blobAmount);

      const grainOffset = filmGrain(this.options.uUseSinGrain)
        .sub(0.5)
        .mul(this.options.uGrainStrength);

      // the colours were mixed like CSS does
      const finalColor = sRGBTransferEOTF(
        skyWithBlobs.add(grainOffset).saturate(),
      );

      return vec4(finalColor, 1.0);
    });

    this.scene.backgroundNode = backgroundShader();
  }

  setPointer() {
    if (this.isTouch) return;

    // same space as screenUV: 0 at the top left, 1 at the bottom right
    this.inputEvents.on("mousemove", () => {
      this.pointerTarget.set(
        this.inputEvents.mouse.x / this.sizes.width,
        this.inputEvents.mouse.y / this.sizes.height,
      );
    });
  }

  // the background is opaque, so the whole canvas fades in over the CSS gradient
  fadeIn() {
    if (this.prefersReducedMotion) return;

    gsap.fromTo(
      this.canvas,
      { opacity: 0 },
      { opacity: 1, duration: 1.2, ease: "power2.out" },
    );
  }

  setDebug() {
    if (this.debug.active) {
      this.debugFolder = this.debug.ui.addFolder({
        title: "Background",
      });

      this.debugFolder
        .addBinding(this.options, "grainStrength", {
          min: 0,
          max: 0.5,
          step: 0.005,
        })
        .on("change", () => {
          this.options.uGrainStrength.value = this.options.grainStrength;
        });

      this.debugFolder
        .addBinding(this.options, "useSinGrain")
        .on("change", () => {
          this.options.uUseSinGrain.value = this.options.useSinGrain ? 1 : 0;
        });
    }
  }

  update() {
    const frameCount = this.experience.time.delta / (1000 / 60);
    const pointerEasing = 1 - Math.pow(0.9, frameCount);
    this.options.uPointer.value.lerp(this.pointerTarget, pointerEasing);
  }

  destroy() {
    gsap.killTweensOf(this.canvas);
    this.scene.backgroundNode = null;
  }
}
