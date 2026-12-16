"use client";
import { useState } from "react";
import { Icon } from "./Icon";
import { Card, H3, Small, TextArea, Field, B, Note, OptRow, ErrorText, Row, Col, vstyle } from "./ui";
import { postJSON } from "@/lib/useAuth";
import * as T from "@/lib/tokens";

const { NAVY, D } = T;

const Scale = ({ value, onChange, n = 5 }: { value: string; onChange: (v: string) => void; n?: number }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
    {Array.from({ length: n === 5 ? 5 : 11 }, (_, i) => String(n === 5 ? i + 1 : i)).map((k) => {
      const v = vstyle(value === k, "blue");
      return <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)} style={{ font: `500 12.5px ${D}`, padding: "7px 0", width: 40, borderRadius: 9, background: v.background, color: v.color, border: `1px solid ${v.borderColor}`, minHeight: 38 }}>{k}</button>;
    })}
  </div>
);

export function ReviewForms({ orderId, wearer, dept, code }: { orderId: string | null; wearer: string; dept: string; code: string }) {
  const [stars, setStars] = useState(4);
  const [rev, setRev] = useState("");
  const [revDone, setRevDone] = useState(false);
  const [a, setA] = useState<Record<string, string>>({ fit: "yes", tf: "4", trf: "4", comf: "4", namec: "yes", sat: "4", nps: "9", defect: "", improve: "" });
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const q = (lab: string, ctl: React.ReactNode) => <div style={{ padding: "14px 0", borderBottom: "1px solid #F2F5F9" }}><div style={{ font: `500 13px ${D}`, color: NAVY, marginBottom: 9 }}>{lab}</div>{ctl}</div>;
  const set = (k: string) => (v: string) => setA({ ...a, [k]: v });
  return (
    <>
      <Card pad="22px 24px" style={{ marginBottom: 16 }}>
        <H3 size="16px">Drop a review</H3>
        <Small>Shown on ZEON’s product page after a quick check.</Small>
        <div style={{ display: "flex", gap: 6, margin: "14px 0" }}>
          {[1, 2, 3, 4, 5].map((i) => { const v = vstyle(i <= stars, "blue"); return <button key={i} type="button" aria-label={`${i} stars`} aria-pressed={i === stars} onClick={() => setStars(i)} style={{ width: 44, height: 44, borderRadius: 10, border: `1px solid ${v.borderColor}`, background: v.background, color: v.color, display: "grid", placeItems: "center" }}><Icon name="star" size={20} /></button>; })}
        </div>
        <TextArea label="Your review" id="rev" value={rev} onChange={setRev} rows={3} placeholder="e.g. Sharp fit and the pockets hold everything. The navy hasn’t faded after six washes." />
        {revDone ? <Note kind="green" icon="check">Thank you — your review is in.</Note> : <B kind="navy" size="sm" onClick={async () => { setErr(""); const r = await postJSON("/api/reviews", { kind: "review", order_id: orderId, rating: stars, body: rev }); if (r.ok) setRevDone(true); else setErr(r.error || "Couldn’t post."); }}>Post review</B>}
      </Card>
      <Card pad="22px 24px">
        <H3 size="16px">Fit &amp; quality feedback</H3>
        <Small>About 2 minutes · +50 ZEON Points</Small>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 18, margin: "14px 0 4px" }}>
          {[["Wearer", wearer], ["Department", dept || "—"], ["Order", code || "—"]].map(([x, y]) => <div key={x}><div style={{ font: `400 11.5px ${D}`, color: T.MUTED }}>{x}</div><div style={{ font: `600 13.5px ${D}`, color: NAVY }}>{y}</div></div>)}
        </div>
        {q("Does the scrub fit well?", <OptRow value={a.fit} onChange={set("fit")} variant="blue" options={[["yes", "Yes"], ["tight", "Slightly tight"], ["loose", "Slightly loose"], ["no", "No"]]} />)}
        <Row gap="18px"><Col basis="220px">{q("Top fit (1–5)", <Scale value={a.tf} onChange={set("tf")} />)}</Col><Col basis="220px">{q("Trouser fit (1–5)", <Scale value={a.trf} onChange={set("trf")} />)}</Col></Row>
        <Row gap="18px"><Col basis="220px">{q("Fabric comfort during a shift (1–5)", <Scale value={a.comf} onChange={set("comf")} />)}</Col><Col basis="220px">{q("Is your name / department correct?", <OptRow value={a.namec} onChange={set("namec")} variant="blue" options={[["yes", "Yes"], ["no", "No"]]} />)}</Col></Row>
        <div style={{ paddingTop: 14 }}><Field label="Any defects? (stitching, embroidery, colour)" id="defect" value={a.defect} onChange={set("defect")} placeholder="Describe what you noticed" /></div>
        <Row gap="18px"><Col basis="220px">{q("Overall satisfaction (1–5)", <Scale value={a.sat} onChange={set("sat")} />)}</Col><Col basis="300px">{q("How likely are you to recommend ZEON? (0–10)", <Scale value={a.nps} onChange={set("nps")} n={10} />)}</Col></Row>
        <div style={{ paddingTop: 14 }}><TextArea label="Anything we should improve?" id="improve" value={a.improve} onChange={set("improve")} rows={2} /></div>
        <ErrorText>{err}</ErrorText>
        {done ? <Note kind="green" icon="check">{done}</Note> : <B onClick={async () => { setErr(""); const r = await postJSON<{ points: number }>("/api/reviews", { kind: "feedback", order_id: orderId, rating: Number(a.sat), answers: a }); if (r.ok) setDone(r.points ? "Thank you — 50 ZEON Points added. Your feedback goes to production and to your team’s fit report." : "Thank you — your feedback goes to production and to your team’s fit report."); else setErr(r.error || "Couldn’t send."); }}>Submit feedback</B>}
      </Card>
    </>
  );
}
