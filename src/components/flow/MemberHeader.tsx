import { Marquee, FlowHeader } from "@/components/Chrome";
import { INDIV_STEPS, TEAM_STEPS } from "@/lib/data";
import { fmtDate, type Order, type Member } from "@/lib/orders";

export function MemberHeader({ order, m, cur, back }: { order: Order; m: Member; cur: number; back: string }) {
  const team = order.kind === "team";
  const tag = team ? `${(order.institution_name || order.title).toUpperCase()} · ADMIN TEAM ORDER` : order.kind === "group" ? `${order.title.toUpperCase()} · YOUR ORDER` : "YOUR ORDER · MADE TO ORDER";
  const right = team ? `${m.full_name || ""}${m.department_name ? " · " + m.department_name : ""}` : order.deadline ? `Closes ${fmtDate(order.deadline)}` : m.sub_id || "";
  return (
    <>
      <Marquee />
      <FlowHeader tag={tag} steps={team ? TEAM_STEPS : INDIV_STEPS} cur={cur} right={right} back={back} />
    </>
  );
}
