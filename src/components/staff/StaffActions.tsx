"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { B, Field, TextArea, OptRow, Note, ErrorText, Checkbox, Small } from "@/components/ui";
import { uploadFile } from "@/lib/upload";
import { postJSON } from "@/lib/useAuth";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, BD, MUTED, D } = T;
const staff = (data: Record<string, unknown>) => postJSON("/api/staff", data);

function useAct() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const run = async (data: Record<string, unknown>) => { setBusy(true); setErr(""); const r = await staff(data); setBusy(false); if (!r.ok) setErr(r.error || "Failed."); else router.refresh(); return r.ok; };
  return { busy, err, run };
}

export function PaymentActions({ id }: { id: string }) {
  const { busy, err, run } = useAct();
  const [why, setWhy] = useState("");
  const [rej, setRej] = useState(false);
  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        <B size="xs" disabled={busy} onClick={() => run({ action: "confirm_payment", payment_id: id })}><Icon name="check" size={13} color="#fff" sw={3} /> Confirm</B>
        <B kind="ghost" size="xs" disabled={busy} onClick={() => setRej(!rej)}>Not received</B>
      </div>
      {rej ? <div style={{ marginTop: 8 }}><Field label="Reason shown to the payer" id={`why-${id}`} value={why} onChange={setWhy} placeholder="e.g. No transfer found with this reference" mb={6} /><B kind="danger" size="xs" disabled={busy} onClick={() => run({ action: "reject_payment", payment_id: id, note: why })}>Mark as not received</B></div> : null}
      <ErrorText>{err}</ErrorText>
    </div>
  );
}

export function BoqUpload({ orderId, estimate }: { orderId: string; estimate: number }) {
  const { busy, err, run } = useAct();
  const [file, setFile] = useState<File | null>(null);
  const [total, setTotal] = useState(String(estimate || ""));
  const [note, setNote] = useState("");
  const [upErr, setUpErr] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const send = async () => {
    setUpErr("");
    let upload_id = "";
    if (file) { try { const u = await uploadFile(file, "boq", null); upload_id = u.id; } catch (e) { setUpErr((e as Error).message); return; } }
    await run({ action: "upload_boq", order_id: orderId, upload_id, total: Number(total.replace(/[^\d]/g, "")), note });
  };
  return (
    <div>
      <input ref={input} type="file" accept="application/pdf,.xlsx,.xls,.csv" style={{ display: "none" }} onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <button type="button" onClick={() => input.current?.click()} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, border: `1px dashed #9DBEFB`, background: "#F5F8FF", borderRadius: 12, padding: "12px 14px", textAlign: "left", margin: "10px 0" }}>
        <Icon name={file ? "check" : "upload"} size={18} color={BLUE} /><span style={{ font: `600 13px ${D}`, color: NAVY }}>{file ? file.name : "Upload the BOQ (PDF or Excel)"}</span>
      </button>
      <Field label="Contract total incl. VAT (₦)" id={`tot-${orderId}`} value={total} onChange={setTotal} inputMode="numeric" />
      <Field label="Note to the admin (optional)" id={`note-${orderId}`} value={note} onChange={setNote} />
      <ErrorText>{upErr || err}</ErrorText>
      <B kind="navy" size="sm" disabled={busy} onClick={send} style={{ width: "100%" }}>{busy ? <span className="zspin" /> : null} Send BOQ to the admin</B>
    </div>
  );
}

export function RepDecision({ orderId, pct, phone }: { orderId: string; pct: number; phone?: string | null }) {
  const { busy, err, run } = useAct();
  const [p, setP] = useState(String(pct || 5));
  const wa = (phone || "").replace(/[^\d]/g, "").replace(/^0/, "234");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginTop: 10 }}>
      {wa.length >= 10 ? <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 6, font: `600 12px ${D}`, color: "#fff", background: T.WA_GREEN, borderRadius: 999, padding: "7px 12px" }}><Icon name="phone" size={14} color="#fff" /> Call rep</a> : null}
      <span style={{ font: `500 12px ${D}`, color: T.INK2 }}>Agreed %:</span>
      <OptRow value={p} onChange={setP} fs="11.5px" pad="5px 10px" options={[["3", "3%"], ["5", "5%"], ["7", "7%"], ["10", "10%"]]} />
      <B kind="navy" size="xs" disabled={busy} onClick={() => run({ action: "rep_decision", order_id: orderId, decision: "approved", pct: Number(p) })}>Approve</B>
      <B kind="ghost" size="xs" disabled={busy} onClick={() => run({ action: "rep_decision", order_id: orderId, decision: "declined" })}>Decline</B>
      <ErrorText>{err}</ErrorText>
    </div>
  );
}

