import { formatPhone, whatsappLink } from "@/lib/whatsapp";
import type { Settings } from "@/lib/types";
import { WallLink } from "./Motion";
import { Wordmark } from "./Wordmark";

export function SiteFooter({ settings, hasDemo }: { settings: Settings; hasDemo: boolean }) {
  return (
    <footer className="page bg-spruce pt-20 pb-28 text-plaster lg:pt-24 lg:pb-10">
      <Wordmark className="w-full" />
      <div className="mt-12 flex flex-col gap-8 text-eucalyptus lg:mt-16 lg:flex-row lg:justify-between">
        <div>
          <p>Interior design and decoration</p>
          <p>
            <a className="hover:underline" href={whatsappLink(settings)} target="_blank" rel="noopener">
              WhatsApp {formatPhone(settings.whatsapp)}
            </a>
          </p>
          {settings.email && (
            <p>
              <a className="hover:underline" href={`mailto:${settings.email}`}>
                {settings.email}
              </a>
            </p>
          )}
          {settings.address && <p>{settings.address}</p>}
          {settings.instagram && (
            <p>
              <a className="hover:underline" href={settings.instagram} target="_blank" rel="noopener">
                Instagram
              </a>
            </p>
          )}
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 lg:flex">
          {["Work", "Designers", "Services", "Contact"].map((label) => (
            <WallLink key={label} href={`/${label.toLowerCase()}`} className="py-2 hover:underline lg:py-0">
              {label}
            </WallLink>
          ))}
        </nav>
      </div>
      {hasDemo && (
        <p className="mt-10 max-w-[44em] text-base text-eucalyptus">
          The projects and photographs shown are demonstration content. They are not completed Beemmainteriors projects.
        </p>
      )}
    </footer>
  );
}
