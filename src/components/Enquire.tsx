import { formatPhone, whatsappLink } from "@/lib/whatsapp";
import type { Settings } from "@/lib/types";
import { Picture } from "./Picture";
import { Reveal } from "./Reveal";

export function Enquire({ settings }: { settings: Settings }) {
  return (
    <section data-enquiry aria-labelledby="enquire-title" className="lg:grid lg:min-h-[52rem] lg:grid-cols-[39%_61%]">
      <div className="page py-16 lg:py-28">
        <h2 id="enquire-title" className="display max-w-[5em] text-[clamp(3.25rem,6.6vw,7rem)]" style={{ "--w": "122%" } as React.CSSProperties}>
          {settings.contact_heading}
        </h2>
        <p className="mt-10 max-w-[23em] lg:text-[1.375rem]">{settings.contact_text}</p>
        <p className="mt-10">
          <a href={whatsappLink(settings)} target="_blank" rel="noopener" className="button button-enquire">
            Start a WhatsApp conversation
          </a>
        </p>
        <p className="mt-4 lg:text-[1.375rem]">{formatPhone(settings.whatsapp)}</p>
      </div>
      <Reveal className="relative aspect-square overflow-hidden lg:aspect-auto">
        <Picture photo={settings.contact_image} sizes="(min-width: 64rem) 61vw, 100vw" />
      </Reveal>
    </section>
  );
}
