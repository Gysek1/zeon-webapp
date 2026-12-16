import Link from "next/link";
import { DashShell } from "@/components/Dash";
import { DashTitle, Grid, Kpi, Panel, Card, H3, Small, Badge, A, Row, Col, Bar, Note, Table, Swatch, Mono } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { StageBar, ResearchBanner } from "@/components/Pricing";
import { VohShare, InviteLink } from "@/components/Share";
import { RemindPanel, PartnershipCard, DocumentaryCard, RemunerationCard, VolunteerRoles } from "@/components/orders/DashBits";
import { ownerOrder } from "@/lib/guards";
import { ownerNav } from "@/lib/nav";
import { admin } from "@/lib/supabase/admin";
import { teamPayable, fmtDate, statusLabel, kindLabel, type Order, type Member } from "@/lib/orders";
import { stagesFor, colourHex, INSTITUTION_LABEL } from "@/lib/data";
import { firstName } from "@/lib/auth";
import * as T from "@/lib/tokens";

export const metadata = { title: "Dashboard" };
const { NAVY, BLUE, GREEN, RED, AMBER, GREEN_B, GOLD_T, MUTED, INK2, ROW, P, D, M, naira } = T;

const greet = () => { const h = new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Africa/Lagos" }); const n = parseInt(h, 10); return n < 12 ? "Good morning" : n < 17 ? "Good afternoon" : "Good evening"; };

export default async function OrderDash({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { me, full, staff } = await ownerOrder(id, `/orders/${id}`);
  const { order, departments, members, payments, updates, uploads } = full;
  const st = stagesFor(order.kind);
  const last = updates[updates.length - 1];
  const started = members.filter((m) => m.status !== "submitted").length;
  const submitted = members.filter((m) => m.status === "submitted").length;
  const name = me.full_name || "there";
  const nav = ownerNav(order);
  const shell = (title: string, children: React.ReactNode) => (
    <DashShell items={nav} active="Home" name={staff ? `${name} (ZEON staff)` : name} org={`${order.title} · ${order.kind === "team" ? "Admin" : "Team rep"}`} points={me.points}>{children}</DashShell>
  );
  const prod = (
    <Panel title="Production status" right={<A href={`/orders/${id}/tracker`} kind="text" size="xs">Open tracker</A>}>
      <div style={{ padding: "18px 20px" }}><StageBar stages={st} done={order.stage + 1} now={order.stage + 1 < st.length ? order.stage + 1 : undefined} small /></div>
      <div style={{ padding: "0 20px 18px" }}>{last ? <Note kind={last.delayed ? "gold" : "blue"} icon={last.delayed ? "clock" : "bell"}>{last.note || st[last.stage]}{last.eta ? ` New ETA: ${fmtDate(last.eta)}.` : ""}</Note> : <Small>The tracker goes live when {order.kind === "team" ? "your deposit is confirmed" : "your team is released"}.</Small>}</div>
    </Panel>
  );

  if (order.kind === "team") {
    const pay = teamPayable(order, payments);
    const staffTotal = departments.filter((d) => d.line === "main").reduce((s, d) => s + d.users, 0) || order.headcount;
    const notOpened = Math.max(0, staffTotal - members.length);
    const missingDepts = departments.filter((d) => d.line === "main").map((d) => {
      const mine = members.filter((m) => m.department_id === d.id);
      const done = mine.filter((m) => m.status === "submitted").length;
      const startedNames = mine.filter((m) => m.status !== "submitted").map((m) => (m.full_name || "").split(" ").slice(0, 2).join(" "));
      return { d, done, startedNames, never: Math.max(0, d.users - mine.length) };
    }).filter((x) => x.done < x.d.users);
    const sub = `${Math.max(0, staffTotal - submitted)} member${staffTotal - submitted === 1 ? "" : "s"} still to submit measurements${pay.total && pay.outstanding ? `, and ${naira(pay.outstanding)} is still to pay` : ""}.`;
    const partnership = uploads.find((u) => u.id === (order.extras as Record<string, string>)?.partnership_upload_id);
    const trkCols = "1.5fr 1.6fr .7fr .7fr";
    return shell("admin", (
      <>
        <DashTitle title={`${greet()}, ${firstName(name)}`} sub={sub} right={<><A href={`/orders/${id}/review`}>Order review &amp; payment</A><A href="/orders/new?type=admin" kind="ghost">New order</A></>} />
        <Grid minw="190px" gap="14px" style={{ marginBottom: 22 }}>
          <Kpi label="Profiles · measurements" value={<>{members.length} · {submitted}<span style={{ font: `400 14px ${D}`, color: MUTED }}> / {staffTotal}</span></>} sub={`${Math.max(0, staffTotal - submitted)} still to submit measurements`} />
          <Kpi label="Paid so far" value={pay.confirmed ? naira(pay.confirmed) : "₦0"} color={GREEN} sub={order.payment_status === "paid" ? "Paid in full" : order.payment_status === "deposit_paid" ? "70% deposit confirmed" : pay.pending ? "Receipt with ZEON" : "No payment yet"} />
          <Kpi label="Balance before dispatch" value={pay.total ? naira(pay.outstanding) : "—"} color={RED} sub={pay.total ? "From your bill of quantities" : "After ZEON sends your BOQ"} />
          <Kpi label="Production" value={order.status === "in_production" || order.stage > 0 ? st[Math.min(order.stage + 1, st.length - 1)] : statusLabel[order.status]} color={BLUE} sub={order.eta ? `ETA ${fmtDate(order.eta)}` : "ETA 6 weeks from deposit"} />
        </Grid>
        <Row gap="18px">
          <Col basis="520px" grow={3}>
            <Card pad="20px 22px" style={{ marginBottom: 16 }}>
              <H3>Team member invite link</H3>
              <Small>Members create a profile, then submit measurements. Their answers fill your tracker below.</Small>
              <InviteLink path={`/t/${order.code}`} waText={`Hello team, please add your uniform details and measurements for ${order.title}:`} />
            </Card>
            <Panel title="Live response tracker · profiles and measurements" right={<A href={`/orders/${id}/review`} kind="text" size="xs">Order details</A>}>
              <div style={{ overflowX: "auto" }}><div style={{ minWidth: 560 }}>
                <div style={{ display: "grid", gridTemplateColumns: trkCols, gap: 14, padding: "11px 20px", background: ROW, font: `500 10.5px ${M}`, letterSpacing: ".08em", color: MUTED }}><span>DEPARTMENT</span><span>MEASUREMENTS</span><span style={{ textAlign: "right" }}>PROFILES</span><span style={{ textAlign: "right" }}>MEASURED</span></div>
                {departments.map((d) => {
                  const mine = members.filter((m) => m.department_id === d.id); const done = mine.filter((m) => m.status === "submitted").length; const pct = d.users ? Math.round((done * 100) / d.users) : 0;
                  return (
                    <div key={d.id} style={{ display: "grid", gridTemplateColumns: trkCols, gap: 14, alignItems: "center", padding: "10px 20px", borderBottom: "1px solid #F2F5F9", font: `400 13px ${D}`, color: NAVY }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}><Swatch color={colourHex(d.colour)} size={12} /><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.name}{d.line === "ankara" ? " (Ankara)" : ""}</span></span>
                      <Bar pct={Math.max(pct, 2)} color={pct >= 100 ? GREEN_B : AMBER} />
                      <span style={{ textAlign: "right", color: mine.length >= d.users ? NAVY : RED }}>{mine.length} / {d.users}</span>
                      <span style={{ textAlign: "right", fontWeight: 600, color: pct >= 100 ? GREEN : RED }}>{done} / {d.users}</span>
                    </div>
                  );
                })}
                <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 20px", font: `600 13px ${D}`, color: NAVY }}><span>All departments</span><span>{members.length} profiles · {submitted} measurements of {staffTotal}</span></div>
              </div></div>
            </Panel>
            <div style={{ height: 16 }} />
            {prod}
            <div style={{ height: 16 }} />
            <Panel title="Payment status & invoices">
              <Table cols={["Payment", "Type", "Amount", "Status"]} rows={payments.filter((p) => !p.member_id).map((p) => [<span key="r" style={{ font: `400 12px ${M}` }}>{p.reference || p.id.slice(0, 8).toUpperCase()}</span>, p.kind === "deposit" ? "70% deposit" : p.kind === "balance" ? "Balance" : "Paid in full", naira(Number(p.amount)), <Badge key="s" kind={p.status === "confirmed" ? "green" : p.status === "rejected" ? "red" : "gold"}>{p.status === "confirmed" ? `Paid · ${fmtDate(p.reviewed_at)}` : p.status === "rejected" ? "Not confirmed" : "With ZEON"}</Badge>])} widths="1.2fr 1fr 1fr 1.2fr" minw="480px" />
              <div style={{ padding: "14px 20px" }}><A href={`/orders/${id}/review`} size="sm">{pay.total && pay.outstanding ? "Pay now" : "Open payment"}</A></div>
            </Panel>
          </Col>
          <Col basis="300px" grow={1}>
            <Card pad="18px 20px" style={{ marginBottom: 16 }}>
              <H3>Who hasn’t submitted</H3>
              {missingDepts.length ? missingDepts.slice(0, 8).map(({ d, startedNames, never }) => (
                <div key={d.id} style={{ padding: "9px 0", borderBottom: "1px solid #F2F5F9" }}>
                  <div style={{ font: `600 12.5px ${D}`, color: NAVY }}>{d.name}</div>
                  <Small>{[startedNames.length ? `${startedNames.join(", ")} (started)` : "", never ? `${never} haven’t opened the link` : ""].filter(Boolean).join(" · ")}</Small>
                </div>
              )) : <div style={{ marginTop: 8 }}><Note kind="green" icon="check">Everyone has submitted.</Note></div>}
            </Card>
            <RemindPanel orderId={id} admin invitePath={`/t/${order.code}`} title={order.title} deadline={order.deadline ? fmtDate(order.deadline) : null} submitted={submitted} started={started} notOpened={notOpened} autoReminders={(order.extras as Record<string, unknown>)?.auto_reminders !== false} />
            <div style={{ height: 16 }} />
            <PartnershipCard orderId={id} uploadId={partnership?.id} uploadName={partnership?.name} />
            <DocumentaryCard orderId={id} requested={!!(order.extras as Record<string, unknown>)?.documentary_requested_at} />
            <Card pad="18px 20px">
              <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
                {order.institution_logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={order.institution_logo} alt="" style={{ width: 40, height: 48, objectFit: "contain" }} />
                ) : <Icon name="user" size={22} color={BLUE} />}
                <div><div style={{ font: `600 14px ${P}`, color: NAVY }}>Account profile</div><Small>{me.full_name}</Small></div>
              </div>
              {[["Institution", order.institution_name || order.title], ["Type", INSTITUTION_LABEL[order.institution_type || ""] || "—"], ["Email", order.org_email || me.email || "—"], ["Order ID", order.code]].map(([a, b]) => (
                <div key={a} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "7px 0", borderBottom: "1px solid #F2F5F9", font: `400 12.5px ${D}`, color: MUTED }}><span>{a}</span><span style={{ color: NAVY, textAlign: "right" }}>{b}</span></div>
              ))}
              <div style={{ marginTop: 12 }}><A href={`/orders/${id}/setup`} kind="ghost" size="sm">Edit order setup</A></div>
            </Card>
          </Col>
        </Row>
      </>
    ));
  }

  // ---------------- representative ----------------
  const { data: mine } = await admin().from("orders").select("*").eq("owner_id", order.owner_id).eq("kind", "group").order("created_at", { ascending: false });
  const others = (mine || []) as Order[];
  const { data: allMembers } = await admin().from("members").select("order_id,status,paid,created_at").in("order_id", others.map((o) => o.id));
  const am = (allMembers || []) as Pick<Member, "order_id" | "status" | "paid" | "created_at">[];
  const paid = members.filter((m) => m.paid).length;
  const unpaidSubmitted = members.filter((m) => m.status === "submitted" && !m.paid).length;
  const notOpened = Math.max(0, order.headcount - members.length);
  const weeks: Record<string, number> = {};
  for (const m of members) { const d = new Date(m.created_at); const k = `${d.getUTCDate()}/${d.getUTCMonth() + 1}`; weeks[k] = (weeks[k] || 0) + 1; }
  const wk = Object.entries(weeks).slice(-6);
  const ocols = "1.6fr 1fr 1fr 1fr";
  return shell("rep", (
    <>
      <DashTitle title={`${greet()}, ${firstName(name)}`} sub={`${Math.max(0, order.headcount - members.length)} member${order.headcount - members.length === 1 ? "" : "s"} haven’t filled their order and ${unpaidSubmitted} haven’t paid.${order.deadline ? ` The deadline is ${fmtDate(order.deadline)}.` : ""}`}
        right={<><A href="/orders/new?type=rep">New team order</A><A href={`/orders/${id}/roster`} kind="ghost">Member roster</A><A href={`/i/${order.code}`} kind="ghost">Open the member link</A></>} />
      <ResearchBanner />
      <VohShare title="Share Voice of Healthcare with your team" sub="Your members can take part straight from this link — it opens the Voice of Healthcare page directly." />
      <Grid minw="180px" gap="14px" style={{ marginBottom: 22 }}>
        <Kpi label="Members responded" value={<>{members.length}<span style={{ font: `400 14px ${D}`, color: MUTED }}> / {order.headcount}</span></>} sub={`${Math.max(0, order.headcount - members.length)} still to fill their order`} />
        <Kpi label="Paid in full" value={<>{paid}<span style={{ font: `400 14px ${D}`, color: MUTED }}> / {order.headcount}</span></>} color={GREEN} sub={`${naira(members.filter((m) => m.paid).reduce((s, m) => s + Number(m.amount), 0))} collected`} />
        <Kpi label="Awaiting payment" value={String(unpaidSubmitted)} color={RED} sub={order.deadline ? `Deadline ${fmtDate(order.deadline)}` : "No deadline set"} />
        <Kpi label="Remuneration" value={order.rep_pct ? `${order.rep_pct}%` : "0%"} color={GOLD_T} sub={order.rep_status === "approved" ? "Approved by ZEON" : order.rep_status === "proposed" ? "Awaiting ZEON approval" : order.rep_status === "declined" ? "Not approved" : "Not suggested"} />
      </Grid>
      <Row gap="18px">
        <Col basis="500px" grow={3}>
          <Card pad="20px 22px" style={{ marginBottom: 16 }}>
            <H3>Individual order invite link</H3>
            <Small>Members design, size and pay for their own order. {order.deadline ? `Closes ${fmtDate(order.deadline)}.` : ""}</Small>
            <InviteLink path={`/i/${order.code}`} waText={`Order your ZEON scrubs with ${order.title}. Design, size and pay for your own set${order.deadline ? " before " + fmtDate(order.deadline) : ""}:`} />
          </Card>
          <Panel title="Orders">
            <div style={{ overflowX: "auto" }}><div style={{ minWidth: 560 }}>
              <div style={{ display: "grid", gridTemplateColumns: ocols, gap: 12, padding: "11px 20px", background: ROW, font: `500 10.5px ${M}`, letterSpacing: ".08em", color: MUTED }}><span>ORDER</span><span>RESPONSES</span><span>PAYMENT</span><span>STAGE</span></div>
              {others.map((o) => {
                const om = am.filter((m) => m.order_id === o.id); const op = om.filter((m) => m.paid).length; const pct = o.headcount ? Math.round((om.length * 100) / o.headcount) : 0;
                return (
                  <Link key={o.id} href={`/orders/${o.id}`} style={{ display: "grid", gridTemplateColumns: ocols, gap: 12, alignItems: "center", padding: "12px 20px", borderBottom: "1px solid #F2F5F9", color: NAVY, background: o.id === id ? "#F5F8FF" : "transparent" }}>
                    <div><div style={{ font: `500 13.5px ${D}` }}>{o.title}</div><div style={{ font: `400 11.5px ${M}`, color: MUTED }}>{o.code}</div></div>
                    <div><div style={{ font: `500 12.5px ${D}`, marginBottom: 4 }}>{om.length} of {o.headcount}</div><div style={{ width: 76 }}><Bar pct={pct} color={pct >= 100 ? GREEN_B : AMBER} h={5} /></div></div>
                    <div><Badge kind={op && op >= om.length && om.length ? "green" : "blue"}>{op && op >= om.length && om.length ? "All paid" : `${op} paid in full`}</Badge></div>
                    <div style={{ font: `400 12.5px ${D}` }}>{o.status === "in_production" ? stagesFor("group")[Math.min(o.stage + 1, 10)] : statusLabel[o.status]}</div>
                  </Link>
                );
              })}
            </div></div>
          </Panel>
          <div style={{ height: 16 }} />
          <RemindPanel orderId={id} admin={false} invitePath={`/i/${order.code}`} title={order.title} deadline={order.deadline ? fmtDate(order.deadline) : null} submitted={submitted} started={started} notOpened={notOpened} autoReminders={(order.extras as Record<string, unknown>)?.auto_reminders !== false} />
          <div style={{ height: 16 }} />
          {prod}
          <div style={{ height: 16 }} />
          <Panel title="Analytics">
            <div style={{ padding: "16px 20px" }}>
              <Small>New responses by day · this order</Small>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 130, marginTop: 14 }}>
                {wk.length ? wk.map(([l, v]) => (
                  <div key={l} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, minWidth: 0 }}>
                    <span style={{ font: `600 12px ${D}`, color: NAVY }}>{v}</span><div style={{ width: "100%", maxWidth: 46, height: Math.min(90, v * 12), background: BLUE, borderRadius: "6px 6px 0 0" }} /><span style={{ font: `400 11px ${D}`, color: MUTED }}>{l}</span>
                  </div>
                )) : <Small>No responses yet — share your invite link.</Small>}
              </div>
            </div>
          </Panel>
        </Col>
        <Col basis="300px" grow={1}>
          <Card pad="18px 20px" style={{ marginBottom: 16 }}>
            <H3>Every member paid?</H3>
            <div style={{ font: `600 24px ${P}`, color: NAVY, margin: "8px 0 6px" }}>{paid} <span style={{ font: `400 13px ${D}`, color: MUTED }}>of {order.headcount} paid</span></div>
            <Bar pct={(paid * 100) / Math.max(1, order.headcount)} color={GREEN_B} />
            <div style={{ marginTop: 12 }}><Note kind="gold" icon="clock">{unpaidSubmitted} submitted but haven’t paid. {Math.max(0, order.headcount - members.length)} haven’t filled their order. The team is released when everyone has paid, or on the deadline for those who have.</Note></div>
          </Card>
          <RemunerationCard orderId={id} headcount={order.headcount} pct={order.rep_pct} status={order.rep_status} />
          <VolunteerRoles />
          <div style={{ height: 16 }} />
          <Card pad="18px 20px"><Mono>Order</Mono><div style={{ font: `600 15px ${P}`, color: NAVY, margin: "6px 0 2px" }}>{order.title}</div><Small>{order.code} · {kindLabel(order.kind)}</Small><div style={{ marginTop: 12 }}><A href={`/orders/${id}/setup`} kind="ghost" size="sm">Edit setup</A></div></Card>
        </Col>
      </Row>
    </>
  ));
}
