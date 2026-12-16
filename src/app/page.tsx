import Link from "next/link";
import { PublicPage } from "@/components/Chrome";
import { Icon } from "@/components/Icon";
import { A, Section, Kicker, H2, Para, Row, Col, Card, Badge, Small, Tag, PhotoBox } from "@/components/ui";
import { PriceSummary, PaymentTables, StageBar } from "@/components/Pricing";
import { HeroVideo } from "@/components/landing/HeroVideo";
import { TrackBox } from "@/components/landing/TrackBox";
import { VohShare } from "@/components/Share";
import { HERO_PHOTOS, STAGES } from "@/lib/data";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, BD, BLUE_S, MUTED, INK2, GOLD_T, GREEN_B, P, D, M } = T;

export default function Home() {
  const stats: [string, string][] = [["420+", "Healthcare Professionals Served"], ["4+", "Hospitals Served"], ["54%", "Market Share at UCH"], ["2025", "Wema Bank Grant Winner"]];
  const routes: [string, string, string, string][] = [
    ["Design your scrubs", "Upload a style, sketch one or get inspired", "/start", "pen"],
    ["Outfit my team", "ZEON Teams — bulk orders for institutions", "/teams", "users"],
    ["Size chart / AR try-on", "Find your size in two minutes", "/sizing", "ruler"],
    ["Track production", "Every stage, every ETA", "/track", "truck"],
    ["Join Customer Discovery", "Voice of Healthcare", "/voh", "chat"],
    ["My dashboard", "Members, admins, reps and staff", "/me", "home"],
  ];
  const cats: [string, string, string][] = [["Scrub sets", "/photos/purple-set.jpg", "50% 30%"], ["Nurses’ scrubs", "/photos/pink-set.jpg", "50% 30%"], ["Lab coats", "/photos/embroidery.jpg", "50% 55%"],
    ["Scrub caps", "/photos/cap.jpg", "50% 40%"], ["Front-desk jackets", "/photos/jacket.jpg", "50% 30%"], ["Kitchen & server tops", "/photos/chef.jpg", "50% 30%"]];

  const way = (letter: string, title: string, pill: React.ReactNode, body: string, eg: string, bullets: string[]) => (
    <Card pad="26px 28px" style={{ flex: "1 1 380px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <span style={{ width: 30, height: 30, borderRadius: 8, background: BLUE_S, color: BLUE, font: `600 13px ${P}`, display: "grid", placeItems: "center" }}>{letter}</span>
        <span style={{ font: `600 19px ${P}`, color: NAVY }}>{title}</span>
      </div>
      <div style={{ marginBottom: 12 }}>{pill}</div>
      <Para size="14px">{body}</Para>
      <div style={{ font: `400 12px ${D}`, color: MUTED, margin: "10px 0 14px" }}>{eg}</div>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        {bullets.map((x) => <li key={x} style={{ display: "flex", gap: 9, font: `400 13px/1.5 ${D}`, color: INK2 }}><Icon name="check" size={16} color={GREEN_B} sw={2.5} /><span>{x}</span></li>)}
      </ul>
    </Card>
  );

  return (
    <PublicPage active="Home">
      {/* HERO — the ad video sits only behind the text block */}
      <section aria-label="ZEON scrubs — ad" style={{ position: "relative", background: NAVY }}>
        <div className="zhero-stage">
          <HeroVideo />
          <div className="zhero-overlay" />
          <div className="zhero-text">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, border: "1px solid rgba(206,165,97,.5)", color: T.GOLD, font: `500 11.5px ${M}`, letterSpacing: ".08em", padding: "6px 12px", borderRadius: 999, marginBottom: 24 }}>FIGS-STANDARDIZED · NAIRA-NATIVE</div>
            <h1 style={{ font: `600 clamp(36px,5vw,58px)/1.06 ${P}`, color: "#fff", margin: "0 0 18px", letterSpacing: "-.02em", textWrap: "balance" }}>Outfit your entire team in one order.</h1>
            <p className="zhero-p" style={{ font: `400 17px/1.65 ${D}`, color: "rgba(255,255,255,.8)", margin: "0 0 22px", maxWidth: 520 }}>Bulk scrub supply for hospitals, teaching hospitals, clinics, pharmaceutical companies and medical schools — fitted, colour-compliant, labelled per person, tracked from fabric to ward.</p>
            <div className="zhero-ctas" style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 38 }}>
              <A href="/teams" size="lg">Outfit your team <Icon name="arrow" size={16} color="#fff" /></A>
              <A href={T.WA_LINK} kind="onnavy" size="lg">Talk to sales on WhatsApp</A>
            </div>
            <div className="zhero-stats" style={{ display: "flex", flexWrap: "wrap", gap: "22px 32px", borderTop: "1px solid rgba(255,255,255,.18)", paddingTop: 24 }}>
              {stats.map(([a, b]) => (
                <div key={b} style={{ flex: "0 1 128px" }}>
                  <div style={{ font: `600 26px ${P}`, color: T.GOLD }}>{a}</div>
                  <div style={{ font: `400 12.5px/1.4 ${D}`, color: "rgba(255,255,255,.78)", marginTop: 2 }}>{b}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="zhero-label" style={{ display: "flex", alignItems: "center", gap: 8, font: `500 11px ${M}`, letterSpacing: ".08em", color: "rgba(255,255,255,.75)" }}><Icon name="play" size={12} color={T.GOLD} /> ZEON AD · 26 S</div>
        </div>
        <div className="zhero-photos">
          {HERO_PHOTOS.map((h) => (
            <a key={h.src} href={h.src} target="_blank" rel="noopener noreferrer" aria-label={`${h.alt} — open full size`} className="zhero-photo"
              style={{ ["--ar" as string]: h.ar, position: "relative", display: "block", borderRadius: 14, overflow: "hidden", border: "1px solid rgba(255,255,255,.16)", background: T.DARK } as React.CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={h.src} alt={h.alt} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: h.pos, display: "block" }} />
              <span style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "28px 14px 12px", background: "linear-gradient(0deg,rgba(11,22,40,.82),rgba(11,22,40,0))", font: `600 12.5px/1.35 ${D}`, color: "#FFFFFF" }}>{h.cap}</span>
            </a>
          ))}
        </div>
      </section>

      <Section bg="#FFFFFF" pad="34px clamp(20px,4vw,48px) 38px" style={{ borderBottom: `1px solid ${BD}` }}>
        <Kicker>What do you want to do?</Kicker>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12 }}>
          {routes.map(([t, s, h, ic]) => (
            <Link key={t} href={h} style={{ display: "flex", gap: 12, alignItems: "flex-start", background: "#FFFFFF", border: `1px solid ${BD}`, borderRadius: 14, padding: 16, minWidth: 0 }}>
              <span style={{ width: 38, height: 38, borderRadius: 10, background: BLUE_S, display: "grid", placeItems: "center", flex: "none" }}><Icon name={ic} size={19} color={BLUE} /></span>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: "block", font: `600 13.5px ${P}`, color: NAVY }}>{t}</span>
                <span style={{ display: "block", font: `400 12px/1.45 ${D}`, color: MUTED, marginTop: 2 }}>{s}</span>
              </span>
            </Link>
          ))}
        </div>
      </Section>

      <section className="zsec" style={{ background: NAVY, padding: "60px clamp(20px,4vw,48px)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 40, alignItems: "center" }}>
          <div style={{ flex: "1 1 460px", minWidth: 0 }}>
            <Kicker color={T.GOLD}>Customer discovery</Kicker>
            <h2 className="zh2" style={{ font: `600 36px/1.15 ${P}`, color: "#fff", margin: "0 0 16px", letterSpacing: "-.02em" }}>Voice of Healthcare</h2>
            <p style={{ font: `400 16px/1.7 ${D}`, color: "rgba(255,255,255,.78)", margin: "0 0 24px", maxWidth: 560 }}>A 25-minute conversation about your shifts, your scrubs and what would make the work better. Talk with ZEON’s AI researcher, a field agent, or answer a questionnaire. We are listening to 1,000 healthcare professionals.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 22 }}>
              <A href="/voh/live" size="lg">Start a conversation</A>
              <A href="/voh" kind="onnavy" size="lg">How it works</A>
            </div>
            <VohShare title="Share Voice of Healthcare" sub="Send this link to colleagues — it opens the Voice of Healthcare page directly." mb={0} dark />
          </div>
          <figure style={{ flex: "1 1 360px", minWidth: 0, margin: 0, border: "1px solid rgba(255,255,255,.16)", borderRadius: 18, padding: 28 }}>
            <blockquote style={{ margin: 0, font: `500 20px/1.5 ${P}`, color: "#fff" }}>“I want customised scrubs. I’ll tell them how I want it and they’ll sketch it.”</blockquote>
            <figcaption style={{ font: `400 13px ${D}`, color: T.GOLD, marginTop: 14 }}>Nurse · Benin City · ZEON discovery interview</figcaption>
          </figure>
        </div>
      </section>

      <Section>
        <Row align="flex-end" style={{ marginBottom: 22 }}>
          <Col basis="420px">
            <Kicker>Made to order</Kicker>
            <H2 size="32px">Built for 12-hour shifts.</H2>
            <Para>Combat pockets, fitted cuts and antimicrobial fabric — in your hospital’s approved colours. Pick a style on Pinterest, upload your own design, or let a ZEON designer create one.</Para>
          </Col>
          <div style={{ flex: "none", alignSelf: "flex-end", display: "flex", flexWrap: "wrap", gap: 8 }}>
            <A href="/start">Design your scrubs</A><A href={T.PIN_CATALOGUE} kind="ghost">ZEON on Pinterest</A>
          </div>
        </Row>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 18px", alignItems: "center", background: "#FFFBF2", border: "1px solid #F0E0BE", borderRadius: 16, padding: "16px 20px", marginBottom: 18 }}>
          <span style={{ width: 42, height: 42, borderRadius: 11, background: "#FFFFFF", display: "grid", placeItems: "center", flex: "none" }}><Icon name="lock" size={20} color={GOLD_T} /></span>
          <div style={{ flex: "1 1 320px", minWidth: 0 }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}><span style={{ font: `600 15px ${P}`, color: NAVY }}>Retail catalogue — not operational yet</span><Tag>COMING SOON</Tag></div>
            <div style={{ font: `400 13px/1.55 ${D}`, color: INK2, marginTop: 3 }}>Ready-made scrubs are coming. For now every ZEON scrub is made to order — and you can add lab coats, caps, footwear and more to any order.</div>
          </div>
          <div style={{ flex: "none" }}><A href="/accessories" kind="ghost" size="sm">Accessories &amp; other products</A></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 14 }}>
          {cats.map(([n, src, pos]) => (
            <a key={n} href={T.PIN_CATALOGUE} target="_blank" rel="noopener noreferrer" style={{ display: "block", background: "#FFFFFF", border: `1px solid ${BD}`, borderRadius: 16, padding: 10, minWidth: 0 }}>
              <PhotoBox src={src} alt={n} h="180px" pos={pos} />
              <span style={{ display: "block", font: `600 13.5px ${P}`, color: NAVY, padding: "12px 4px 2px" }}>{n}</span>
              <span style={{ display: "block", font: `400 12px ${D}`, color: BLUE, padding: "0 4px 4px" }}>See styles on Pinterest →</span>
            </a>
          ))}
        </div>
        <div style={{ marginTop: 12 }}><Small>Photos: reference styles from the MEMACH uniform album.</Small></div>
      </Section>

      <Section bg="#FFFFFF">
        <Kicker>Two ways to outfit your team</Kicker>
        <H2 size="32px" mb={24}>Who picks the items and sizes?</H2>
        <Row>
          {way("A", "Individualised team order", <Badge kind="blue">Each member pays 100%</Badge>, "Each member opens your invite link, creates a profile, picks items, sizes and personalisation — and pays for their own order before production starts.", "e.g. intern batch, medical class, health team", ["Maximum personalisation", "Live response tracker for the representative", "Representative remuneration, approved by ZEON"])}
          {way("B", "Admin team order", <Badge kind="gold">One invoice · 70% deposit</Badge>, "The admin sets departments, uniform types and colours once. Members open the invite link only to add their details and measurements.", "e.g. hospital or nursing school bulk order", ["Bulk embroidery, less personalisation", "Bill of quantities from ZEON within 12 hours", "Department-by-department roster"])}
        </Row>
        <div style={{ marginTop: 22, display: "flex", flexWrap: "wrap", gap: 12 }}><A href="/account" kind="navy">Start a team order</A><A href="/teams" kind="ghost">How ZEON Teams works</A></div>
      </Section>

      <Section>
        <Kicker>Price per set &amp; ETA</Kicker>
        <H2 size="32px" mb={8}>Clear Naira pricing, from our MEMACH contract.</H2>
        <Para mb={22}>Per set = top + trouser. These are the rates in ZEON’s signed bill of quantities with Merry Ehanire Mother and Child Hospital.</Para>
        <PriceSummary />
        <div style={{ height: 18 }} />
        <PaymentTables />
      </Section>

      <Section bg="#FFFFFF">
        <Row>
          <Col basis="420px">
            <Kicker>Production tracker</Kicker>
            <H2 size="30px">Is it ready? Ask the tracker, not the phone.</H2>
            <Para mb={20}>Every order gets a Product ID and an ETA for each stage. If a stage slips, you get a notification with the reason.</Para>
            <TrackBox />
          </Col>
          <Col basis="480px">
            <Card>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
                <div><div style={{ font: `600 14px ${P}`, color: NAVY }}>MEMACH · Core uniforms</div><div style={{ font: `400 12px ${M}`, color: MUTED }}>PID-MEM-2611-0412</div></div>
                <Badge kind="blue">Sewing · ETA 6 weeks from deposit</Badge>
              </div>
              <StageBar stages={STAGES} done={4} now={4} />
            </Card>
          </Col>
        </Row>
      </Section>
    </PublicPage>
  );
}
