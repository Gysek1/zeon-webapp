import type { Metadata } from "next";
import { PublicPage } from "@/components/Chrome";
import { A, Section, Kicker, H1, H2, H3, Para, Row, Col, Card, Small, Grid } from "@/components/ui";
import { PriceSummary, PaymentTables } from "@/components/Pricing";
import { Estimator } from "@/components/teams/Estimator";
import { InstLookup } from "@/components/InstLookup";
import { Faq } from "@/components/Faq";
import { AskKemi } from "@/components/Floating";
import { btnStyle } from "@/components/ui";
import { INSTITUTION_GROUPS, PRICE_SETS } from "@/lib/data";
import * as T from "@/lib/tokens";

export const metadata: Metadata = { title: "ZEON Teams" };
const { NAVY, BLUE, BD, MUTED, P, D, M, naira } = T;

export default function Teams() {
  const steps = ["Contact & enquiry", "Admin / rep account", "Order setup", "Collection or member choice", "Customisation", "Payment: invoice + Product ID", "Sizing via invite link", "Production tracking & delivery"];
  const faqs: [string, string][] = [
    ["Can members choose different sizes and styles?", "Yes. In an individualised order each member picks items and sizes. In an admin team order you set the uniform per department and members only add their profile and measurements."],
    ["What if someone doesn’t know their size?", "They pick male or female, then choose from the size chart, follow 12 guided measurements, or book a measurement session at their hospital or the ZEON Studio."],
    ["When does production start?", "When the 70% deposit lands (admin orders) or when every member has paid 100% (individualised orders). ETA 6 weeks from deposit and measurements."],
    ["Can we use our hospital’s logo?", "Yes — search your institution to load its logo and colours, or upload them. Nothing goes to production without an approved mockup."],
  ];
  return (
    <PublicPage active="ZEON Teams">
      <Section pad="56px clamp(20px,4vw,48px) 60px">
        <Row gap="48px">
          <Col basis="480px" grow={3}>
            <Kicker>ZEON Teams · institutional supply</Kicker>
            <H1 size="clamp(36px,4.5vw,52px)">How many are we making for?</H1>
            <Para size="16.5px" mb={22}>The bulk supply engine for hospitals, clinics, pharma companies and medical schools. Tell us the headcount and we’ll quote in Naira within 24 hours; every wearer is packed and labelled by name and department.</Para>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 28 }}>
              <A href="/account" kind="navy" size="lg">A · Outfit your team</A>
              <A href="/signin" kind="ghost" size="lg">B · I already have an account</A>
            </div>
            <InstLookup initial="MEMACH" />
            <div style={{ height: 16 }} />
            <Grid minw="180px" gap="12px">
              {[["Colour-compliant", "Your departments’ approved colours stored in ZEON’s colour library."], ["Deposit protected", "No deposit, no production. No balance, no dispatch."], ["Tracked per person", "A Product ID for the order and a sub-ID for every wearer."]].map(([a, b]) => (
                <Card key={a} pad="18px 20px" radius={14}><div style={{ font: `600 13px ${P}`, color: NAVY, marginBottom: 6 }}>{a}</div><Small color={T.INK2} size="12.5px">{b}</Small></Card>
              ))}
            </Grid>
          </Col>
          <Col basis="360px" grow={2}><Estimator /></Col>
        </Row>
      </Section>

      <Section bg="#FFFFFF">
        <Kicker>Who we outfit</Kicker>
        <H2 size="28px" mb={8}>Every health institution type in Nigeria</H2>
        <Para mb={16}>Federal and state, public and private, primary to tertiary — plus the schools that train the workforce and the companies that serve it.</Para>
        <Card pad="10px 22px">
          {INSTITUTION_GROUPS.map(([g, opts]) => (
            <div key={g} style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "baseline", padding: "9px 0", borderBottom: "1px solid #F2F5F9" }}>
              <span style={{ font: `500 10.5px ${M}`, letterSpacing: ".08em", color: MUTED, flex: "none", width: 150 }}>{g.toUpperCase()}</span>
              <span style={{ font: `400 12.5px/1.5 ${D}`, color: NAVY, flex: "1 1 280px" }}>{opts.map(([, v]) => v).join(" · ")}</span>
            </div>
          ))}
        </Card>
      </Section>

      <Section>
        <Kicker>How ZEON Teams works</Kicker>
        <H2 size="30px" mb={22}>The 8-step journey</H2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 12 }}>
          {steps.map((s, i) => (
            <div key={s} style={{ background: "#FFFFFF", border: `1px solid ${BD}`, borderRadius: 14, padding: "16px 18px", minWidth: 0 }}>
              <div style={{ font: `600 22px ${P}`, color: i > 0 ? "#C9D1DE" : BLUE, marginBottom: 8 }}>{String(i + 1).padStart(2, "0")}</div>
              <div style={{ font: `600 13.5px ${P}`, color: NAVY }}>{s}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section bg="#FFFFFF">
        <Kicker>Price summary · payment tables</Kicker>
        <H2 size="28px" mb={18}>What a set costs, and how each order type pays</H2>
        <PriceSummary />
        <div style={{ height: 18 }} />
        <PaymentTables />
      </Section>

      <Section>
        <Row gap="40px">
          <Col basis="520px" grow={3}><Kicker>FAQs</Kicker><Faq items={faqs} /></Col>
          <Col basis="300px" grow={1}>
            <Card pad="24px">
              <H3 size="17px">Talk to sales</H3>
              <Para size="13.5px" mb={16}>Not ready to order? Ask Kemi, ZEON’s AI assistant (online 24/7), or a sales agent on WhatsApp.</Para>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <AskKemi style={{ ...btnStyle("navy"), width: "100%" }}>Ask Kemi — 24/7</AskKemi>
                <A href={T.WA_LINK} kind="wa" style={{ width: "100%" }}>WhatsApp a sales agent</A>
                <A href={`mailto:${T.CONTACT_EMAIL}`} kind="ghost" style={{ width: "100%" }}>Email {T.CONTACT_EMAIL}</A>
              </div>
            </Card>
          </Col>
        </Row>
      </Section>

      <Section bg={NAVY} pad="44px clamp(20px,4vw,48px)">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ font: `600 28px ${P}`, color: "#fff", margin: "0 0 6px" }}>One order. Every wearer. Tracked to the ward.</h2>
            <p style={{ font: `400 14.5px ${D}`, color: "rgba(255,255,255,.72)", margin: 0 }}>From {naira(PRICE_SETS[0].per)} per set · ETA 6 weeks · quote in 24 hours.</p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}><A href="/account" size="lg">Outfit your team</A><A href="/signin" kind="onnavy" size="lg">Log in</A></div>
        </div>
      </Section>
    </PublicPage>
  );
}
