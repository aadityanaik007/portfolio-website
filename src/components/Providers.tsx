"use client";

import { LazyMotion, MotionConfig, domAnimation, useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";
import { setLenis } from "@/lib/lenis";

/** Smooth scrolling with Lenis, switched off for visitors who prefer reduced motion. */
function SmoothScroll() {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion !== false) return;
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      lerp: 0.1,
      stopInertiaOnNavigate: true,
    });
    setLenis(lenis);
    return () => {
      setLenis(null);
      lenis.destroy();
    };
  }, [reduceMotion]);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      {/* "user" turns transform animations off when the OS asks for reduced motion */}
      <MotionConfig reducedMotion="user">
        <SmoothScroll />
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
