import { DashShell } from "@/components/Dash";
import { DashTitle, Grid, Kpi, Panel, Badge, A, Small } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { ownerOrder } from "@/lib/guards";
import { ownerNav } from "@/lib/nav";
import { kindLabel, fmtDate } from "@/lib/orders";
import * as T from "@/lib/tokens";

export const metadata = { title: "Member roster" };
const { NAVY, GREEN, MUTED, ROW, D, M, naira } = T;

export default async function Roster({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { me, full } = await ownerOrder(id, `/orders/${id}/roster`);
  const { order, members } = full;
  const sizes: Record<string, number> = {};
  for (const m of members) if (m.sizes?.size) sizes[m.sizes.size] = (sizes[m.sizes.size] || 0) + 1;
  const roll = Object.entries(sizes).map(([s, n]) => `${n}${s}`).join(" · ") || "—";
  const cols = "1.5fr 1.2fr 1fr .6fr .8fr 1.1fr 1fr .8fr";
  const remind = (m: (typeof members)[number]) => {
    const phone = (m.phone || "").replace(/[^\d]/g, "").replace(/^0/, "234");
    const msg = `Hello ${m.full_name?.split(" ")[0] || ""}, a reminder to ${m.status === "submitted" ? "pay for" : "finish"} your ZEON order for ${order.title}${order.deadline ? " before " + fmtDate(order.deadline) : ""}.`;
    return phone.length >= 10 ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : null;
  };
  return (
    <DashShell items={ownerNav(order)} active="Member roster" name={me.full_name || "You"} org={`${order.title} · ${order.kind === "team" ? "Admin" : "Team rep"}`} points={me.points}>
      <DashTitle title={order.title} sub={`${order.code} · ${kindLabel(order.kind)}${order.deadline ? ` · closes ${fmtDate(order.deadline)}` : ""}. As members fill their orders they appear here.`}
        right={<><A href={`/api/orders/${id}/roster`} kind="ghost" size="sm"><Icon name="download" size={15} /> Export roster (CSV)</A><A href={`/orders/${id}`} kind="ghost" size="sm">Back to dashboard</A></>} />
      <Grid minw="200px" gap="14px" style={{ marginBottom: 18 }}>
        <Kpi label="Responses" value={`${members.length} / ${order.headcount}`} />
        <Kpi label={order.kind === "team" ? "Measurements submitted" : "Paid in full"} value={`${order.kind === "team" ? members.filter((m) => m.status === "submitted").length : members.filter((m) => m.paid).length} / ${order.headcount}`} color={GREEN} />
        <Kpi label="Size roll-up" value={<span style={{ fontSize: 18 }}>{roll}</span>} color={NAVY} />
      </Grid>
      <Panel title="Member roster" right={<Small>Reminders open WhatsApp with the member’s number</Small>}>
        <div style={{ overflowX: "auto" }}><div style={{ minWidth: 940 }}>
          <div style={{ display: "grid", gridTemplateColumns: cols, gap: 10, padding: "11px 20px", background: ROW, font: `500 10.5px ${M}`, letterSpacing: ".08em", color: MUTED }}>
            <span>MEMBER</span><span>SUB-ID</span><span>DEPARTMENT</span><span>SIZE</span><span>FIT</span><span>EMBROIDERY</span><span>STATUS</span><span />
          </div>
          {members.map((m) => {
            const wa = remind(m);
            const badge = m.paid ? <Badge kind="green">Paid in full</Badge> : m.status === "submitted" ? <Badge kind={order.kind === "team" ? "green" : "gold"}>{order.kind === "team" ? "Submitted" : `Submitted · ${naira(Number(m.amount))} unpaid`}</Badge> : <Badge kind="grey">{m.status === "profile" ? "Profile only" : "In progress"}</Badge>;
            return (
              <div key={m.id} style={{ display: "grid", gridTemplateColumns: cols, gap: 10, alignItems: "center", padding: "11px 20px", borderBottom: "1px solid #F2F5F9", font: `400 13px ${D}`, color: NAVY }}>
                <b style={{ fontWeight: 500 }}>{m.full_name}</b><span style={{ font: `400 12px ${M}`, color: MUTED }}>{m.sub_id}</span><span>{m.department_name || m.details?.department || "—"}</span>
                <b style={{ fontWeight: 600 }}>{m.sizes?.size || "—"}</b><span>{m.sizes?.fit || "—"}</span><span style={{ font: `500 12px ${M}` }}>{(m.customisation?.l1 as string) || "—"}</span>{badge}
                {!m.paid && wa ? <A href={wa} kind="ghost" size="xs">Remind</A> : <span />}
              </div>
            );
          })}
          {members.length === 0 ? <div style={{ padding: "18px 20px", font: `400 13px ${D}`, color: MUTED }}>No one has opened the invite link yet.</div> : null}
        </div></div>
      </Panel>
    </DashShell>
  );
}
