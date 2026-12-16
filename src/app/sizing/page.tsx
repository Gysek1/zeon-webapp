import { PublicPage } from "@/components/Chrome";
import { Section } from "@/components/ui";
import { SizingStep } from "@/components/flow/SizingStep";
import { currentProfile } from "@/lib/auth";

export const metadata = { title: "Sizing charts" };

export default async function Sizing() {
  const me = await currentProfile();
  return (
    <PublicPage active="Sizing charts">
      <Section pad="32px clamp(20px,3vw,40px) 100px">
        <SizingStep publicMode signedIn={!!me} initial={(me?.sizes as object) || {}} nextHref={me ? "/me" : "/start"} nextLabel={me ? "Go to my dashboard" : "Design my scrubs"} after="Saved to your ZEON profile — no re-measuring on reorders." />
      </Section>
    </PublicPage>
  );
}
