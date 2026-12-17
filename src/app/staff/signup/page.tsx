import { redirect } from "next/navigation";
import { PublicPage } from "@/components/Chrome";
import { Section } from "@/components/ui";
import { StaffSignUp } from "@/components/auth/StaffSignUp";
import { currentProfile } from "@/lib/auth";

export const metadata = { title: "ZEON staff account" };

export default async function StaffSignUpPage() {
  const me = await currentProfile();
  if (me?.role === "staff") redirect("/staff");
  return (
    <PublicPage active="">
      <Section pad="56px clamp(20px,4vw,48px) 80px"><StaffSignUp signedInAs={me ? me.full_name || me.email : null} /></Section>
    </PublicPage>
  );
}
