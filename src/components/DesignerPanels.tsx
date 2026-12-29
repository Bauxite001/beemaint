import type { Designer } from "@/lib/types";
import { WallLink } from "./Motion";
import { Picture } from "./Picture";

/** The two designers, side by side, with one wall between them and equal space. */
export function DesignerPanels({ designers, heading = "h2" }: { designers: Designer[]; heading?: "h1" | "h2" }) {
  const Heading = heading;
  if (!designers.length) return null;
  return (
    <section aria-label="The designers" className="grid gap-2.5 md:grid-cols-2 md:gap-3.5">
      {designers.map((designer) => (
        <WallLink
          key={designer.id}
          href={`/designers/${designer.slug}`}
          className="group relative flex h-[74svh] min-h-[30rem] flex-col justify-between overflow-hidden p-5 text-plaster md:h-[92svh] lg:p-10"
        >
          <Picture photo={designer.image} sizes="(min-width: 48rem) 50vw, 130vw" alt="" />
          <span className="absolute inset-0 bg-[rgb(18_26_24/0.44)] transition-colors duration-500 group-hover:bg-[rgb(18_26_24/0.3)]" />
          <Heading className="room-title display relative max-w-[5em] text-[clamp(3.25rem,7.4vw,8rem)]" style={{ lineHeight: 0.98 }}>
            {designer.name}
          </Heading>
          <span className="relative">
            <span className="mb-5 block max-w-[24em] text-white">{firstSentence(designer.bio)}</span>
            <span className="button button-light">See their rooms</span>
          </span>
        </WallLink>
      ))}
    </section>
  );
}

const firstSentence = (text: string) => text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;
