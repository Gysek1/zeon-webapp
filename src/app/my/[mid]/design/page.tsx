import { redirect } from "next/navigation";
import { Section } from "@/components/ui";
import { DesignStep } from "@/components/flow/DesignStep";
import { MemberHeader } from "@/components/flow/MemberHeader";
import { memberPage } from "@/lib/guards";
import { admin } from "@/lib/supabase/admin";

export const metadata = { title: "Product design" };

export default async function MemberDesign({ params }: { params: Promise<{ mid: string }> }) {
  const { mid } = await params;
  const { m, order } = await memberPage(mid, `/my/${mid}/design`);
  if (order.kind === "team") redirect(`/my/${mid}`);
  if (m.paid) redirect(`/my/${mid}/review`);
  const db = admin();
  const [{ data: ups }, { count }] = await Promise.all([
    db.from("uploads").select("*").eq("member_id", mid).order("created_at"),
    db.from("designer_requests").select("id", { count: "exact", head: true }).eq("member_id", mid),
  ]);
  const sex = m.sizes?.sex === "m" ? "Male" : m.sizes?.sex === "f" ? "Female" : m.details?.gender === "m" ? "Male" : "Female";
  return (
    <>
      <MemberHeader order={order} m={m} cur={2} back={`/my/${mid}`} />
      <Section pad="36px clamp(20px,3vw,40px) 90px">
        <DesignStep target={{ orderId: order.id, memberId: mid }} initial={m.design} uploads={(ups || []) as never} admin={false}
          selname={order.kind === "solo" ? `${m.full_name} · own order` : `${m.full_name} · ${order.title}`} split={["Profile", `${sex}${m.sizes?.size ? " · size " + m.sizes.size : ""}`]}
          nextHref={`/my/${mid}/accessories`} skipHref={`/my/${mid}/customise`} designerBriefSent={!!count} />
      </Section>
    </>
  );
}
