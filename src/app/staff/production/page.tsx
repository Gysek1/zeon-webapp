import Link from "next/link";
import { DashShell } from "@/components/Dash";
import { DashTitle, Card, Panel, Small, Badge, Row, Col, A, H3 } from "@/components/ui";
import { StageControl } from "@/components/staff/StaffActions";
import { requireStaff } from "@/lib/auth";
import { staffNav } from "@/lib/nav";
import { admin } from "@/lib/supabase/admin";
import { fmtDate, kindLabel, type Order } from "@/lib/orders";
import { stagesFor } from "@/lib/data";
import * as T from "@/lib/tokens";

export const metadata = { title: "ZEON staff — production" };
const { NAVY, BLUE, BD, MUTED, P, D, M } = T;
const BOARD = ["Materials sourced", "Cutting", "Sewing", "Customisation", "Quality check", "Packaging", "Dispatched", "Delivered"];

export default async function Production({ searchParams }: { searchParams: Promise<{ o?: string }> }) {
  const me = await requireStaff("/staff/production");
  const { o } = await searchParams;
  const { data } = await admin().from("orders").select("*").in("status", ["in_production", "dispatched", "delivered", "collecting", "awaiting_payment", "review"]).order("updated_at", { ascending: false }).limit(200);
  const orders = (data || []) as Order[];
  const live = orders.filter((x) => x.status === "in_production" || x.status === "dispatched" || (x.kind === "group" && x.status === "collecting"));
  const sel = orders.find((x) => x.id === o) || live[0];
  const nameOf = (x: Order) => x.kind === "solo" ? `Individual · ${x.code}` : x.title;
  const cur = (x: Order) => { const st = stagesFor(x.kind); return st[Math.min(x.stage + 1, st.length - 1)]; };
  return (
    <DashShell items={staffNav} active="Production" name={me.full_name || "ZEON staff"} org="ZEON · Staff">
      <DashTitle title="Production fulfilment" sub="Marking a stage complete updates every customer’s production tracker and Kemi’s notifications." right={<A href="/track" kind="ghost">Customer view of tracker</A>} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
        {live.map((x) => (
          <Link key={x.id} href={`/staff/production?o=${x.id}`} aria-current={sel?.id === x.id ? "true" : undefined} style={{ flex: "1 1 200px", maxWidth: 280, textAlign: "left", background: sel?.id === x.id ? "#F5F8FF" : "#fff", border: `2px solid ${sel?.id === x.id ? BLUE : BD}`, borderRadius: 14, padding: "12px 14px" }}>
            <span style={{ display: "block", font: `600 13px ${D}`, color: NAVY, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{nameOf(x)}</span>
            <span style={{ display: "block", font: `400 11.5px ${M}`, color: MUTED, marginTop: 2 }}>{x.pid || x.code}</span>
          </Link>
        ))}
        {live.length === 0 ? <Small>No orders in production yet. Orders appear here once a deposit or payment is confirmed (or a team is collecting payments).</Small> : null}
      </div>
      {sel ? (
        <Row gap="18px">
          <Col basis="480px" grow={3}>
            <Card pad="20px 22px">
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, marginBottom: 12 }}>
                <div><div style={{ font: `600 17px ${P}`, color: NAVY }}>{nameOf(sel)}</div><Small>{sel.pid || sel.code} · {kindLabel(sel.kind)} · {sel.headcount} wearers{sel.eta ? ` · ETA ${fmtDate(sel.eta)}` : ""}</Small></div>
                <Badge kind="blue">{cur(sel)}</Badge>
              </div>
              <StageControl orderId={sel.id} stages={stagesFor(sel.kind)} stage={sel.stage} kind={sel.kind} />
            </Card>
          </Col>
          <Col basis="300px" grow={2}>
            <Card pad="18px 20px">
              <H3>Order</H3>
              <Small>Open the full order to see departments, measurements, designs and files.</Small>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}><A href={`/orders/${sel.id}`} size="sm">Open order</A>{sel.kind !== "solo" ? <A href={`/api/orders/${sel.id}/roster`} kind="ghost" size="sm">Roster CSV</A> : null}<A href={`/orders/${sel.id}/tracker`} kind="ghost" size="sm">Tracker</A></div>
            </Card>
          </Col>
        </Row>
      ) : null}
      <div style={{ height: 20 }} />
      <Panel title="Production board">
        <div style={{ overflowX: "auto", padding: 14 }}>
          <div style={{ display: "flex", gap: 12, minWidth: BOARD.length * 170 }}>
            {BOARD.map((b) => {
              const cards = orders.filter((x) => (x.status === "in_production" || x.status === "dispatched" || x.status === "delivered") && cur(x) === b);
              return (
                <div key={b} style={{ flex: 1, minWidth: 160, background: "#EEF2F8", borderRadius: 12, padding: 10 }}>
                  <div style={{ font: `500 10.5px ${M}`, letterSpacing: ".08em", color: MUTED, margin: "2px 4px 10px" }}>{b.toUpperCase()} · {cards.length}</div>
                  {cards.map((x) => (
                    <Link key={x.id} href={`/staff/production?o=${x.id}`} style={{ display: "block", background: "#fff", border: `1px solid ${BD}`, borderRadius: 10, padding: "10px 12px", marginBottom: 8 }}>
                      <div style={{ font: `600 12.5px ${D}`, color: NAVY }}>{nameOf(x)}</div><Small size="11.5px">{x.eta ? `ETA ${fmtDate(x.eta)}` : x.code}</Small>
                    </Link>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </Panel>
    </DashShell>
  );
}
