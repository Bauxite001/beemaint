"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { WallLink, useMotion } from "./Motion";
import { Wordmark } from "./Wordmark";

const LINKS = [
  { href: "/work", label: "Work" },
  { href: "/designers", label: "Designers" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ whatsapp, phone }: { whatsapp: string; phone: string }) {
  const pathname = usePathname();
  const { hold } = useMotion();
  const menu = useRef<HTMLDialogElement>(null);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const home = pathname === "/";

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > window.innerHeight - 90);
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 160);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [home]);

  const closeMenu = () => menu.current?.close();
  const overHero = home && !solid;

  return (
    <>
      <a
        href="#content"
        className="button fixed top-3 left-3 z-70 -translate-y-24 focus:translate-y-0"
      >
        Skip to content
      </a>
      <header
        data-site-header
        className={`page fixed inset-x-0 top-0 z-60 flex h-[4.5rem] items-center justify-between transition-[translate,background-color] duration-500 ease-wall focus-within:translate-y-0 lg:h-[5.25rem] ${
          hidden ? "-translate-y-full" : ""
        } ${overHero ? "" : "bg-plaster"}`}
      >
        <WallLink href="/" aria-label="Beemmainteriors, home" className="block py-3">
          <Wordmark decorative className="w-[10.75rem] lg:w-[16.75rem]" />
        </WallLink>
        <nav aria-label="Main" className="hidden gap-5 lg:flex xl:gap-8">
          {LINKS.map((link) => (
            <WallLink
              key={link.href}
              href={link.href}
              aria-current={pathname.startsWith(link.href) ? "page" : undefined}
              className={`py-3 underline-offset-[0.35em] hover:underline aria-[current=page]:underline ${overHero ? "text-plaster" : ""}`}
            >
              {link.label}
            </WallLink>
          ))}
        </nav>
        <button
          type="button"
          aria-haspopup="dialog"
          className="-mr-3 min-h-12 px-3 lg:hidden"
          onClick={() => {
            menu.current?.showModal();
            hold(true);
          }}
        >
          Menu
        </button>
      </header>

      <dialog
        ref={menu}
        aria-label="Menu"
        onClose={() => hold(false)}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-spruce text-plaster backdrop:bg-transparent"
      >
        <div className="page flex min-h-full flex-col justify-between pb-8">
          <div className="flex h-[4.5rem] items-center justify-between">
            <Wordmark decorative className="w-[10.75rem]" />
            <button type="button" className="-mr-3 min-h-12 px-3" onClick={closeMenu}>
              Close
            </button>
          </div>
          <nav aria-label="Menu" className="flex flex-col py-8">
            {[{ href: "/", label: "Home" }, ...LINKS].map((link) => {
              const current = link.href === "/" ? home : pathname.startsWith(link.href);
              return (
                <WallLink
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  aria-current={current ? "page" : undefined}
                  className="display py-2 text-[clamp(2.75rem,13.5vw,5.5rem)]"
                  style={{ "--w": current ? "125%" : "80%" } as React.CSSProperties}
                >
                  {link.label}
                </WallLink>
              );
            })}
          </nav>
          <div>
            <a href={whatsapp} target="_blank" rel="noopener" className="button button-enquire">
              Discuss your project
            </a>
            <p className="mt-4">{phone}</p>
          </div>
        </div>
      </dialog>
    </>
  );
}
