"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { Card, H2, H3, Small, Field, Select, OptRow, Row, Col, B, Note, ErrorText } from "@/components/ui";
import { CADRE_GROUPS, CAREER_STAGES, INSTITUTION_GROUPS, CONHESS, SALARY, FEDERAL_KEYS, colourHex } from "@/lib/data";
import { registerAndSignIn, signInWithPassword, postJSON } from "@/lib/useAuth";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, INK2, D } = T;
type Dept = { id: string; name: string; uniform_type: string; colour: string; units: number };

export function InviteProfile({ code, team, depts, ankaraNote, institution, itype, me, startHref }: {
  code: string; team: boolean; depts: Dept[]; ankaraNote: boolean; institution: string; itype: string;
  me: { name: string; email: string; phone: string; details: Record<string, string> } | null; startHref?: string;
}) {
  const router = useRouter();
  const d0 = me?.details || {};
  const [f, setF] = useState({
    fn: me?.name || "", em: me?.email || "", pw: "", wa: me?.phone || "", dob: d0.dob || "", gen: d0.gender || "f", dep: d0.department || "",
    udept: depts[0]?.id || "", cadre: d0.cadre || (team ? "c_nur" : "doc"), stage: d0.stage || (team ? "jun" : "int"), inst: institution, itype: d0.itype || itype || "fth", conhess: d0.conhess || "c08", sal: d0.salary || "s0",
  });
  const [haveAcct, setHaveAcct] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const age = useMemo(() => {
    const d = new Date(f.dob); if (isNaN(d.getTime())) return "";
    const n = new Date(); let a = n.getFullYear() - d.getFullYear(); const m = n.getMonth() - d.getMonth(); if (m < 0 || (m === 0 && n.getDate() < d.getDate())) a--; return a > 0 && a < 100 ? `${a} years old` : "";
  }, [f.dob]);
  const dep = depts.find((x) => x.id === f.udept);
  const fed = FEDERAL_KEYS.includes(f.itype);

  const submit = async () => {
    setErr("");
    if (!f.fn.trim()) { setErr("Please enter your full name."); return; }
    if (!f.wa.trim()) { setErr("Please add your WhatsApp number — it’s used for order updates and reminders."); return; }
    setBusy(true);
    try {
      if (!me) {
        if (haveAcct) await signInWithPassword(f.em, f.pw);
        else await registerAndSignIn({ full_name: f.fn, email: f.em, password: f.pw, phone: f.wa });
      }
      const details = { dob: f.dob, gender: f.gen, cadre: f.cadre, stage: f.stage, itype: f.itype, conhess: fed ? f.conhess : "", salary: f.sal, institution: f.inst };
      if (startHref) {
        await postJSON("/api/profile", { full_name: f.fn, phone: f.wa, details: { ...details, department: f.dep } });
        const r = await postJSON<{ id: string; memberId: string }>("/api/orders", { kind: "solo", title: `${f.fn} — own order`, institution_name: f.inst, institution_type: f.itype });
        if (!r.ok) throw new Error(r.error);
        router.push(`/my/${r.memberId}/design`);
        router.refresh();
        return;
      }
      const r = await postJSON<{ memberId: string; kind: string }>("/api/join", { code, full_name: f.fn, phone: f.wa, department_id: f.udept, department_name: f.dep, details });
      if (!r.ok) throw new Error(r.error);
      router.push(team ? `/my/${r.memberId}/sizing` : `/my/${r.memberId}/design`);
      router.refresh();
    } catch (e) {
      const m = (e as Error).message || "Something went wrong.";
      setErr(m);
      if (/already exists/i.test(m)) setHaveAcct(true);
      setBusy(false);
    }
  };

  const chips = (lab: string, el: React.ReactNode) => <div style={{ marginBottom: 16 }}><div style={{ font: `500 12px ${D}`, color: INK2, marginBottom: 7 }}>{lab}</div>{el}</div>;

  return (
    <Card pad="26px 28px">
      <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <H2 size="24px">Create your profile</H2>
        <Small>Your details stay with your order and your ZEON profile.</Small>
        <div style={{ height: 18 }} />
        <Row gap="14px">
          <Col basis="240px"><Field label="Full name" id="fn" value={f.fn} onChange={set("fn")} autoComplete="name" required /></Col>
          <Col basis="240px"><Field label="Email" id="em" type="email" value={f.em} onChange={set("em")} autoComplete="email" readOnly={!!me} required /></Col>
        </Row>
        {me ? null : (
          <Row gap="14px">
            <Col basis="240px"><Field label={haveAcct ? "Your ZEON password" : "Create a password"} id="pw" type="password" value={f.pw} onChange={set("pw")} autoComplete={haveAcct ? "current-password" : "new-password"} hint={haveAcct ? undefined : "At least 8 characters — log in later to see your order."} required /></Col>
            <Col basis="240px"><div style={{ paddingTop: 26 }}><button type="button" onClick={() => setHaveAcct(!haveAcct)} style={{ background: "transparent", border: 0, padding: 0, color: BLUE, font: `600 12.5px ${D}` }}>{haveAcct ? "I’m new to ZEON" : "I already have a ZEON account"}</button></div></Col>
          </Row>
        )}
        <Row gap="14px">
          <Col basis="240px"><Field label="WhatsApp number" id="wa" type="tel" value={f.wa} onChange={set("wa")} autoComplete="tel" hint="Used for your order updates and reminders only." /></Col>
          <Col basis="240px"><Field label="Date of birth" id="dob" type="date" value={f.dob} onChange={set("dob")} hint={age ? `Your age: ${age}` : "Optional"} /></Col>
        </Row>
        {chips("Gender", <OptRow value={f.gen} onChange={set("gen")} options={[["f", "Female"], ["m", "Male"]]} />)}
        {team ? (
          <>
            <Select label="Department / unit — as stated by your admin" id="udept" value={f.udept} onChange={set("udept")} options={depts.map((d) => [d.id, d.name])} hint="Your answers are stored under this department in your institution’s order." />
            {dep ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", background: "#F5F8FF", border: "1px solid #D8E5FF", borderRadius: 12, padding: "12px 14px", margin: "-2px 0 16px" }}>
                <span style={{ width: 22, height: 22, borderRadius: 999, background: colourHex(dep.colour), border: "1px solid rgba(16,31,57,.2)", flex: "none" }} />
                <span style={{ font: `600 13px ${D}`, color: NAVY }}>Your uniform: {dep.uniform_type} · {dep.colour} · ×{dep.units}</span>
                {ankaraNote ? <span style={{ font: `400 12.5px ${D}`, color: INK2 }}>+ Ankara set, colour-matched</span> : null}
              </div>
            ) : null}
          </>
        ) : <Field label="Department / unit" id="dep" value={f.dep} onChange={set("dep")} placeholder="e.g. Internal Medicine" />}
        <Row gap="14px">
          <Col basis="240px"><Select label="Cadre / role" id="cadre" value={f.cadre} onChange={set("cadre")} groups={CADRE_GROUPS} /></Col>
          <Col basis="240px"><Select label="Career stage" id="stage" value={f.stage} onChange={set("stage")} options={CAREER_STAGES} /></Col>
        </Row>
        <Field label="Institution" id="inst" value={f.inst} onChange={set("inst")} readOnly={team} hint={team ? "Set by your admin’s order." : undefined} />
        <Select label="Type of institution" id="itype" value={f.itype} onChange={set("itype")} groups={INSTITUTION_GROUPS} hint="CONHESS level appears only for federal health institutions." />
        {fed ? (
          <div style={{ background: "#F5F8FF", border: "1px solid #D8E5FF", borderRadius: 12, padding: "14px 14px 2px", margin: "-2px 0 16px" }}>
            <Select label="CONHESS level — federal health workers" id="conhess" value={f.conhess} onChange={set("conhess")} options={CONHESS} hint="Consolidated Health Salary Structure, used in federal hospitals and medical centres." />
          </div>
        ) : null}
        <Select label="Monthly salary range (optional)" id="sal" value={f.sal} onChange={set("sal")} options={SALARY} hint="Private. Only used, without your name, in ZEON’s pricing research." />
        {team ? <><div style={{ height: 6 }} /><Note kind="blue" icon="ruler">Next you’ll submit your measurements — pick your size, measure yourself with our guide, or book a session.</Note></> : null}
        <div style={{ height: 16 }} />
        <ErrorText>{err}</ErrorText>
        <B type="submit" disabled={busy}>{busy ? <span className="zspin" /> : null} Create profile &amp; continue to {team ? "measurements" : "product design"} <Icon name="arrow" size={16} color="#fff" /></B>
        {!me ? <div style={{ marginTop: 12 }}><Small>Already signed in elsewhere? <Link href={`/signin?next=${encodeURIComponent(startHref || (team ? `/t/${code}` : `/i/${code}`))}`} style={{ fontWeight: 600 }}>Log in first</Link> and we’ll fill this in.</Small></div> : null}
      </form>
    </Card>
  );
}

export function NextSide({ team, admin }: { team: boolean; admin: string }) {
  const items: [string, string][] = team
    ? [["ruler", "Submit your measurements — size chart, guided measuring, or a session at your hospital or the ZEON Studio."], ["users", `Your details land under your department in the order. ${admin} sees who has submitted.`], ["bell", "You’ll get your order updates on WhatsApp and on your ZEON dashboard."], ["star", "Afterwards: review your fit, earn ZEON Points, and join Voice of Healthcare if you like."]]
    : [["upload", "Product design first: upload a clear picture of a style you already have, sketch one, or get inspired on Pinterest or by a ZEON designer."], ["pen", "Personalise with your name and department."], ["ruler", "Add your size or measurements."], ["lock", "Pay 100% for your own order by bank transfer. Production starts when your team is released."]];
  return (
    <Card pad="20px 22px">
      <H3>What happens next</H3>
      {items.map(([i, t]) => <div key={t} style={{ display: "flex", gap: 12, padding: "11px 0", borderBottom: "1px solid #F2F5F9" }}><Icon name={i} size={18} color={BLUE} /><div style={{ font: `400 13px/1.5 ${D}`, color: INK2 }}>{t}</div></div>)}
    </Card>
  );
}
