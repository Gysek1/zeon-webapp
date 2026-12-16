import { redirect } from "next/navigation";
import { PublicPage } from "@/components/Chrome";
import { Section, Card, H2, Para } from "@/components/ui";
import { StaffJoin } from "@/components/staff/StaffActions";
import { requireProfile } from "@/lib/auth";

export const metadata = { title: "ZEON staff access" };

export default async function Join() {
  const me = await requireProfile("/staff/join");
  if (me.role === "staff") redirect("/staff");
  return (
    <PublicPage active="">
      <Section pad="56px clamp(20px,4vw,48px) 80px">
        <Card pad="30px 32px" style={{ maxWidth: 560, margin: "0 auto" }}>
          <H2 size="24px">ZEON staff access</H2>
          <Para size="14px" mb={18}>You’re signed in as {me.email}. Enter the private staff code to open the staff dashboard on this account.</Para>
          <StaffJoin />
        </Card>
      </Section>
    </PublicPage>
  );
}
