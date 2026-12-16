"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Card, H2, H3, Para, Small, Mono, Field, Select, Stepper, Row, Col, A, B, Note, ErrorText, Bar, Divider, OptRow, Badge, Switch } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { InstLookup } from "@/components/InstLookup";
import { InviteLink } from "@/components/Share";
import { DeptTable, type DeptRow } from "./DeptTable";
import { INSTITUTION_GROUPS, MEMACH_MAIN, MEMACH_ANKARA, PRICE_SETS } from "@/lib/data";
import { postJSON } from "@/lib/useAuth";
import * as T from "@/lib/tokens";

const { NAVY, MUTED, INK2, BLUE, P, D, M, naira } = T;

type Existing = { id: string; code: string; title: string; institution_name: string | null; institution_type: string | null; institution_logo: string | null; address: string | null; headcount: number; org_email: string | null; deadline: string | null; status: string; rep_pct: number | null; rep_status: string };
type DeptIn = { id: string; line: "main" | "ankara"; name: string; uniform_type: string; colour: string; users: number; units: number };
type Counts = { profiles: Record<string, number>; measured: Record<string, number>; total: number; submitted: number; paid: number };

const key = () => Math.random().toString(36).slice(2);
const isoIn = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };

export function AdminSetup({ order, departments, counts, defaults }: { order?: Existing; departments?: DeptIn[]; counts?: Counts; defaults: { name?: string; head?: number; type?: string; email?: string } }) {
  const router = useRouter();
  const [title, setTitle] = useState(order?.title || defaults.name || "");
  const [addr, setAddr] = useState(order?.address || "");
  const [head, setHead] = useState(order?.headcount || defaults.head || 50);
  const [itype, setItype] = useState(order?.institution_type || defaults.type || "psh");
  const [logo, setLogo] = useState(order?.institution_logo || "");
  const [orgEmail, setOrgEmail] = useState(order?.org_email || defaults.email || "");
  const [rows, setRows] = useState<DeptRow[]>(departments?.length ? departments.map((d) => ({ ...d, key: d.id })) : [
    { key: key(), line: "main", name: "", uniform_type: "Scrubs", colour: "Navy Blue", users: 1, units: 2 },
  ]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [toMem, setToMem] = useState(true);
  const [toStaff, setToStaff] = useState(true);

  const loadExample = () => {
    setTitle("Merry Ehanire Mother and Child Hospital (MEMACH)");
    setAddr("No 17 Rueben Agho Street, off 2nd Ugbor Street, GRA, Benin, Edo State");
    setHead(83); setItype("psh"); setLogo("/brand/memach.png");
    setRows([...MEMACH_MAIN.map(([n, u, c, us, un]) => ({ key: key(), line: "main" as const, name: n, uniform_type: u, colour: c, users: us, units: un })),
      ...MEMACH_ANKARA.map(([n, u, c, us, un]) => ({ key: key(), line: "ankara" as const, name: n, uniform_type: u, colour: c, users: us, units: un }))]);
  };

  const save = async (then: "design" | "dash") => {
    setErr("");
    const deps = rows.filter((r) => r.name.trim());
    if (!title.trim()) { setErr("Please enter the name of the hospital or department."); return; }
    if (!deps.length) { setErr("Add at least one department row."); return; }
    setBusy(then);
    const payload = { title, institution_name: title, institution_type: itype, institution_logo: logo, address: addr, headcount: head, org_email: orgEmail, departments: deps.map(({ id, line, name, uniform_type, colour, users, units }) => ({ id, line, name, uniform_type, colour, users, units })) };
    const r = order ? await postJSON(`/api/orders/${order.id}`, { action: "setup", ...payload }) : await postJSON<{ id: string }>("/api/orders", { kind: "team", ...payload });
    if (!r.ok) { setErr(r.error || "Couldn’t save."); setBusy(null); return; }
    const id = order?.id || (r as { id?: string }).id;
    router.push(then === "design" ? `/orders/${id}/design` : `/orders/${id}`);
    router.refresh();
  };

  const totalStaff = rows.filter((r) => r.line === "main").reduce((s, r) => s + (r.users || 0), 0) || head;
  return (
    <Row gap="32px">
      <Col basis="640px" grow={5}>
        <H2 size="28px">Admin order setup</H2>
        <Para mb={18}>Enter departments once. Members open your invite link only to add their profile and measurements — their answers fill this table, department by department.</Para>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
          <B kind="ghost" size="sm" onClick={loadExample}><Icon name="refresh" size={14} /> Load the MEMACH example</B>
        </div>
        <InstLookup initial={order?.institution_name || ""} onUse={(i) => { if (i) { setTitle(i.name); setItype(i.typeKey); if (i.logo) setLogo(i.logo); } }} />
        <div style={{ height: 18 }} />
        <Card pad="20px 22px" style={{ marginBottom: 18 }}>
          <Row gap="16px">
            <Col basis="320px" grow={2}><Field label="Name of the hospital / department" id="hosp" value={title} onChange={setTitle} /></Col>
            <Col basis="200px" grow={1}><Stepper label="Total headcount expected" value={head} onChange={setHead} min={1} max={5000} unit="staff" /></Col>
          </Row>
          <div style={{ height: 12 }} />
          <Row gap="16px">
            <Col basis="320px" grow={2}><Field label="Hospital address" id="addr" value={addr} onChange={setAddr} /></Col>
            <Col basis="200px" grow={1}><Select label="Institution type" id="itype" value={itype} onChange={setItype} groups={INSTITUTION_GROUPS} /></Col>
          </Row>
          <Field label="Organisation email (optional)" id="oemail" type="email" value={orgEmail} onChange={setOrgEmail} mb={0} />
        </Card>
        <DeptTable title="Main scrubs" rows={rows} onChange={setRows} line="main" />
        <div style={{ height: 18 }} />
        <DeptTable title="Ankara scrubs" rows={rows} onChange={setRows} line="ankara" />
        <div style={{ marginTop: 12 }}><Small>Prices follow the MEMACH contract rates: {PRICE_SETS.map((p) => `${p.item.split(" (")[0]} ${naira(p.per)}`).join(" · ")}. ZEON confirms everything in your bill of quantities.</Small></div>
      </Col>
      <Col basis="320px" grow={2}>
        <Card pad="20px 22px" style={{ marginBottom: 16 }}>
          <Mono>Unique Order ID</Mono>
          <div style={{ font: `600 24px ${M}`, color: order ? NAVY : "#C9D1DE", margin: "8px 0 6px" }}>{order?.code || "ZN-•••-••••-•••"}</div>
          <Small>{order ? "Every wearer gets a sub-ID, e.g. …-N07." : "Generated when you save: ZN · institution · year-month · headcount."}</Small>
        </Card>
        <Card pad="20px 22px" style={{ marginBottom: 16 }}>
          <H3>Team member invite link</H3>
          <Small>Opens the team-member flow: create a profile, then submit measurements.</Small>
          {order ? (
            <>
              <InviteLink path={`/t/${order.code}`} waText={`Hello team, please add your uniform details and measurements for ${order.title}${order.deadline ? " before " + order.deadline : ""}:`} />
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", margin: "12px 0 6px", font: `500 11.5px ${D}`, color: MUTED }}>
                <span>Link opens</span><Badge kind="blue">1 · PROFILE</Badge><Icon name="arrow" size={12} color={MUTED} /><Badge kind="blue">2 · MEASUREMENTS</Badge><Icon name="arrow" size={12} color={MUTED} /><Badge kind="green">3 · DONE</Badge>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, margin: "12px 0 4px" }}>
                <Switch on={toMem} onChange={setToMem} label="Post to your staff WhatsApp group" sub="Share on WhatsApp opens with the link ready — you choose the group" />
                <Switch on={toStaff} onChange={setToStaff} label="ZEON staff see responses" sub="Your account manager sees responses as they arrive" />
              </div>
            </>
          ) : <div style={{ marginTop: 12 }}><Note kind="grey" icon="link">Your invite link appears here as soon as you save the setup.</Note></div>}
        </Card>
        <Card pad="20px 22px" style={{ marginBottom: 16 }}>
          <H3>Live response tracker</H3>
          <Small>Fills as members submit — profiles first, then measurements. Also on your admin dashboard.</Small>
          <div style={{ display: "flex", gap: 20, margin: "12px 0 8px" }}>
            {[["profiles", counts?.total || 0], ["measurements", counts?.submitted || 0]].map(([l, v]) => (
              <div key={l as string}><div style={{ font: `600 26px ${P}`, color: NAVY }}>{v}</div><div style={{ font: `400 11.5px ${D}`, color: MUTED }}>{l} of {totalStaff}</div></div>
            ))}
          </div>
          <Bar pct={Math.max(2, ((counts?.submitted || 0) / Math.max(1, totalStaff)) * 100)} color={BLUE} />
          <div style={{ marginTop: 10 }}>
            {rows.filter((r) => r.line === "main" && r.name).slice(0, 6).map((r) => (
              <div key={r.key} style={{ display: "grid", gridTemplateColumns: "1fr 60px 60px", gap: 8, font: `400 12.5px ${D}`, color: INK2, padding: "7px 0", borderBottom: "1px solid #F2F5F9" }}>
                <span>{r.name}</span><span style={{ color: MUTED, textAlign: "right" }}>{counts?.profiles[r.id || ""] || 0} / {r.users}</span><span style={{ color: MUTED, textAlign: "right" }}>{counts?.measured[r.id || ""] || 0} / {r.users}</span>
              </div>
            ))}
          </div>
        </Card>
        <ErrorText>{err}</ErrorText>
        <B onClick={() => save("design")} disabled={!!busy} style={{ width: "100%" }}>{busy === "design" ? <span className="zspin" /> : null} Save and continue to product design <Icon name="arrow" size={16} color="#fff" /></B>
        <div style={{ height: 8 }} />
        <B kind="ghost" onClick={() => save("dash")} disabled={!!busy} style={{ width: "100%" }}>{busy === "dash" ? <span className="zspin" /> : null} Save and finish later</B>
      </Col>
    </Row>
  );
}

