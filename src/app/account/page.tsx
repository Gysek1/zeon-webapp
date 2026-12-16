import type { Metadata } from "next";
import Link from "next/link";
import { Marquee, FlowHeader } from "@/components/Chrome";
import { Section } from "@/components/ui";
import { AccountForm } from "@/components/auth/AccountForm";
import { currentProfile } from "@/lib/auth";
import { ADMIN_STEPS } from "@/lib/data";

export const metadata: Metadata = { title: "Create account and order path" };

export default async function Account({ searchParams }: { searchParams: Promise<{ type?: string; head?: string; inst?: string; next?: string }> }) {
  const sp = await searchParams;
  const me = await currentProfile();
  const next = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : undefined;
  return (
    <>
      <Marquee />
      <FlowHeader tag="TEAMS" steps={ADMIN_STEPS} cur={1} back="/teams" right={me ? <span>Signed in</span> : <>Already set up? <Link href="/signin" style={{ fontWeight: 600 }}>Log in</Link></>} />
      <Section pad="40px clamp(20px,4vw,40px) 60px">
        <AccountForm signedInAs={me ? me.full_name || me.email : null} initialPath={sp.type === "rep" || sp.type === "indiv" ? "indiv" : "admin"} head={sp.head && /^\d+$/.test(sp.head) ? sp.head : undefined} inst={sp.inst} next={next} />
      </Section>
    </>
  );
}
