import type { Metadata } from "next";
import { Enquire } from "@/components/Enquire";
import { PageTitle } from "@/components/PageTitle";
import { WorkGallery } from "@/components/WorkGallery";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Work",
  description: "Living rooms, bedrooms, kitchens, dining rooms and bathrooms, designed and decorated as complete spaces.",
};

export default async function WorkPage() {
  const { projects, categories, designers, details, settings } = await getContent();
  return (
    <>
      <PageTitle>Work</PageTitle>
      <WorkGallery {...{ projects, categories, designers, details }} />
      <div className="h-24 lg:h-36" />
      <Enquire settings={settings} />
    </>
  );
}
