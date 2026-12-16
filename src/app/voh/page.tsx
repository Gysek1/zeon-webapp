import { PublicPage } from "@/components/Chrome";
import { A, Section, Kicker, H2, Row, Col, Card, Small, Mono } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { VohShare } from "@/components/Share";
import { ConsentCard, AccountBox, WaysPicker } from "@/components/voh/VohStart";
import { currentProfile } from "@/lib/auth";
import * as T from "@/lib/tokens";

export const metadata = { title: "Voice of Healthcare", description: "Your shift. Your scrubs. Your voice. A 25-minute conversation about the real experience of healthcare workers in Nigeria." };
const { NAVY, BLUE, BD, INK2, P, D, M } = T;

export default async function Voh() {
  const me = await currentProfile();
  const steps: [string, string][] = [["Watch & consent", "Hear why we’re doing this, then sign the research consent."], ["Choose how", "AI conversation, a field agent, a questionnaire, or interview a colleague."], ["Talk for 25–30 minutes", "Warm-up, your apparel experience, work & community, technology, and the dream."], ["See your summary", "Check what we understood, earn ZEON Points, join the community."]];
  return (
    <PublicPage active="Customer Discovery">
      <section className="zsec" style={{ background: NAVY, padding: "60px clamp(20px,4vw,48px)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 40, alignItems: "center" }}>
          <div style={{ flex: "1 1 460px", minWidth: 0 }}>
            <Kicker color={T.GOLD}>Voice of Healthcare · customer discovery</Kicker>
            <h1 className="zh1" style={{ font: `600 clamp(34px,4.6vw,52px)/1.08 ${P}`, color: "#fff", margin: "0 0 18px", letterSpacing: "-.02em" }}>Your shift. Your scrubs. Your voice.</h1>
            <p style={{ font: `400 16.5px/1.7 ${D}`, color: "rgba(255,255,255,.8)", margin: "0 0 26px", maxWidth: 560 }}>We’re not here to sell you anything. We want to understand the real experience of healthcare workers in Nigeria so we can build something that actually serves you. There are no wrong answers — your honest opinion is the most valuable thing you can give.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 28 }}><A href="#start" size="lg">Choose how to take part</A><A href="#consent" kind="onnavy" size="lg">Consent &amp; privacy</A></div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 22 }}>
              {[["25–30 min", "one conversation"], ["5 ways", "to take part"], ["+200", "ZEON Points"]].map(([a, b]) => <div key={a}><div style={{ font: `600 22px ${P}`, color: T.GOLD }}>{a}</div><div style={{ font: `400 12.5px ${D}`, color: "rgba(255,255,255,.72)" }}>{b}</div></div>)}
            </div>
          </div>
          <div style={{ flex: "1 1 380px", minWidth: 0 }}>
            <div style={{ position: "relative", borderRadius: 20, overflow: "hidden", aspectRatio: "4 / 3", border: "1px solid rgba(255,255,255,.16)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/photos/embroidery.jpg" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "40px 20px 18px", background: "linear-gradient(0deg,rgba(11,22,40,.92),rgba(11,22,40,0))" }}>
                <div style={{ font: `600 14px ${P}`, color: "#fff" }}>A word from our founder</div>
                <div style={{ font: `400 13px/1.55 ${D}`, color: "rgba(255,255,255,.8)", margin: "6px 0 4px" }}>“We serve those who serve others. Before we build anything else, we want to hear from you.”</div>
                <div style={{ font: `400 11.5px ${D}`, color: T.GOLD }}>Sonsochukwu Ezedigwe · Founder &amp; CEO, ZEON</div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Section bg="#FFFFFF" pad="24px clamp(20px,4vw,48px)" style={{ borderBottom: `1px solid ${BD}` }}>
        <VohShare title="Share this page" sub="This link opens the Voice of Healthcare page directly. Send it to colleagues, class groups or your team." mb={0} />
      </Section>
      <Section bg="#FFFFFF">
        <Kicker>Steps for the customer discovery research</Kicker>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 }}>
          {steps.map(([a, b], i) => (
            <Card key={a} pad="20px 22px"><div style={{ font: `600 22px ${P}`, color: i === 0 ? BLUE : "#C9D1DE", marginBottom: 8 }}>{String(i + 1).padStart(2, "0")}</div><div style={{ font: `600 14px ${P}`, color: NAVY, marginBottom: 4 }}>{a}</div><Small color={INK2} size="13px">{b}</Small></Card>
          ))}
        </div>
      </Section>
      <Section>
        <Row gap="20px">
          <Col basis="480px" grow={3}><ConsentCard me={me ? { name: me.full_name || "" } : null} /></Col>
          <Col basis="300px" grow={2}>
            <AccountBox signedIn={!!me} />
            <div style={{ background: NAVY, borderRadius: 16, padding: "20px 22px", color: "#fff" }}>
              <Mono color={T.GOLD}>Invitation</Mono>
              <div style={{ font: `600 16px ${P}`, margin: "6px 0" }}>Join the community building ZEON</div>
              <div style={{ font: `400 13px/1.55 ${D}`, color: "rgba(255,255,255,.75)", marginBottom: 14 }}>For interns, NYSC members and early professionals: share feedback and insights, co-design products, and take a stand together.</div>
              <A href={T.WA_LINK} kind="white" size="sm">Join on WhatsApp</A>
            </div>
          </Col>
        </Row>
      </Section>
      <Section bg="#FFFFFF">
        <div id="start" />
        <Kicker>Start Customer Discovery</Kicker>
        <H2 size="28px" mb={18}>Choose how you’d like to take part</H2>
        <WaysPicker />
      </Section>
      <Section>
        <Row gap="14px">
          {[["shield", "Your data is protected", "Stored securely, access-restricted, and deleted on request."], ["users", "Reviewed by people", "Researchers check AI summaries against what you actually said."], ["chat", "Neutral questions", "No sales pitch, no leading questions — just listening."]].map(([i, a, b]) => (
            <Col key={a} basis="220px"><Card pad="18px 20px"><div style={{ marginBottom: 10 }}><Icon name={i} size={22} color={BLUE} /></div><div style={{ font: `600 14px ${P}`, color: NAVY, marginBottom: 4 }}>{a}</div><Small color={INK2} size="12.5px">{b}</Small></Card></Col>
          ))}
        </Row>
        <div style={{ marginTop: 14, font: `400 11.5px ${M}`, color: T.MUTED }}>Voice: speech is transcribed by ElevenLabs and the conversation is run by Claude (Anthropic). Recordings are not kept — only the text transcript.</div>
      </Section>
    </PublicPage>
  );
}
