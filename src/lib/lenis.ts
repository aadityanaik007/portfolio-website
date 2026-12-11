import type Lenis from "lenis";

/** The page's smooth-scroll instance, so overlays (like the menu) can pause scrolling. */
let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function getLenis(): Lenis | null {
  return instance;
}
