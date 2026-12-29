"use client";
import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { photoUrl } from "@/lib/photo";
import type { ProjectPhoto } from "@/lib/types";
import { useMotion } from "./Motion";
import { Picture } from "./Picture";
import { Reveal } from "./Reveal";

/** Photographs in uneven pairs. Any of them opens full screen. */
export function ProjectPhotos({ photos, title }: { photos: ProjectPhoto[]; title: string }) {
  const viewer = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(0);
  const { hold } = useMotion();
  const photo = photos[open];
  const step = (by: number) => setOpen((now) => (now + by + photos.length) % photos.length);
  const keys = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  };

  return (
    <>
      <ul className="page grid gap-x-6 gap-y-14 lg:grid-cols-12 lg:gap-y-28">
        {photos.map((item, i) => {
          const wide = item.width > item.height * 1.15;
          const left = i % 2 === 0;
          const place = wide
            ? left ? "lg:col-span-8" : "lg:col-span-8 lg:col-start-5"
            : left ? "lg:col-span-6" : "lg:col-span-5 lg:col-start-8";
          return (
            <li key={item.path} className={place}>
              <button
                type="button"
                className="block w-full text-left"
                aria-label={`Open photograph full screen: ${item.alt}`}
                onClick={() => {
                  setOpen(i);
                  viewer.current?.showModal();
                  hold(true);
                }}
              >
                <Reveal>
                  <div className="relative overflow-hidden" style={{ aspectRatio: Math.min(Math.max(item.width / item.height || 1.5, 0.7), 1.9) }}>
                    <Picture photo={item} sizes="(min-width: 64rem) 66vw, 100vw" />
                  </div>
                </Reveal>
              </button>
              {(item.label || item.note) && (
                <div className="mt-5 lg:mt-7">
                  {item.label && <h2 className="display text-[2.25rem] lg:text-[3.25rem]">{item.label}</h2>}
                  {item.note && <p className="mt-2 max-w-[28em] lg:text-[1.25rem]">{item.note}</p>}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <dialog
        ref={viewer}
        aria-label={`${title}, photographs`}
        onClose={() => hold(false)}
        onKeyDown={keys}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-spruce text-plaster"
      >
        <div className="flex h-full flex-col">
          <div className="page flex h-[4.5rem] shrink-0 items-center justify-between">
            <p aria-live="polite">
              {open + 1} of {photos.length}
            </p>
            <button type="button" className="-mr-3 min-h-12 px-3" onClick={() => viewer.current?.close()}>
              Close
            </button>
          </div>
          <div className="relative min-h-0 flex-1">
            <Image src={photoUrl(photo.path)} alt={photo.alt} fill sizes="100vw" quality={80} className="object-contain" />
          </div>
          <div className="page flex h-[4.5rem] shrink-0 items-center justify-between">
            <button type="button" className="-ml-3 min-h-12 px-3" onClick={() => step(-1)}>
              Previous
            </button>
            <span>{photo.label}</span>
            <button type="button" className="-mr-3 min-h-12 px-3" onClick={() => step(1)}>
              Next
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
