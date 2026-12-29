"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Always within reach, but steps aside wherever the page already offers WhatsApp. */
export function FloatingWhatsApp({ href }: { href: string }) {
  const pathname = usePathname();
  const [away, setAway] = useState(true);

  useEffect(() => {
    const visible = new Set<Element>();
    const watcher = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
      setAway(visible.size > 0);
    });
    const places = document.querySelectorAll(".hero, [data-enquiry]");
    places.forEach((place) => watcher.observe(place));
    const frame = requestAnimationFrame(() => places.length === 0 && setAway(false));
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      aria-label="Message Beemmainteriors on WhatsApp"
      className={`button button-enquire fixed right-4 bottom-4 z-50 transition-[translate,visibility,background-color] duration-500 ease-wall lg:right-10 lg:bottom-8 ${
        away ? "invisible translate-y-28" : ""
      }`}
    >
      WhatsApp
    </a>
  );
}
