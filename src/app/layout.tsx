import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { siteUrl } from "@/lib/env";
import "./globals.css";

const mona = localFont({
  src: "../fonts/mona-sans.woff2",
  variable: "--font-mona",
  weight: "200 900",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
  display: "swap",
});
const newsreader = localFont({
  src: "../fonts/newsreader.woff2",
  variable: "--font-newsreader",
  weight: "200 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Beemmainteriors | Interior design and decoration", template: "%s | Beemmainteriors" },
  description:
    "Beemmainteriors designs and decorates complete interiors: walls, light, finishes, furniture and styling. Discuss your project on WhatsApp.",
  openGraph: {
    siteName: "Beemmainteriors",
    type: "website",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "A decorated living room with timber frames and a plaster chimney wall" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#e4e1db" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${mona.variable} ${newsreader.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
