import type { Metadata } from "next";

const title = "Voice of Healthcare";
const description = "Your shift. Your scrubs. Your voice. A 25-minute conversation about the real experience of healthcare workers in Nigeria.";

// Link previews (WhatsApp, X, Slack…) for every /voh page show Voice of Healthcare, not the ZEON store card.
export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, siteName: "Voice of Healthcare", type: "website", locale: "en_NG" },
  twitter: { card: "summary_large_image", title, description },
};

export default function VohLayout({ children }: { children: React.ReactNode }) {
  return children;
}
