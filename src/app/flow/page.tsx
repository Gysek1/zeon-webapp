import Link from "next/link";
import { PublicPage } from "@/components/Chrome";
import { Section, Kicker, H1, Para, Tag, A } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { VohShare } from "@/components/Share";
import * as T from "@/lib/tokens";

export const metadata = { title: "User flow map" };
const { NAVY, BLUE, BD, FBD, MUTED, FAINT, INK2, P, D, M } = T;

type Step = [href: string, label: string, sub: string] | "next" | "or" | "choose";
const LANES: [string, string, string | null, Step[], string | null][] = [
  ["Everyone starts here", "Visitors from the web, WhatsApp or a shared link", null, [["/", "Landing page", "Ad video, routes, VoH, prices"], "choose", ["/start", "Design your scrubs", "Made to order"], "or", ["/teams", "Outfit my team", "ZEON Teams"], "or", ["/sizing", "Size chart", "XS–6XL"], "or", ["/track", "Track production", "Look up a Product ID"], "or", ["/voh", "Voice of Healthcare", "Customer discovery"], "or", ["/signin", "Sign in", "Opens your dashboard"]], "The retail catalogue (ready-made scrubs) is not operational yet, so “Design your scrubs” replaces “Shop the catalogue”."],
  ["Admin team order", "A hospital or school admin orders for departments", "ORDER TYPE B · 70% DEPOSIT", [["/teams", "ZEON Teams", "Estimate & order types"], "next", ["/account?type=admin", "Account & order path", "Choose “Admin team order”"], "next", ["/orders/new?type=admin", "Order setup", "Institution, departments, member link"], "next", ["/me", "Product design", "Have a design, or need inspiration"], "next", ["/me", "Accessories", "Optional · can skip"], "next", ["/me", "Customisation", "Logos & embroidery rules"], "next", ["/me", "Review & pay", "BOQ, 70% deposit, then 30%"], "next", ["/me", "Admin dashboard", "Live response tracker"], "next", ["/me", "Production tracker", "Admin only"]], null],
  ["Admin team members", "Staff who open the admin’s member link", null, [["/me", "Invite link → profile", "Date of birth, cadre, salary range"], "next", ["/me", "Sizing", "12 guided measurements or a session"], "next", ["/me", "Member dashboard", "Uniform already chosen"]], null],
  ["Individualised team order — representative", "A class rep or team lead who shares the invite link", "ORDER TYPE A · EACH MEMBER PAYS", [["/teams", "ZEON Teams", "Estimate & order types"], "next", ["/account?type=rep", "Account & order path", "Choose “Individualised”"], "next", ["/orders/new?type=rep", "Team setup", "Distinctive name · invite link"], "next", ["/me", "Rep dashboard", "Reminders, remuneration, VoH link"], "next", ["/me", "Production tracker", "Rep only"]], null],
  ["Individualised members & individual shoppers", "Each person designs, sizes and pays for their own order", "100% BEFORE PRODUCTION", [["/start", "Invite link → profile", "Then product design first"], "next", ["/me", "Product design", "Have a design, or need inspiration"], "next", ["/me", "Accessories", "Optional · can skip"], "next", ["/me", "Personalise", "Name & department"], "next", ["/me", "Sizing", "Male / female charts"], "next", ["/me", "Review & pay", "Bank transfer + receipt"], "next", ["/me", "My dashboard", "Order, sizes, rewards"], "next", ["/me", "Production tracker", "My items only"]], "design"],
  ["Voice of Healthcare", "Healthcare workers taking part in customer discovery", "SHAREABLE LINK", [["/voh", "Discovery landing", "Consent · choose how"], "next", ["/voh/live", "Live conversation", "ZEON AI speaks first"], "next", ["/voh", "Thank you", "Interview someone else?"]], null],
  ["After the order", "Shared by every role", null, [["/track", "Public tracker", "Product ID look-up"], "or", ["/reviews", "Reviews & incentives", "ZEON Points"], "or", ["/sizing", "Sizing charts", "Public chart"]], null],
  ["ZEON staff", "The ZEON team running orders, production and research", null, [["/staff", "Orders & payments", "Receipts, BOQs, remuneration"], "next", ["/staff/production", "Production", "Stages drive every tracker"], "next", ["/staff/discovery", "Customer discovery", "KPIs, transcripts, share link"]], null],
];

