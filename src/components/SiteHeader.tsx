"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { site } from "@/data/site";
import { FileIcon, MenuIcon } from "./Icons";
import { Logo } from "./Logo";
import { MenuOverlay } from "./MenuOverlay";
import { ThemeToggle } from "./ThemeToggle";

/**
 * Tracks whether the top of the viewport is over a dark section (data-tone="dark"),
 * so the header can switch to light ink there.
 */
function useOverDarkSection(pathname: string) {
  const [overDark, setOverDark] = useState(false);

  useEffect(() => {
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setOverDark(visible.size > 0);
      },
      // Only a thin band level with the header's logo and buttons.
      { rootMargin: "-30px 0px -94% 0px" },
    );
    document.querySelectorAll('[data-tone="dark"]').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);

  return overDark;
}

export function SiteHeader() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const overDark = useOverDarkSection(pathname);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Close the menu whenever the route changes.
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 text-fg transition-colors duration-300 ${overDark ? "tone-olive" : ""}`}
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="flex items-start justify-between gap-4 px-4 py-4 sm:px-6">
        {onHome ? (
          <a href="#top" aria-label={`${site.name}, back to top`}>
            <Logo />
          </a>
        ) : (
          <Link href="/" transitionTypes={["nav-back"]} aria-label={`${site.name}, home`}>
            <Logo />
          </Link>
        )}

        <div className="flex items-center gap-2">
          <a
            href={site.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-4 font-display text-[13px] font-extrabold uppercase tracking-tight text-accent-contrast transition-colors hover:bg-fg hover:text-bg"
          >
            <FileIcon size={16} />
            Resume
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <ThemeToggle className="hidden sm:grid" />
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            aria-label="Open menu"
            className="grid size-11 place-items-center rounded-lg border border-current/30 transition-colors hover:border-current"
          >
            <MenuIcon size={18} />
          </button>
        </div>
      </div>

      <MenuOverlay open={menuOpen} onClose={closeMenu} onHome={onHome} />
    </header>
  );
}
