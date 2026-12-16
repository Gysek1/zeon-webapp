import { redirect } from "next/navigation";
import { Marquee, FlowHeader } from "@/components/Chrome";
import { Section } from "@/components/ui";
import { AccessoriesStep } from "@/components/flow/AccessoriesStep";
import { ownerOrder } from "@/lib/guards";
import { ADMIN_STEPS } from "@/lib/data";

export const metadata = { title: "Accessories & other products" };

export default async function TeamAccessories({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { full } = await ownerOrder(id, `/orders/${id}/accessories`);
  const { order } = full;
  if (order.kind !== "team") redirect(`/orders/${id}`);
  return (
    <>
      <Marquee />
      <FlowHeader tag="TEAMS · ADMIN TEAM ORDER" steps={ADMIN_STEPS} cur={4} back={`/orders/${id}/design`} right={`Order ${order.code}`} />
      <Section pad="32px clamp(20px,3vw,40px) 90px">
        <AccessoriesStep target={{ orderId: id }} initial={order.accessories} admin nextHref={`/orders/${id}/customise`} backHref={`/orders/${id}/design`} />
      </Section>
    </>
  );
}
