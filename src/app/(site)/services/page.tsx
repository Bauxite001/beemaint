import type { Metadata } from "next";
import { Enquire } from "@/components/Enquire";
import { PageTitle } from "@/components/PageTitle";
import { Picture } from "@/components/Picture";
import { Reveal } from "@/components/Reveal";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Services",
  description: "Complete interior decoration, space styling, furniture arrangement, lighting, wall treatments, finishes and textures.",
};

export default async function ServicesPage() {
  const { services, settings } = await getContent();
  return (
    <>
      <PageTitle>Services</PageTitle>
      <ul className="grid gap-y-16 pb-24 lg:gap-y-28 lg:pb-36">
        {services.map((service, i) => {
          const flip = i % 2 === 1;
          return (
            <li key={service.id} className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <Reveal className={`relative aspect-[4/3] overflow-hidden ${flip ? "lg:order-2 lg:col-span-6 lg:col-start-7" : "lg:col-span-7"}`}>
                <Picture photo={service.image} sizes="(min-width: 64rem) 58vw, 100vw" />
              </Reveal>
              <div className={`page ${flip ? "lg:col-span-6" : "lg:col-span-5 lg:pl-4"}`}>
                <h2 className="display text-[clamp(2.5rem,4.4vw,5rem)]">{service.title}</h2>
                <p className="mt-4 max-w-[24em] lg:text-[1.375rem]">{service.description}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <Enquire settings={settings} />
    </>
  );
}
