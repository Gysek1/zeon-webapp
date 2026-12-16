import Link from "next/link";
import { DashShell } from "@/components/Dash";
import { DashTitle, Panel, Small, Badge, Row, Col } from "@/components/ui";
import { RequestStatus } from "@/components/staff/StaffActions";
import { requireStaff } from "@/lib/auth";
import { staffNav } from "@/lib/nav";
import { admin } from "@/lib/supabase/admin";
import { fmtDate } from "@/lib/orders";
import * as T from "@/lib/tokens";

export const metadata = { title: "ZEON staff — requests" };
const { NAVY, D } = T;
const LABEL: Record<string, string> = { human_chat: "Kemi → talk to a person", documentary: "Documentary request", measurement_session: "Measurement session", field_agent: "VoH · field agent", contact: "Contact", staff_list: "Staff list uploaded", volunteer: "Volunteer request", questionnaire: "VoH · questionnaire", interviewer_kit: "VoH · interviewer kit", invite_colleague: "VoH · invite a colleague", designer_brief: "Designer brief" };

export default async function Requests() {
  const me = await requireStaff("/staff/requests");
  const db = admin();
  const [{ data: r }, { data: d }] = await Promise.all([
    db.from("requests").select("*, orders(title,code)").order("created_at", { ascending: false }).limit(200),
    db.from("designer_requests").select("*, orders(title,code), profiles(full_name,phone,email)").order("created_at", { ascending: false }).limit(100),
  ]);
  type Req = { id: string; kind: string; name: string | null; contact: string | null; message: string | null; data: Record<string, string>; status: string; created_at: string; order_id: string | null; orders: { title: string; code: string } | null };
  type Des = { id: string; brief: string; best_time: string | null; status: string; created_at: string; order_id: string | null; orders: { title: string; code: string } | null; profiles: { full_name: string; phone: string; email: string } | null };
  const reqs = (r || []) as Req[], des = (d || []) as Des[];
  const wa = (c?: string | null) => { const n = (c || "").replace(/[^\d]/g, "").replace(/^0/, "234"); return n.length >= 10 ? `https://wa.me/${n}` : c && c.includes("@") ? `mailto:${c}` : null; };
  const item = (title: string, who: string, contact: string | null, body: string, when: string, status: React.ReactNode, orderId: string | null, order?: string) => (
    <div style={{ padding: "14px 20px", borderBottom: "1px solid #F2F5F9" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10 }}>
        <div style={{ minWidth: 0 }}><div style={{ font: `600 13.5px ${D}`, color: NAVY }}>{title}{who ? ` · ${who}` : ""}</div><Small>{when}{order ? ` · ` : ""}{order && orderId ? <Link href={`/orders/${orderId}`}>{order}</Link> : null}{contact ? <> · {wa(contact) ? <a href={wa(contact)!} target="_blank" rel="noopener noreferrer">{contact}</a> : contact}</> : null}</Small></div>
        {status}
      </div>
      {body ? <div style={{ font: `400 12.5px/1.55 ${D}`, color: T.INK2, marginTop: 6, whiteSpace: "pre-wrap" }}>{body.slice(0, 1200)}</div> : null}
    </div>
  );
  return (
    <DashShell items={staffNav} active="Requests" name={me.full_name || "ZEON staff"} org="ZEON · Staff">
      <DashTitle title="Requests" sub="Kemi hand-offs, designer briefs, measurement sessions, documentaries, volunteers and discovery requests." />
      <Row gap="18px">
        <Col basis="520px" grow={3}>
          <Panel title="Inbox" right={<Badge kind="gold">{reqs.filter((x) => x.status === "new").length} new</Badge>}>
            {reqs.map((x) => <div key={x.id}>{item(LABEL[x.kind] || x.kind, x.name || "", x.contact, [x.message, x.data?.role, x.data?.address, x.data?.page].filter(Boolean).join(" · "), fmtDate(x.created_at, true), <RequestStatus id={x.id} status={x.status} />, x.order_id, x.orders?.title)}</div>)}
            {reqs.length === 0 ? <div style={{ padding: "16px 20px" }}><Small>Nothing yet.</Small></div> : null}
          </Panel>
        </Col>
        <Col basis="360px" grow={2}>
          <Panel title="Designer briefs" right={<Badge kind="blue">{des.filter((x) => x.status === "new").length} new</Badge>}>
            {des.map((x) => <div key={x.id}>{item("Brief", x.profiles?.full_name || "", x.profiles?.phone || x.profiles?.email || null, `${x.brief}${x.best_time ? `\nBest time: ${x.best_time}` : ""}`, fmtDate(x.created_at, true), <RequestStatus id={x.id} status={x.status} designer />, x.order_id, x.orders?.title)}</div>)}
            {des.length === 0 ? <div style={{ padding: "16px 20px" }}><Small>No briefs yet.</Small></div> : null}
          </Panel>
        </Col>
      </Row>
    </DashShell>
  );
}
