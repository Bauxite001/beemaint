"use client";
import { useMemo, useSyncExternalStore } from "react";
import { captionOf, creditOf } from "@/lib/projects";
import type { Category, Designer, Detail, Project } from "@/lib/types";
import { Picture } from "./Picture";
import { Reveal } from "./Reveal";
import { WallLink } from "./Motion";

const CHANGE = "beemma-filter";
const subscribe = (notify: () => void) => {
  window.addEventListener(CHANGE, notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener(CHANGE, notify);
    window.removeEventListener("popstate", notify);
  };
};
const useQuery = () =>
  useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );

const ratio = (project: Project) => {
  const { width, height } = project.images[0];
  return width && height ? width / height : 1.5;
};

/** Arranges photographs in uneven rows: one across the full width, then pairs that follow their own shapes. */
function arrange(projects: Project[]) {
  const queue = [...projects];
  const rows: Project[][] = [];
  while (queue.length) {
    const wantsFull = rows.length % 4 === 0;
    const wide = queue.findIndex((p) => ratio(p) > 1.25);
    if ((wantsFull && wide === 0) || queue.length === 1) {
      rows.push([queue.shift()!]);
      continue;
    }
    const first = queue.shift()!;
    // Prefer a partner of a different shape, looking only a little way ahead so the order stays close to the owner's.
    const partner = queue.slice(0, 3).findIndex((p) => ratio(p) > 1.15 !== ratio(first) > 1.15);
    rows.push([first, ...queue.splice(partner < 0 ? 0 : partner, 1)]);
  }
  return rows;
}

