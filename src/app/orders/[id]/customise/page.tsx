import { redirect } from "next/navigation";
import { Marquee, FlowHeader } from "@/components/Chrome";
import { CustomiseStep } from "@/components/flow/CustomiseStep";
import { ownerOrder } from "@/lib/guards";
import { ADMIN_STEPS, colourHex } from "@/lib/data";
import { instCode } from "@/lib/institutions";

export const metadata = { title: "Customisation & embroidery" };

export default async function TeamCustomise({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { full } = await ownerOrder(id, `/orders/${id}/customise`);
  const { order, departments } = full;
  if (order.kind !== "team") redirect(`/orders/${id}`);
  const first = departments.find((d) => /scrub/i.test(d.uniform_type)) || departments[0];
  return (
    <>
      <Marquee />
      <FlowHeader tag="TEAMS · ADMIN TEAM ORDER" steps={ADMIN_STEPS} cur={5} back={`/orders/${id}/accessories`} right={`Order ${order.code}`} />
      <CustomiseStep target={{ orderId: id }} initial={order.customisation} admin instLogo={order.institution_logo} instShort={instCode(order.institution_name || order.title)}
        fillColour={colourHex(first?.colour || "Pink")} nextHref={`/orders/${id}/review`} defaults={{ l1: "BLESSING O.", l2: (first?.name || "NURSING").toUpperCase().slice(0, 24) }} />
    </>
  );
}
