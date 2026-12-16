import Link from "next/link";
import { DashShell } from "@/components/Dash";
import { DashTitle, Grid, Kpi, Panel, Badge, A, Card, H3, Small, Row, Col, Note } from "@/components/ui";
import { PaymentActions, BoqUpload, RepDecision } from "@/components/staff/StaffActions";
import { requireStaff } from "@/lib/auth";
import { staffNav } from "@/lib/nav";
import { admin } from "@/lib/supabase/admin";
import { teamEstimate, teamPayable, fmtDate, statusLabel, type Order, type Member, type Payment, type Department } from "@/lib/orders";
import { stagesFor } from "@/lib/data";
import * as T from "@/lib/tokens";

export const metadata = { title: "ZEON staff — orders & payments" };
const { NAVY, GREEN, RED, GOLD_T, BLUE, MUTED, ROW, P, D, M, naira } = T;

export default async function Staff({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const me = await requireStaff();
  const { f = "all" } = await searchParams;
  const db = admin();
  const [{ data: o }, { data: mm }, { data: pp }, { data: dd }, { data: owners }] = await Promise.all([
    db.from("orders").select("*").neq("status", "cancelled").order("created_at", { ascending: false }).limit(300),
    db.from("members").select("id,order_id,status,paid,amount,full_name,user_id"),
    db.from("payments").select("*").order("created_at", { ascending: false }).limit(500),
    db.from("departments").select("*"),
    db.from("profiles").select("id,full_name,phone,email"),
  ]);
  const orders = (o || []) as Order[], members = (mm || []) as Member[], pays = (pp || []) as Payment[], deps = (dd || []) as Department[];
  const who = Object.fromEntries(((owners || []) as { id: string; full_name: string; phone: string; email: string }[]).map((x) => [x.id, x]));
  const byOrder = <X extends { order_id: string }>(xs: X[], id: string) => xs.filter((x) => x.order_id === id);
  const confirmed = pays.filter((p) => p.status === "confirmed");
  const received = confirmed.reduce((s, p) => s + Number(p.amount), 0);
  const month = new Date(); month.setDate(1);
  const booked = orders.filter((x) => new Date(x.created_at) >= month).reduce((s, x) => s + (x.kind === "team" ? Number(x.boq?.total || 0) : byOrder(members, x.id).reduce((a, m) => a + Number(m.amount || 0), 0)), 0);
  const outstanding = orders.filter((x) => x.kind === "team" && x.boq?.total).reduce((s, x) => s + teamPayable(x, byOrder(pays, x.id)).outstanding, 0);
  const boqOpen = orders.filter((x) => x.kind === "team" && x.boq?.requested_at && !x.boq?.total);
  const toConfirm = pays.filter((p) => p.status === "submitted");
  const reps = orders.filter((x) => x.kind === "group" && x.rep_status === "proposed");
  const show = orders.filter((x) => f === "all" || (f === "admin" && x.kind === "team") || (f === "indiv" && x.kind === "group") || (f === "single" && x.kind === "solo"));
  const cols = "1.7fr 1.2fr .9fr 1.2fr .9fr 1.2fr .7fr";
  const placement = (x: Order) => {
    const ms = byOrder(members, x.id);
    const target = x.kind === "team" ? byOrder(deps, x.id).filter((d) => d.line === "main").reduce((s, d) => s + d.users, 0) || x.headcount : x.headcount;
    const n = x.kind === "group" ? ms.filter((m) => m.status === "submitted").length : x.kind === "team" ? ms.filter((m) => m.status === "submitted").length : ms.length;
    return <span style={{ color: n >= target ? GREEN : RED, fontWeight: 600 }}>{n >= target ? "Complete ✓" : `${n} / ${target}`}</span>;
  };
  const payBadge = (x: Order) => {
    if (x.kind === "team") return <Badge kind={x.payment_status === "paid" ? "green" : x.payment_status === "deposit_paid" ? "blue" : byOrder(toConfirm, x.id).length ? "gold" : "grey"}>{x.payment_status === "paid" ? "Paid" : x.payment_status === "deposit_paid" ? "Deposit paid" : byOrder(toConfirm, x.id).length ? "Receipt to check" : "Unpaid"}</Badge>;
    const ms = byOrder(members, x.id); const p = ms.filter((m) => m.paid).length;
    return <Badge kind={p && p === ms.length ? "green" : p ? "blue" : "grey"}>{x.kind === "solo" ? (p ? "Paid" : "Unpaid") : `${p} paid`}</Badge>;
  };
  const sec = (t: string) => <div style={{ padding: "10px 20px 6px", font: `500 10.5px ${M}`, letterSpacing: ".1em", color: NAVY, background: "#EEF2F8" }}>{t}</div>;
  const row = (x: Order) => (
    <Link key={x.id} href={`/orders/${x.id}`} style={{ display: "grid", gridTemplateColumns: cols, gap: 12, alignItems: "center", padding: "12px 20px", borderBottom: "1px solid #F2F5F9", font: `400 13px ${D}`, color: NAVY }}>
      <b style={{ fontWeight: 600 }}>{x.kind === "solo" ? who[x.owner_id]?.full_name || x.title : x.title}</b><span style={{ font: `400 11.5px ${M}`, color: MUTED }}>{x.code}</span>
      <span>{placement(x)}</span><span>{payBadge(x)}</span>
      <span>{x.kind === "team" ? (x.boq?.approved_at ? <Badge kind="green">Approved</Badge> : x.boq?.total ? <Badge kind="blue">Sent</Badge> : x.boq?.requested_at ? <Badge kind="gold">Requested</Badge> : <span style={{ color: MUTED }}>—</span>) : <span style={{ color: MUTED }}>n/a</span>}</span>
      <span>{x.status === "in_production" ? stagesFor(x.kind)[Math.min(x.stage + 1, stagesFor(x.kind).length - 1)] : statusLabel[x.status]}</span><span style={{ color: BLUE, font: `600 12px ${D}` }}>Open</span>
    </Link>
  );
  const wk: Record<string, number> = {};
  for (const p of confirmed) { const d = new Date(p.reviewed_at || p.created_at); const k = `${d.getUTCDate()}/${d.getUTCMonth() + 1}`; wk[k] = (wk[k] || 0) + Number(p.amount); }
  const weeks = Object.entries(wk).slice(-6);
  const max = Math.max(1, ...weeks.map(([, v]) => v));
  return (
    <DashShell items={staffNav} active="Orders & payments" name={me.full_name || "ZEON staff"} org="ZEON · Staff">
      <DashTitle title="Orders & payments" sub="Every order and payment — and representatives’ remuneration requests — categorised by type." right={<A href="/staff/production">Production board</A>} />
      <Grid minw="190px" gap="14px" style={{ marginBottom: 22 }}>
        <Kpi label="Booked this month" value={naira(booked)} sub={`${orders.filter((x) => ["collecting", "review", "awaiting_payment", "in_production"].includes(x.status)).length} active orders`} />
        <Kpi label="Received" value={naira(received)} color={GREEN} sub="confirmed transfers" />
        <Kpi label="Outstanding balances" value={naira(outstanding)} color={RED} sub="held before dispatch" />
        <Kpi label="To act on" value={String(toConfirm.length + boqOpen.length + reps.length)} color={GOLD_T} sub={`${toConfirm.length} receipts · ${boqOpen.length} BOQs · ${reps.length} reps`} />
      </Grid>
      <Row gap="18px">
        <Col basis="560px" grow={3}>
          <Panel title="All orders & payments" right={<div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{[["all", "All"], ["admin", "Admin team orders"], ["indiv", "Individualised orders"], ["single", "Individual customers"]].map(([k, l]) => <A key={k} href={`/staff?f=${k}`} kind={f === k ? "navy" : "ghost"} size="xs">{l}</A>)}</div>}>
            <div style={{ overflowX: "auto" }}><div style={{ minWidth: 860 }}>
              <div style={{ display: "grid", gridTemplateColumns: cols, gap: 12, padding: "11px 20px", background: ROW, font: `500 10.5px ${M}`, letterSpacing: ".08em", color: MUTED }}><span>ORDER</span><span>ORDER ID</span><span>PLACEMENT</span><span>PAYMENT</span><span>BOQ</span><span>STAGE</span><span /></div>
              {(f === "all" || f === "admin") && show.some((x) => x.kind === "team") ? <>{sec("ADMIN TEAM ORDERS · ONE INVOICE, 70% DEPOSIT")}{show.filter((x) => x.kind === "team").map(row)}</> : null}
              {(f === "all" || f === "indiv") && show.some((x) => x.kind === "group") ? <>{sec("INDIVIDUALISED TEAM ORDERS · EACH MEMBER PAYS")}{show.filter((x) => x.kind === "group").map(row)}</> : null}
              {(f === "all" || f === "single") && show.some((x) => x.kind === "solo") ? <>{sec("INDIVIDUAL CUSTOMERS")}{show.filter((x) => x.kind === "solo").map(row)}</> : null}
              {show.length === 0 ? <div style={{ padding: "18px 20px", font: `400 13px ${D}`, color: MUTED }}>No orders yet.</div> : null}
            </div></div>
          </Panel>
          <div style={{ height: 16 }} />
          <Panel title="Representative remuneration requests" right={<Badge kind={reps.length ? "gold" : "grey"}>{reps.length} awaiting</Badge>}>
            {reps.length ? reps.map((x) => (
              <div key={x.id} style={{ padding: "14px 20px", borderBottom: "1px solid #F2F5F9" }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10 }}>
                  <div style={{ minWidth: 0 }}><div style={{ font: `600 13.5px ${D}`, color: NAVY }}>{who[x.owner_id]?.full_name || "Rep"} · suggests {x.rep_pct}%</div><Small>{x.title} · {x.code} · {x.headcount} members · est. {naira(x.headcount * 26400 * (Number(x.rep_pct) || 0) / 100)} to the rep</Small></div>
                  <Badge kind="gold">Awaiting call</Badge>
                </div>
                <RepDecision orderId={x.id} pct={Number(x.rep_pct) || 5} phone={who[x.owner_id]?.phone} />
              </div>
            )) : <div style={{ padding: "16px 20px" }}><Small>No requests waiting.</Small></div>}
          </Panel>
          <div style={{ height: 16 }} />
          <Panel title="Analytics">
            <div style={{ padding: "16px 20px" }}>
              <Small>Confirmed payments by day (₦)</Small>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 140, marginTop: 14 }}>
                {weeks.length ? weeks.map(([l, v]) => (
                  <div key={l} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, minWidth: 0 }}>
                    <span style={{ font: `600 11px ${D}`, color: NAVY }}>{v >= 1e6 ? `${(v / 1e6).toFixed(1)}m` : `${Math.round(v / 1000)}k`}</span><div style={{ width: "100%", maxWidth: 46, height: Math.max(4, (v / max) * 96), background: BLUE, borderRadius: "6px 6px 0 0" }} /><span style={{ font: `400 11px ${D}`, color: MUTED }}>{l}</span>
                  </div>
                )) : <Small>No confirmed payments yet.</Small>}
              </div>
            </div>
          </Panel>
        </Col>
        <Col basis="320px" grow={1}>
          <Card pad="18px 20px" style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}><H3>Receipts to confirm</H3><Badge kind={toConfirm.length ? "gold" : "grey"}>{toConfirm.length}</Badge></div>
            <Small>Check each transfer in the bank app, then confirm. Confirming unlocks production and notifies the customer.</Small>
            {toConfirm.map((p) => { const x = orders.find((y) => y.id === p.order_id); const m = members.find((y) => y.id === p.member_id); return (
              <div key={p.id} style={{ padding: "12px 0", borderBottom: "1px solid #F2F5F9" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}><div style={{ font: `600 13px ${D}`, color: NAVY }}>{m?.full_name || who[p.payer_id || ""]?.full_name || "Payer"}</div><b style={{ font: `600 13px ${P}`, color: GREEN }}>{naira(Number(p.amount))}</b></div>
                <Small>{x?.title} · {p.kind === "deposit" ? "70% deposit" : p.kind === "balance" ? "Balance" : "Full"} · ref {p.reference || x?.code} · {fmtDate(p.created_at, true)}</Small>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", margin: "8px 0" }}>{p.proof_upload_id ? <A href={`/api/uploads/${p.proof_upload_id}`} kind="text" size="xs">View receipt</A> : null}</div>
                <PaymentActions id={p.id} />
              </div>
            ); })}
            {toConfirm.length === 0 ? <div style={{ marginTop: 10 }}><Note kind="green" icon="check">All receipts checked.</Note></div> : null}
          </Card>
          <Card pad="18px 20px" style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}><H3>Bill of quantities requests</H3><Badge kind={boqOpen.length ? "gold" : "grey"}>{boqOpen.length} open</Badge></div>
            <Small>Send within 12 hours of the request.</Small>
            {boqOpen.map((x) => { const h = Math.max(0, 12 - Math.floor((Date.now() - new Date(x.boq.requested_at!).getTime()) / 3.6e6)); return (
              <div key={x.id} style={{ padding: "12px 0", borderBottom: "1px solid #F2F5F9" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><Link href={`/orders/${x.id}/review`} style={{ font: `600 13px ${D}`, color: NAVY }}>{x.title}</Link><Badge kind={h ? "gold" : "red"}>{h ? `${h} h left` : "Overdue"}</Badge></div>
                <Small>{x.code} · requested {fmtDate(x.boq.requested_at, true)} · estimate {naira(teamEstimate(byOrder(deps, x.id), x.accessories).total)}</Small>
                <BoqUpload orderId={x.id} estimate={teamEstimate(byOrder(deps, x.id), x.accessories).total} />
              </div>
            ); })}
            {boqOpen.length === 0 ? <div style={{ marginTop: 10 }}><Small>No open requests.</Small></div> : null}
          </Card>
          <Card pad="18px 20px">
            <H3>Payments today</H3>
            {confirmed.filter((p) => new Date(p.reviewed_at || p.created_at).toDateString() === new Date().toDateString()).slice(0, 10).map((p) => (
              <div key={p.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "9px 0", borderBottom: "1px solid #F2F5F9" }}><div><div style={{ font: `500 12.5px ${D}`, color: NAVY }}>{members.find((m) => m.id === p.member_id)?.full_name || orders.find((x) => x.id === p.order_id)?.title}</div><Small>Bank transfer · {fmtDate(p.reviewed_at, true)}</Small></div><b style={{ font: `600 13px ${D}`, color: GREEN }}>+{naira(Number(p.amount))}</b></div>
            ))}
            {confirmed.filter((p) => new Date(p.reviewed_at || p.created_at).toDateString() === new Date().toDateString()).length === 0 ? <Small>None yet today.</Small> : null}
          </Card>
        </Col>
      </Row>
    </DashShell>
  );
}
