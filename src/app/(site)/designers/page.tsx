import type { Metadata } from "next";
import { DesignerPanels } from "@/components/DesignerPanels";
import { Enquire } from "@/components/Enquire";
import { PageTitle } from "@/components/PageTitle";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Designers", description: "The two designers behind Beemmainteriors, and the rooms each of them has designed." };

export default async function DesignersPage() {
  const { designers, settings } = await getContent();
  return (
    <>
      <PageTitle>Designers</PageTitle>
      <DesignerPanels designers={designers} />
      <Enquire settings={settings} />
    </>
  );
}
