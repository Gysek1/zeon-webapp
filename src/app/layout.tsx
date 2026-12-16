import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Floating } from "@/components/Floating";

export const metadata: Metadata = {
  title: { default: "ZEON — Healthcare apparel for teams", template: "%s — ZEON" },
  description: "Bulk scrub supply for hospitals, clinics, pharma companies and medical schools in Nigeria — fitted, colour-compliant, labelled per person, tracked from fabric to ward.",
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  icons: { icon: "/brand/zeon-mark.png" },
  openGraph: { title: "ZEON — Outfit your entire team in one order", images: ["/media/zeon-ad-web-poster.jpg"] },
};

export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#101F39", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
        {children}
        <Floating />
      </body>
    </html>
  );
}
