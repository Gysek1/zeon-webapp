import { DashShell } from "@/components/Dash";
import { DashTitle, Row, Col, Card, H3, Small, A, Mono } from "@/components/ui";
import { CopyButton } from "@/components/Share";
import { ReviewForms } from "@/components/ReviewForms";
import { requireProfile } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { memberNav, ownerNav, hubNav } from "@/lib/nav";
import type { Member, Order } from "@/lib/orders";
import * as T from "@/lib/tokens";

export const metadata = { title: "Reviews, feedback & incentives" };
const { NAVY, FBD, P, D, M } = T;

export default async function Reviews({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const me = await requireProfile("/reviews");
  const { order: oid } = await searchParams;
  const db = admin();
  const [{ data: mems }, { data: own }, { data: ledger }] = await Promise.all([
    db.from("members").select("*, orders(*)").eq("user_id", me.id).order("created_at", { ascending: false }),
    db.from("orders").select("*").eq("owner_id", me.id).neq("kind", "solo").order("created_at", { ascending: false }).limit(1),
    db.from("points_ledger").select("delta,reason,created_at").eq("user_id", me.id).order("created_at", { ascending: false }).limit(8),
  ]);
  const ms = (mems || []) as (Member & { orders: Order })[];
  const m = ms.find((x) => x.order_id === oid) || ms[0];
  const o = (own || [])[0] as Order | undefined;
  const nav = m ? memberNav(m, m.orders) : o ? ownerNav(o) : hubNav;
  const ref = me.referral_code || "";
  return (
    <DashShell items={nav} active="Reviews & incentives" name={me.full_name || "You"} org={m?.orders?.title || o?.title || "ZEON customer"} points={me.points}>
      <DashTitle title="Reviews, feedback & incentives" sub="Tell us how your scrubs fit. Every answer goes to production — and earns you points." />
      <Row gap="18px">
        <Col basis="480px" grow={3}><ReviewForms orderId={m?.order_id || o?.id || null} wearer={me.full_name || "You"} dept={m?.department_name || ""} code={m?.sub_id || o?.code || ""} /></Col>
        <Col basis="300px" grow={2}>
          <div style={{ background: NAVY, borderRadius: 16, padding: 22, color: "#fff", marginBottom: 16 }}>
            <Mono color={T.GOLD}>ZEON Points</Mono>
            <div style={{ font: `600 34px ${P}`, color: T.GOLD, margin: "6px 0 2px" }}>{me.points.toLocaleString()}</div>
            <div style={{ font: `400 12.5px ${D}`, color: "rgba(255,255,255,.7)", marginBottom: 14 }}>1 point = ₦10 off your next order</div>
            {((ledger || []) as { delta: number; reason: string }[]).map((l, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "8px 0", borderTop: "1px solid rgba(255,255,255,.12)", font: `400 12.5px ${D}`, color: "rgba(255,255,255,.85)" }}>
                <span>{l.reason.split(" · ")[0]}</span><span style={{ color: l.delta > 0 ? T.GOLD : "#fff" }}>{l.delta > 0 ? "+" : "−"}{Math.abs(l.delta)}</span>
              </div>
            ))}
            {(ledger || []).length === 0 ? <div style={{ font: `400 12.5px ${D}`, color: "rgba(255,255,255,.6)" }}>Earn points for paying in full, discovery conversations, fit feedback and referrals.</div> : null}
          </div>
          {ref ? (
            <Card pad="20px 22px" style={{ marginBottom: 16 }}>
              <H3>Referral reward</H3>
              <Small>A colleague orders with your code → you get 200 points, they get ₦1,000 off.</Small>
              <div style={{ display: "flex", gap: 8, alignItems: "center", border: `1px dashed ${FBD}`, borderRadius: 10, padding: "8px 8px 8px 12px", margin: "12px 0" }}><span style={{ flex: 1, font: `500 13px ${M}`, color: NAVY }}>{ref}</span><CopyButton text={ref} /></div>
              <A href={"https://wa.me/?text=" + encodeURIComponent(`Order your scrubs from ZEON with my code ${ref} and get ₦1,000 off.`)} kind="wa" size="sm" style={{ width: "100%" }}>Share on WhatsApp</A>
            </Card>
          ) : null}
          <Card pad="20px 22px">
            <H3>Join a discovery interview?</H3>
            <Small>Help shape what ZEON builds next. 25 minutes · +200 points.</Small>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}><A href="/voh" size="sm">Yes, let’s talk</A><A href="/me" kind="ghost" size="sm">Not now</A></div>
          </Card>
        </Col>
      </Row>
    </DashShell>
  );
}
