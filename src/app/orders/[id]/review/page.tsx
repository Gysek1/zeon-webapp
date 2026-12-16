import { redirect } from "next/navigation";
import { DashShell } from "@/components/Dash";
import { DashTitle, Card, Row, Col, Panel, Grid, Table, Swatch, A, H3 } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { DeptSummary, BoqCard, TeamPayment } from "@/components/orders/TeamReview";
import { ResearchPopup } from "@/components/ResearchPopup";
import { ownerOrder } from "@/lib/guards";
import { ownerNav } from "@/lib/nav";
import { teamEstimate, teamPayable, kindLabel } from "@/lib/orders";
import { bank } from "@/lib/bank";
import { ACCESSORIES, CADRE_LABEL, colourHex } from "@/lib/data";
import * as T from "@/lib/tokens";

export const metadata = { title: "Order review & payment" };
const { NAVY, BLUE, MUTED, INK2, P, D, naira } = T;

export default async function TeamReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { me, full } = await ownerOrder(id, `/orders/${id}/review`);
  const { order, departments, members, payments } = full;
  if (order.kind !== "team") redirect(`/orders/${id}`);
  const est = teamEstimate(departments, order.accessories);
  const pay = teamPayable(order, payments);
  const hasBoq = !!order.boq?.total;
  const total = hasBoq ? pay.total : est.total;
  const lines: [string, number][] = hasBoq
    ? [["Bill of quantities (excl. VAT)", Math.round(total / 1.075)], ["VAT @ 7.5%", total - Math.round(total / 1.075)]]
    : [[`Uniform production — ${est.garments} garments`, est.gar], ["Name tags, packaging & labelling", est.pack], ["Delivery", est.del], ...(est.acc ? [["Accessories (from)", est.acc] as [string, number]] : []), ["VAT @ 7.5%", Math.round(est.vat)]];
  const mems = members.map((m) => {
    const ms = m.sizes?.measurements || {};
    return { id: m.id, department_id: m.department_id, full_name: m.full_name, cadre: CADRE_LABEL[m.details?.cadre] || m.details?.cadre || "", size: m.sizes?.size || "—",
      meas: ms.chest ? `${ms.chest} / ${ms.waist || "–"} / ${ms.hip || "–"}` : "—", fit: m.sizes?.fit || "—", status: m.status };
  });
  const main = departments.filter((d) => d.line === "main"), ankara = departments.filter((d) => d.line === "ankara");
  const g = (ds: typeof departments) => ds.reduce((s, d) => s + d.users * d.units, 0);
  const submitted = members.filter((m) => m.status === "submitted").length;
  const staffTotal = main.reduce((s, d) => s + d.users, 0) || order.headcount;
  const acc = ACCESSORIES.filter((a) => (order.accessories?.[a.key] || 0) > 0).map((a) => `${order.accessories[a.key]} × ${a.name}`);
  const c = order.customisation || {};
  const PLACE: Record<string, string> = { lc: "left chest", rc: "right chest", ls: "left sleeve", rs: "right sleeve" };
  const visible = payments.filter((p) => !p.member_id);
  const paidSomething = visible.some((p) => p.status === "submitted" || p.status === "confirmed");

  const left = (
    <>
      <Card pad="18px 22px" style={{ marginBottom: 16 }}>
        <Row align="center">
          <Col basis="360px">
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              {order.institution_logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={order.institution_logo} alt="" style={{ width: 46, height: 56, objectFit: "contain" }} />
              ) : <span style={{ width: 46, height: 46, borderRadius: 12, background: NAVY, display: "grid", placeItems: "center" }}><Icon name="users" size={22} color={T.GOLD} /></span>}
              <div><div style={{ font: `600 17px ${P}`, color: NAVY }}>{order.title}</div><div style={{ font: `400 12.5px ${D}`, color: MUTED }}>{order.code} · {kindLabel(order.kind)} · {order.org_email || me.email}</div></div>
            </div>
          </Col>
          <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
            {[[String(est.garments), "garments"], [`${submitted} / ${staffTotal}`, "members submitted"], [String(departments.length), "departments"]].map(([v, l]) => (
              <div key={l}><div style={{ font: `600 18px ${P}`, color: NAVY }}>{v}</div><div style={{ font: `400 11.5px ${D}`, color: MUTED }}>{l}</div></div>
            ))}
          </div>
        </Row>
      </Card>
      <DeptSummary title="Main scrubs — order detail summary" departments={main} members={mems} badge={`${g(main)} garments`} />
      <div style={{ height: 16 }} />
      {ankara.length ? (
        <Panel title="Ankara scrubs" right={<span style={{ font: `500 11.5px ${D}`, color: MUTED }}>{g(ankara)} garments</span>}>
          <Table cols={["Department", "Uniform", "Colour", "Units"]} rows={ankara.map((d) => [d.name, d.uniform_type, <span key="c" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><Swatch color={colourHex(d.colour)} size={14} />{d.colour}</span>, String(d.users * d.units)])} widths="1.6fr 1fr 1fr .6fr" minw="560px" />
        </Panel>
      ) : null}
      <div style={{ height: 16 }} />
      <Panel title="Collection, embroidery & preferences" pad="18px 22px">
        <Grid minw="200px">
          {[["Team collection", order.design?.desc || (order.design?.sketch?.saved ? "Sketch saved in Design Your Scrubs" : "Files and notes on the product design step")],
            ["Embroidery", c.ctype ? `${c.logo_on ? "Logo" : "No logo"}${c.text_on ? " + name & department" : ""} · ${PLACE[c.place || "lc"]} · ${c.thread || "white"} thread${c.approved ? " · mockup approved" : " · mockup pending"}` : "Not set yet"],
            ["Material & colours", `${order.design?.fabric || "Antimicrobial"}${order.design?.colours ? " · " + order.design.colours : ""}`],
            ["Accessories", acc.length ? acc.join(" · ") : "None"]].map(([a, b]) => (
            <div key={a} style={{ padding: "4px 0" }}><div style={{ font: `500 12px ${D}`, color: MUTED }}>{a}</div><div style={{ font: `600 13.5px ${D}`, color: NAVY, marginTop: 4 }}>{b}</div></div>
          ))}
        </Grid>
      </Panel>
    </>
  );

  const right = (
    <>
      {order.pid ? (
        <div style={{ background: NAVY, borderRadius: 16, padding: "20px 22px", marginBottom: 16, color: "#fff" }}>
          <div style={{ font: `500 10.5px ${T.M}`, letterSpacing: ".1em", color: T.GOLD }}>ON PAYMENT CONFIRMATION</div>
          <div style={{ font: `600 18px ${P}`, margin: "6px 0 4px" }}>Invoice + Product ID issued</div>
          <div style={{ font: `500 20px ${T.M}`, color: T.GOLD, marginBottom: 8 }}>{order.pid}</div>
          <div style={{ font: `400 13px/1.55 ${D}`, color: "rgba(255,255,255,.75)", marginBottom: 14 }}>Status: <b style={{ color: "#fff" }}>{order.payment_status === "paid" ? "Paid in full" : "Deposit paid"}</b>. The design is locked and the production tracker is live.</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}><A href={`/orders/${id}/tracker`} kind="white" size="sm">Open production tracker</A><A href={`/orders/${id}`} kind="onnavy" size="sm">Admin dashboard</A></div>
        </div>
      ) : null}
      <BoqCard orderId={id} boq={order.boq || {}} />
      <TeamPayment orderId={id} code={order.code} lines={lines} total={total} deposit={hasBoq ? pay.deposit : Math.round(total * 0.7)} balance={hasBoq ? pay.balance : total - Math.round(total * 0.7)}
        confirmed={pay.confirmed} pending={pay.pending} approved={!!order.boq?.approved_at} payments={visible.map((p) => ({ id: p.id, kind: p.kind, amount: Number(p.amount), status: p.status, note: p.note, created_at: p.created_at }))} bank={bank()} estimate={!hasBoq} />
      <Card pad="18px 22px">
        <H3>Payment rules</H3>
        {[["lock", "No deposit, no production."], ["truck", "No full payment, no dispatch."], ["chart", "Status: Unpaid → Deposit paid → Balance paid."]].map(([i, t]) => (
          <div key={t} style={{ display: "flex", gap: 10, padding: "8px 0", font: `400 12.5px/1.5 ${D}`, color: INK2 }}><Icon name={i} size={16} color={BLUE} /><span>{t}</span></div>
        ))}
      </Card>
    </>
  );

  return (
    <DashShell items={ownerNav(order)} active="Order review & payment" name={me.full_name || "Admin"} org={`${order.title} · Admin`} points={me.points}>
      <DashTitle title="Order review & payment" sub="Check every department before you pay. Members’ details and measurements sit under their department."
        right={<><A href={`/orders/${id}/setup`} kind="ghost" size="sm">Edit order setup</A><A href={`/orders/${id}/design`} kind="ghost" size="sm">Edit design</A><A href={T.WA_LINK} kind="ghost" size="sm">Request changes on WhatsApp</A></>} />
      <Row gap="20px"><Col basis="560px" grow={3}>{left}</Col><Col basis="330px" grow={2}>{right}</Col></Row>
      {paidSomething ? <ResearchPopup context={`admin-review ${order.code}`} /> : null}
    </DashShell>
  );
}
