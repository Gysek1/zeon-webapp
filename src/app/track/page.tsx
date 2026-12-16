import { PublicPage } from "@/components/Chrome";
import { Section, Kicker, H2, Card, Row, Col, H3, Small, A, Note } from "@/components/ui";
import { TrackBand, TrackLine } from "@/components/Tracker";
import { TrackBox } from "@/components/landing/TrackBox";
import { admin, hasSupabase } from "@/lib/supabase/admin";
import { fmtDate, kindLabel, type Order, type Update } from "@/lib/orders";
import { stagesFor } from "@/lib/data";

export const metadata = { title: "Production tracker" };

// Public look-up by Product ID or Order ID: shows stages only — no names, sizes or money.
export default async function Track({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code } = await searchParams;
  const q = (code || "").trim().toUpperCase().slice(0, 40);
  let order: Order | null = null, updates: Update[] = [];
  if (q && hasSupabase()) {
    const base = q.replace(/-[A-Z]\d{2}$/, "");
    const { data } = await admin().from("orders").select("*").or(`pid.eq.${q.replace(/[^A-Z0-9-]/g, "")},code.eq.${base.replace(/[^A-Z0-9-]/g, "")}`).limit(1).maybeSingle();
    order = (data as Order) ?? null;
    if (order) { const { data: u } = await admin().from("production_updates").select("*").eq("order_id", order.id).order("created_at"); updates = (u || []) as Update[]; }
  }
  const st = order ? stagesFor(order.kind) : [];
  const times: Record<number, string> = order ? { 0: fmtDate(order.created_at) } : {};
  for (const u of updates) times[u.stage] = fmtDate(u.created_at);
  const last = updates[updates.length - 1];
  return (
    <PublicPage active="Production tracker">
      <Section pad="32px clamp(20px,4vw,48px) 100px">
        <Kicker>Production tracker</Kicker>
        <H2 size="28px" mb={18}>Is it ready? Ask the tracker, not the phone.</H2>
        <Card pad="20px 22px" style={{ marginBottom: 16 }}>
          <Row align="flex-end">
            <Col basis="260px"><H3 size="17px">Track by Product ID</H3><Small>Enter the Product ID or Order ID on your invoice or WhatsApp message.</Small></Col>
            <div style={{ flex: "1 1 420px" }}><TrackBox /></div>
          </Row>
        </Card>
        {q && !order ? <div style={{ marginBottom: 16 }}><Note kind="red" icon="search">We couldn’t find “{q}”. Check the ID on your invoice or WhatsApp message, or ask Kemi.</Note></div> : null}
        {order ? (
          <>
            <TrackBand title={order.kind === "solo" ? "Individual order" : order.title} sub={kindLabel(order.kind)} pid={order.pid || order.code}
              pay={order.kind === "team" ? (order.payment_status === "paid" ? "Paid in full" : order.payment_status === "deposit_paid" ? "Deposit paid" : "Awaiting payment") : order.status === "in_production" ? "Released" : "Collecting payments"}
              eta={order.eta ? `ETA ${fmtDate(order.eta)}` : "6 weeks from payment"} />
            <TrackLine stages={st} cur={Math.min(order.stage + 1, st.length)} times={times} />
            {last ? <div style={{ marginBottom: 16 }}><Note kind={last.delayed ? "gold" : "blue"} icon={last.delayed ? "clock" : "bell"}>{last.note || st[last.stage]}{last.eta ? ` New ETA: ${fmtDate(last.eta)}.` : ""}</Note></div> : null}
          </>
        ) : null}
        <Card pad="20px 22px">
          <H3>See everything for your pathway</H3>
          <Small>Log in and the tracker shows only what your role needs.</Small>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}><A href="/signin" kind="ghost" size="sm">I’m an admin</A><A href="/signin" kind="ghost" size="sm">I’m a team rep</A><A href="/signin" kind="ghost" size="sm">I’m a member</A></div>
        </Card>
      </Section>
    </PublicPage>
  );
}