export function StageControl({ orderId, stages, stage, kind }: { orderId: string; stages: string[]; stage: number; kind: string }) {
  const { busy, err, run } = useAct();
  const [delay, setDelay] = useState(false);
  const [reason, setReason] = useState("");
  const [eta, setEta] = useState("");
  const [note, setNote] = useState("");
  const next = stage + 1;
  return (
    <div>
      {stages.map((s, i) => (
        <div key={s} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: "1px solid #F2F5F9" }}>
          {i <= stage ? <Icon name="check" size={18} color={T.GREEN_B} sw={3} /> : i === next ? <Icon name="spark" size={18} color={BLUE} /> : <span style={{ width: 18, height: 18, borderRadius: 999, border: `2px solid ${T.FBD}`, display: "inline-block" }} />}
          <span style={{ flex: 1, font: `500 13px ${D}`, color: i <= next ? NAVY : MUTED }}>{s}{i === next ? " (next)" : ""}</span>
          {i === next ? <B kind="navy" size="xs" disabled={busy} onClick={() => run({ action: "set_stage", order_id: orderId, stage: next, note: note || `${s} complete.`, eta })}>Mark complete</B> : null}
        </div>
      ))}
      {kind === "group" && stage < 2 ? <div style={{ marginTop: 12 }}><Note kind="gold" icon="users">Release the team when every member has paid, or on the deadline for those who have.</Note><div style={{ marginTop: 8 }}><B size="sm" disabled={busy} onClick={() => run({ action: "release_team", order_id: orderId })}>Release team now</B></div></div> : null}
      <div style={{ marginTop: 14 }}><Field label="Update note (optional, shown to customers)" id={`n-${orderId}`} value={note} onChange={setNote} placeholder="e.g. 61 of 138 core garments sewn" />
        <Field label="ETA (optional)" id={`eta-${orderId}`} type="date" value={eta} onChange={setEta} /></div>
      <div style={{ border: `1px solid ${BD}`, borderRadius: 12, padding: 14, marginTop: 6 }}>
        <Checkbox id={`d-${orderId}`} on={delay} onChange={setDelay}>Log a delay or order error instead</Checkbox>
        {delay ? <div style={{ marginTop: 10 }}>
          <TextArea label="Reason (shown to customers)" id={`r-${orderId}`} value={reason} onChange={setReason} rows={2} />
          <Field label="New ETA" id={`ne-${orderId}`} type="date" value={eta} onChange={setEta} />
          <B kind="primary" size="sm" disabled={busy} onClick={() => run({ action: "set_stage", order_id: orderId, stage, delayed: true, note: reason, eta })}>Send explanation</B>
        </div> : null}
      </div>
      <ErrorText>{err}</ErrorText>
      <div style={{ marginTop: 8 }}><Small>Every update shows on the customer’s tracker and in Kemi’s stage notifications.</Small></div>
    </div>
  );
}

export function RequestStatus({ id, status, designer }: { id: string; status: string; designer?: boolean }) {
  const { busy, run } = useAct();
  const opts: [string, string][] = designer ? [["new", "New"], ["contacted", "Contacted"], ["proof_sent", "Proof sent"], ["done", "Done"]] : [["new", "New"], ["in_progress", "In progress"], ["done", "Done"]];
  return <OptRow value={status} onChange={(v) => { if (!busy) run({ action: designer ? "designer_status" : "request_status", id, status: v }); }} fs="11.5px" pad="5px 10px" options={opts} />;
}

export function VohReviewed({ id, reviewed }: { id: string; reviewed: boolean }) {
  const { busy, run } = useAct();
  return <Checkbox id={`rev-${id}`} on={reviewed} onChange={(v) => { if (v && !busy) run({ action: "voh_review", id }); }}>Human review: the AI summary matches the transcript.</Checkbox>;
}

export function StaffJoin() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  return (
    <form onSubmit={async (e) => { e.preventDefault(); setErr(""); const r = await postJSON("/api/staff/join", { code }); if (r.ok) { router.push("/staff"); router.refresh(); } else setErr(r.error || "That code isn’t right."); }}>
      <Field label="ZEON staff code" id="scode" type="password" value={code} onChange={setCode} hint="Ask the founder for the private staff code." />
      <ErrorText>{err}</ErrorText>
      <B type="submit" kind="navy">Join the ZEON staff dashboard</B>
    </form>
  );
}
