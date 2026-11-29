"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Scroll reveal for one section (Palas 2030 motion rules): GSAP ScrollTrigger scoped to this container,
 * y-only motion (no RTL mirroring needed), at most 8 staggered `[data-reveal]` children, plays once.
 * Content is server-rendered visible: nothing is hidden before hydration, sections already on screen at
 * load are left alone (no flash), and reduced motion skips it entirely.
 */
export function Reveal({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const marked = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal]")).slice(0, 8);
        gsap.from(marked.length ? marked : [el], {
          y: 22,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          stagger: 0.07,
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} id={id} className={cn(className)}>
      {children}
    </div>
  );
}
