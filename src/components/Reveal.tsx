"use client";
import { useEffect, useRef } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";

/** Opens a photograph like a pair of sliding walls when it scrolls into view. */
export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = box.current;
    // Anything already on screen stays as it is, so nothing flashes.
    if (!element || element.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    const media = gsap.matchMedia();
    media.add(MOTION_OK, () => {
      gsap.fromTo(
        element,
        { clipPath: "inset(0% 38% 0% 38%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.2,
          ease: "expo.inOut",
          clearProps: "clipPath",
          scrollTrigger: { trigger: element, start: "top 88%", once: true },
        },
      );
    });
    return () => media.revert();
  }, []);

  return (
    <div ref={box} className={className}>
      {children}
    </div>
  );
}
