"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { Card, H2, H3, Small, Checkbox, Field, B, A, Badge, Row, Col, OptRow, Note, ErrorText, Kicker, Select, vstyle } from "@/components/ui";
import { CADRE_GROUPS, CAREER_STAGES } from "@/lib/data";
import { postJSON } from "@/lib/useAuth";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, BLUE_S, MUTED, GREEN, P, D } = T;
export const CONSENT_KEY = "zeon_voh_consent";
export type Consent = { c1: boolean; c2: boolean; c3: boolean; c4: boolean; signature: string; participant: { name: string; cadre: string; stage: string; institution: string } };

export function readConsent(): Consent | null { try { const v = sessionStorage.getItem(CONSENT_KEY); return v ? JSON.parse(v) : null; } catch { return null; } }

export function ConsentCard({ me, onSigned }: { me: { name: string } | null; onSigned?: (c: Consent) => void }) {
  const [c, setC] = useState({ c1: false, c2: false, c3: false, c4: false });
  const [sig, setSig] = useState(me?.name || "");
  const [cadre, setCadre] = useState("nurse"); const [stage, setStage] = useState("jun"); const [inst, setInst] = useState("");
  const [signed, setSigned] = useState<string | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { const x = readConsent(); if (x) { setC({ c1: x.c1, c2: x.c2, c3: x.c3, c4: x.c4 }); setSig(x.signature); setCadre(x.participant.cadre); setStage(x.participant.stage); setInst(x.participant.institution); setSigned("on this device"); } }, []);
  const sign = () => {
    setErr("");
    if (!c.c1 || !c.c2 || !c.c3) { setErr("Please tick the first three statements."); return; }
    if (sig.trim().length < 3) { setErr("Type your full name to sign."); return; }
    const x: Consent = { ...c, signature: sig.trim(), participant: { name: sig.trim(), cadre, stage, institution: inst } };
    try { sessionStorage.setItem(CONSENT_KEY, JSON.stringify(x)); } catch { /* ignore */ }
    setSigned(new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }));
    onSigned?.(x);
    window.dispatchEvent(new Event("zeon:consent"));
  };
  return (
    <Card pad="24px 26px">
      <div id="consent" />
      <H3 size="17px">Research consent</H3>
      <Small>Please read and tick each statement. You can stop at any time.</Small>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, margin: "16px 0" }}>
        <Checkbox id="cons-c1" on={c.c1} onChange={(v) => setC({ ...c, c1: v })}>I understand I’ll be talking with ZEON’s AI research assistant, not a human interviewer (unless I choose a field agent).</Checkbox>
        <Checkbox id="cons-c2" on={c.c2} onChange={(v) => setC({ ...c, c2: v })}>My answers are stored securely, only the research team can read them, and any quote used is anonymised.</Checkbox>
        <Checkbox id="cons-c3" on={c.c3} onChange={(v) => setC({ ...c, c3: v })}>I can skip any question, pause, or stop the conversation at any time.</Checkbox>
        <Checkbox id="cons-c4" on={c.c4} onChange={(v) => setC({ ...c, c4: v })}>ZEON may contact me about the community and future research. (Optional)</Checkbox>
      </div>
      <Row gap="12px">
        <Col basis="200px"><Select label="Your cadre" id="vcadre" value={cadre} onChange={setCadre} groups={CADRE_GROUPS} /></Col>
        <Col basis="200px"><Select label="Career stage" id="vstage" value={stage} onChange={setStage} options={CAREER_STAGES} /></Col>
      </Row>
      <Field label="Where you work (optional)" id="vinst" value={inst} onChange={setInst} placeholder="e.g. UBTH, Benin City" />
      <Row gap="12px" align="flex-end">
        <Col basis="240px"><Field label="Type your full name to sign" id="sig" value={sig} onChange={setSig} mb={0} /></Col>
        <div style={{ flex: "none", paddingTop: 20 }}>{signed ? <Badge kind="green"><Icon name="check" size={13} color={GREEN} sw={3} /> Signed · {signed}</Badge> : <B kind="navy" onClick={sign}>Sign consent</B>}</div>
      </Row>
      <ErrorText>{err}</ErrorText>
    </Card>
  );
}

export function AccountBox({ signedIn }: { signedIn: boolean }) {
  const [v, setV] = useState("login");
  if (signedIn) return <Card pad="20px 22px" style={{ marginBottom: 16 }}><H3>You’re signed in</H3><Small>Your conversation links to your ZEON profile, and you earn 200 ZEON Points when you finish.</Small></Card>;
  return (
    <Card pad="20px 22px" style={{ marginBottom: 16 }}>
      <H3>Have an account?</H3>
      <Small>Your answers link to your ZEON profile so you don’t repeat yourself — and you earn 200 ZEON Points.</Small>
      <div style={{ margin: "12px 0" }}><OptRow value={v} onChange={setV} options={[["login", "Log in"], ["create", "Create account"], ["guest", "Continue as guest"]]} /></div>
      {v === "login" ? <A href="/signin?next=/voh" kind="ghost" size="sm">Log in</A> : v === "create" ? <A href="/account?next=/voh" kind="ghost" size="sm">Create account</A> : <Small>Guest answers are still anonymised.</Small>}
    </Card>
  );
}

const WAYS: [string, string, string, string, boolean][] = [
  ["ai", "Conversation with ZEON AI", "“Voice of Healthcare” — speak or type, at your pace", "mic", true],
  ["agent", "Talk to a field agent", "Assisted, in person or by phone", "users", false],
  ["online", "Online questionnaire", "Delivered to you by email or WhatsApp", "doc", false],
  ["physical", "Physical questionnaire", "Delivered to your workplace", "map", false],
  ["colleague", "Interview a colleague", "Download the script and get trained", "chat", false],
];

