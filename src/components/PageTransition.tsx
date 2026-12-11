import { ViewTransition, type ReactNode } from "react";

/**
 * Wraps a page so it slides in or out when a link carries the "nav-forward" or
 * "nav-back" transition type (see <Link transitionTypes>). Other navigations,
 * such as the browser back button, swap pages without a slide.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" }}
      exit={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" }}
      default="none"
    >
      <div>{children}</div>
    </ViewTransition>
  );
}
