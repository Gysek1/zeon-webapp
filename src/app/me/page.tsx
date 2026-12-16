import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DashShell } from "@/components/Dash";
import { DashTitle, Card, Badge, Small, A, Grid, H3, Mono } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { requireProfile, firstName } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { hubNav } from "@/lib/nav";
import { kindLabel, statusLabel, type Order, type Member } from "@/lib/orders";
import * as T from "@/lib/tokens";

export const metadata: Metadata = { title: "My dashboard" };
const { NAVY, BLUE, BLUE_S, P, D } = T;

export default async function Me({ searchParams }: { searchParams: Promise<{ all?: string }> }) {
  const me = await requireProfile("/me");
  const { all } = await searchParams;
  const db = admin();
  const [{ data: own }, { data: mems }] = await Promise.all([
    db.from("orders").select("*").eq("owner_id", me.id).neq("kind", "solo").order("created_at", { ascending: false }),
    db.from("members").select("*, orders(*)").eq("user_id", me.id).order("created_at", { ascending: false }),
  ]);
  const owned = (own || []) as Order[];
  const memberships = (mems || []) as (Member & { orders: Order })[];
  const total = owned.length + memberships.length;
  if (!all && me.role !== "staff" && total === 1) redirect(owned[0] ? `/orders/${owned[0].id}` : `/my/${memberships[0].id}`);

  const tile = (href: string, title: string, sub: string, badge: React.ReactNode, ic: string) => (
    <Link key={href} href={href} style={{ display: "flex", gap: 14, alignItems: "flex-start", background: "#fff", border: `1px solid ${T.BD}`, borderRadius: 16, padding: "18px 20px", minWidth: 0 }}>
      <span style={{ width: 42, height: 42, borderRadius: 11, background: BLUE_S, display: "grid", placeItems: "center", flex: "none" }}><Icon name={ic} size={20} color={BLUE} /></span>
      <span style={{ minWidth: 0, flex: 1 }}>
        <span style={{ display: "block", font: `600 14.5px ${P}`, color: NAVY }}>{title}</span>
        <span style={{ display: "block", font: `400 12.5px/1.5 ${D}`, color: T.MUTED, margin: "2px 0 8px" }}>{sub}</span>
        {badge}
      </span>
    </Link>
  );
  return (
    <DashShell items={hubNav} active="My dashboard" name={me.full_name || me.email || "You"} org={me.org_name || (me.role === "staff" ? "ZEON staff" : "ZEON customer")} points={me.points}>
      <DashTitle title={`Welcome, ${firstName(me.full_name)}`} sub="Your team orders and your own uniforms, all in one place."
        right={<>{me.role === "staff" ? <A href="/staff" kind="navy">ZEON staff dashboard</A> : null}<A href="/account" kind="ghost">New team order</A><A href="/start">Design my scrubs</A></>} />
      {owned.length ? (<><Mono>Orders you run</Mono><Grid minw="300px" gap="14px" style={{ margin: "10px 0 24px" }}>
        {owned.map((o) => tile(`/orders/${o.id}`, o.title, `${kindLabel(o.kind)} · ${o.code}`, <Badge kind={o.status === "in_production" ? "blue" : o.status === "delivered" ? "green" : "grey"}>{statusLabel[o.status]}</Badge>, o.kind === "team" ? "users" : "link"))}
      </Grid></>) : null}
      {memberships.length ? (<><Mono>Your uniforms</Mono><Grid minw="300px" gap="14px" style={{ margin: "10px 0 24px" }}>
        {memberships.map((m) => tile(`/my/${m.id}`, m.orders?.kind === "solo" ? "My own order" : m.orders?.title || "Order", `${m.sub_id || ""}${m.department_name ? " · " + m.department_name : ""}`, <Badge kind={m.paid ? "green" : m.status === "submitted" ? "blue" : "gold"}>{m.paid ? "Paid" : m.status === "submitted" ? "Submitted" : "In progress"}</Badge>, "user"))}
      </Grid></>) : null}
      {total === 0 ? (
        <Card pad="26px 28px">
          <H3 size="17px">No orders yet</H3>
          <Small>Start a team order for your hospital or class, design scrubs just for you, or open the invite link your admin or representative sent you.</Small>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 16 }}><A href="/account">Start a team order</A><A href="/start" kind="ghost">Design my scrubs</A><A href="/voh" kind="ghost">Join Voice of Healthcare</A></div>
        </Card>
      ) : null}
    </DashShell>
  );
}
