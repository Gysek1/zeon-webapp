"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { Card, H1, H3, Para, Small, Tag, OptRow, TextArea, B, A, Note, Row, Col, Field, Mono, ErrorText, vstyle } from "@/components/ui";
import { postJSON } from "@/lib/useAuth";
import * as T from "@/lib/tokens";

const { NAVY, GREEN, GREEN_S, MUTED, INK2, ROW, P, D } = T;
type Insights = { themes?: { tag: string; point: string }[]; summary?: string; quotes?: string[]; tags?: string[] };

export function VohComplete({ id, signedIn }: { id: string; signedIn: boolean }) {
  const [token, setToken] = useState("");
  const [ins, setIns] = useState<Insights | null>(null);
  const [msgs, setMsgs] = useState<{ role: string; content: string }[]>([]);
  const [name, setName] = useState("");
  const [points, setPoints] = useState(0);
  const [mins, setMins] = useState(0);
  const [loading, setLoading] = useState(true);
  const [right, setRight] = useState("yes");
  const [note, setNote] = useState("");
  const [fbSent, setFbSent] = useState(false);
  const [intv, setIntv] = useState("kit");
  const [rn, setRn] = useState(""); const [rp, setRp] = useState(""); const [mine, setMine] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let t = "";
    try { t = sessionStorage.getItem(`zeon_voh_${id}`) || localStorage.getItem(`zeon_voh_${id}`) || ""; } catch { /* ignore */ }
    setToken(t);
    (async () => {
      const f = await postJSON<{ insights: Insights; points: number; duration: number }>("/api/voh/finish", { id, token: t });
      if (f.ok) { setIns(f.insights || {}); setPoints(f.points || 0); }
      const tr = await postJSON<{ messages: { role: string; content: string }[]; session: { insights: Insights; duration_sec: number; participant: { name: string } } }>("/api/voh/transcript", { id, token: t });
      if (tr.ok) { setMsgs(tr.messages); setName(tr.session.participant?.name || ""); setMins(Math.round((tr.session.duration_sec || 0) / 60)); if (!f.ok) setIns(tr.session.insights || {}); }
      if (!f.ok && !tr.ok) setErr("We couldn’t open this conversation on this device.");
      setLoading(false);
    })();
  }, [id]);

  const req = async (kind: string, message: string, contact: string, extra: Record<string, string> = {}) => {
    setErr("");
    const r = await postJSON("/api/requests", { kind, message, contact, ...extra });
    if (r.ok) setSent(kind); else setErr(r.error || "Couldn’t send.");
  };
  const download = () => {
    const txt = msgs.map((m) => `${m.role === "assistant" ? "ZEON AI" : "You"}: ${m.content}`).join("\n\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" })); a.download = "voice-of-healthcare-transcript.txt"; a.click();
  };
  const opt = (k: string, t: string, s: string) => { const v = vstyle(intv === k, "card"); return <button key={k} type="button" aria-pressed={intv === k} onClick={() => setIntv(k)} style={{ display: "block", width: "100%", textAlign: "left", background: v.background, border: `2px solid ${v.borderColor}`, borderRadius: 12, padding: "12px 14px", marginBottom: 8 }}><span style={{ display: "block", font: `600 13.5px ${P}`, color: NAVY }}>{t}</span><span style={{ display: "block", font: `400 12px/1.5 ${D}`, color: MUTED, marginTop: 2 }}>{s}</span></button>; };
  const themes = ins?.themes || [];
  return (
    <>
      <section className="zsec" style={{ background: "#FFFFFF", padding: "44px clamp(20px,4vw,48px)", borderBottom: `1px solid ${T.BD}` }}>
        <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ width: 60, height: 60, borderRadius: 999, background: GREEN_S, display: "grid", placeItems: "center" }}><Icon name="check" size={28} color={GREEN} sw={3} /></span>
          <div><H1 size="40px" mb={6}>Thank you{name ? `, ${name.split(" ")[0]}` : ""}.</H1><Para size="15.5px">Your voice is now part of how ZEON designs scrubs, pricing and community for Nigerian healthcare workers.</Para></div>
        </div>
      </section>
      <section className="zsec" style={{ padding: "30px clamp(20px,4vw,48px) 100px" }}>
        <ErrorText>{err}</ErrorText>
        <Row gap="20px">
          <Col basis="480px" grow={3}>
            <Card pad="24px 26px">
              <H3 size="17px">What we heard</H3>
              <Small>A summary of your conversation — check that we got it right.</Small>
              <div style={{ margin: "14px 0" }}>
                {loading ? <Small>Writing your summary…</Small> : themes.length ? themes.map((t, i) => (
                  <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: 12, padding: "11px 0", borderBottom: "1px solid #F2F5F9" }}><span style={{ flex: "0 0 130px" }}><Tag kind="blue">{t.tag}</Tag></span><div style={{ flex: "1 1 240px", font: `400 13.5px/1.55 ${D}`, color: NAVY }}>{t.point}</div></div>
                )) : <Small>{msgs.filter((m) => m.role === "user").length < 2 ? "The conversation was too short to summarise." : "Your summary will appear here shortly — the research team will also review it."}</Small>}
              </div>
              {ins?.summary ? <p style={{ font: `400 13.5px/1.65 ${D}`, color: INK2, margin: "0 0 14px" }}>{ins.summary}</p> : null}
              <div style={{ font: `500 12.5px ${D}`, color: INK2, marginBottom: 8 }}>Did we get this right?</div>
              <OptRow value={right} onChange={setRight} options={[["yes", "Yes, that’s right"], ["edit", "Something’s missing"]]} />
              {right === "edit" ? <div style={{ marginTop: 12 }}><TextArea label="Tell us what to add or correct" id="corr" value={note} onChange={setNote} rows={3} /></div> : null}
              <div style={{ marginTop: 12 }}>{fbSent ? <Note kind="green" icon="check">Thanks — saved with your conversation.</Note> : <B kind="ghost" size="sm" onClick={async () => { const r = await postJSON("/api/voh/feedback", { id, token, right, note }); if (r.ok) setFbSent(true); }}>Save</B>}</div>
            </Card>
          </Col>
          <Col basis="320px" grow={2}>
            <div style={{ background: NAVY, borderRadius: 16, padding: "20px 22px", color: "#fff", marginBottom: 16 }}>
              <Mono color={T.GOLD}>Thank you</Mono>
              <div style={{ font: `600 34px ${P}`, color: T.GOLD, margin: "6px 0 2px" }}>{signedIn ? `+${points || 200}` : "+200"}</div>
              <div style={{ font: `400 12.5px ${D}`, color: "rgba(255,255,255,.75)", marginBottom: 14 }}>{signedIn ? "ZEON Points — redeem on your next order." : "ZEON Points are added when you take part signed in."}</div>
              <A href={T.WA_LINK} kind="white" size="sm">Join the ZEON community</A>
            </div>
            <Card pad="22px 24px" style={{ marginBottom: 16 }}>
              <H3>Would you like to interview someone else?</H3>
              <Small>Another healthcare worker whose experience might be different from yours — interview them yourself, or send them to ZEON’s AI researcher.</Small>
              <div style={{ height: 12 }} />
              {opt("kit", "Yes — I’ll interview a colleague", "Get the interviewer kit: the discovery script, consent statement and how to send your notes. +300 points per completed interview.")}
              {opt("ai", "Invite them to talk with ZEON AI", "We send them a link; the AI researcher leads the conversation.")}
              {opt("later", "Not now", "You can do this later from your dashboard.")}
              {intv === "kit" ? (sent === "interviewer_kit" ? <Note kind="green" icon="check">Kit on its way to your WhatsApp. Record consent first, follow the script, then send your notes.</Note>
                : <><Field label="Your WhatsApp number" id="mine" type="tel" value={mine} onChange={setMine} /><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}><A href="/voh/script" kind="ghost" size="sm">Open the script</A><B kind="wa" size="sm" onClick={() => req("interviewer_kit", "Interviewer kit after conversation", mine)}>Send me the kit on WhatsApp</B></div></>) : null}
              {intv === "ai" ? (sent === "invite_colleague" ? <Note kind="green" icon="check">Invitation noted — ZEON will send them the link.</Note>
                : <><Row gap="12px"><Col basis="160px"><Field label="Their name" id="rn" value={rn} onChange={setRn} /></Col><Col basis="160px"><Field label="Phone or WhatsApp" id="rp" type="tel" value={rp} onChange={setRp} /></Col></Row>
                  <B kind="navy" size="sm" onClick={() => req("invite_colleague", `Invite ${rn} to Voice of Healthcare`, rp, { name: rn })}>Send them an invitation</B></>) : null}
            </Card>
            <Card pad="20px 22px">
              <H3>Your transcript</H3>
              <Small>{mins ? `${mins} minutes · ` : ""}only you and the research team can see it.</Small>
              <div style={{ background: ROW, borderRadius: 12, padding: "12px 14px", margin: "12px 0", font: `400 12.5px/1.6 ${D}`, color: INK2, maxHeight: showAll ? 420 : 140, overflowY: "auto" }}>
                {msgs.slice(0, showAll ? undefined : 4).map((m, i) => <div key={i} style={{ marginBottom: 6 }}><b>{m.role === "assistant" ? "ZEON AI" : "You"}:</b> {m.content}</div>)}
                {msgs.length === 0 && !loading ? "No transcript on this device." : null}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {msgs.length > 4 ? <B kind="ghost" size="sm" onClick={() => setShowAll(!showAll)}>{showAll ? "Show less" : "Read full transcript"}</B> : null}
                {msgs.length ? <B kind="ghost" size="sm" onClick={download}><Icon name="download" size={15} /> Download</B> : null}
                {signedIn ? <A href="/me" size="sm">Go to my dashboard</A> : <A href="/account?next=/me" size="sm">Create a ZEON account</A>}
              </div>
            </Card>
          </Col>
        </Row>
        <div style={{ marginTop: 18 }}><Link href="/voh" style={{ font: `600 13px ${D}` }}>← Back to Voice of Healthcare</Link></div>
      </section>
    </>
  );
}
