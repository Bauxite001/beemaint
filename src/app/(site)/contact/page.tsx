import type { Metadata } from "next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Picture } from "@/components/Picture";
import { getContent } from "@/lib/content";
import { formatPhone, whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Contact", description: "Tell Beemmainteriors about your room and arrange a consultation on WhatsApp." };

export default async function ContactPage() {
  const { settings, categories } = await getContent();
  return (
    <div data-enquiry className="lg:grid lg:min-h-svh lg:grid-cols-[1fr_38%]">
      <div className="page pt-28 pb-20 lg:pt-36 lg:pr-20">
        <h1 className="display max-w-[7em] text-[clamp(3.5rem,8vw,9rem)]" style={{ "--w": "122%", lineHeight: 0.97 } as React.CSSProperties}>
          {settings.contact_heading}
        </h1>
        <p className="mt-8 mb-12 max-w-[30em] lg:text-[1.375rem]">{settings.contact_text}</p>
        <EnquiryForm
          settings={{ whatsapp: settings.whatsapp, whatsapp_message: settings.whatsapp_message }}
          rooms={categories.map((c) => c.singular || c.name)}
        />
        <address className="mt-14 not-italic lg:text-[1.375rem]">
          <p>
            <a className="link" href={whatsappLink(settings)} target="_blank" rel="noopener">
              WhatsApp {formatPhone(settings.whatsapp)}
            </a>
          </p>
          <p>
            <a className="link" href={`tel:${settings.whatsapp.replace(/[^\d+]/g, "")}`}>
              Call {formatPhone(settings.whatsapp)}
            </a>
          </p>
          {settings.email && (
            <p>
              <a className="link" href={`mailto:${settings.email}`}>
                {settings.email}
              </a>
            </p>
          )}
          {settings.address && <p>{settings.address}</p>}
        </address>
      </div>
      <div className="relative aspect-square overflow-hidden lg:sticky lg:top-0 lg:mt-[5.25rem] lg:aspect-auto lg:h-[calc(100svh-5.25rem)]">
        <div className="absolute inset-0">
          <Picture photo={settings.contact_image} sizes="(min-width: 64rem) 60vw, 100vw" priority />
        </div>
      </div>
    </div>
  );
}
