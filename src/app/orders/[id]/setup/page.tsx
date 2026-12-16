import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Marquee, FlowHeader } from "@/components/Chrome";
import { Section } from "@/components/ui";
import { AdminSetup, RepSetup } from "@/components/orders/OrderSetup";
import { requireProfile, orderAccess } from "@/lib/auth";
import { getOrderFull, memberCounts } from "@/lib/orders";
import { ADMIN_STEPS, REP_STEPS } from "@/lib/data";

export const metadata: Metadata = { title: "Order setup" };

export default async function EditSetup({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireProfile(`/orders/${id}/setup`);
  const full = await getOrderFull(id);
  if (!full) notFound();
  const acc = await orderAccess(id, me);
  if (acc !== "owner" && acc !== "staff") redirect("/me");
  const { order, departments, members } = full;
  if (order.kind === "solo") redirect(`/orders/${id}`);
  const counts = memberCounts(members);
  const rep = order.kind === "group";
  return (
    <>
      <Marquee />
      <FlowHeader tag={rep ? "TEAMS · INDIVIDUALISED TEAM ORDER" : "TEAMS · ADMIN TEAM ORDER"} steps={rep ? REP_STEPS : ADMIN_STEPS} cur={2} back={`/orders/${id}`} right={`Order ${order.code}`} />
      <Section pad="36px clamp(20px,3vw,40px) 80px">
        {rep ? <RepSetup order={order} counts={counts} defaults={{}} /> : <AdminSetup order={order} departments={departments} counts={counts} defaults={{}} />}
      </Section>
    </>
  );
}
