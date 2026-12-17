"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card, H2, Para, Field, B, ErrorText, Note } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { signInWithPassword } from "@/lib/useAuth";
import { browserClient } from "@/lib/supabase/browser";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, MUTED, INK2, P, D } = T;
type Who = "member" | "admin" | "staff";

export function SignInForm({ next }: { next?: string }) {
  const [who, setWho] = useState<Who>("member");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const router = useRouter();

  const go = async () => {
    setErr(""); setBusy(true);
    try {
      await signInWithPassword(email, pw);
      router.push(next || (who === "staff" ? "/staff" : "/me"));
      router.refresh();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  const forgot = async () => {
    setErr("");
    if (!email.trim()) { setErr("Type your email first, then press “Forgot password?” again."); return; }
    const { error } = await browserClient().auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}/auth/callback?next=/auth/update-password` });
    if (error) setErr(error.message); else setSent(true);
  };
  const card = (id: Who, title: string, sub: string, ic: string) => {
    const on = who === id;
    return (
      <button key={id} type="button" aria-pressed={on} onClick={() => setWho(id)}
        style={{ flex: "1 1 180px", minWidth: 0, textAlign: "left", background: on ? "#F5F8FF" : "#FFFFFF", border: `2px solid ${on ? BLUE : T.BD}`, borderRadius: 14, padding: 16 }}>
        <span style={{ display: "block", marginBottom: 10 }}><Icon name={ic} size={22} color={BLUE} /></span>
        <span style={{ display: "block", font: `600 14px ${P}`, color: NAVY }}>{title}</span>
        <span style={{ display: "block", font: `400 12px/1.45 ${D}`, color: MUTED, marginTop: 3 }}>{sub}</span>
      </button>
    );
  };
  return (
    <Card pad="30px 32px" style={{ maxWidth: 640, margin: "0 auto" }}>
      <H2 size="26px">Who is signing in?</H2>
      <Para size="14px" mb={20}>We’ll open the right dashboard for you.</Para>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
        {card("member", "Team member / customer", "Your order, sizes, tracking, reviews and ZEON Points", "user")}
        {card("admin", "Admin / rep / coordinator", "Team orders, invite links, payments and production", "users")}
        {card("staff", "ZEON staff", "All orders, bills of quantities, production and discovery", "shield")}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); go(); }}>
        <Field label="Email" id="em" type="email" value={email} onChange={setEmail} autoComplete="email" required />
        <Field label="Password" id="pw" type="password" value={pw} onChange={setPw} autoComplete="current-password" required />
        <ErrorText>{err}</ErrorText>
        {sent ? <Note kind="green" icon="check" style={{ marginBottom: 12 }}>If an account exists for {email}, a reset link is on its way. Check your inbox and spam folder.</Note> : null}
        <B type="submit" kind={who === "staff" ? "navy" : "primary"} disabled={busy} style={{ width: "100%" }}>
          {busy ? <span className="zspin" /> : null}
          {who === "staff" ? "Log in to ZEON staff dashboard" : who === "admin" ? "Log in to my team dashboard" : "Log in to my dashboard"}
        </B>
      </form>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, marginTop: 16, font: `400 13px ${D}`, color: INK2 }}>
        <button type="button" onClick={forgot} style={{ background: "transparent", border: 0, padding: 0, color: BLUE, font: `400 13px ${D}` }}>Forgot password?</button>
        <span>{who === "staff" ? <>ZEON team? <Link href="/staff/signup" style={{ fontWeight: 600 }}>Create staff account</Link></> : null}{who === "staff" ? " · " : null}New here? <Link href={`/account${next ? `?next=${encodeURIComponent(next)}` : ""}`} style={{ fontWeight: 600 }}>Create account</Link></span>
      </div>
    </Card>
  );
}

export function UpdatePasswordForm() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const router = useRouter();
  return (
    <Card pad="30px 32px" style={{ maxWidth: 520, margin: "0 auto" }}>
      <H2 size="24px">Choose a new password</H2>
      <form onSubmit={async (e) => {
        e.preventDefault(); setErr("");
        if (pw.length < 8) { setErr("Use at least 8 characters."); return; }
        const { error } = await browserClient().auth.updateUser({ password: pw });
        if (error) setErr(error.message); else { setDone(true); setTimeout(() => router.push("/me"), 1200); }
      }}>
        <Field label="New password" id="npw" type="password" value={pw} onChange={setPw} autoComplete="new-password" />
        <ErrorText>{err}</ErrorText>
        {done ? <Note kind="green" icon="check">Password updated. Opening your dashboard…</Note> : <B type="submit" style={{ width: "100%" }}>Save new password</B>}
      </form>
    </Card>
  );
}
