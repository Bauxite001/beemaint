"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
/** Pinned scenes run only here. Phones, tablets and reduced motion get their own layouts. */
export const PINNED = `(min-width: 64rem) and ${MOTION_OK}`;

export { gsap, ScrollTrigger };