// ---------------- representative (individualised team order) ----------------
export function RepSetup({ order, counts, defaults }: { order?: Existing; counts?: Counts; defaults: { name?: string; head?: number; type?: string; email?: string } }) {
  const router = useRouter();
  const [team, setTeam] = useState(order?.title || defaults.name || "");
  const [inst, setInst] = useState(order?.institution_name || "");
  const [itype, setItype] = useState(order?.institution_type || defaults.type || "fth");
  const [head, setHead] = useState(order?.headcount || defaults.head || 30);
  const [orgEmail, setOrgEmail] = useState(order?.org_email || defaults.email || "");
  const [win, setWin] = useState<"3" | "7" | "14">("14");
  const [deadline, setDeadline] = useState(order?.deadline || isoIn(14));
  const [send, setSend] = useState<"yes" | "no">("yes");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const check = useMemo(() => {
    const v = team.trim();
    const words = v.split(/\s+/).filter(Boolean).length;
    return { ok: words >= 5 && /(19|20)\d\d/.test(v) && /(batch|class|set|level|intake|cohort|unit|department|dept|year|interns?|officers?|students?)/i.test(v) };
  }, [team]);

  const submit = async () => {
    setErr("");
    if (!team.trim()) { setErr("Please name your team, organisation or class."); return; }
    setBusy(true);
    const payload = { title: team, institution_name: inst || team, institution_type: itype, headcount: head, org_email: orgEmail, deadline };
    const r = order ? await postJSON(`/api/orders/${order.id}`, { action: "setup", ...payload }) : await postJSON<{ id: string }>("/api/orders", { kind: "group", ...payload });
    setBusy(false);
    if (!r.ok) { setErr(r.error || "Couldn’t save."); return; }
    const id = order?.id || (r as { id?: string }).id;
    router.push(order ? `/orders/${id}` : `/orders/${id}/setup?created=1`);
    router.refresh();
  };

  return (
    <Row gap="32px">
      <Col basis="520px" grow={3}>
        <Card pad="26px 28px">
          <H2 size="26px">Individualised order setup</H2>
          <Para size="13.5px" mb={20}>Each member opens your link, creates a profile, chooses their own style, colours, personalisation and size, and pays 100% for their own order.</Para>
          <InstLookup initial={inst} onUse={(i) => { if (i) { setInst(i.name); setItype(i.typeKey); } }} />
          <div style={{ height: 18 }} />
          <Field label="Name of team, organisation or class" id="team" value={team} onChange={setTeam} hint="Make it distinctive nationwide: institution + group + batch/level + year." />
          {team.trim() ? (check.ok
            ? <div style={{ margin: "-4px 0 16px" }}><Note kind="green" icon="check">Distinctive name — easy for members to recognise.</Note></div>
            : <div style={{ margin: "-4px 0 16px" }}><Note kind="red" icon="bell"><b>This name isn’t distinctive enough.</b> Add the institution, group, batch or level, and the year — e.g. “UCH Pharmacy Interns Batch C 2026/2027” or “MBBS Students 300 Level, College of Medicine, University of Ibadan”.</Note></div>) : null}
          <Row gap="16px">
            <Col basis="240px"><Field label="Institution" id="inst" value={inst} onChange={setInst} placeholder="e.g. University of Benin Teaching Hospital (UBTH)" /></Col>
            <Col basis="220px"><Select label="Institution type" id="itype" value={itype} onChange={setItype} groups={INSTITUTION_GROUPS} /></Col>
          </Row>
          <Row gap="16px">
            <Col basis="220px"><Stepper label="Total headcount (expected)" value={head} onChange={setHead} min={1} max={2000} unit="members" /></Col>
            <Col basis="240px"><Field label="Organisation email (optional)" id="torg" type="email" value={orgEmail} onChange={setOrgEmail} /></Col>
          </Row>
          <div style={{ font: `500 12px ${D}`, color: INK2, margin: "4px 0 8px" }}>Time to complete the order</div>
          <Row gap="12px" align="flex-end">
            <OptRow value={win} onChange={(w) => { setWin(w); setDeadline(isoIn(parseInt(w, 10))); }} options={[["3", "3 days"], ["7", "7 days"], ["14", "14 days"]]} />
            <div style={{ flex: "1 1 200px" }}><Field label="Members’ deadline (also the payment deadline)" id="dl" type="date" value={deadline} onChange={setDeadline} mb={0} /></div>
          </Row>
          <div style={{ marginTop: 16 }}><Note kind="blue" icon="users">You don’t build a collection. Members pick their own styles, colours, personalisation and sizes after opening your link.</Note></div>
          <Divider m="20px 0" />
          <ErrorText>{err}</ErrorText>
          {order ? (
            <>
              <H3>Individual order invite link</H3>
              <div style={{ font: `500 12px ${D}`, color: INK2, margin: "10px 0 8px" }}>Send invite order links to team members?</div>
              <OptRow value={send} onChange={setSend} variant="blue" options={[["yes", "Yes, send now"], ["no", "Not yet"]]} />
              {send === "yes" ? <InviteLink path={`/i/${order.code}`} waText={`Order your ZEON scrubs with ${order.title}. Design, size and pay for your own set before ${order.deadline || "the deadline"}:`} />
                : <div style={{ marginTop: 12 }}><Note kind="grey">The link stays on your representative dashboard. Send it whenever you’re ready.</Note></div>}
              <div style={{ height: 14 }} />
              <B kind="ghost" onClick={submit} disabled={busy} style={{ width: "100%" }}>{busy ? <span className="zspin" /> : null} Save changes</B>
            </>
          ) : (
            <B kind="navy" onClick={submit} disabled={busy} style={{ width: "100%" }}>{busy ? <span className="zspin" /> : null} Submit and generate invite link</B>
          )}
        </Card>
      </Col>
      <Col basis="320px" grow={2}>
        <Card pad="20px 22px" style={{ marginBottom: 16 }}>
          <Mono>Unique Order ID</Mono>
          <div style={{ font: `600 24px ${M}`, color: order ? NAVY : "#C9D1DE", margin: "8px 0 6px" }}>{order?.code || "ZN-•••-••••-•••"}</div>
          <Small>Generated from your setup details: ZN · institution · year-month · headcount.</Small>
        </Card>
        <Card pad="20px 22px" style={{ marginBottom: 16 }}>
          <H3>Live order-response tracker</H3>
          <div style={{ display: "flex", gap: 18, margin: "14px 0 10px", flexWrap: "wrap" }}>
            {[[counts?.total || 0, "profiles"], [counts?.submitted || 0, "orders submitted"], [counts?.paid || 0, "paid in full"]].map(([v, l]) => (
              <div key={l as string}><div style={{ font: `600 24px ${P}`, color: NAVY }}>{v}</div><div style={{ font: `400 11.5px ${D}`, color: MUTED }}>{l}</div></div>
            ))}
          </div>
          <Bar pct={Math.max(1, ((counts?.paid || 0) / Math.max(1, head)) * 100)} color={BLUE} />
          <div style={{ marginTop: 12 }}><Small>Each member pays 100% before production starts. The team is released when everyone has paid, or on the deadline for those who have.</Small></div>
        </Card>
        <Card pad="20px 22px" style={{ marginBottom: 16 }}>
          <H3>Representative remuneration</H3>
          <Small>Suggest a percentage on your dashboard. It goes to ZEON for approval — a ZEON team member will call you to agree what is fair and feasible for your team. Choose none and members see the original price.</Small>
        </Card>
        {order ? <A href={`/orders/${order.id}`} style={{ width: "100%" }}>Continue to representative dashboard <Icon name="arrow" size={16} color="#fff" /></A> : null}
      </Col>
    </Row>
  );
}
