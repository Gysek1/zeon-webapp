import { DashShell } from "@/components/Dash";
import { DashTitle, Card, H3, Small, Badge, A, Row, Col, Note, Mono } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { Garment } from "@/components/Garment";
import { StageBar } from "@/components/Pricing";
import { CopyButton } from "@/components/Share";
import { TryOn } from "@/components/flow/TryOn";
import { ResearchPopup } from "@/components/ResearchPopup";
import { memberPage } from "@/lib/guards";
import { memberNav } from "@/lib/nav";
import { firstName } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { fmtDate, type Department } from "@/lib/orders";
import { stagesFor, colourHex, ACCESSORIES } from "@/lib/data";
import * as T from "@/lib/tokens";

export const metadata = { title: "My dashboard" };
const { NAVY, BLUE, GREEN_B, GOLD_T, MUTED, INK2, FBD, ROW, P, D, M, naira } = T;
const FILL: Record<string, string> = { navy: "#1F2F5C", wine: "#6B1F2E", teal: "#138A8A", ceil: "#8FB4D9" };

export default async function MemberDash({ params, searchParams }: { params: Promise<{ mid: string }>; searchParams: Promise<{ submitted?: string }> }) {
  const { mid } = await params;
  const { submitted } = await searchParams;
  const { me, m, order } = await memberPage(mid, `/my/${mid}`);
  const team = order.kind === "team";
  const db = admin();
  const [{ data: dep }, { data: ank }, { data: owner }, { data: voh }, { data: teammates }] = await Promise.all([
    m.department_id ? db.from("departments").select("*").eq("id", m.department_id).maybeSingle() : Promise.resolve({ data: null }),
    team ? db.from("departments").select("*").eq("order_id", order.id).eq("line", "ankara").eq("name", m.department_name || "").maybeSingle() : Promise.resolve({ data: null }),
    db.from("profiles").select("full_name,phone").eq("id", order.owner_id).maybeSingle(),
    db.from("voh_sessions").select("id,status,summary,duration_sec,completed_at").eq("user_id", me.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    order.kind === "group" ? db.from("members").select("paid").eq("order_id", order.id) : Promise.resolve({ data: null }),
  ]);
  const d = dep as Department | null, a = ank as Department | null;
  const ms = m.sizes?.measurements || {};
  const st = stagesFor(order.kind);
  const fill = team ? colourHex(d?.colour) : FILL[m.design?.sketch?.colour || "navy"] || "#1F2F5C";
  const paidCount = ((teammates || []) as { paid: boolean }[]).filter((x) => x.paid).length;
  const ownerWa = (owner?.phone || "").replace(/[^\d]/g, "").replace(/^0/, "234");

  const facts = (rows: [string, string][]) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 14, paddingTop: 14, borderTop: "1px solid #F2F5F9" }}>
      {rows.map(([x, y]) => <div key={x}><div style={{ font: `400 11.5px ${D}`, color: MUTED }}>{x}</div><div style={{ font: `600 13.5px ${D}`, color: NAVY, marginTop: 2 }}>{y}</div></div>)}
    </div>
  );
  const item = (kind: "top" | "trouser", f: string, n: string, meta: string, q?: number) => (
    <div key={n} style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 0", borderTop: "1px solid #F2F5F9" }}>
      <div style={{ width: 58, height: 58, borderRadius: 12, background: "#F2F5F9", display: "grid", placeItems: "center", flex: "none" }}><Garment kind={kind} fill={f} label={n} w={44} /></div>
      <div style={{ flex: 1, minWidth: 0 }}><div style={{ font: `600 13.5px ${P}`, color: NAVY }}>{n}</div><Small>{meta}</Small></div>
      {q ? <b style={{ font: `600 13px ${D}` }}>× {q}</b> : null}
    </div>
  );

  const orderCard = team ? (
    <Card pad="22px 24px">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <div><Mono>From your admin’s order setup</Mono><div style={{ font: `600 18px ${P}`, color: NAVY, marginTop: 6 }}>Your {order.institution_name || order.title} uniform</div><Small>{m.department_name} · {m.sub_id}</Small></div>
        <Badge kind={m.status === "submitted" ? "green" : "gold"}>{m.status === "submitted" ? "Submitted to admin" : "Measurements needed"}</Badge>
      </div>
      {d ? item("top", fill, `${d.uniform_type}${/scrub/i.test(d.uniform_type) ? " — top + trouser" : ""}`, `${d.colour}${order.customisation?.logo_on ? " · logo" : ""}${order.customisation?.text_on ? " · name embroidery" : ""}`, d.units) : null}
      {a ? item("top", colourHex(a.colour), a.uniform_type, `${a.colour} · name embroidery`, a.units) : null}
      {facts([["Size", m.sizes?.size ? `${m.sizes.size} · ${m.sizes.fit || "fitted"}` : "Not set"], ["Chest / waist / hip", ms.chest ? `${ms.chest} / ${ms.waist || "–"} / ${ms.hip || "–"} cm` : "—"], ["Top / sleeve / trouser", ms.tlen ? `${ms.tlen} / ${ms.sleeve || "–"} / ${ms.trlen || "–"} cm` : "—"], ["Edit until", order.deadline ? fmtDate(order.deadline) : "Production starts"]])}
      <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 8 }}>
        <A href={`/my/${mid}/sizing`} kind={m.status === "submitted" ? "ghost" : "primary"} size="sm">{m.status === "submitted" ? "Edit measurements" : "Submit measurements"}</A>
        <A href={ownerWa.length >= 10 ? `https://wa.me/${ownerWa}` : T.WA_LINK} kind="ghost" size="sm">Message my admin</A>
      </div>
    </Card>
  ) : (
    <Card pad="22px 24px">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <div><Mono>My order</Mono><div style={{ font: `600 18px ${P}`, color: NAVY, marginTop: 6 }}>{order.kind === "solo" ? "Made-to-order scrubs" : order.title}</div><Small>{m.sub_id}{m.amount ? ` · ${m.paid ? "paid in full" : "not paid yet"} · ${naira(Number(m.amount))}` : ""}</Small></div>
        <Badge kind={m.paid ? "green" : m.status === "submitted" ? "blue" : "gold"}>{m.paid ? "Paid" : m.status === "submitted" ? "Confirmed · unpaid" : "In progress"}</Badge>
      </div>
      {item("top", fill, `Scrub top × ${m.design?.sets || 1}`, `${m.design?.colours || "Your colour"} · ${m.sizes?.size ? "size " + m.sizes.size : "size to add"} · ${m.customisation?.l1 || "name to add"}${m.customisation?.l2 ? " / " + m.customisation.l2 : ""}`)}
      {item("trouser", fill, `Scrub trouser × ${m.design?.sets || 1}`, `${m.design?.colours || "Your colour"} · ${m.sizes?.size || "size to add"}`)}
      {ACCESSORIES.filter((x) => (m.accessories?.[x.key] || 0) > 0).length ? <div style={{ padding: "10px 0", borderTop: "1px solid #F2F5F9" }}><Small>Accessories: {ACCESSORIES.filter((x) => (m.accessories?.[x.key] || 0) > 0).map((x) => `${m.accessories[x.key]} × ${x.name}`).join(" · ")}</Small></div> : null}
      {order.kind === "group" ? <Note kind="gold" icon="clock">{paidCount} teammate{paidCount === 1 ? " has" : "s have"} paid. The team order is released when everyone has paid{order.deadline ? `, or on ${fmtDate(order.deadline)}` : ""}.</Note> : null}
      <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 8 }}>
        {m.paid ? null : <A href={m.status === "profile" || m.status === "designing" ? `/my/${mid}/design` : `/my/${mid}/review`} size="sm">{m.status === "submitted" ? "Pay for my order" : "Continue my order"}</A>}
        <A href={`/my/${mid}/review`} kind="ghost" size="sm">My order review</A>
      </div>
    </Card>
  );

  const trackCard = (
    <Card pad="20px 22px">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 14 }}><H3>{team ? "Order status & notifications" : "Order tracking & notifications"}</H3>{team ? null : <A href={`/my/${mid}/tracker`} kind="text" size="xs">Open tracker</A>}</div>
      {team ? <Small>Your hospital’s admin manages production. You’ll be told when your uniform is ready.</Small> : <div style={{ marginBottom: 14 }}><StageBar stages={st} done={order.kind === "group" && m.paid && order.stage < 1 ? 2 : order.stage + 1} small /></div>}
      {([["check", GREEN_B, team ? `Your details were added to ${order.institution_name || "the"} order` : "Order received", fmtDate(m.created_at, true)],
        ...(team ? [["bell", BLUE, order.eta ? `Expected delivery: ${fmtDate(order.eta)}` : "Delivery date comes with production", "Collect from your department or ward manager"]] : [[m.paid ? "check" : "bell", m.paid ? GREEN_B : BLUE, m.paid ? `Payment received — ${naira(Number(m.amount))}` : "Payment pending", m.paid ? "Confirmed by ZEON" : "Pay from your order review"]]),
        ["star", GOLD_T, "Review your fit 2 days after delivery", "Earn 50 ZEON Points"]] as [string, string, string, string][]).map(([i, c, t, w]) => (
        <div key={t} style={{ display: "flex", gap: 12, padding: "11px 0", borderBottom: "1px solid #F2F5F9" }}><Icon name={i} size={18} color={c} /><div><div style={{ font: `500 13px ${D}`, color: NAVY }}>{t}</div><Small>{w}</Small></div></div>
      ))}
    </Card>
  );

  return (
    <DashShell items={memberNav(m, order)} active="My dashboard" name={m.full_name || me.full_name || "You"} org={team ? `${order.institution_name || order.title} · ${m.department_name || "Member"}` : order.kind === "solo" ? "Individual order" : order.title} points={me.points}>
      <DashTitle title={`Welcome back, ${firstName(m.full_name || me.full_name)}`} sub={team ? "Your uniform details, sizes and updates in one place." : "Your order, tracking, try-on and rewards."}
        right={<><A href={`/my/${mid}/sizing`} kind="ghost" size="sm">My sizes</A>{team ? null : <A href={`/my/${mid}/review`} size="sm">My order review</A>}</>} />
      {submitted ? <div style={{ marginBottom: 16 }}><Note kind="green" icon="check">Measurements submitted to {order.institution_name || "your admin"}. Thank you! You can edit them until production starts.</Note></div> : null}
      <Row gap="18px">
        <Col basis="460px" grow={3}>{orderCard}<div style={{ height: 16 }} />{trackCard}<div style={{ height: 16 }} /><TryOn size={m.sizes?.size || "M"} fill={fill} /></Col>
        <Col basis="300px" grow={2}>
          <div style={{ background: NAVY, borderRadius: 16, padding: "20px 22px", color: "#fff" }}>
            <Mono color={T.GOLD}>Discovery invitation</Mono>
            <div style={{ font: `600 16px ${P}`, margin: "6px 0" }}>You’re invited to Voice of Healthcare</div>
            <div style={{ font: `400 13px/1.55 ${D}`, color: "rgba(255,255,255,.75)", marginBottom: 14 }}>A 25-minute conversation about your shifts and your scrubs. Earn 200 ZEON Points.</div>
            <A href="/voh" kind="white" size="sm">Start a conversation</A>
          </div>
          <div style={{ height: 16 }} />
          <Card pad="20px 22px">
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 10 }}><Icon name="gift" size={22} color={GOLD_T} /><div><div style={{ font: `600 14px ${P}`, color: NAVY }}>ZEON Points &amp; referrals</div><Small>{me.points} points · refer a colleague, earn 200</Small></div></div>
            {me.referral_code ? <div style={{ display: "flex", gap: 8, alignItems: "center", border: `1px dashed ${FBD}`, borderRadius: 10, padding: "8px 8px 8px 12px" }}><span style={{ flex: 1, font: `500 13px ${M}`, color: NAVY }}>{me.referral_code}</span><CopyButton text={me.referral_code} /></div> : null}
          </Card>
          <div style={{ height: 16 }} />
          <Card pad="20px 22px"><H3>Feedback &amp; reviews</H3><Small>Prompted 2 days after delivery.</Small><div style={{ marginTop: 12 }}><A href={`/reviews?order=${order.id}`} kind="ghost" size="sm">Drop a review</A></div></Card>
          <div style={{ height: 16 }} />
          <Card pad="20px 22px">
            <H3>My discovery conversation</H3>
            {voh && voh.status === "completed" ? (
              <><Small>Completed {fmtDate(voh.completed_at)} · {Math.round((voh.duration_sec || 0) / 60)} min · with ZEON AI</Small>
                {voh.summary ? <div style={{ background: ROW, borderRadius: 12, padding: "12px 14px", marginTop: 12, font: `400 12.5px/1.6 ${D}`, color: INK2 }}>{voh.summary}</div> : null}
                <div style={{ marginTop: 10 }}><A href={`/voh/complete?s=${voh.id}`} kind="text" size="xs">Open my summary</A></div></>
            ) : <Small>Not taken part yet. Your conversation summary will appear here.</Small>}
          </Card>
        </Col>
      </Row>
      <ResearchPopup context={`member-dashboard ${order.code}`} />
    </DashShell>
  );
}
