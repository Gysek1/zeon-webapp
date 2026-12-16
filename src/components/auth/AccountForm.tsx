"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card, H2, H3, Para, Small, Divider, Field, Select, B, ErrorText, Note, Row, Col } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { INSTITUTION_GROUPS } from "@/lib/data";
import { registerAndSignIn } from "@/lib/useAuth";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, BLUE_S, MUTED, INK2, P, D, M } = T;

export function AccountForm({ signedInAs, initialPath, head, inst, next }: { signedInAs?: string | null; initialPath: "admin" | "indiv"; head?: string; inst?: string; next?: string }) {
  const [path, setPath] = useState<"admin" | "indiv">(initialPath);
  const [f, setF] = useState({ full_name: "", email: "", password: "", phone: "", org_name: "", org_email: "", org_type: inst || "psh" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const dest = next || `/orders/new?type=${path === "admin" ? "admin" : "rep"}${head ? `&head=${head}` : ""}`;

  const choice = (id: "indiv" | "admin", letter: string, code: string, title: string, body: string, eg: string, b2: string) => {
    const on = path === id;
    return (
      <button type="button" aria-pressed={on} onClick={() => setPath(id)}
        style={{ display: "block", width: "100%", textAlign: "left", background: on ? "#F5F8FF" : "#FFFFFF", border: `2px solid ${on ? BLUE : T.BD}`, borderRadius: 16, padding: "22px 24px", marginBottom: 12, position: "relative" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, flexWrap: "wrap" }}>
          <span style={{ width: 28, height: 28, borderRadius: 8, background: BLUE_S, color: BLUE, font: `600 12px ${P}`, display: "grid", placeItems: "center" }}>{letter}</span>
          <span style={{ font: `600 17px ${P}`, color: NAVY }}>{title}</span>
          <span style={{ font: `500 11px ${M}`, color: MUTED }}>{code}</span>
        </span>
        <span style={{ display: "block", font: `400 13.5px/1.6 ${D}`, color: INK2, marginBottom: 6, paddingRight: 28 }}>{body}</span>
        <span style={{ display: "block", font: `400 12px ${D}`, color: MUTED }}>{eg} · {b2}</span>
        {on ? <span style={{ position: "absolute", top: 22, right: 22, width: 22, height: 22, borderRadius: 999, background: BLUE, display: "grid", placeItems: "center" }}><Icon name="check" size={13} color="#fff" sw={3} /></span> : null}
      </button>
    );
  };

  const submit = async () => {
    setErr(""); setBusy(true);
    try {
      await registerAndSignIn(f);
      router.push(dest);
      router.refresh();
    } catch (e) { setErr((e as Error).message); setBusy(false); }
  };

  return (
    <Row gap="40px">
      <Col basis="440px" grow={3}>
        <H2 size="28px">Who picks the items and sizes?</H2>
        <Para mb={22}>This sets your order type. You can switch before payment, not after production is locked.</Para>
        {choice("indiv", "A", "ORDER TYPE A", "Individualised team order", "Each member picks items and sizes through your invite link and pays for their own order. Maximum personalisation.", "e.g. intern batch, medical class, health team", "You are the team representative")}
        {choice("admin", "B", "ORDER TYPE B", "Admin team order", "You enter departments, uniform types and colours. Members add their details and measurements. Bulk embroidery, one invoice.", "e.g. hospital or nursing school bulk order", "You are the admin")}
        <Note kind="grey" icon="user">Ordering only for yourself? <Link href="/start" style={{ fontWeight: 600 }}>Design your own scrubs</Link>. Already have an account? <Link href={`/signin?next=${encodeURIComponent(dest)}`} style={{ fontWeight: 600 }}>Log in</Link> and your saved orders open on your dashboard.</Note>
      </Col>
      <Col basis="380px" grow={2}>
        {signedInAs ? (
          <Card pad="24px 26px">
            <H3 size="17px">You’re signed in</H3>
            <Small>as {signedInAs}</Small>
            <Divider m="16px 0 18px" />
            <B onClick={() => router.push(dest)} style={{ width: "100%" }}>Continue to order setup <Icon name="arrow" size={16} color="#fff" /></B>
          </Card>
        ) : (
          <Card pad="24px 26px">
            <H3 size="17px">Create admin / team rep account</H3>
            <Small>Takes about a minute</Small>
            <Divider m="16px 0 18px" />
            <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
              <Field label="Full name — admin / team representative" id="aname" value={f.full_name} onChange={set("full_name")} autoComplete="name" required />
              <Field label="Email" id="aemail" type="email" value={f.email} onChange={set("email")} autoComplete="email" required />
              <Field label="Password" id="apw" type="password" value={f.password} onChange={set("password")} autoComplete="new-password" hint="At least 8 characters." required />
              <Field label="WhatsApp number" id="aphone" type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" hint="For order updates only." />
              <Field label="Organisation, team or class name" id="aorg" value={f.org_name} onChange={set("org_name")} hint="Make it distinctive nationwide, e.g. “UCH Pharmacy Interns Batch C 2026/2027”." />
              <Field label="Organisational email (optional)" id="aorgmail" type="email" value={f.org_email} onChange={set("org_email")} placeholder="name@hospital.org" />
              <Select label="Organisation type" id="otype" value={f.org_type} onChange={set("org_type")} groups={INSTITUTION_GROUPS} />
              <ErrorText>{err}</ErrorText>
              <B type="submit" disabled={busy} style={{ width: "100%", marginTop: 6 }}>{busy ? <span className="zspin" /> : null} Continue to order setup <Icon name="arrow" size={16} color="#fff" /></B>
              <div style={{ textAlign: "center", marginTop: 12 }}><Small>By continuing you agree to ZEON’s terms and data policy.</Small></div>
            </form>
          </Card>
        )}
      </Col>
    </Row>
  );
}
