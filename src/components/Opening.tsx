"use client";
import { useEffect, useRef } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";
import { LETTERS, OPEN_WIDTH, WALL_LETTER, letterPath, nameWidth, wallPosition } from "@/lib/wordmark";
import { useMotion } from "./Motion";

const centred = (t: number) => (OPEN_WIDTH - nameWidth(t)) / 2;
const firstFrame = Array.from({ length: LETTERS }, (_, i) => letterPath(i, 0, centred(0)));
const leftLetters = firstFrame.slice(0, WALL_LETTER);
const rightLetters = firstFrame.slice(WALL_LETTER);

/**
 * The opening: the name widens, the stroke shared by its two m's becomes a gap,
 * the wall parts there, and the second room of the homepage slides in.
 * Plays on every load of the homepage, but not when returning to it from another page. Any click, key or scroll skips it.
 */
export function Opening() {
  const root = useRef<HTMLDivElement>(null);
  const { hold } = useMotion();

  useEffect(() => {
    const overlay = root.current;
    const hero = document.querySelector<HTMLElement>(".hero");
    const page = document.documentElement;
    if (!overlay || !hero || page.dataset.opened !== undefined || !window.matchMedia(MOTION_OK).matches) return;

    const name = overlay.querySelector<SVGSVGElement>(".opening-name")!;
    const letters = Array.from(name.querySelectorAll("path"));
    const [leftSide, rightSide] = Array.from(name.querySelectorAll("g"));
    const [leftWall, rightWall] = Array.from(overlay.querySelectorAll<HTMLElement>(".opening-panel"));
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    const word = hero.querySelector<HTMLElement>("[data-hero-word]");
    const heroText = hero.querySelectorAll<HTMLElement>("[data-hero-late]");
    const split = Number(getComputedStyle(hero).getPropertyValue("--split")) || 62;

    const box = name.getBoundingClientRect();
    const scale = box.width / OPEN_WIDTH;
    const seam = box.left + (centred(1) + wallPosition(1)) * scale;
    const state = { width: 0, gap: 0 };

    const place = () => {
      const offset = centred(state.width);
      letters.forEach((letter, i) => letter.setAttribute("d", letterPath(i, state.width, offset)));
    };
    const part = () => {
      // The two sides travel together until each has left its own edge of the screen.
      const left = state.gap * seam;
      const right = state.gap * (window.innerWidth - seam);
      leftWall.style.width = `${seam - left}px`;
      rightWall.style.left = `${seam + right}px`;
      leftSide.setAttribute("transform", `translate(${-left / scale} 0)`);
      rightSide.setAttribute("transform", `translate(${right / scale} 0)`);
    };
    part();
    overlay.dataset.ready = "";

    const finish = () => {
      page.dataset.opened = "";
      window.history.scrollRestoration = "auto";
      hold(false);
      stopListening();
    };

    let photoReady = false;
    // After a reload the browser would return to the old scroll position, behind the wall.
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    hold(true);
    const timeline = gsap
      .timeline({ delay: 0.15, onComplete: finish })
      .set(hero, { "--split": 100 }, 0)
      .set([header, word, ...heroText], { autoAlpha: 0 }, 0)
      .to(state, { width: 1, duration: 0.65, ease: "power3.inOut", onUpdate: place }, 0.15)
      .add(() => {
        if (!photoReady) timeline.pause();
      }, 0.84)
      .to(state, { gap: 0.014, duration: 0.25, ease: "power2.out", onUpdate: part }, 0.85)
      .to(state, { gap: 1.04, duration: 0.95, ease: "expo.inOut", onUpdate: part }, 1.05)
      .to(word, { autoAlpha: 1, duration: 0.35, clearProps: "opacity,visibility" }, 1.5)
      .to(hero, { "--split": split, duration: 0.85, ease: "expo.inOut" }, 1.55)
      .to([header, ...heroText], { autoAlpha: 1, duration: 0.4, clearProps: "opacity,visibility" }, 2.1)
      .set(hero, { clearProps: "--split" });

    // The wall waits for the photograph behind it, but never for more than three seconds.
    const continueOpening = () => {
      photoReady = true;
      if (timeline.paused()) timeline.play();
    };
    const photo = hero.querySelector<HTMLImageElement>(".hero-left img");
    const patience = setTimeout(continueOpening, 3000);
    if (photo) photo.decode().then(continueOpening, continueOpening);
    else continueOpening();

    const skip = () => {
      photoReady = true;
      timeline.progress(1);
    };
    const events = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    const stopListening = () => events.forEach((event) => window.removeEventListener(event, skip));
    events.forEach((event) => window.addEventListener(event, skip, { passive: true }));
    window.addEventListener("resize", skip, { once: true });

    return () => {
      clearTimeout(patience);
      window.history.scrollRestoration = "auto";
      timeline.kill();
      stopListening();
      window.removeEventListener("resize", skip);
      hold(false);
      gsap.set([header, word, ...heroText], { clearProps: "opacity,visibility" });
      gsap.set(hero, { clearProps: "--split" });
    };
  }, [hold]);

  return (
    <>
      <noscript>
        <style>{".opening{display:none}"}</style>
      </noscript>
      <div ref={root} className="opening" aria-hidden="true">
        <div className="opening-panel left-0" />
        <div className="opening-panel right-0" />
        <svg viewBox={`0 -745 ${OPEN_WIDTH} 760`} className="opening-name">
          <g>
            {leftLetters.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
          <g>
            {rightLetters.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        </svg>
      </div>
    </>
  );
}
