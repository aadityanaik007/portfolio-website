import Link from "next/link";
import { site } from "@/data/site";
import { Contours } from "./Contours";
import { GitHubIcon, LinkedInIcon, MailIcon, XIcon } from "./Icons";
import { Magnetic } from "./Magnetic";
import { NotchedFrame } from "./NotchedFrame";
import { Reveal } from "./Reveal";
import { SplitText } from "./SplitText";

export const socialLinks = [
  { label: "GitHub", href: site.links.github, icon: GitHubIcon },
  { label: "LinkedIn", href: site.links.linkedin, icon: LinkedInIcon },
  { label: "X", href: site.links.x, icon: XIcon },
  { label: "Email", href: `mailto:${site.email}`, icon: MailIcon },
] as const;

const PAGES = [
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Support", href: "/#support" },
  { label: "Achievements", href: "/#achievements" },
  { label: "Projects", href: "/#projects" },
];

const TAB_DEPTH = 36;

/** Site-wide footer and contact section: a dark rounded panel on a lime gradient. */
export function SiteFooter() {
  return (
    <footer
      id="contact"
      aria-labelledby="contact-title"
      className="bg-linear-to-b from-bg via-accent/50 to-accent px-2 pb-2 pt-24 sm:px-3 md:pt-36"
    >
      <div className="tone-olive relative isolate text-fg">
        <NotchedFrame
          shape="tab-top-center"
          tabWidth={260}
          tabDepth={TAB_DEPTH}
          slant={46}
          radius={28}
          className="fill-bg stroke-none"
        />
        {/* Contours, kept inside the panel body (below the tab). It also marks the dark area
            for the header, so the header only switches to light ink over the panel body. */}
        <div
          aria-hidden="true"
          data-tone="dark"
          className="absolute inset-x-0 bottom-0 -z-10 overflow-hidden rounded-b-[28px]"
          style={{ top: TAB_DEPTH }}
        >
          <Contours variant="a" flip="xy" />
        </div>

        <div className="relative px-5 pb-8 pt-24 sm:px-10 md:pt-32">
          <p className="type-caption flex items-center justify-center gap-2 text-muted">
            <span className="text-accent-ink">07</span>
            <span aria-hidden="true">/</span>
            <span>Contact</span>
          </p>

          <div className="relative mx-auto mt-6 max-w-5xl text-center">
            {/* Signature sits above the headline, tucked just under its first line */}
            <Reveal className="pointer-events-none relative -z-10 -mb-5 md:-mb-9">
              <p aria-hidden="true" className="-rotate-6 font-script text-6xl leading-none text-accent md:text-8xl">
                {site.firstName}
              </p>
            </Reveal>
            <h2 id="contact-title" className="type-heavy text-[2.8rem] leading-[0.88] sm:text-6xl md:text-7xl lg:text-8xl">
              <SplitText text="Let's build *something* together." />
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-snug text-muted">
              I&apos;m based in {site.location} and {site.relocation.toLowerCase()}. The quickest way to reach me is
              email.
            </p>
            <div className="mt-8 flex justify-center">
              <Magnetic strength={0.2}>
                <a
                  href={`mailto:${site.email}`}
                  className="inline-flex h-12 items-center gap-2 rounded-md bg-accent px-5 font-display text-sm font-extrabold uppercase tracking-tight text-accent-contrast transition-colors hover:bg-fg hover:text-bg"
                >
                  <MailIcon size={16} />
                  {site.email}
                </a>
              </Magnetic>
            </div>
          </div>

          <div className="mt-20 grid gap-10 text-center sm:grid-cols-2 md:mt-28 md:text-left">
            <nav aria-label="Footer">
              <p className="type-caption mb-3 text-muted">Pages</p>
              <ul className="space-y-0.5">
                {PAGES.map((page) => (
                  <li key={page.href}>
                    <Link href={page.href} className="type-heavy text-2xl transition-colors hover:text-accent-ink md:text-3xl">
                      {page.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="md:text-right">
              <p className="type-caption mb-3 text-muted">Follow on</p>
              <ul className="space-y-0.5">
                {socialLinks.map(({ label, href }) => {
                  const external = !href.startsWith("mailto:");
                  return (
                    <li key={label}>
                      <a
                        href={href}
                        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="type-heavy text-2xl transition-colors hover:text-accent-ink md:text-3xl"
                      >
                        {label}
                        {external && <span className="sr-only"> (opens in a new tab)</span>}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-between gap-2 px-3 py-3 text-[#1b1e14] sm:flex-row">
        <p className="type-caption">© {site.name}. Designed and built with Next.js.</p>
        <a href="#top" className="type-caption hover:underline">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
