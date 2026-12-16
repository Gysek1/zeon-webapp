import type { Metadata } from "next";
import { Marquee, FlowHeader } from "@/components/Chrome";
import { Section } from "@/components/ui";
import { AdminSetup, RepSetup } from "@/components/orders/OrderSetup";
import { requireProfile } from "@/lib/auth";
import { ADMIN_STEPS, REP_STEPS } from "@/lib/data";

export const metadata: Metadata = { title: "Order setup" };

export default async function NewOrder({ searchParams }: { searchParams: Promise<{ type?: string; head?: string }> }) {
  const sp = await searchParams;
  const rep = sp.type === "rep";
  const me = await requireProfile(`/orders/new?type=${rep ? "rep" : "admin"}`);
  const defaults = { name: me.org_name || "", head: sp.head && /^\d+$/.test(sp.head) ? parseInt(sp.head, 10) : undefined, type: me.org_type || undefined, email: me.org_email || "" };
  return (
    <>
      <Marquee />
      <FlowHeader tag={rep ? "TEAMS · INDIVIDUALISED TEAM ORDER" : "TEAMS · ADMIN TEAM ORDER"} steps={rep ? REP_STEPS : ADMIN_STEPS} cur={2} back="/account" right={rep ? "Team representative" : "New order"} />
      <Section pad="36px clamp(20px,3vw,40px) 80px">{rep ? <RepSetup defaults={defaults} /> : <AdminSetup defaults={defaults} />}</Section>
    </>
  );
}
