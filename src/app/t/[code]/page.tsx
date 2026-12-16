import { redirect } from "next/navigation";
import { Marquee } from "@/components/Chrome";
import { Section, Row, Col, Note } from "@/components/ui";
import { InviteHeader, SimpleSteps, ClosedInvite } from "@/components/flow/InviteHeader";
import { InviteProfile, NextSide } from "@/components/flow/InviteProfile";
import { currentProfile } from "@/lib/auth";
import { getOrderByCode, fmtDate, type Department } from "@/lib/orders";
import { admin, hasSupabase } from "@/lib/supabase/admin";
import { TEAM_STEPS } from "@/lib/data";

export const metadata = { title: "Join your team’s uniform order" };

export default async function TeamInvite({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!hasSupabase()) return <ClosedInvite title="Almost ready" body="ZEON is finishing setup. Please try this link again shortly." />;
  const order = await getOrderByCode(decodeURIComponent(code));
  if (!order || order.kind !== "team") return <ClosedInvite title="This invite link isn’t valid" body="Check the link with your admin, or ask them to share it again." />;
  if (["dispatched", "delivered", "cancelled"].includes(order.status)) return <ClosedInvite title="This order is closed" body="Your institution’s order has already been dispatched. Ask your admin about the next order." />;
  const me = await currentProfile();
  if (me) {
    const { data: m } = await admin().from("members").select("id").eq("order_id", order.id).eq("user_id", me.id).maybeSingle();
    if (m) redirect(`/my/${m.id}`);
  }
  const { data: deps } = await admin().from("departments").select("*").eq("order_id", order.id).order("sort");
  const all = (deps || []) as Department[];
  const main = all.filter((d) => d.line === "main");
  const { data: owner } = await admin().from("profiles").select("full_name").eq("id", order.owner_id).maybeSingle();
  const ownerName = owner?.full_name || "Your admin";
  return (
    <>
      <Marquee />
      <InviteHeader code={order.code} logo={order.institution_logo} kicker={`${(order.institution_name || order.title).toUpperCase()} · ADMIN TEAM ORDER`} title={`${ownerName} is ordering uniforms for ${order.institution_name || order.title}.`}
        body={`Step 1: create your profile. Step 2: submit your measurements. Your uniform is already chosen by your department. About 3 minutes.${order.deadline ? ` Closes ${fmtDate(order.deadline)}.` : ""}`} />
      <SimpleSteps steps={TEAM_STEPS} cur={0} />
      <Section pad="30px clamp(20px,4vw,48px) 90px">
        {main.length ? (
          <Row gap="24px">
            <Col basis="520px" grow={3}>
              <InviteProfile code={order.code} team depts={(main.length ? main : all).map((d) => ({ id: d.id, name: d.name, uniform_type: d.uniform_type, colour: d.colour, units: d.units }))} ankaraNote={all.some((d) => d.line === "ankara")}
                institution={order.institution_name || order.title} itype={order.institution_type || "psh"} me={me ? { name: me.full_name || "", email: me.email || "", phone: me.phone || "", details: me.details as Record<string, string> } : null} />
            </Col>
            <Col basis="300px" grow={1}><NextSide team admin={ownerName} /></Col>
          </Row>
        ) : <Note kind="gold" icon="clock">Your admin hasn’t added departments yet. Please check back soon.</Note>}
      </Section>
    </>
  );
}
