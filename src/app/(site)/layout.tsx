import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { MotionProvider } from "@/components/Motion";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getContent } from "@/lib/content";
import { formatPhone, whatsappLink } from "@/lib/whatsapp";

// Pages are rebuilt at most every ten minutes, and straight away after a change in the dashboard.
export const revalidate = 600;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings, projects } = await getContent();
  const whatsapp = whatsappLink(settings);
  return (
    <MotionProvider>
      <SiteHeader whatsapp={whatsapp} phone={formatPhone(settings.whatsapp)} />
      <main id="content">{children}</main>
      <SiteFooter settings={settings} hasDemo={projects.some((p) => p.is_demo)} />
      <FloatingWhatsApp href={whatsapp} />
    </MotionProvider>
  );
}
