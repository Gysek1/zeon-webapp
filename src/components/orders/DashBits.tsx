"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Card, H3, Small, Badge, B, A, Note, Switch, OptRow, ErrorText, IconTile, vstyle } from "@/components/ui";
import { useOrigin } from "@/components/Share";
import { uploadFile } from "@/lib/upload";
import { postJSON } from "@/lib/useAuth";
import { VOL_ROLES, PRICE_SETS } from "@/lib/data";
import * as T from "@/lib/tokens";

const { NAVY, BD, MUTED, INK2, ROW, P, D, M, naira } = T;

export function RemindPanel({ orderId, admin, invitePath, title, deadline, submitted, started, notOpened, autoReminders }: {
  orderId: string; admin: boolean; invitePath: string; title: string; deadline?: string | null; submitted: number; started: number; notOpened: number; autoReminders: boolean;
}) {
  const origin = useOrigin();
  const [auto, setAuto] = useState(autoReminders);
  const [listName, setListName] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const msg = `Hello team, please add your uniform details${admin ? " and measurements" : ", design and payment"} for ${title}${deadline ? " before " + deadline : ""}: ${origin}${invitePath}`;
  const toggle = async (v: boolean) => { setAuto(v); await postJSON(`/api/orders/${orderId}`, { action: "extras", extras: { auto_reminders: v } }); };
  const upload = async (f?: File) => {
    if (!f) return;
    try {
      const u = await uploadFile(f, "staff_list", orderId);
      await postJSON("/api/requests", { kind: "staff_list", order_id: orderId, upload_id: u.id, message: `Staff list uploaded: ${u.name}` });
      setListName(u.name);
    } catch (e) { setErr((e as Error).message); }
  };
  const rows: [string, string, string, React.ReactNode][] = [
    ["chat", "Post a reminder in your WhatsApp group", `Reaches everyone — including the ${notOpened} people who haven’t opened the link yet. Opens WhatsApp with the message and link ready; you pick the group.`, <A key="a" href={"https://wa.me/?text=" + encodeURIComponent(msg)} kind="wa" size="sm">Share to WhatsApp</A>],
    ["bell", "Automatic reminders to people who started", `ZEON only has numbers for the ${started} people who opened the link and entered their WhatsApp number but haven’t finished. ZEON sends them a WhatsApp reminder every 48 hours.`, <Switch key="s" on={auto} onChange={toggle} label="On" />],
  ];
  if (admin) rows.push(["upload", "Optional: upload your staff list", "Names and phone numbers from HR let ZEON remind named staff who haven’t opened the link. Only upload staff who agreed to be contacted about uniforms.",
    <B key="u" kind="ghost" size="sm" onClick={() => file.current?.click()}><Icon name="upload" size={15} /> Upload CSV / Excel</B>]);
  return (
    <Card pad="20px 22px">
      <input ref={file} type="file" accept=".csv,.xlsx,.xls,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" style={{ display: "none" }} onChange={(e) => upload(e.target.files?.[0])} />
      <H3 size="16px">Remind your team</H3>
      <Small>There is no list of numbers until people open the link, so the group post does most of the work.</Small>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "12px 0 4px" }}>
        <Badge kind="green">{submitted} submitted</Badge><Badge kind="gold">{started} started, not finished</Badge><Badge kind="grey">{notOpened} not opened the link</Badge>
      </div>
      {rows.map(([ic, a, b, c]) => (
        <div key={a} style={{ display: "flex", flexWrap: "wrap", gap: "12px 16px", alignItems: "center", padding: "14px 0", borderBottom: "1px solid #F2F5F9" }}>
          <IconTile name={ic} />
          <div style={{ flex: "1 1 260px", minWidth: 0 }}><div style={{ font: `600 13.5px ${P}`, color: NAVY }}>{a}</div><div style={{ font: `400 12px/1.5 ${D}`, color: MUTED, marginTop: 2 }}>{b}</div></div>
          <div style={{ flex: "none" }}>{c}</div>
        </div>
      ))}
      {listName ? <div style={{ marginTop: 12 }}><Note kind="green" icon="check">{listName} uploaded. ZEON matches names to departments and reminds staff who haven’t opened the link.</Note></div> : null}
      <ErrorText>{err}</ErrorText>
    </Card>
  );
}