export default function Flow() {
  return (
    <PublicPage active="">
      <Section pad="40px clamp(20px,4vw,48px) 90px">
        <Kicker>User flow map</Kicker>
        <H1 size="36px">Every path through the ZEON app</H1>
        <Para mb={20}>One lane per kind of user. Each step opens its screen — steps inside an order open from your dashboard once you’re signed in.</Para>
        {LANES.map(([title, who, badge, steps, note]) => {
          let n = 0;
          return (
            <section key={title} aria-label={title} style={{ display: "flex", flexWrap: "wrap", gap: 18, background: "#fff", border: `1px solid ${BD}`, borderRadius: 16, padding: "18px 20px", marginBottom: 14 }}>
              <div style={{ flex: "0 0 220px", minWidth: 0 }}>
                <div style={{ font: `600 15px/1.3 ${P}`, color: NAVY }}>{title}</div>
                <div style={{ font: `400 12px/1.5 ${D}`, color: MUTED, marginTop: 4 }}>{who}</div>
                {badge ? <div style={{ marginTop: 8 }}><Tag kind="blue">{badge}</Tag></div> : null}
              </div>
              <div style={{ flex: "1 1 300px", minWidth: 0 }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                  {steps.map((s, i) => typeof s === "string" ? (
                    s === "next" ? <span key={i} aria-hidden="true"><Icon name="arrow" size={16} color={FAINT} /></span>
                      : s === "choose" ? <span key={i} style={{ font: `500 10px ${M}`, letterSpacing: ".1em", color: MUTED }}>THEN CHOOSE</span>
                      : <span key={i} style={{ font: `400 12px ${D}`, color: FAINT }}>or</span>
                  ) : (
                    <Link key={i} href={s[0]} style={{ display: "flex", gap: 8, alignItems: "center", border: `1px solid ${FBD}`, borderRadius: 12, padding: "8px 12px", background: "#fff" }}>
                      <span style={{ width: 22, height: 22, borderRadius: 999, background: BLUE, color: "#fff", font: `600 11px ${D}`, display: "grid", placeItems: "center", flex: "none" }}>{++n}</span>
                      <span style={{ minWidth: 0 }}><span style={{ display: "block", font: `600 12.5px ${P}`, color: NAVY }}>{s[1]}</span><span style={{ display: "block", font: `400 11px ${D}`, color: MUTED }}>{s[2]}</span></span>
                    </Link>
                  ))}
                </div>
                {note === "design" ? (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
                    {[["Product design · have a design or an idea", "Upload a clear picture — as many files as you like, or all designs in one PDF · or Design Your Scrubs in the browser"], ["Product design · no design yet", "ZEON Pinterest inspiration, then upload your picks · or Talk to a ZEON designer (brief → proof in 2–3 days)"]].map(([a, b]) => (
                      <div key={a} style={{ flex: "1 1 260px", border: `1px dashed ${BD}`, borderRadius: 12, padding: "10px 12px" }}><div style={{ font: `600 12.5px ${P}`, color: NAVY }}>{a}</div><div style={{ font: `400 12px/1.5 ${D}`, color: INK2 }}>{b}</div></div>
                    ))}
                  </div>
                ) : note ? <div style={{ font: `400 12px/1.5 ${D}`, color: MUTED, marginTop: 10 }}>{note}</div> : null}
              </div>
            </section>
          );
        })}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "18px 0" }}><A href="https://claude.ai/artifact/6kDRkLRFizxitAUg72S2KQ" kind="ghost">Open the full User Flow whiteboard</A></div>
        <VohShare />
      </Section>
    </PublicPage>
  );
}
