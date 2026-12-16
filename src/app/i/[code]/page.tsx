import { redirect } from "next/navigation";
import { Marquee } from "@/components/Chrome";
import { Section, Row, Col } from "@/components/ui";
import { InviteHeader, SimpleSteps, ClosedInvite } from "@/components/flow/InviteHeader";
import { InviteProfile, NextSide } from "@/components/flow/InviteProfile";
import { currentProfile } from "@/lib/auth";
import { getOrderByCode, fmtDate } from "@/lib/orders";
import { admin, hasSupabase } from "@/lib/supabase/admin";
import { INDIV_STEPS } from "@/lib/data";

export const metadata = { title: "Order your scrubs with your team" };

export default async function GroupInvite({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!hasSupabase()) return <ClosedInvite title="Almost ready" body="ZEON is finishing setup. Please try this link again shortly." />;
  const order = await getOrderByCode(decodeURIComponent(code));
  if (!order || order.kind !== "group") return <ClosedInvite title="This invite link isn’t valid" body="Check the link with your representative, or ask them to share it again." />;
  if (["in_production", "dispatched", "delivered", "cancelled"].includes(order.status)) return <ClosedInvite title="This team order is closed" body="Production has started for this team. Ask your representative about the next order, or design your own scrubs on ZEON." />;
  const me = await currentProfile();
  if (me) {
    const { data: m } = await admin().from("members").select("id").eq("order_id", order.id).eq("user_id", me.id).maybeSingle();
    if (m) redirect(`/my/${m.id}`);
  }
  const { data: owner } = await admin().from("profiles").select("full_name").eq("id", order.owner_id).maybeSingle();
  const rep = owner?.full_name || "Your representative";
  return (
    <>
      <Marquee />
      <InviteHeader code={order.code} kicker={`${order.title.toUpperCase()} · INDIVIDUALISED TEAM ORDER`} title={`${rep} is ordering scrubs for ${order.title}.`}
        body={`Create your profile, then start with product design — upload your own design, sketch one, or get inspired on Pinterest or by a ZEON designer. You pay 100% for your own order. About 6 minutes.${order.deadline ? ` Closes ${fmtDate(order.deadline)}.` : ""}`} />
      <SimpleSteps steps={INDIV_STEPS} cur={0} />
      <Section pad="30px clamp(20px,4vw,48px) 90px">
        <Row gap="24px">
          <Col basis="520px" grow={3}>
            <InviteProfile code={order.code} team={false} depts={[]} ankaraNote={false} institution={order.institution_name || ""} itype={order.institution_type || "fth"}
              me={me ? { name: me.full_name || "", email: me.email || "", phone: me.phone || "", details: me.details as Record<string, string> } : null} />
          </Col>
          <Col basis="300px" grow={1}><NextSide team={false} admin={rep} /></Col>
        </Row>
      </Section>
    </>
  );
}
