"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { PINNED, gsap } from "@/lib/gsap";
import type { Photo } from "@/lib/types";
import { WallLink } from "./Motion";
import { Picture } from "./Picture";

export type Room = { slug: string; title: string; caption: string; photo: Photo };

const SLIVER = 85;
const AWAY = 102;

/** Large screens: a wall slides from one room to the next. Elsewhere: a row of tall photographs to swipe. */
export function FeaturedRooms({ rooms }: { rooms: Room[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // A layout effect, so the pinning is undone before React removes the stage.
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add(PINNED, () => {
      const root = stage.current!;
      const walls = gsap.utils.toArray<HTMLElement>("[data-wall]", root);
      const views = gsap.utils.toArray<HTMLElement>("[data-view]", root);
      const at = (i: number, x: number) => {
        gsap.set(walls[i], { xPercent: x, visibility: "visible" });
        gsap.set(views[i], { xPercent: -x });
      };
      // The walls start at their resting places: this room, a sliver of the next, the rest out of sight.
      walls.forEach((_, i) => at(i, i === 0 ? 0 : i === 1 ? SLIVER : AWAY));
      if (rooms.length < 2) return;

      const timeline = gsap.timeline({
        defaults: { ease: "power2.inOut", duration: 1 },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${window.innerHeight * 1.1 * (rooms.length - 1)}`,
          pin: true,
          scrub: 0.4,
          invalidateOnRefresh: true,
          onUpdate: (self) => setActive(Math.round(self.progress * (rooms.length - 1))),
        },
      });
      for (let i = 1; i < rooms.length; i += 1) {
        const time = (i - 1) * 1.35 + 0.2;
        timeline.fromTo(walls[i], { xPercent: SLIVER }, { xPercent: 0, immediateRender: false }, time);
        timeline.fromTo(views[i], { xPercent: -SLIVER }, { xPercent: 0, immediateRender: false }, time);
        if (walls[i + 1]) {
          timeline.fromTo(walls[i + 1], { xPercent: AWAY }, { xPercent: SLIVER, immediateRender: false }, time);
          timeline.fromTo(views[i + 1], { xPercent: -AWAY }, { xPercent: -SLIVER, immediateRender: false }, time);
        }
      }
      timeline.to({}, { duration: 0.15 });
    });
    return () => media.revert();
  }, [rooms.length]);

  return (
    <section aria-label="Featured rooms">
      <div ref={stage} className="relative hidden h-svh min-h-[38rem] overflow-hidden motion-safe:lg:block">
        <div className="absolute inset-y-0 left-0 grid w-[31.5%]">
          {rooms.map((room, i) => (
            <div
              key={room.slug}
              className={`page col-start-1 row-start-1 flex flex-col justify-between pt-[7.5rem] pb-10 transition-opacity duration-300 ${
                i === active ? "" : "invisible opacity-0"
              }`}
            >
              <div>
                <h2 className="display text-[min(5.6vw,6.5rem)]" style={{ "--w": "112%" } as React.CSSProperties}>
                  {room.title}
                </h2>
                <p className="mt-6">{room.caption}</p>
              </div>
              <p>
                <WallLink href={`/work/${room.slug}`} className="button" aria-label={`See ${room.title}`}>
                  See this room
                </WallLink>
              </p>
            </div>
          ))}
        </div>
        <div className="absolute inset-y-0 right-0 left-[31.5%] overflow-hidden">
          {rooms.map((room, i) => (
            <div key={room.slug} data-wall className={`absolute inset-0 overflow-hidden ${i ? "invisible border-l-14 border-plaster" : ""}`}>
              <div data-view className="absolute inset-0">
                <Picture photo={room.photo} sizes="70vw" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <ul className="snap-row flex snap-x snap-mandatory gap-2 overflow-x-auto pb-16 motion-safe:lg:hidden" tabIndex={0} aria-label="Featured rooms, swipe for the next room">
        {rooms.map((room) => (
          <li key={room.slug} className="w-[90vw] shrink-0 snap-start sm:w-[62vw] lg:w-[46vw]">
            <WallLink href={`/work/${room.slug}`} className="block">
              <div className="relative aspect-[4/5]">
                <Picture photo={room.photo} sizes="(min-width: 40rem) 62vw, 90vw" />
              </div>
              <div className="px-5 pt-5">
                <h2 className="room-title display text-[clamp(2rem,9.5vw,3.25rem)]">{room.title}</h2>
                <p className="mt-2">{room.caption}</p>
              </div>
            </WallLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
