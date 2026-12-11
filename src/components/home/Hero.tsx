"use client";

import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { education } from "@/data/education";
import { site } from "@/data/site";
import type { Portrait } from "@/lib/portrait";
import { ButtonLink } from "../ButtonLink";
import { LiveContours } from "../LiveContours";
import { ArrowDownIcon, GitHubIcon, LinkedInIcon, MailIcon } from "../Icons";
import { Magnetic } from "../Magnetic";
import { NotchedFrame } from "../NotchedFrame";
import { HeroPortrait } from "./HeroPortrait";

const EASE = [0.16, 1, 0.3, 1] as const;

/** A name in huge type whose letters rise into place on load. */
function AnimatedName({ text, serif = false, delay = 0 }: { text: string; serif?: boolean; delay?: number }) {
  return (
    <span
      aria-hidden="true"
      className={`block whitespace-nowrap text-center text-[19vw] leading-none md:text-[clamp(3rem,8.6vw,10rem)] ${
        serif ? "type-serif" : "type-heavy"
      }`}
    >
      {text.split("").map((letter, index) => (
        <span key={`${letter}-${index}`} className="inline-block overflow-y-clip leading-none">
          <m.span
            className="inline-block"
            initial={{ y: "110%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 1.1, ease: EASE, delay: delay + 0.15 + index * 0.05 }}
          >
            {letter}
          </m.span>
        </span>
      ))}
    </span>
  );
}

export function Hero({ portrait }: { portrait: Portrait | null }) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // Parallax: the photo sinks slowly while the names drift apart and the intro fades.
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);
  const leftX = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const rightX = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const introOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const still = reduceMotion === true;
  const masters = education[0];

  return (
    <section
      ref={ref}
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh flex-col overflow-hidden pb-8 pt-24 md:pt-28"
    >
      <LiveContours />

      <h1 id="hero-title" className="sr-only">
        {site.name}, {site.title}
      </h1>

      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-y-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <m.div style={{ x: still ? 0 : leftX }} className="relative z-0 order-2 md:order-1 md:justify-self-end">
            <AnimatedName text={site.firstName} serif />
          </m.div>

          <m.div
            style={{ y: still ? 0 : photoY, scale: still ? 1 : photoScale }}
            className="relative z-10 order-1 mb-4 justify-self-center md:order-2 md:-mx-[2vw] md:mb-0"
          >
            <m.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease: EASE }}>
              <HeroPortrait portrait={portrait} />
            </m.div>
          </m.div>

          <m.div style={{ x: still ? 0 : rightX }} className="relative z-0 order-3 md:justify-self-start">
            <AnimatedName text={site.lastName} delay={0.2} />
          </m.div>
        </div>

        <m.div
          style={{ opacity: still ? 1 : introOpacity }}
          className="mt-8 flex flex-col items-center gap-6 text-center md:mt-10"
        >
          <m.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.7 }}>
            <p className="type-caption tracking-[0.04em] text-muted">
              {site.title} · {site.location}
            </p>
            <p className="mx-auto mt-3 max-w-xl text-lg leading-snug md:text-xl">{site.tagline}</p>
          </m.div>

          <m.ul
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.85 }}
            className="flex flex-wrap justify-center gap-2"
            aria-label="Links"
          >
            <li>
              <Magnetic>
                <ButtonLink href={site.links.github} external variant="primary" icon={<GitHubIcon size={15} />}>
                  GitHub
                </ButtonLink>
              </Magnetic>
            </li>
            <li>
              <Magnetic>
                <ButtonLink href={site.links.linkedin} external icon={<LinkedInIcon size={15} />}>
                  LinkedIn
                </ButtonLink>
              </Magnetic>
            </li>
            <li>
              <Magnetic>
                <ButtonLink href={`mailto:${site.email}`} icon={<MailIcon size={15} />}>
                  Email
                </ButtonLink>
              </Magnetic>
            </li>
          </m.ul>
        </m.div>
      </div>

      {/* Profile card, bottom left on desktop */}
      <m.aside
        aria-label="Profile"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE, delay: 1.1 }}
        className="absolute bottom-6 left-4 isolate hidden w-36 px-3 pb-3 pt-10 sm:left-6 lg:block"
      >
        <NotchedFrame shape="tab-top-left" tabWidth={62} tabDepth={18} slant={14} radius={8} className="fill-bg stroke-fg/40" />
        <p className="type-caption absolute left-2 top-1.5 text-[10px]">Profile</p>
        <p className="type-caption">Based in</p>
        <p className="mt-1 font-display text-sm font-bold leading-tight">{site.location}</p>
        <p className="mt-1 text-xs text-muted">{site.relocation}</p>
        <hr className="my-3 border-line" />
        <p className="type-caption">{masters.degree.replace("MS in ", "MS · ")}</p>
        <p className="mt-1 text-xs text-muted">CSUF, {masters.endDate.slice(-4)}</p>
      </m.aside>

      <a
        href="#about"
        className="type-caption mx-auto mt-8 flex flex-col items-center gap-2 tracking-[0.2em] text-muted hover:text-fg"
      >
        Scroll
        <ArrowDownIcon size={16} className="motion-safe:animate-bounce" />
      </a>
    </section>
  );
}
