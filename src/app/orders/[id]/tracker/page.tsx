import { DashShell } from "@/components/Dash";
import { DashTitle, Row, Col, Card, H3, Small, A, Note, Badge, Bar } from "@/components/ui";
import { TrackBand, TrackLine, Events, KemiNote, DiscoveryCard, NextSteps } from "@/components/Tracker";
import { ownerOrder } from "@/lib/guards";
import { ownerNav } from "@/lib/nav";
import { teamPayable, fmtDate, kindLabel } from "@/lib/orders";
import { stagesFor } from "@/lib/data";
import * as T from "@/lib/tokens";

export const metadata = { title: "Production tracker" };
const { GREEN_B, BLUE, MUTED, AMBER, NAVY, P, D, naira } = T;

export default async function OrderTracker({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { me, full } = await ownerOrder(id, `/orders/${id}/tracker`);
  const { order, departments, members, payments, updates } = full;
  const st = stagesFor(order.kind);
  const cur = Math.min(order.stage + 1, st.length);
  const times: Record<number, string> = { 0: fmtDate(order.created_at, true) };
  for (const u of updates) times[u.stage] = fmtDate(u.created_at, true);
  const last = updates[updates.length - 1];
  const team = order.kind === "team";
  const pay = teamPayable(order, payments);
  const paid = members.filter((m) => m.paid).length;
  const garments = departments.reduce((s, d) => s + d.users * d.units, 0);
  const evs: [string, string, string, string][] = [["check", GREEN_B, "Order received", `${order.code} · ${fmtDate(order.created_at)}`],
    ...updates.map((u) => [u.delayed ? "clock" : "check", u.delayed ? AMBER : GREEN_B, `${st[u.stage]}${u.delayed ? " — delayed" : ""}`, `${u.note || ""}${u.eta ? ` · ETA ${fmtDate(u.eta)}` : ""} · ${fmtDate(u.created_at, true)}`] as [string, string, string, string]),
    ...(cur < st.length ? [["spark", BLUE, `${st[cur]} — next`, order.status === "in_production" ? "In progress" : team ? "Starts when the 70% deposit is confirmed" : "Starts when the team is released"] as [string, string, string, string]] : [])];
  const payText = team ? (order.payment_status === "paid" ? "Paid in full" : order.payment_status === "deposit_paid" ? "Deposit paid · balance due before dispatch" : pay.pending ? "Receipt with ZEON" : "Not paid yet") : `${paid} of ${order.headcount} paid in full`;
  return (
    <DashShell items={ownerNav(order)} active="Production tracker" name={me.full_name || "You"} org={`${order.title} · ${team ? "Admin" : "Team rep"}`} points={me.points}>
      <DashTitle title="Production tracker" sub={team ? "Your institution’s order only — stages, delivery batches and what’s needed from you." : "Your team order — release, production and hand-out."}
        right={<A href={team ? `/orders/${id}/review` : `/orders/${id}`} kind="ghost" size="sm">{team ? "Order review & payment" : "Representative dashboard"}</A>} />
      <TrackBand title={order.title} sub={`${team ? `${order.headcount} wearers · ${garments} garments` : `${members.length} members`} · ${kindLabel(order.kind)}`} pid={order.pid || order.code} pay={payText} eta={order.eta ? `ETA ${fmtDate(order.eta)}` : "6 weeks from " + (team ? "deposit" : "release")} />
      <TrackLine stages={st} cur={cur} times={times} />
      <Row gap="18px">
        <Col basis="460px" grow={3}>
          <Card pad="20px 24px" style={{ marginBottom: 16 }}><H3 size="16px">Stage timeline</H3><Events items={evs} /></Card>
          {team ? (
            <Card pad="20px 22px">
              <H3>Delivery by department</H3>
              <Small>Large orders can be delivered in batches, department by department.</Small>
              {departments.map((d) => (
                <div key={d.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", padding: "10px 0", borderBottom: "1px solid #F2F5F9" }}>
                  <div style={{ minWidth: 0 }}><div style={{ font: `600 13px ${D}`, color: NAVY }}>{d.name}{d.line === "ankara" ? " (Ankara)" : ""}</div><Small>{d.uniform_type} · {d.users * d.units} garments</Small></div>
                  <Badge kind={order.status === "delivered" ? "green" : order.status === "dispatched" ? "blue" : "grey"}>{order.status === "delivered" ? "Delivered" : order.status === "dispatched" ? "Dispatched" : st[cur] || "Queued"}</Badge>
                </div>
              ))}
            </Card>
          ) : (
            <Card pad="20px 22px">
              <H3>Hand-out checklist</H3>
              <Small>Delivered to you, packed and labelled by name. Check names off as members collect.</Small>
              {members.filter((m) => m.paid).slice(0, 40).map((m) => (
                <div key={m.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "9px 0", borderBottom: "1px solid #F2F5F9", font: `400 12.5px ${D}`, color: NAVY }}>
                  <span>{m.full_name} · <span style={{ color: MUTED }}>{m.sub_id}</span></span><Badge kind={order.status === "delivered" ? "green" : "grey"}>{order.status === "delivered" ? "Ready to collect" : "Ready on delivery"}</Badge>
                </div>
              ))}
              {paid === 0 ? <div style={{ marginTop: 10 }}><Small>Paid members appear here.</Small></div> : null}
            </Card>
          )}
        </Col>
        <Col basis="300px" grow={2}>
          {team ? (
            <Card pad="20px 22px" style={{ marginBottom: 16 }}>
              <H3>Balance before dispatch</H3>
              <Small>Admin team orders release after the 30% balance clears.</Small>
              <div style={{ marginTop: 12 }}>{order.payment_status === "paid" ? <Note kind="green" icon="truck"><b>Released.</b> Dispatch is booked as soon as packing finishes.</Note>
                : <><Note kind="red" icon="lock"><b>Held before dispatch.</b> {pay.total ? `Balance ${naira(pay.outstanding)}.` : "Your balance is set by the bill of quantities."}</Note><div style={{ marginTop: 10 }}><A href={`/orders/${id}/review`} size="sm" style={{ width: "100%" }}>Pay balance</A></div></>}</div>
            </Card>
          ) : (
            <Card pad="20px 22px" style={{ marginBottom: 16 }}>
              <H3>Team release</H3>
              {order.stage >= 2 ? <Note kind="green" icon="check">Team released — production has started for every member who paid.</Note> : (
                <><div style={{ font: `600 24px ${P}`, color: NAVY, margin: "8px 0 6px" }}>{paid} <span style={{ font: `400 13px ${D}`, color: MUTED }}>of {order.headcount} paid</span></div><Bar pct={(paid * 100) / Math.max(1, order.headcount)} />
                  <div style={{ marginTop: 10 }}><A href={`/orders/${id}/roster`} kind="navy" size="sm">Remind members</A></div></>
              )}
            </Card>
          )}
          <NextSteps rows={team
            ? [[`${Math.max(0, order.headcount - members.filter((m) => m.status === "submitted").length)} staff still to submit measurements`, "Their garments join the last batch.", [["Admin dashboard", `/orders/${id}`, "navy"], ["Open the member link", `/t/${order.code}`, "ghost"]]], ["After delivery: collect fit feedback", "Staff are prompted 2 days after delivery · +50 points each", [["Reviews & incentives", "/reviews", "ghost"]]]]
            : [["Members who haven’t paid", "They get reminders until the deadline.", [["Member roster", `/orders/${id}/roster`, "navy"]]], ["After delivery: collect fit feedback", "Members are prompted 2 days after delivery · +50 points each", [["Reviews & incentives", "/reviews", "ghost"]]]]} />
          <KemiNote msg={last ? `${last.note || st[last.stage]}${last.eta ? ` New ETA: ${fmtDate(last.eta)}.` : ""}` : "You’ll get a message here, by email and on WhatsApp every time a stage finishes or slips."} />
          <DiscoveryCard text={team ? "Invite your staff to a 25-minute conversation about their shifts and scrubs — or take part yourself." : "A 25-minute conversation about your shifts and scrubs. Earn 200 ZEON Points — and invite your team."} />
        </Col>
      </Row>
    </DashShell>
  );
}
