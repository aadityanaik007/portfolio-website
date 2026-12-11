"use client";

import { AnimatePresence, m } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, type MouseEvent } from "react";
import { site } from "@/data/site";
import { getLenis } from "@/lib/lenis";
import { Contours } from "./Contours";
import { CloseIcon, FileIcon } from "./Icons";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export const SECTIONS = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "support", label: "Support" },
  { id: "achievements", label: "Achievements" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
] as const;

const SOCIALS = [
  { label: "GitHub", href: site.links.github },
  { label: "LinkedIn", href: site.links.linkedin },
  { label: "X", href: site.links.x },
  { label: "Email", href: `mailto:${site.email}` },
];

const EASE = [0.76, 0, 0.24, 1] as const;

type MenuOverlayProps = {
  open: boolean;
  onClose: () => void;
  onHome: boolean;
};

/** Full-screen menu: big section links, socials and the theme toggle. */
export function MenuOverlay({ open, onClose, onHome }: MenuOverlayProps) {
  const panel = useRef<HTMLDivElement>(null);

  // While open: pause scrolling, trap focus, close on Escape, then restore focus.
  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lenis?.stop();
    root.style.overflow = "hidden";

    const focusable = () =>
      panel.current ? [...panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")] : [];
    const raf = requestAnimationFrame(() => focusable()[0]?.focus());

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      root.style.overflow = previousOverflow;
      lenis?.start();
      previousFocus?.focus();
    };
  }, [open, onClose]);

  /** In-page links: close first (scrolling is paused while open), then glide to the section. */
  function goTo(event: MouseEvent<HTMLAnchorElement>, id: string) {
    event.preventDefault();
    onClose();
    window.setTimeout(() => {
      const target = document.getElementById(id);
      if (!target) return;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(target);
      else target.scrollIntoView({ behavior: "smooth" });
      history.replaceState(null, "", `#${id}`);
    }, 80);
  }

  return (
    <AnimatePresence>
      {open && (
        <m.div
          ref={panel}
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          data-lenis-prevent
          className="tone-olive fixed inset-0 z-[70] isolate flex flex-col overflow-y-auto bg-bg text-fg"
          initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <Contours variant="b" />

          <div className="flex items-start justify-between gap-4 px-4 py-4 sm:px-6">
            <Logo />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="grid size-11 place-items-center rounded-lg border border-current/30 transition-colors hover:border-current"
            >
              <CloseIcon size={18} />
            </button>
          </div>

          <div className="mx-auto grid w-full max-w-7xl flex-1 content-center gap-14 px-4 py-10 sm:px-6 md:grid-cols-[1.6fr_1fr] lg:px-8">
            <nav aria-label="Sections">
              <p className="type-caption mb-5 text-muted">Pages</p>
              <ul>
                {SECTIONS.map((item, index) => (
                  <m.li
                    key={item.id}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.25 + index * 0.05 }}
                  >
                    {onHome ? (
                      <a
                        href={`#${item.id}`}
                        onClick={(event) => goTo(event, item.id)}
                        className="type-heavy block py-1 text-[clamp(2.75rem,min(8vw,11.5vh),6.5rem)] leading-[0.92] transition-colors hover:text-accent-ink"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        href={`/#${item.id}`}
                        transitionTypes={["nav-back"]}
                        onClick={onClose}
                        className="type-heavy block py-1 text-[clamp(2.75rem,min(8vw,11.5vh),6.5rem)] leading-[0.92] transition-colors hover:text-accent-ink"
                      >
                        {item.label}
                      </Link>
                    )}
                  </m.li>
                ))}
              </ul>
            </nav>

            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex flex-col justify-end gap-10"
            >
              <div>
                <p className="type-caption mb-4 text-muted">Follow on</p>
                <ul className="space-y-1">
                  {SOCIALS.map((social) => {
                    const external = !social.href.startsWith("mailto:");
                    return (
                      <li key={social.label}>
                        <a
                          href={social.href}
                          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="type-heavy text-3xl transition-colors hover:text-accent-ink md:text-4xl"
                        >
                          {social.label}
                          {external && <span className="sr-only"> (opens in a new tab)</span>}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={site.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-accent px-4 font-display text-[13px] font-extrabold uppercase tracking-tight text-accent-contrast"
                >
                  <FileIcon size={16} />
                  Resume
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <ThemeToggle />
              </div>
              <p className="type-caption text-muted">
                {site.location} · {site.relocation}
              </p>
            </m.div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
