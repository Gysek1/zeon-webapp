"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { Card, H3, Small, B, Note, Badge, Swatch, Panel, OptRow, ErrorText, vstyle } from "@/components/ui";
import { PayBox, PaymentStatus, type Bank } from "./PayBox";
import { postJSON } from "@/lib/useAuth";
import { colourHex } from "@/lib/data";
import * as T from "@/lib/tokens";

const { NAVY, BD, MUTED, INK2, GREEN, RED, ROW, P, D, M, naira } = T;

type Dept = { id: string; line: string; name: string; uniform_type: string; colour: string; users: number; units: number };
type Mem = { id: string; department_id: string | null; full_name: string | null; cadre: string; size: string; meas: string; fit: string; status: string };

export function DeptSummary({ title, departments, members, badge }: { title: string; departments: Dept[]; members: Mem[]; badge: string }) {
  const [open, setOpen] = useState<string[]>([]);
  const cols = "1.7fr 1.2fr .9fr .8fr 1fr";
  return (
    <Panel title={title} right={<Badge kind="grey">{badge}</Badge>}>
      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: 720 }}>
          <div style={{ display: "grid", gridTemplateColumns: cols, gap: 12, padding: "11px 20px", background: ROW, font: `500 10.5px ${M}`, letterSpacing: ".08em", color: MUTED }}>
            <span>DEPARTMENT</span><span>UNIFORM · USERS × UNITS</span><span>COLOUR</span><span>SUBMITTED</span><span>STATUS</span>
          </div>
          {departments.map((d) => {
            const mine = members.filter((m) => m.department_id === d.id);
            const sub = mine.filter((m) => m.status === "submitted").length;
            const full = sub >= d.users && d.users > 0;
            const isOpen = open.includes(d.id);
            return (
              <div key={d.id}>
                <div style={{ display: "grid", gridTemplateColumns: cols, gap: 12, alignItems: "center", padding: "13px 20px", borderBottom: "1px solid #F2F5F9", font: `400 13px ${D}`, color: NAVY }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                    {mine.length ? (
                      <button type="button" aria-label={`Show ${d.name} members`} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? open.filter((x) => x !== d.id) : [...open, d.id])}
                        style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid ${BD}`, background: "#fff", display: "grid", placeItems: "center", flex: "none" }}><Icon name={isOpen ? "minus" : "plus"} size={13} color={NAVY} /></button>
                    ) : <span style={{ width: 26, flex: "none" }} />}
                    <b style={{ fontWeight: 600 }}>{d.name}</b>
                  </div>
                  <div>{d.uniform_type} · {d.users} × {d.units}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}><Swatch color={colourHex(d.colour)} size={14} />{d.colour}</div>
                  <div><span style={{ fontWeight: 600, color: full ? GREEN : RED }}>{sub}</span><span style={{ color: MUTED }}> / {d.users}</span></div>
                  <div>{full ? <Badge kind="green">Complete</Badge> : <Badge kind="red">{Math.max(0, d.users - sub)} missing</Badge>}</div>
                </div>
                {isOpen ? (
                  <div style={{ background: ROW, padding: "4px 20px 12px 54px", borderBottom: "1px solid #F2F5F9" }}>
                    {mine.map((m) => (
                      <div key={m.id} style={{ display: "grid", gridTemplateColumns: "1.6fr 1.3fr .5fr 1.1fr .8fr", gap: 10, padding: "8px 0", borderBottom: `1px dashed ${BD}`, font: `400 12.5px ${D}`, color: INK2 }}>
                        <span style={{ fontWeight: 500, color: NAVY }}>{m.full_name || "—"}</span><span>{m.cadre}</span><span style={{ fontWeight: 600, color: NAVY }}>{m.size}</span><span style={{ font: `400 12px ${M}` }}>{m.meas}</span><span>{m.status === "submitted" ? m.fit : "Not submitted"}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
          {departments.length === 0 ? <div style={{ padding: "18px 20px", font: `400 13px ${D}`, color: MUTED }}>No departments in this line.</div> : null}
        </div>
      </div>
    </Panel>
  );
}

export function BoqCard({ orderId, boq }: { orderId: string; boq: { requested_at?: string; upload_id?: string; name?: string; uploaded_at?: string; approved_at?: string; total?: number; note?: string } }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const act = async (action: string) => { setBusy(true); setErr(""); const r = await postJSON(`/api/orders/${orderId}`, { action }); setBusy(false); if (!r.ok) setErr(r.error || "Something went wrong."); else router.refresh(); };
  const when = (s?: string) => (s ? new Date(s).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" }) : "");
  return (
    <Card pad="20px 22px" style={{ marginBottom: 16 }}>
      <H3>1 · Bill of quantities</H3>
      <Small>Request it from ZEON; it arrives within 12 hours and you’ll see it here.</Small>
      <div style={{ height: 12 }} />
      {boq.approved_at ? <Note kind="green" icon="check">Bill of quantities approved · {when(boq.approved_at)}.</Note> : null}
      {boq.total && boq.uploaded_at ? (
        <div style={{ display: "flex", alignItems: "center", gap: 10, border: `1px solid ${BD}`, borderRadius: 12, padding: 12, marginTop: boq.approved_at ? 10 : 0 }}>
          <Icon name="doc" size={22} color={T.BLUE} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ font: `600 13px ${D}`, color: NAVY }}>{boq.name || "Bill of quantities"}</div>
            <Small>Contract total {naira(boq.total)} · received {when(boq.uploaded_at)}{boq.note ? ` · ${boq.note}` : ""}</Small>
          </div>
          {boq.upload_id ? <a href={`/api/uploads/${boq.upload_id}`} target="_blank" rel="noopener noreferrer" aria-label="Download BOQ"><Icon name="download" size={18} color={T.BLUE} /></a> : null}
        </div>
      ) : null}
      {!boq.requested_at && !boq.total ? <B kind="navy" onClick={() => act("request_boq")} disabled={busy} style={{ width: "100%" }}>{busy ? <span className="zspin" /> : null} Request bill of quantities</B> : null}
      {boq.requested_at && !boq.total ? <Note kind="gold" icon="clock">Requested {when(boq.requested_at)}. ZEON will upload your bill of quantities within 12 hours — it appears here.</Note> : null}
      {boq.total && !boq.approved_at ? <div style={{ marginTop: 10 }}><B kind="navy" onClick={() => act("approve_boq")} disabled={busy} style={{ width: "100%" }}>{busy ? <span className="zspin" /> : null} Review and approve BOQ</B></div> : null}
      <ErrorText>{err}</ErrorText>
    </Card>
  );
}

export function TeamPayment({ orderId, code, lines, total, deposit, balance, confirmed, pending, approved, payments, bank, estimate }: {
  orderId: string; code: string; lines: [string, number][]; total: number; deposit: number; balance: number; confirmed: number; pending: number; approved: boolean;
  payments: { id: string; kind: string; amount: number; status: "submitted" | "confirmed" | "rejected"; note: string | null; created_at: string }[]; bank: Bank; estimate: boolean;
}) {
  const [plan, setPlan] = useState<"dep" | "full">("dep");
  const first = confirmed === 0;
  const outstanding = Math.max(0, total - confirmed);
  const when = (s: string) => new Date(s).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });
  const payopt = (k: "dep" | "full", title: string, amt: number, sub: string) => {
    const v = vstyle(plan === k, "card");
    return (
      <button key={k} type="button" aria-pressed={plan === k} onClick={() => setPlan(k)} style={{ width: "100%", textAlign: "left", border: `2px solid ${v.borderColor}`, background: v.background, borderRadius: 12, padding: "14px 16px", marginBottom: 8 }}>
        <span style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}><span style={{ font: `600 14px ${P}`, color: NAVY }}>{title}</span><span style={{ font: `600 16px ${P}`, color: NAVY }}>{naira(amt)}</span></span>
        <span style={{ display: "block", font: `400 12px/1.5 ${D}`, color: INK2, marginTop: 4 }}>{sub}</span>
      </button>
    );
  };
  return (
    <Card pad="20px 22px" style={{ marginBottom: 16 }}>
      <H3>2 · Payment summary</H3>
      {estimate ? <Small>Estimate from your setup at MEMACH contract rates. Your bill of quantities sets the final amount.</Small> : null}
      <div style={{ margin: "10px 0 12px" }}>
        {lines.map(([a, b]) => <div key={a} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "8px 0", borderBottom: "1px solid #F2F5F9", font: `400 12.5px ${D}`, color: INK2 }}><span>{a}</span><span style={{ fontWeight: 500, color: NAVY, whiteSpace: "nowrap" }}>{naira(b)}</span></div>)}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "14px 0" }}><span style={{ font: `600 14px ${P}` }}>{estimate ? "Estimated total" : "Contract total"}</span><span style={{ font: `600 24px ${P}`, color: NAVY }}>{naira(total)}</span></div>
      {payments.map((p) => <div key={p.id} style={{ marginBottom: 8 }}><PaymentStatus status={p.status} amount={p.amount} kind={p.kind} note={p.note} when={when(p.created_at)} /></div>)}
      {pending > 0 ? null : outstanding <= 0 && total > 0 ? <Note kind="green" icon="check">Paid in full — nothing left to pay.</Note> : first ? (
        <>
          {payopt("dep", "70% deposit", deposit, `Starts production. Balance ${naira(balance)} due before dispatch.`)}
          {payopt("full", "Pay 100% now", total, "Includes a free branded accessory per wearer.")}
          <div style={{ height: 6 }} />
          <PayBox orderId={orderId} kind={plan === "dep" ? "deposit" : "full"} amount={plan === "dep" ? deposit : total} label={plan === "dep" ? "Send deposit receipt" : "Send full payment receipt"} bank={bank} reference={code}
            disabled={!approved} disabledText="Approve the BOQ to pay" />
        </>
      ) : (
        <PayBox orderId={orderId} kind="balance" amount={outstanding} label="Send balance receipt" bank={bank} reference={code} />
      )}
    </Card>
  );
}
