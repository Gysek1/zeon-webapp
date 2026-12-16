import { Section } from "@/components/ui";
import { SizingStep } from "@/components/flow/SizingStep";
import { MemberHeader } from "@/components/flow/MemberHeader";
import { memberPage } from "@/lib/guards";

export const metadata = { title: "Sizing" };

export default async function MemberSizing({ params }: { params: Promise<{ mid: string }> }) {
  const { mid } = await params;
  const { m, order, me } = await memberPage(mid, `/my/${mid}/sizing`);
  const team = order.kind === "team";
  const initial = Object.keys(m.sizes || {}).length ? m.sizes : (me.sizes as typeof m.sizes) || {};
  return (
    <>
      <MemberHeader order={order} m={m} cur={team ? 2 : 5} back={team ? `/my/${mid}` : `/my/${mid}/customise`} />
      <Section pad="32px clamp(20px,3vw,40px) 100px">
        <SizingStep memberId={mid} initial={initial} submitOnContinue={team} defaultSex={m.details?.gender === "m" ? "m" : "f"} defaultWhere={team ? "site" : "studio"}
          nextHref={team ? `/my/${mid}?submitted=1` : `/my/${mid}/review`} nextLabel={team ? `Submit to ${order.institution_name || order.title}’s order` : "Continue to order review"}
          after={team ? `Your measurements go to your admin’s live tracker under ${m.department_name || "your department"}.` : "Attached to your order and saved to your ZEON profile for reorders."} />
      </Section>
    </>
  );
}
