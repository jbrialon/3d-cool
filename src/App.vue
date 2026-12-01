<script>
export default {
  name: "App",
};
</script>

<template>
  <div class="container">
    <nav class="top-bar" aria-label="CV">
      <a
        class="text-link"
        href="https://cv.jerem.cool"
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg
          class="text-link-icon"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="12"
          height="12"
          aria-hidden="true"
        >
          <g fill="currentColor">
            <path
              d="M11 5H5v2h6zM5 7H3v12h2zm12 12H5v2h12zm2-6h-2v6h2zm-8 0H9v2h2zm2-2h-2v2h2zm2-2h-2v2h2zm2-2h-2v2h2zm2-2h-2v2h2zm2-2h-2v8h2z"
            />
            <path d="M21 3h-8v2h8z" />
          </g>
        </svg>
        cv
        <span class="visually-hidden"> (opens in a new tab)</span>
      </a>
    </nav>
  </div>
</template>

<style lang="scss">
#app {
  position: relative;
  width: 100vw;
  height: var(--vh);
  pointer-events: none;
}

.container {
  position: relative;
  display: flex;
  flex-direction: row;
  width: 100vw;
  height: var(--vh);
  z-index: var(--z-ui);
}

.top-bar {
  position: absolute;
  top: 16px;
  right: 16px;
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 0.875rem;
  line-height: normal;
  pointer-events: auto;
}

.text-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding-block: 4px;
  color: var(--color-on-dark);
  text-decoration: none;
  background-image: linear-gradient(var(--color-peach), var(--color-peach));
  background-repeat: no-repeat;
  background-position: 0 100%;
  background-size: 16px 2px;
  transition:
    background-size 0.45s var(--ease-out-quart),
    color 0.25s linear;

  &:hover {
    color: var(--color-peach);
    background-size: 100% 2px;
  }

  &:focus-visible {
    outline: 2px solid var(--color-on-dark);
    outline-offset: 4px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}

.text-link-icon {
  flex-shrink: 0;
  width: 12px;
  height: 12px;
  shape-rendering: crispEdges;
}
</style>