export function WorkGallery({
  projects,
  categories,
  designers,
  details,
}: {
  projects: Project[];
  categories: Category[];
  designers: Designer[];
  details: Detail[];
}) {
  const query = new URLSearchParams(useQuery());
  const room = query.get("room") ?? "";
  const by = query.get("by") ?? "";

  const choose = (key: "room" | "by", value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    const text = next.toString();
    window.history.replaceState(window.history.state, "", text ? `?${text}` : window.location.pathname);
    window.dispatchEvent(new Event(CHANGE));
  };

  const usedCategories = categories
    .map((c) => ({ ...c, count: projects.filter((p) => p.category_id === c.id).length }))
    .filter((c) => c.count > 0);
  const usedDesigners = designers.filter((d) => projects.some((p) => p.credit_ids.includes(d.id)));

  const shown = useMemo(() => {
    const category = categories.find((c) => c.slug === room);
    const designer = designers.find((d) => d.slug === by);
    return projects.filter(
      (p) => (!category || p.category_id === category.id) && (!designer || p.credit_ids.includes(designer.id)),
    );
  }, [projects, categories, designers, room, by]);
  const rows = arrange(shown);

  const tab = (label: string, active: boolean, onClick: () => void, count?: number) => (
    <button
      key={label}
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`shrink-0 border-b-2 py-2.5 whitespace-nowrap ${active ? "border-spruce" : "border-transparent hover:border-eucalyptus"}`}
    >
      {label}
      {count !== undefined && <span className="ml-1.5">{count}</span>}
    </button>
  );

  return (
    <>
      <div className="mb-8 flex flex-col gap-y-1 lg:mb-10 lg:flex-row lg:justify-between lg:gap-x-10">
        <div role="group" aria-label="Filter by room" className="snap-row flex gap-7 overflow-x-auto px-5 lg:px-[clamp(1.25rem,2.8vw,3.5rem)]">
          {tab("Everything", !room, () => choose("room", ""), projects.length)}
          {usedCategories.map((c) => tab(c.name, room === c.slug, () => choose("room", c.slug), c.count))}
        </div>
        {usedDesigners.length > 1 && (
          <div role="group" aria-label="Filter by designer" className="snap-row flex gap-7 overflow-x-auto px-5 lg:px-[clamp(1.25rem,2.8vw,3.5rem)]">
            {tab("Both designers", !by, () => choose("by", ""))}
            {usedDesigners.map((d) => tab(d.name, by === d.slug, () => choose("by", d.slug)))}
          </div>
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {shown.length} {shown.length === 1 ? "room" : "rooms"} shown
      </p>

      {shown.length === 0 && (
        <div className="page py-16">
          <p className="display text-[2rem]">No rooms match both choices.</p>
          <button
            type="button"
            className="button mt-6"
            onClick={() => {
              choose("room", "");
              choose("by", "");
            }}
          >
            Show everything
          </button>
        </div>
      )}

      <div key={`${room}-${by}`} className="grid gap-y-14 lg:gap-y-24">
        {rows.map((row, r) => {
          if (row.length === 1) {
            const full = ratio(row[0]) > 1.25;
            return (
              <div key={row[0].id} className={full ? "" : "md:mx-auto md:w-[52%] lg:w-[44%]"}>
                <Room project={row[0]} {...{ categories, designers }} full={full} first={r === 0} />
              </div>
            );
          }
          const [a, b] = row;
          // Two wide photographs take turns: large on the left, then large on the right.
          const bothWide = ratio(a) > 1.15 && ratio(b) > 1.15;
          const wideFirst = bothWide ? r % 2 === 1 : ratio(a) >= ratio(b);
          return (
            <div key={a.id} className="grid gap-y-14 md:grid-cols-12 md:gap-x-6">
              <div className={wideFirst ? "md:col-span-7" : "md:col-span-5 md:pl-[clamp(1.25rem,2.8vw,3.5rem)]"}>
                <Room project={a} {...{ categories, designers }} bleed={wideFirst ? "left" : undefined} first={r === 0} />
              </div>
              <div
                className={
                  wideFirst
                    ? "ml-[22%] md:col-span-4 md:col-start-9 md:mt-20 lg:mt-28 md:ml-0 md:pr-[clamp(1.25rem,2.8vw,3.5rem)]"
                    : "md:col-span-6 md:col-start-7 md:mt-20 lg:mt-28"
                }
              >
                <Room project={b} {...{ categories, designers }} bleed={wideFirst ? undefined : "right"} />
              </div>
            </div>
          );
        })}
      </div>

      {!room && !by && details.length > 0 && <Details details={details} />}
    </>
  );
}

function Room({
  project,
  categories,
  designers,
  full = false,
  bleed,
  first = false,
}: {
  project: Project;
  categories: Category[];
  designers: Designer[];
  full?: boolean;
  bleed?: "left" | "right";
  first?: boolean;
}) {
  const cover = project.images[0];
  const shape = Math.min(Math.max(ratio(project), 0.68), full ? 1.78 : 1.5);
  const credit = creditOf(project, designers);
  return (
    <WallLink href={`/work/${project.slug}`} className="block">
      <Reveal className="relative overflow-hidden">
        <div className={full ? "relative aspect-[4/5] sm:aspect-[var(--shape)]" : "relative aspect-[var(--shape)]"} style={{ "--shape": String(shape) } as React.CSSProperties}>
          <Picture photo={cover} sizes={full ? "100vw" : "(min-width: 64rem) 58vw, 100vw"} priority={first} />
        </div>
      </Reveal>
      <div className={full || bleed === "left" ? "page pt-4" : "px-5 pt-4 md:px-0"}>
        <h2 className="room-title display text-[1.5rem] lg:text-[1.75rem]">{project.title}</h2>
        <p className="mt-1">{captionOf(project, categories)}</p>
        {credit && <p>{credit}</p>}
      </div>
    </WallLink>
  );
}

function Details({ details }: { details: Detail[] }) {
  return (
    <section aria-labelledby="details-title" className="pt-24 lg:pt-36">
      <div className="page mb-10 grid gap-4 lg:mb-14 lg:grid-cols-2 lg:items-end">
        <h2 id="details-title" className="display text-[clamp(3.25rem,7.6vw,7.5rem)]" style={{ "--w": "125%" } as React.CSSProperties}>
          Details
        </h2>
        <p className="max-w-[24em] lg:text-[1.375rem]">Close views of finishes, furniture and styling, taken from the same rooms.</p>
      </div>
      <ul className="flex flex-wrap gap-2 lg:gap-3.5">
        {details.map((detail) => {
          const shape = detail.image!.width && detail.image!.height ? detail.image!.width / detail.image!.height : 1;
          const held = Math.min(Math.max(shape, 0.8), 1.5);
          return (
            <li key={detail.id} className="relative h-[46vw] overflow-hidden lg:h-[23vw]" style={{ flex: `${held} 1 ${held * 17}vw` }}>
              <Picture photo={detail.image} sizes="(min-width: 64rem) 32vw, 60vw" />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
