"use client";
import { useState } from "react";
import type { BeforeAfter } from "@/lib/types";
import { Picture } from "./Picture";

/** Before and after, with the wall between them. Shown only when real pairs have been added. */
export function Compare({ pair }: { pair: BeforeAfter }) {
  const [split, setSplit] = useState(50);
  return (
    <figure>
      <div className="relative aspect-[4/3] overflow-hidden lg:aspect-[16/9]">
        <Picture photo={pair.after_image} sizes="100vw" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          <Picture photo={pair.before_image} sizes="100vw" />
        </div>
        <div aria-hidden="true" className="absolute inset-y-0 w-2.5 -translate-x-1/2 bg-plaster lg:w-3.5" style={{ left: `${split}%` }} />
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(event) => setSplit(Number(event.target.value))}
          aria-label={`${pair.title}: move between before and after`}
          className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>
      <figcaption className="mt-4 flex justify-between gap-6">
        <span>Before</span>
        <span className="text-center">{pair.title}</span>
        <span>After</span>
      </figcaption>
    </figure>
  );
}
