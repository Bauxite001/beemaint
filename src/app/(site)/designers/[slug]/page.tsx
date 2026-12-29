import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WallLink } from "@/components/Motion";
import { Picture } from "@/components/Picture";
import { Reveal } from "@/components/Reveal";
import { getContent } from "@/lib/content";
import { captionOf } from "@/lib/projects";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getContent()).designers.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const designer = (await getContent()).designers.find((d) => d.slug === slug);
  return designer ? { title: designer.name, description: `Rooms by ${designer.name} of Beemmainteriors.` } : {};
}

export default async function DesignerPage({ params }: Props) {
  const { slug } = await params;
  const { designers, projects, categories } = await getContent();
  const designer = designers.find((d) => d.slug === slug);
  if (!designer) notFound();
  const rooms = projects.filter((p) => p.credit_ids.includes(designer.id));
  const others = designers.filter((d) => d.id !== designer.id);

  return (
    <>
      <header className="lg:grid lg:h-svh lg:pt-[5.25rem] lg:min-h-[38rem] lg:grid-cols-2">
        <div className="page flex flex-col justify-between gap-10 pt-28 pb-12 lg:pt-14">
          <h1 className="display text-[clamp(3.75rem,8.4vw,9.5rem)]" style={{ "--w": "122%", lineHeight: 0.96 } as React.CSSProperties}>
            {designer.name}
          </h1>
          <p className="max-w-[28em] whitespace-pre-line lg:text-[1.375rem]">{designer.bio}</p>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden lg:aspect-auto">
          <Picture photo={designer.image} sizes="(min-width: 64rem) 50vw, 130vw" alt="" priority />
        </div>
      </header>

      <section className="pt-20 pb-24 lg:pt-32 lg:pb-36" aria-labelledby="rooms-title">
        <h2 id="rooms-title" className="page display mb-12 text-[clamp(2.75rem,5.9vw,6.25rem)] lg:mb-20">
          Rooms by {designer.name}
        </h2>
        {rooms.length === 0 && <p className="page">Rooms will appear here once projects are credited to {designer.name}.</p>}
        <ul className="grid gap-y-14 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-24">
          {rooms.map((room, i) => {
            const portrait = room.images[0].height > room.images[0].width;
            const left = i % 2 === 0;
            return (
              <li
                key={room.id}
                className={
                  left
                    ? portrait ? "lg:col-span-5" : "lg:col-span-7"
                    : portrait ? "lg:col-span-4 lg:col-start-9 lg:mt-32" : "lg:col-span-5 lg:col-start-8 lg:mt-32"
                }
              >
                <WallLink href={`/work/${room.slug}`} className="block">
                  <Reveal className="relative overflow-hidden">
                    <div className={`relative ${portrait ? "aspect-[4/5]" : "aspect-[4/3]"}`}>
                      <Picture photo={room.images[0]} sizes="(min-width: 64rem) 58vw, 100vw" />
                    </div>
                  </Reveal>
                  <div className={`px-5 pt-4 ${left ? "lg:pl-[clamp(1.25rem,2.8vw,3.5rem)]" : "lg:px-0"}`}>
                    <h3 className="room-title display text-[1.5rem] lg:text-[1.75rem]">{room.title}</h3>
                    <p className="mt-1">{captionOf(room, categories)}</p>
                  </div>
                </WallLink>
              </li>
            );
          })}
        </ul>
      </section>

      {others.length > 0 && (
        <nav aria-label="Other designers" className="page flex flex-wrap gap-4 pb-24">
          {others.map((other) => (
            <WallLink key={other.id} href={`/designers/${other.slug}`} className="button">
              See rooms by {other.name}
            </WallLink>
          ))}
        </nav>
      )}
    </>
  );
}
