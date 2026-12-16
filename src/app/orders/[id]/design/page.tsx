import { redirect } from "next/navigation";
import { Marquee, FlowHeader } from "@/components/Chrome";
import { Section } from "@/components/ui";
import { DesignStep } from "@/components/flow/DesignStep";
import { ownerOrder } from "@/lib/guards";
import { ADMIN_STEPS } from "@/lib/data";
import { admin } from "@/lib/supabase/admin";

export const metadata = { title: "Product design" };

export default async function TeamDesign({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { full } = await ownerOrder(id, `/orders/${id}/design`);
  const { order, departments, uploads } = full;
  if (order.kind !== "team") redirect(`/orders/${id}`);
  const garments = departments.reduce((s, d) => s + d.users * d.units, 0);
  const staff = departments.filter((d) => d.line === "main").reduce((s, d) => s + d.users, 0);
  const { count } = await admin().from("designer_requests").select("id", { count: "exact", head: true }).eq("order_id", id);
  return (
    <>
      <Marquee />
      <FlowHeader tag="TEAMS · ADMIN TEAM ORDER" steps={ADMIN_STEPS} cur={3} back={`/orders/${id}/setup`} right={`Order ${order.code}`} />
      <Section pad="36px clamp(20px,3vw,40px) 90px">
        <DesignStep target={{ orderId: id }} initial={order.design} uploads={uploads.filter((u) => !u.member_id) as never} admin selname={order.title}
          split={["Headcount", `${staff || order.headcount} staff · ${garments} garments`]} nextHref={`/orders/${id}/accessories`} skipHref={`/orders/${id}/customise`} designerBriefSent={!!count} />
      </Section>
    </>
  );
}