export function WaysPicker() {
  const router = useRouter();
  const [way, setWay] = useState("ai");
  const [signed, setSigned] = useState(false);
  const [contact, setContact] = useState(""); const [addr, setAddr] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { const f = () => setSigned(!!readConsent()); f(); window.addEventListener("zeon:consent", f); return () => window.removeEventListener("zeon:consent", f); }, []);
  const req = async (kind: string, message: string, extra: Record<string, string> = {}) => {
    setErr("");
    const r = await postJSON("/api/requests", { kind, contact, message, way, ...extra });
    if (r.ok) setSent(way); else setErr(r.error || "Couldn’t send.");
  };
  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12, marginBottom: 16 }}>
        {WAYS.map(([k, t, s, ic, rec]) => {
          const v = vstyle(way === k, "card");
          return (
            <button key={k} type="button" aria-pressed={way === k} onClick={() => { setWay(k); setSent(null); }} style={{ position: "relative", textAlign: "left", background: v.background, border: `2px solid ${v.borderColor}`, borderRadius: 16, padding: 18 }}>
              <span style={{ width: 42, height: 42, borderRadius: 11, background: BLUE_S, display: "grid", placeItems: "center", marginBottom: 12 }}><Icon name={ic} size={21} color={BLUE} /></span>
              <span style={{ display: "block", font: `600 14.5px ${P}`, color: NAVY, paddingRight: rec ? 80 : 0 }}>{t}</span>
              <span style={{ display: "block", font: `400 12.5px/1.45 ${D}`, color: MUTED, marginTop: 4 }}>{s}</span>
              {rec ? <span style={{ position: "absolute", top: 14, right: 14 }}><Badge kind="blue">Recommended</Badge></span> : null}
            </button>
          );
        })}
      </div>
      <Card pad="22px 24px">
        {way === "ai" ? (
          <Row align="center">
            <Col basis="360px" grow={2}><H3 size="17px">Voice of Healthcare</H3><p style={{ font: `400 13.5px/1.65 ${D}`, color: T.INK2, margin: 0 }}>A live voice conversation with ZEON’s AI research assistant, built on our discovery script. It asks one question at a time and follows up on what you say. Switch to typing whenever you like.</p></Col>
            <div style={{ flex: "none" }}>
              {signed ? <B size="lg" onClick={() => router.push("/voh/live")}><Icon name="mic" size={17} color="#fff" /> Start the conversation</B>
                : <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}><A href="#consent" kind="ghost" size="sm">Sign consent now</A><span style={{ font: `500 12.5px ${D}`, color: MUTED, background: T.SOFT, padding: "8px 12px", borderRadius: 999 }}>Sign the consent form first</span></div>}
            </div>
          </Row>
        ) : way === "agent" ? (
          <><H3>Talk to a field agent</H3><Small>A trained ZEON agent meets you at work or calls you.</Small>
            {sent ? <div style={{ marginTop: 12 }}><Note kind="green" icon="check">Request sent. A ZEON field agent will contact you to pick a time.</Note></div> : <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-end", marginTop: 12 }}><div style={{ flex: "1 1 240px" }}><Field label="Your WhatsApp number" id="ag" type="tel" value={contact} onChange={setContact} mb={0} /></div><B kind="navy" onClick={() => req("field_agent", "Field agent interview request")}>Request a field agent</B><A href={T.WA_LINK} kind="wa">Book on WhatsApp</A></div>}</>
        ) : way === "online" ? (
          <><H3>Online questionnaire</H3><Small>About 15 minutes. We’ll send the link to your email or WhatsApp.</Small>
            {sent ? <div style={{ marginTop: 12 }}><Note kind="green" icon="check">Got it — the questionnaire link is on its way.</Note></div> : <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-end", marginTop: 12 }}><div style={{ flex: "1 1 240px" }}><Field label="Email or WhatsApp number" id="on" value={contact} onChange={setContact} mb={0} /></div><B kind="navy" onClick={() => req("questionnaire", "Online questionnaire", { channel: "online" })}>Send it to me</B></div>}</>
        ) : way === "physical" ? (
          <><H3>Physical questionnaire delivered to you</H3>
            {sent ? <Note kind="green" icon="truck">A ZEON field agent will deliver and collect it within 5 working days.</Note> : <><Field label="Work address" id="addr" value={addr} onChange={setAddr} placeholder="e.g. Department of Medicine, UBTH, Benin City" /><Field label="Phone or WhatsApp" id="ph" type="tel" value={contact} onChange={setContact} /><B kind="navy" onClick={() => req("questionnaire", "Physical questionnaire delivery", { channel: "physical", address: addr })}>Request delivery</B></>}</>
        ) : (
          <><H3>Interview a colleague</H3><Small>Use ZEON’s interview script and run the conversation yourself — +300 ZEON Points per completed interview.</Small>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}><A href="/voh/script" kind="navy"><Icon name="doc" size={16} color="#fff" /> Open the interview script</A>
              {sent ? <Note kind="green" icon="check">We’ll WhatsApp you the interviewer kit and a short training.</Note> : <B kind="ghost" onClick={() => req("interviewer_kit", "Interviewer kit request")}><Icon name="video" size={16} /> Request the 10-minute training</B>}</div>
            {sent ? null : <div style={{ maxWidth: 360, marginTop: 12 }}><Field label="Your WhatsApp number (for the kit)" id="kit" type="tel" value={contact} onChange={setContact} mb={0} /></div>}</>
        )}
        <ErrorText>{err}</ErrorText>
      </Card>
    </>
  );
}

export function SignedInNote() { return <Link href="/me">My dashboard</Link>; }
export { Kicker, H2 };
