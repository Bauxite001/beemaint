import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Compare } from "@/components/Compare";
import { WallLink } from "@/components/Motion";
import { Picture } from "@/components/Picture";
import { ProjectPhotos } from "@/components/ProjectPhotos";
import { getContent } from "@/lib/content";
import { photoUrl } from "@/lib/photo";
import { captionOf, categoryOf, designersOf } from "@/lib/projects";
import { projectMessage, whatsappLink } from "@/lib/whatsapp";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getContent()).projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getContent()).projects.find((p) => p.slug === slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.is_demo ? `Demonstration project. ${project.summary}` : project.summary,
    openGraph: { title: project.title, images: [photoUrl(project.images[0].path)] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const { projects, categories, designers, settings, before_after } = await getContent();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;
  const [cover, ...photos] = project.images;
  const people = designersOf(project, designers);
  const category = categoryOf(project, categories);
  const pairs = before_after.filter((pair) => pair.project_id === project.id);
  const portrait = cover.height > cover.width;

  return (
    <article>
      <div className="relative mt-[4.5rem] h-[72svh] overflow-hidden lg:mt-[5.25rem] lg:h-[calc(100svh-5.25rem)]">
        <Picture photo={cover} sizes={portrait ? "100vw" : "(min-width: 64rem) 100vw, 170vw"} priority />
      </div>

      <header className="page grid gap-12 py-14 lg:grid-cols-12 lg:gap-x-6 lg:py-24">
        <h1 className="display text-[clamp(3rem,8.3vw,9rem)] lg:col-span-12" style={{ "--w": "122%", lineHeight: 0.98 } as React.CSSProperties}>
          {project.title}
        </h1>
        <div className="lg:col-span-5 lg:text-[1.375rem]">
          {category && (
            <p>
              <WallLink href={`/work?room=${category.slug}`} className="link">
                {category.name}
              </WallLink>
            </p>
          )}
          {people.length > 0 && (
            <p>
              {project.is_demo ? "Sample credit: " : "Designed by "}
              {people.map((person, i) => (
                <span key={person.id}>
                  {i > 0 && " and "}
                  <WallLink href={`/designers/${person.slug}`} className="link">
                    {person.name}
                  </WallLink>
                </span>
              ))}
            </p>
          )}
          {project.is_demo && <p>Demonstration project</p>}
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="max-w-[26em] text-[1.375rem] leading-snug lg:text-[1.75rem]">{project.summary}</p>
          {project.notes && <div className="mt-6 max-w-[34em] whitespace-pre-line">{project.notes}</div>}
          <p className="mt-8">
            <a href={whatsappLink(settings, projectMessage(project.title))} target="_blank" rel="noopener" className="button button-enquire">
              Ask about a room like this
            </a>
          </p>
        </div>
      </header>

      {photos.length > 0 && <ProjectPhotos photos={photos} title={project.title} />}

      {pairs.length > 0 && (
        <section className="page grid gap-14 pt-24 lg:pt-36" aria-label="Before and after">
          {pairs.map((pair) => (
            <Compare key={pair.id} pair={pair} />
          ))}
        </section>
      )}

      {next && (
        <WallLink href={`/work/${next.slug}`} className="mt-24 block lg:mt-40 lg:grid lg:h-[80svh] lg:min-h-[32rem] lg:grid-cols-[34.5%_65.5%]">
          <div className="page flex flex-col justify-between gap-6 pb-8 lg:py-12">
            <p className="lg:text-[1.375rem]">Next room</p>
            <div>
              <h2 className="room-title display text-[clamp(2.75rem,4.7vw,5.5rem)]">{next.title}</h2>
              <p className="mt-4">{captionOf(next, categories)}</p>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto">
            <Picture photo={next.images[0]} sizes="(min-width: 64rem) 66vw, 100vw" alt="" />
          </div>
        </WallLink>
      )}
    </article>
  );
}
