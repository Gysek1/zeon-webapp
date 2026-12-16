import { PublicPage } from "@/components/Chrome";
import { Section, Note, A } from "@/components/ui";
import { VohComplete } from "@/components/voh/VohComplete";
import { currentProfile } from "@/lib/auth";

export const metadata = { title: "Voice of Healthcare — thank you" };

export default async function Complete({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  const me = await currentProfile();
  return (
    <PublicPage active="Customer Discovery">
      {s && /^[0-9a-f-]{36}$/i.test(s) ? <VohComplete id={s} signedIn={!!me} /> : (
        <Section><Note kind="grey" icon="chat">No conversation selected. <A href="/voh" kind="text" size="xs">Start one here</A>.</Note></Section>
      )}
    </PublicPage>
  );
}
