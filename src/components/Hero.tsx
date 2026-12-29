"use client";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { whatsappLink } from "@/lib/whatsapp";
import type { Settings } from "@/lib/types";
import { Picture } from "./Picture";

const MIN = 30;
const MAX = 70;

/** Two rooms and the wall between them. On large screens the wall can be dragged. */
export function Hero({ settings }: { settings: Settings }) {
  const hero = useRef<HTMLElement>(null);
  const [split, setSplit] = useState(62);

  const move = (value: number) => {
    // The second room always keeps enough width for the menu above it.
    const limit = Math.min(MAX, 100 - (355 / window.innerWidth) * 100);
    const next = Math.round(Math.min(limit, Math.max(MIN, value)) * 10) / 10;
    setSplit(next);
    hero.current?.style.setProperty("--split", String(next));
  };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId) || !hero.current) return;
    const box = hero.current.getBoundingClientRect();
    move(((event.clientX - box.left) / box.width) * 100);
  };
  const keys = (event: KeyboardEvent) => {
    const steps: Record<string, number> = { ArrowLeft: split - 2, ArrowRight: split + 2, Home: MIN, End: MAX };
    if (!(event.key in steps)) return;
    event.preventDefault();
    move(steps[event.key]);
  };

  return (
    <section ref={hero} className="hero" aria-label="Introduction">
      <h1 className="sr-only">
        {settings.hero_left_word} {settings.hero_right_word}. {settings.hero_line}
      </h1>
      <div className="hero-left">
        <Picture photo={settings.hero_left_image} sizes="(min-width: 64rem) 72vw, 150vw" priority />
        <p data-hero-word aria-hidden="true" className="hero-word display absolute top-[4.75rem] left-[clamp(1rem,2.6vw,3.25rem)] lg:top-[17svh]">
          {settings.hero_left_word}
        </p>
      </div>
      <div className="hero-right">
        <Picture photo={settings.hero_right_image} sizes="(min-width: 64rem) 60vw, 150vw" priority />
        <div className="absolute inset-0 bg-[rgb(18_26_24/0.42)]" />
        <p
          aria-hidden="true"
          className="hero-word display absolute top-4 left-[clamp(1rem,2.6vw,3.25rem)] lg:top-[17svh] lg:right-[clamp(1rem,2.6vw,3.25rem)] lg:left-auto"
        >
          {settings.hero_right_word}
        </p>
        <div data-hero-late className="absolute right-5 bottom-5 left-5 lg:bottom-10 lg:left-8">
          <p className="mb-4 max-w-[15em] text-[1.1875rem] leading-snug text-white lg:mb-6 lg:text-[1.375rem]">{settings.hero_line}</p>
          <a href={whatsappLink(settings)} target="_blank" rel="noopener" className="button button-enquire">
            Discuss your project
          </a>
        </div>
      </div>
      <div
        className="hero-wall"
        role="slider"
        tabIndex={0}
        aria-label="Move the wall between the two rooms"
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        aria-valuenow={Math.round(split)}
        aria-valuetext={`Left room ${Math.round(split)} percent`}
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={drag}
        onKeyDown={keys}
      />
    </section>
  );
}
