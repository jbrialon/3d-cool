import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./styles/style.scss";

import Experience from "./Experience/Experience.js";
import { createApp, h } from "vue";
import App from "./App.vue";

const experience = new Experience({
  targetElement: document.querySelector(".experience"),
  canvas: document.querySelector("canvas.webgl"),
});

const app = createApp({
  render: () => h(App),
});

app.mount("#app");
