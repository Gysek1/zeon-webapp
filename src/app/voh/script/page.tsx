import { PublicPage } from "@/components/Chrome";
import { Section, Kicker, H1, Para, Card, H3, Small, Note, A } from "@/components/ui";
import { VOH_SECTIONS } from "@/lib/data";
import * as T from "@/lib/tokens";

export const metadata = { title: "Voice of Healthcare — interview script" };

const Q: [string, string[]][] = [
  [VOH_SECTIONS[0], ["Introduce yourself and say why ZEON is talking to healthcare workers: to understand their real experience before building anything.", "Say there are no wrong answers, it takes about 25 minutes, and they can skip or stop at any time.", "Read the consent statement and record their agreement."]],
  [VOH_SECTIONS[1], ["What’s your role, where do you work, and how long have you been doing this?", "Walk me through a typical shift. What does your day actually look like?"]],
  [VOH_SECTIONS[2], ["Tell me about the scrubs or uniform you wear now. Where did you get them?", "Walk me through the last time you ordered scrubs. What was that like? How long did it take? What did it cost?", "How do they feel at the end of a 12-hour shift? Fit, fabric, pockets, washing.", "How do you feel when you wear them?"]],
  [VOH_SECTIONS[3], ["How valued do you feel as a healthcare professional in Nigeria — by the system, and by society?", "What would make the work better for you and your team?"]],
  [VOH_SECTIONS[4], ["How do you usually shop for work things — online, a tailor, a rep?", "If there was an app built just for Nigerian healthcare workers, what would make you actually download and use it?"]],
  [VOH_SECTIONS[5], ["Imagine it’s five years from now and being a healthcare worker here has dramatically improved. What does that look like for you?"]],
  [VOH_SECTIONS[6], ["Thank them sincerely.", "Is there anyone else we should talk to, whose experience might be different from yours?"]],
];

export default function Script() {
  return (
    <PublicPage active="Customer Discovery">
      <Section pad="40px clamp(20px,4vw,48px) 90px">
        <Kicker>Voice of Healthcare · interviewer kit</Kicker>
        <H1 size="36px">Interview script</H1>
        <Para mb={18}>Use this script to run a 25–30 minute conversation with a colleague. Ask one question at a time, follow up on what they say (“tell me more”, “walk me through the last time…”), and don’t lead or sell. Write down their words, not your interpretation.</Para>
        <Note kind="blue" icon="shield">Get consent first: they’re talking to a ZEON volunteer, answers are stored securely and anonymised, and they can skip or stop at any time.</Note>
        <div style={{ height: 18 }} />
        {Q.map(([s, qs], i) => (
          <Card key={s} pad="20px 22px" style={{ marginBottom: 12 }}>
            <Small color={T.BLUE}>SECTION {i + 1} OF 7</Small>
            <H3 size="17px">{s}</H3>
            <ol style={{ margin: "8px 0 0", paddingLeft: 20, font: `400 14px/1.7 ${T.D}`, color: T.INK2 }}>{qs.map((q) => <li key={q}>{q}</li>)}</ol>
          </Card>
        ))}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 16 }}><A href={T.WA_LINK} kind="wa">Send your notes to ZEON on WhatsApp</A><A href="/voh" kind="ghost">Back to Voice of Healthcare</A></div>
      </Section>
    </PublicPage>
  );
}
