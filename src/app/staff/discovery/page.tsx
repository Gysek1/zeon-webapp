import Link from "next/link";
import { DashShell } from "@/components/Dash";
import { DashTitle, Grid, Kpi, Card, Panel, H3, Small, Badge, Bar, Row, Col, A, Tag, Mono } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { VohShare } from "@/components/Share";
import { VohReviewed } from "@/components/staff/StaffActions";
import { requireStaff } from "@/lib/auth";
import { staffNav } from "@/lib/nav";
import { admin } from "@/lib/supabase/admin";
import { fmtDate } from "@/lib/orders";
import { CADRE_LABEL, RESEARCH_QS } from "@/lib/data";
import type { VohSession } from "@/lib/voh";
import * as T from "@/lib/tokens";

export const metadata = { title: "ZEON staff — customer discovery" };
const { NAVY, BLUE, GREEN, MUTED, INK2, ROW, P, D, M } = T;

export default async function Discovery({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const me = await requireStaff("/staff/discovery");
  const { s } = await searchParams;
  const db = admin();
  const [{ data: ss }, { data: ra }] = await Promise.all([
    db.from("voh_sessions").select("*").order("created_at", { ascending: false }).limit(1000),
    db.from("research_answers").select("question,answer").limit(5000),
  ]);
  const sessions = (ss || []) as VohSession[];
  const done = sessions.filter((x) => x.status === "completed");
  const avg = done.length ? Math.round(done.reduce((a, x) => a + (x.duration_sec || 0), 0) / done.length / 60) : 0;
  const themes: Record<string, { n: number; q: string }> = {};
  for (const x of done) for (const t of ((x.insights?.themes as { tag: string; point: string }[]) || [])) { const k = t.tag || "OTHER"; themes[k] = themes[k] || { n: 0, q: t.point }; themes[k].n++; }
  const topThemes = Object.entries(themes).sort((a, b) => b[1].n - a[1].n).slice(0, 6);
  const seg: Record<string, number> = {};
  for (const x of sessions) { const c = CADRE_LABEL[x.participant?.cadre || ""] || "Other"; seg[c] = (seg[c] || 0) + 1; }
  const segs = Object.entries(seg).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const sel = sessions.find((x) => x.id === s) || done[0] || sessions[0];
  const { data: msgs } = sel ? await db.from("voh_messages").select("role,content").eq("session_id", sel.id).order("created_at") : { data: [] };
  const answers = (ra || []) as { question: string; answer: string }[];
  const reached = new Set(sessions.map((x) => x.user_id || x.id)).size;
  return (
    <DashShell items={staffNav} active="Customer Discovery" name={me.full_name || "ZEON staff"} org="ZEON · Staff">
      <DashTitle title="Customer Discovery" sub="Voice of Healthcare: KPIs, transcripts and tagged insights toward 1,000 healthcare professionals."
        right={<><A href="/api/staff/voh-export" kind="ghost"><Icon name="download" size={15} /> Export (CSV)</A><A href="/voh">Open participant view</A></>} />
      <VohShare title="Shareable participant link" sub="Opens the Voice of Healthcare page directly. Post it in WhatsApp groups or send it to reps and field agents." />
      <Grid minw="190px" gap="14px" style={{ marginBottom: 16 }}>
        <Kpi label="Healthcare professionals reached" value={<>{reached}<span style={{ font: `400 14px ${D}`, color: MUTED }}> / 1,000</span></>} />
        <Kpi label="Completion rate" value={`${sessions.length ? Math.round((done.length / sessions.length) * 100) : 0}%`} color={GREEN} sub={`${done.length} completed`} />
        <Kpi label="Average length" value={`${avg} min`} />
        <Kpi label="Quick research answers" value={answers.length.toLocaleString()} color={BLUE} sub="from the pop-up" />
      </Grid>
      <Card pad="18px 22px" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 10 }}><H3>Progress toward 1,000</H3><Small>{reached} of 1,000</Small></div>
        <Bar pct={(reached / 1000) * 100} color={BLUE} h={10} />
      </Card>
      <Row gap="18px">
        <Col basis="520px" grow={3}>
          <Panel title="Insight themes" right={<Small>From AI summaries · check against transcripts</Small>}>
            {topThemes.map(([k, v]) => (
              <div key={k} style={{ padding: "14px 20px", borderBottom: "1px solid #F2F5F9" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 4 }}><b style={{ font: `600 13.5px ${P}`, color: NAVY }}>{k.charAt(0) + k.slice(1).toLowerCase()}</b><Badge kind="blue">{v.n} conversation{v.n === 1 ? "" : "s"}</Badge></div>
                <div style={{ font: `400 13px/1.55 ${D}`, color: INK2 }}>“{v.q}”</div>
              </div>
            ))}
            {topThemes.length === 0 ? <div style={{ padding: "16px 20px" }}><Small>Themes appear after the first completed conversations.</Small></div> : null}
          </Panel>
          <div style={{ height: 16 }} />
          <Row gap="16px">
            <Col basis="260px">
              <Panel title="Segment coverage">
                <div style={{ padding: "14px 20px" }}>
                  {segs.map(([a, n]) => (
                    <div key={a} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 40px", gap: 10, alignItems: "center", padding: "7px 0", font: `400 12.5px ${D}`, color: NAVY }}><span>{a}</span><Bar pct={(n / Math.max(1, sessions.length)) * 100} color={BLUE} /><b style={{ textAlign: "right" }}>{Math.round((n / Math.max(1, sessions.length)) * 100)}%</b></div>
                  ))}
                  {segs.length === 0 ? <Small>No sessions yet.</Small> : null}
                </div>
              </Panel>
            </Col>
            <Col basis="260px">
              <Panel title="Quick research answers">
                <div style={{ padding: "14px 20px" }}>
                  {RESEARCH_QS.map(([q, opts]) => {
                    const mine = answers.filter((a) => a.question === q);
                    const top = opts.map((o) => [o, mine.filter((a) => a.answer === o).length] as [string, number]).sort((a, b) => b[1] - a[1])[0];
                    return <div key={q} style={{ padding: "7px 0", borderBottom: "1px solid #F2F5F9" }}><div style={{ font: `500 12px ${D}`, color: NAVY }}>{q}</div><Small>{mine.length ? `${top[0]} — ${Math.round((top[1] / mine.length) * 100)}% of ${mine.length}` : "No answers yet"}</Small></div>;
                  })}
                </div>
              </Panel>
            </Col>
          </Row>
        </Col>
        <Col basis="340px" grow={2}>
          <Card pad="18px 20px">
            <H3>Conversations &amp; transcripts</H3>
            <div style={{ margin: "12px 0", display: "flex", flexDirection: "column", gap: 8, maxHeight: 280, overflowY: "auto" }}>
              {sessions.slice(0, 50).map((x) => (
                <Link key={x.id} href={`/staff/discovery?s=${x.id}`} style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", background: sel?.id === x.id ? "#F5F8FF" : "#fff", border: `1px solid ${sel?.id === x.id ? BLUE : T.BD}`, borderRadius: 12, padding: "10px 12px" }}>
                  <span style={{ minWidth: 0 }}><span style={{ display: "block", font: `600 12.5px ${D}`, color: NAVY }}>{(x.participant?.name || "Guest").split(" ")[0]} · {CADRE_LABEL[x.participant?.cadre || ""] || "Participant"}</span><span style={{ display: "block", font: `400 11.5px ${D}`, color: MUTED }}>{fmtDate(x.created_at, true)} · {Math.round((x.duration_sec || 0) / 60)} min</span></span>
                  <Badge kind={x.status === "completed" ? (x.insights?.reviewed_at ? "green" : "gold") : "grey"}>{x.status === "completed" ? (x.insights?.reviewed_at ? "Reviewed" : "Needs review") : x.status === "abandoned" ? "Too short" : "In progress"}</Badge>
                </Link>
              ))}
              {sessions.length === 0 ? <Small>No conversations yet.</Small> : null}
            </div>
            {sel ? (
              <div style={{ background: ROW, borderRadius: 12, padding: "14px 16px" }}>
                <Mono>Selected session</Mono>
                <div style={{ font: `600 14px ${P}`, color: NAVY, margin: "6px 0 2px" }}>{sel.participant?.name || "Guest"} · {CADRE_LABEL[sel.participant?.cadre || ""] || ""}{sel.participant?.institution ? ` · ${sel.participant.institution}` : ""}</div>
                <Small>{fmtDate(sel.created_at, true)} · {Math.round((sel.duration_sec || 0) / 60)} min · consent signed by {(sel.consent?.signature as string) || "—"}</Small>
                {sel.summary ? <p style={{ font: `400 13px/1.6 ${D}`, color: NAVY, margin: "10px 0" }}>{sel.summary}</p> : null}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>{((sel.insights?.tags as string[]) || []).map((t) => <Tag key={t} kind="blue">{t}</Tag>)}</div>
                <div style={{ maxHeight: 300, overflowY: "auto", font: `400 12.5px/1.6 ${D}`, color: INK2, background: "#fff", borderRadius: 10, padding: "10px 12px", marginBottom: 12 }}>
                  {((msgs || []) as { role: string; content: string }[]).map((m, i) => <div key={i} style={{ marginBottom: 6 }}><b>{m.role === "assistant" ? "ZEON AI" : "Participant"}:</b> {m.content}</div>)}
                </div>
                {sel.status === "completed" ? <VohReviewed id={sel.id} reviewed={!!sel.insights?.reviewed_at} /> : null}
              </div>
            ) : null}
          </Card>
        </Col>
      </Row>
    </DashShell>
  );
}
