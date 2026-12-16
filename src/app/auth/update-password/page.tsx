import { PublicPage } from "@/components/Chrome";
import { Section } from "@/components/ui";
import { UpdatePasswordForm } from "@/components/auth/SignInForm";

export default function UpdatePassword() {
  return (
    <PublicPage active="">
      <Section pad="56px clamp(20px,4vw,48px) 80px"><UpdatePasswordForm /></Section>
    </PublicPage>
  );
}
