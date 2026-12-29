import { Compare } from "@/components/Compare";
import { DesignerPanels } from "@/components/DesignerPanels";
import { Enquire } from "@/components/Enquire";
import { FeaturedRooms } from "@/components/FeaturedRooms";
import { Hero } from "@/components/Hero";
import { Layers } from "@/components/Layers";
import { WallLink } from "@/components/Motion";
import { Opening } from "@/components/Opening";
import { Picture } from "@/components/Picture";
import { Reveal } from "@/components/Reveal";
import { ServiceList } from "@/components/ServiceList";
import { getContent } from "@/lib/content";
import { captionOf } from "@/lib/projects";
import type { Project } from "@/lib/types";

const wide = { "--w": "125%" } as React.CSSProperties;

export default async function HomePage() {
  const { settings, projects, categories, designers, services, testimonials, before_after } = await getContent();
  const intro = projects.find((p) => p.id === settings.intro_project_id);
  const layered = projects.find((p) => p.id === settings.layers_project_id);
  const layers = layered?.images.filter((photo) => photo.label && photo.note) ?? [];
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured && p !== layered && p !== intro);
  const heroPaths = [settings.hero_left_image?.path, settings.hero_right_image?.path];
  // Rooms that already open the page come last.
  const inHero = (p: Project) => Number(heroPaths.includes(p.images[0].path));
  const preview = pickPreview(rest.sort((a, b) => inHero(a) - inHero(b)));

  return (
    <>
      <Opening />
      <Hero settings={settings} />

      <section className="page grid gap-12 py-20 lg:grid-cols-12 lg:gap-6 lg:py-28">
        <div className="flex flex-col justify-between gap-10 lg:col-span-8">
          <p className="display max-w-[15.5em] text-[clamp(2.125rem,4.05vw,4.5rem)] leading-[1.12]! text-pretty!" style={{ "--w": "112%" } as React.CSSProperties}>
            {settings.intro}
          </p>
          <p className="max-w-[22em] lg:text-[1.375rem]">{settings.intro_note}</p>
        </div>
        {intro && (
          <WallLink href={`/work/${intro.slug}`} className="ml-[18%] block lg:col-span-4 lg:ml-0">
            <Reveal className="relative aspect-[10/13] overflow-hidden">
              <Picture photo={intro.images[0]} sizes="(min-width: 64rem) 33vw, 80vw" />
            </Reveal>
            <p className="mt-3">
              {intro.title}
              <br />
              {captionOf(intro, categories)}
            </p>
          </WallLink>
        )}
      </section>

      {layered && layers.length > 1 && (
        <Layers title={layered.title} href={`/work/${layered.slug}`} caption={captionOf(layered, categories)} photos={layers} />
      )}

      {featured.length > 0 && (
        <FeaturedRooms
          rooms={featured.map((p) => ({ slug: p.slug, title: p.title, caption: captionOf(p, categories), photo: p.images[0] }))}
        />
      )}

      {preview.length > 0 && (
        <section className="pt-12 pb-24 lg:pt-32 lg:pb-36">
          <div className="page mb-12 flex flex-col gap-6 lg:mb-20 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="display max-w-[10.6em] text-[clamp(2.75rem,5.9vw,6.25rem)]" style={wide}>
              {settings.portfolio_heading}
            </h2>
            <WallLink href="/work" className="link shrink-0 self-start lg:self-auto lg:text-[1.375rem]">
              See all the work
            </WallLink>
          </div>
          <div className="grid gap-y-14 md:grid-cols-12 md:gap-x-6 lg:gap-y-24">
            {preview.map((project, i) => (
              <div key={project.id} className={PREVIEW_PLACES[i]}>
                <WallLink href={`/work/${project.slug}`} className="block">
                  <Reveal className="relative overflow-hidden">
                    <div className={`relative ${PREVIEW_SHAPES[i]}`}>
                      <Picture photo={project.images[0]} sizes="(min-width: 64rem) 60vw, 100vw" />
                    </div>
                  </Reveal>
                  <div className={PREVIEW_TEXT[i]}>
                    <h3 className="room-title display text-[1.5rem] lg:text-[1.75rem]">{project.title}</h3>
                    <p className="mt-1">{captionOf(project, categories)}</p>
                  </div>
                </WallLink>
              </div>
            ))}
          </div>
        </section>
      )}

      {before_after.length > 0 && (
        <section className="page pb-24 lg:pb-36">
          <h2 className="display mb-10 text-[clamp(2.75rem,5.9vw,6.25rem)]" style={wide}>
            Before and after
          </h2>
          <div className="grid gap-16">
            {before_after.map((pair) => (
              <Compare key={pair.id} pair={pair} />
            ))}
          </div>
        </section>
      )}

      <DesignerPanels designers={designers} />
      {services.length > 0 && <ServiceList heading={settings.services_heading} services={services} />}

      {testimonials.length > 0 && (
        <section className="page bg-eucalyptus py-20 lg:py-32">
          <h2 className="sr-only">What clients say</h2>
          <div className="grid gap-16 lg:grid-cols-2 lg:gap-x-20">
            {testimonials.map((t) => (
              <figure key={t.id}>
                <blockquote className="display text-[clamp(1.75rem,2.6vw,2.75rem)] leading-[1.18]!" style={{ "--w": "105%" } as React.CSSProperties}>
                  {t.quote}
                </blockquote>
                <figcaption className="mt-5">
                  {t.name}
                  {t.context && `, ${t.context}`}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <Enquire settings={settings} />
    </>
  );
}

const PREVIEW_PLACES = [
  "md:col-span-7 md:pl-[clamp(1.25rem,2.8vw,3.5rem)]",
  "ml-[22%] md:col-span-4 md:col-start-9 md:mt-20 lg:mt-32 md:ml-0 md:pr-[clamp(1.25rem,2.8vw,3.5rem)]",
  "mr-[22%] md:col-span-4 md:mr-0",
  "md:col-span-7 md:col-start-6",
];
const PREVIEW_SHAPES = ["aspect-[4/3]", "aspect-[2/3]", "aspect-square", "aspect-[16/10]"];
const PREVIEW_TEXT = ["px-5 pt-4 md:px-0", "pt-4", "px-5 pt-4 md:pl-[clamp(1.25rem,2.8vw,3.5rem)]", "px-5 pt-4 md:px-0"];

/** Fills a landscape, portrait, square and landscape place with the photographs that suit them best. */
function pickPreview(projects: Project[]) {
  const left = [...projects];
  const take = (test: (r: number) => boolean) => {
    if (!left.length) return [];
    const found = left.findIndex((p) => test(p.images[0].width / p.images[0].height));
    return left.splice(Math.max(found, 0), 1);
  };
  return [...take((r) => r > 1.2), ...take((r) => r < 0.9), ...take((r) => r >= 0.9 && r <= 1.2), ...take((r) => r > 1.2)];
}
