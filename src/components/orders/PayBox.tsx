"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Field, B, Note, ErrorText, Small } from "@/components/ui";
import { uploadFile } from "@/lib/upload";
import { postJSON } from "@/lib/useAuth";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, BD, INK2, MUTED, P, D, M, naira } = T;
export type Bank = { bank: string; name: string; number: string };

export function BankDetails({ bank, reference }: { bank: Bank; reference: string }) {
  const row = (a: string, b: string, mono = false) => (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "7px 0", borderBottom: "1px solid #EEF1F6", font: `400 12.5px ${D}`, color: INK2 }}>
      <span>{a}</span><b style={{ font: `600 13px ${mono ? M : D}`, color: NAVY, textAlign: "right" }}>{b}</b>
    </div>
  );
  return (
    <div style={{ border: `1px solid ${BD}`, borderRadius: 12, padding: "10px 14px", background: T.ROW, margin: "10px 0" }}>
      {row("Bank", bank.bank || "Shown on your invoice")}
      {row("Account name", bank.name || "ZEON Healthcare Apparels")}
      {row("Account number", bank.number || "Ask ZEON on WhatsApp", true)}
      {row("Reference", reference, true)}
    </div>
  );
}

/** Bank transfer: pay, then upload the receipt. ZEON staff confirm it. */
export function PayBox({ orderId, memberId, kind, amount, label, bank, reference, disabled, disabledText }: {
  orderId: string; memberId?: string | null; kind: "deposit" | "full" | "balance"; amount: number; label: string; bank: Bank; reference: string; disabled?: boolean; disabledText?: string;
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [ref, setRef] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const submit = async () => {
    setErr("");
    if (!file) { setErr("Attach your transfer receipt or a screenshot of the transfer."); return; }
    setBusy(true);
    try {
      const up = await uploadFile(file, "payment_proof", orderId, memberId || null);
      const r = await postJSON("/api/payments", { order_id: orderId, member_id: memberId || null, kind, reference: ref, upload_id: up.id });
      if (!r.ok) throw new Error(r.error || "Couldn’t send the payment.");
      router.refresh();
    } catch (e) { setErr((e as Error).message); setBusy(false); }
  };
  if (disabled) return <div style={{ font: `600 13.5px ${D}`, color: MUTED, background: T.SOFT, borderRadius: 999, padding: 13, textAlign: "center" }}>{disabledText || "Not ready to pay yet"}</div>;
  return (
    <div>
      <div style={{ font: `500 12px ${D}`, color: INK2, marginBottom: 2 }}>1 · Transfer <b style={{ color: NAVY }}>{naira(amount)}</b> to ZEON</div>
      <BankDetails bank={bank} reference={reference} />
      <div style={{ font: `500 12px ${D}`, color: INK2, margin: "12px 0 8px" }}>2 · Upload your receipt</div>
      <input ref={input} type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <button type="button" onClick={() => input.current?.click()} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, border: `1px dashed ${file ? BLUE : "#9DBEFB"}`, background: "#F5F8FF", borderRadius: 12, padding: "12px 14px", textAlign: "left" }}>
        <Icon name={file ? "check" : "upload"} size={18} color={BLUE} />
        <span style={{ minWidth: 0, flex: 1 }}>
          <span style={{ display: "block", font: `600 13px ${D}`, color: NAVY, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{file ? file.name : "Choose receipt or screenshot"}</span>
          <span style={{ display: "block", font: `400 11.5px ${D}`, color: MUTED }}>Photo or PDF · up to 25 MB</span>
        </span>
      </button>
      <div style={{ height: 10 }} />
      <Field label="Transfer reference or sender name (optional)" id={`ref-${kind}`} value={ref} onChange={setRef} placeholder="e.g. TRF/2611/0042 or Mercy Osagie" mb={10} />
      <ErrorText>{err}</ErrorText>
      <B onClick={submit} disabled={busy} style={{ width: "100%" }}>{busy ? <span className="zspin" /> : null} {label}</B>
      <div style={{ marginTop: 8 }}><Small>ZEON confirms your transfer, usually within a few working hours, and you’ll see it here.</Small></div>
    </div>
  );
}

export function PaymentStatus({ status, amount, kind, note, when }: { status: "submitted" | "confirmed" | "rejected"; amount: number; kind: string; note?: string | null; when: string }) {
  if (status === "confirmed") return <Note kind="green" icon="check"><b>{kind === "deposit" ? "70% deposit" : kind === "balance" ? "Balance" : "Payment"} confirmed · {naira(amount)}</b> · {when}</Note>;
  if (status === "rejected") return <Note kind="red" icon="x"><b>Payment not confirmed.</b> {note || "Please check the transfer and upload the receipt again."}</Note>;
  return <Note kind="gold" icon="clock"><b>Receipt received · {naira(amount)}.</b> ZEON is confirming your transfer ({when}).</Note>;
}

export const DEP_LABEL = (k: string) => (k === "deposit" ? "70% deposit" : k === "balance" ? "30% balance" : "Full payment");
export { P };
