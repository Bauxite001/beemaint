"use client";
import { useState } from "react";
import type { Service } from "@/lib/types";
import { Picture } from "./Picture";

/** Service names with one photograph that changes as you move down the list. */
export function ServiceList({ heading, services }: { heading: string; services: Service[] }) {
  const [active, setActive] = useState(0);
  return (
    <section className="page py-20 lg:grid lg:grid-cols-12 lg:gap-x-6 lg:py-32">
      <div className="lg:col-span-4">
        <h2 className="display max-w-[9em] text-[1.875rem] lg:text-[2.25rem]">{heading}</h2>
        <div className="relative mt-10 hidden aspect-square w-[86%] overflow-hidden lg:block">
          {services.map((service, i) => (
            <div
              key={service.id}
              aria-hidden="true"
              className="absolute inset-0 transition-[clip-path] duration-700 ease-wall"
              style={{ clipPath: i <= active ? "inset(0 0 0 0)" : "inset(0 0 0 100%)" }}
            >
              <Picture photo={service.image} sizes="28vw" alt="" />
            </div>
          ))}
        </div>
      </div>
      <ul className="mt-8 lg:col-span-8 lg:mt-0">
        {services.map((service, i) => (
          <li
            key={service.id}
            className="service-row py-3 lg:py-3.5"
            data-active={i === active}
            onPointerEnter={() => setActive(i)}
          >
            <h3 className="service-name display text-[clamp(2.125rem,4.3vw,4.25rem)]">{service.title}</h3>
            <p className="mt-1 max-w-[36em]">{service.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
