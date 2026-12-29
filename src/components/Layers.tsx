"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { PINNED, ScrollTrigger, gsap } from "@/lib/gsap";
import type { ProjectPhoto } from "@/lib/types";
import { WallLink, useMotion } from "./Motion";
import { Picture } from "./Picture";

/** One room, taken apart: arrangement, light, walls, finishes, texture. */
export function Layers({ title, href, caption, photos }: { title: string; href: string; caption: string; photos: ProjectPhoto[] }) {
  const section = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const { scrollTo } = useMotion();
  const count = photos.length;

  // A layout effect, so the pinning is undone before React removes the section.
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add(PINNED, () => {
      trigger.current = ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: () => `+=${window.innerHeight * 0.6 * count}`,
        pin: true,
        onUpdate: (self) => setActive(Math.min(count - 1, Math.floor(self.progress * count))),
      });
      return () => {
        trigger.current = null;
      };
    });
    return () => media.revert();
  }, [count]);

  const show = (index: number) => {
    const pin = trigger.current;
    if (pin) scrollTo(pin.start + ((index + 0.5) / count) * (pin.end - pin.start));
    else setActive(index);
  };

  return (
    // ScrollTrigger wraps the section while it is pinned, so it needs a parent of its own.
    <div>
      <section
        ref={section}
        aria-labelledby="layers-title"
        className="bg-spruce text-plaster lg:grid lg:h-svh lg:min-h-[38rem] lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
      >
        <div className="relative aspect-square overflow-hidden sm:aspect-[4/3] lg:aspect-auto">
          {photos.map((photo, i) => (
            <div
              key={photo.path}
              className="layer-photo absolute inset-0"
              data-state={i === active ? "current" : i < active ? "past" : "next"}
              aria-hidden={i !== active}
            >
              <Picture photo={photo} sizes="(min-width: 64rem) 67vw, 100vw" />
            </div>
          ))}
        </div>
        <div className="page flex flex-col justify-between py-12 lg:py-[9svh] lg:pr-8">
          <h2 id="layers-title" className="display text-[1.625rem] lg:text-[1.75rem]" style={{ "--w": "100%" } as React.CSSProperties}>
            One room, layer by layer
          </h2>
          <ul className="my-8 lg:my-4">
            {photos.map((photo, i) => (
              <li key={photo.path}>
                <button
                  type="button"
                  aria-pressed={i === active}
                  onClick={() => show(i)}
                  className={`layer-word display block w-full py-1.5 text-left ${
                    i === active
                      ? "text-[min(3.5rem,14vw)] lg:text-[min(4.2vw,5rem)]"
                      : "text-[2.5rem] text-eucalyptus hover:text-plaster lg:text-[min(3.1vw,3.5rem)]"
                  }`}
                >
                  {photo.label}
                </button>
                <div className="layer-note" data-open={i === active} aria-hidden={i !== active}>
                  <p className="max-w-[21em] overflow-hidden lg:text-[1.25rem]">
                    <span className="block pt-1 pb-4">{photo.note}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-eucalyptus lg:pr-36">
            <WallLink href={href} className="link">
              {title}
            </WallLink>
            <br />
            {caption}
          </p>
        </div>
      </section>
    </div>
  );
}
