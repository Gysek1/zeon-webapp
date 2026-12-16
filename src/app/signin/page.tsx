import type { Metadata } from "next";
import { PublicPage } from "@/components/Chrome";
import { Section } from "@/components/ui";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = { title: "Log in" };

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safe = next && next.startsWith("/") && !next.startsWith("//") ? next : undefined;
  return (
    <PublicPage active="">
      <Section pad="56px clamp(20px,4vw,48px) 80px"><SignInForm next={safe} /></Section>
    </PublicPage>
  );
}