export function PartnershipCard({ orderId, uploadId, uploadName }: { orderId: string; uploadId?: string | null; uploadName?: string | null }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const up = async (f?: File) => {
    if (!f) return;
    setBusy(true); setErr("");
    try {
      const u = await uploadFile(f, "partnership", orderId);
      await postJSON(`/api/orders/${orderId}`, { action: "extras", extras: { partnership_upload_id: u.id } });
      router.refresh();
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };
  return (
    <Card pad="18px 20px" style={{ marginBottom: 16 }}>
      <input ref={file} type="file" accept="application/pdf,image/*" style={{ display: "none" }} onChange={(e) => up(e.target.files?.[0])} />
      <H3>Partnership document</H3>
      <Small>ZEON uniform partnership agreement — to be signed by the institution. Ask ZEON for the agreement, sign it, then upload the signed copy.</Small>
      <div style={{ display: "flex", alignItems: "center", gap: 10, border: `1px solid ${BD}`, borderRadius: 12, padding: 12, margin: "12px 0" }}>
        <Icon name="doc" size={20} color={T.BLUE} />
        <div style={{ flex: 1, minWidth: 0, font: `600 12.5px ${D}`, color: NAVY, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {uploadId ? <a href={`/api/uploads/${uploadId}`} target="_blank" rel="noopener noreferrer">{uploadName || "Signed agreement"}</a> : "ZEON Partnership Agreement.pdf"}
        </div>
        {uploadId ? <Badge kind="green">Signed</Badge> : <Badge kind="gold">Awaiting signature</Badge>}
      </div>
      {uploadId ? null : <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <A href={`${T.WA_LINK}`} kind="ghost" size="sm" style={{ width: "100%" }}>Ask ZEON for the agreement</A>
        <B kind="navy" size="sm" onClick={() => file.current?.click()} disabled={busy} style={{ width: "100%" }}>{busy ? <span className="zspin" /> : null} Sign and upload</B>
      </div>}
      <ErrorText>{err}</ErrorText>
    </Card>
  );
}

export function DocumentaryCard({ orderId, requested }: { orderId: string; requested: boolean }) {
  const [done, setDone] = useState(requested);
  return (
    <Card pad="18px 20px" style={{ marginBottom: 16 }}>
      <H3>Request an institution documentary</H3>
      <Small>ZEON’s content team films your staff and story — e.g. “The Heart of Care”.</Small>
      <div style={{ marginTop: 12 }}>
        {done ? <Note kind="green" icon="check">Request sent to ZEON Content &amp; Storytelling. The team will contact you within 2 working days.</Note>
          : <B kind="gold" size="sm" style={{ width: "100%" }} onClick={async () => { const r = await postJSON(`/api/orders/${orderId}`, { action: "extras", extras: { documentary_requested_at: new Date().toISOString() } }); if (r.ok) setDone(true); }}>Request documentary</B>}
      </div>
    </Card>
  );
}

export function RemunerationCard({ orderId, headcount, pct: initialPct, status }: { orderId: string; headcount: number; pct: number | null; status: string }) {
  const router = useRouter();
  const [on, setOn] = useState(status !== "none" || !!initialPct);
  const [pct, setPct] = useState(String(initialPct || 5));
  const [busy, setBusy] = useState(false);
  const base = PRICE_SETS[0].per;
  const p = on ? parseInt(pct, 10) : 0;
  const submit = async () => { setBusy(true); const r = await postJSON(`/api/orders/${orderId}`, { action: "rep_pct", pct: p }); setBusy(false); if (r.ok) router.refresh(); };
  return (
    <Card pad="18px 20px" style={{ marginBottom: 16 }}>
      <H3>Representative remuneration</H3>
      <Small>Suggest a percentage. It goes to the ZEON staff dashboard for approval — a ZEON team member will call you to agree what is fair and feasible for your team.</Small>
      <div style={{ height: 12 }} />
      {status === "approved" ? <Note kind="green" icon="check"><b>Approved by ZEON — {initialPct}%.</b> The agreed percentage is added to members’ prices; you’re paid after the team order is released.</Note>
        : status === "declined" ? <Note kind="red" icon="x">ZEON didn’t approve remuneration on this order. Members see the original price.</Note> : (
          <>
            <Switch on={on} onChange={setOn} label="Suggest remuneration" />
            {on ? <div style={{ marginTop: 12 }}><OptRow value={pct} onChange={setPct} options={[["3", "3%"], ["5", "5%"], ["7", "7%"], ["10", "10%"]]} /></div> : null}
            <div style={{ background: ROW, borderRadius: 12, padding: "12px 14px", margin: "12px 0", font: `400 12.5px/1.6 ${D}`, color: INK2 }}>
              Members would see <b style={{ color: NAVY }}>{naira(base * (1 + p / 100))}</b> per standard set<br />
              {p ? `${p}% suggested — added to each member’s price once ZEON approves` : "No remuneration — members see the original price"}<br />
              Your estimate on this order: <b style={{ color: NAVY }}>{naira(headcount * base * p / 100)}</b>
            </div>
            {status === "proposed" ? <Note kind="gold" icon="phone"><b>Awaiting ZEON approval ({initialPct}%).</b> Expect a call from ZEON within 2 working days to agree the percentage.</Note>
              : <B kind="navy" size="sm" onClick={submit} disabled={busy} style={{ width: "100%" }}>{busy ? <span className="zspin" /> : null} Submit to ZEON for approval</B>}
          </>
        )}
    </Card>
  );
}

export function VolunteerRoles() {
  const [role, setRole] = useState(VOL_ROLES[0].key);
  const [sent, setSent] = useState<string[]>([]);
  const r = VOL_ROLES.find((x) => x.key === role)!;
  const li = (xs: string[]) => xs.map((x) => <li key={x} style={{ display: "flex", gap: 8, font: `400 12.5px/1.5 ${D}`, color: "rgba(255,255,255,.85)", padding: "3px 0" }}><Icon name="check" size={14} color={T.GOLD} sw={2.5} /><span>{x}</span></li>);
  return (
    <div style={{ background: NAVY, borderRadius: 16, padding: "20px 22px", color: "#fff" }}>
      <div style={{ font: `500 10.5px ${M}`, letterSpacing: ".1em", color: T.GOLD }}>ZEON COMMUNITY</div>
      <div style={{ font: `600 15px ${P}`, margin: "6px 0" }}>Volunteer for a position at ZEON</div>
      <div style={{ font: `400 12.5px/1.5 ${D}`, color: "rgba(255,255,255,.72)", marginBottom: 12 }}>Open a role to read its responsibilities and deliverables, then request to join.</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {VOL_ROLES.map((x) => { const v = vstyle(role === x.key, "dark"); return <button key={x.key} type="button" aria-pressed={role === x.key} onClick={() => setRole(x.key)} style={{ font: `500 12px ${D}`, padding: "8px 12px", borderRadius: 10, background: v.background, color: v.color, border: `1px solid ${v.borderColor}` }}>{x.name}</button>; })}
      </div>
      <div style={{ marginTop: 14, border: "1px solid rgba(255,255,255,.14)", borderRadius: 12, padding: 14 }}>
        <div style={{ font: `600 14px ${P}`, color: "#fff" }}>{r.name}</div>
        <div style={{ font: `400 12px ${D}`, color: "rgba(255,255,255,.6)", margin: "2px 0 10px" }}>{r.team} · {r.time}</div>
        <div style={{ font: `500 10px ${M}`, letterSpacing: ".1em", color: "rgba(255,255,255,.55)" }}>ROLE &amp; RESPONSIBILITIES</div>
        <ul style={{ listStyle: "none", padding: 0, margin: "6px 0 10px" }}>{li(r.resp)}</ul>
        <div style={{ font: `500 10px ${M}`, letterSpacing: ".1em", color: "rgba(255,255,255,.55)" }}>DELIVERABLES</div>
        <ul style={{ listStyle: "none", padding: 0, margin: "6px 0 12px" }}>{li(r.deliv)}</ul>
        {sent.includes(r.key) ? <div style={{ font: `500 12.5px ${D}`, color: T.GOLD }}>Request sent — the ZEON team will contact you this week.</div>
          : <B kind="white" size="sm" onClick={async () => { const x = await postJSON("/api/requests", { kind: "volunteer", role: r.name, message: `Volunteer request: ${r.name}` }); if (x.ok) setSent([...sent, r.key]); }}>Request to join as {r.name.split(" —")[0]}</B>}
      </div>
    </div>
  );
}
