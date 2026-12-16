import { Marquee } from "@/components/Chrome";
import { Section, Row, Col } from "@/components/ui";
import { InviteHeader, SimpleSteps } from "@/components/flow/InviteHeader";
import { InviteProfile, NextSide } from "@/components/flow/InviteProfile";
import { currentProfile } from "@/lib/auth";
import { INDIV_STEPS } from "@/lib/data";

export const metadata = { title: "Design your scrubs" };

export default async function Start() {
  const me = await currentProfile();
  return (
    <>
      <Marquee />
      <InviteHeader code="INDIVIDUAL ORDER" kicker="DESIGN YOUR SCRUBS · MADE TO ORDER" title="Scrubs made for you, by ZEON."
        body="Create your profile, then design your scrubs — upload a style you love, sketch one, or get help from a ZEON designer. Add accessories, personalise, add your size and pay. About 6 minutes." />
      <SimpleSteps steps={INDIV_STEPS} cur={0} />
      <Section pad="30px clamp(20px,4vw,48px) 90px">
        <Row gap="24px">
          <Col basis="520px" grow={3}>
            <InviteProfile code="" team={false} depts={[]} ankaraNote={false} institution={me?.org_name || ""} itype={me?.org_type || "fth"} startHref="/start"
              me={me ? { name: me.full_name || "", email: me.email || "", phone: me.phone || "", details: me.details as Record<string, string> } : null} />
          </Col>
          <Col basis="300px" grow={1}><NextSide team={false} admin="You" /></Col>
        </Row>
      </Section>
    </>
  );
}
