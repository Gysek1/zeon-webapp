"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card, H2, Para, Field, B, ErrorText } from "@/components/ui";
import { registerAndSignIn, postJSON } from "@/lib/useAuth";
import * as T from "@/lib/tokens";

export function StaffSignUp({ signedInAs }: { signedInAs?: string | null }) {
  const router = useRouter();
  const [f, setF] = useState({ full_name: "", email: "", password: "", staff_code: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const done = () => { router.push("/staff"); router.refresh(); };
  const submit = async () => {
    setErr(""); setBusy(true);
    try {
      if (signedInAs) {
        const r = await postJSON("/api/staff/join", { code: f.staff_code });
        if (!r.ok) throw new Error(r.error || "That staff code isn’t right.");
      } else {
        await registerAndSignIn(f);
      }
      done();
    } catch (e) { setErr((e as Error).message); setBusy(false); }
  };
  return (
    <Card pad="30px 32px" style={{ maxWidth: 520, margin: "0 auto" }}>
      <H2 size="26px">{signedInAs ? "Add staff access" : "Create ZEON staff account"}</H2>
      <Para size="14px" mb={20}>{signedInAs ? `You’re signed in as ${signedInAs}. Enter the private staff code to unlock the staff dashboard.` : "For the ZEON team only. You’ll need the private staff code from the founder."}</Para>
      <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
        {signedInAs ? null : (
          <>
            <Field label="Full name" id="sname" value={f.full_name} onChange={set("full_name")} autoComplete="name" required />
            <Field label="Email" id="semail" type="email" value={f.email} onChange={set("email")} autoComplete="email" required />
            <Field label="Password" id="spw" type="password" value={f.password} onChange={set("password")} autoComplete="new-password" hint="At least 8 characters." required />
          </>
        )}
        <Field label="ZEON staff code" id="scode2" type="password" value={f.staff_code} onChange={set("staff_code")} required />
        <ErrorText>{err}</ErrorText>
        <B type="submit" kind="navy" disabled={busy} style={{ width: "100%" }}>{busy ? <span className="zspin" /> : null} {signedInAs ? "Unlock staff dashboard" : "Create staff account"}</B>
      </form>
      {signedInAs ? null : <div style={{ marginTop: 16, font: `400 13px ${T.D}`, color: T.INK2 }}>Already have an account? <Link href="/signin" style={{ fontWeight: 600 }}>Log in</Link></div>}
    </Card>
  );
}
