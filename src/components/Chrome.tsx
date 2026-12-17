import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { VERSES } from "@/lib/data";
import * as T from "@/lib/tokens";
import { currentProfile } from "@/lib/auth";

const { NAVY, BLUE, INK2, MUTED, BD, GREEN_B, P, D, M } = T;

export function Marquee() {
  const items = VERSES.map(([v, r], i) => (
    <span key={i} style={{ display: "inline-flex", gap: 8, alignItems: "center", padding: "0 28px", whiteSpace: "nowrap" }}>
      <span style={{ color: "rgba(255,255,255,.86)" }}>“{v}”</span>
      <span style={{ color: T.GOLD, font: `500 10.5px ${M}`, letterSpacing: ".08em" }}>{r}</span>
    </span>
  ));
  return (
    <div aria-label="Scripture of the day" style={{ background: T.DARK, overflow: "hidden", height: 34, display: "flex", alignItems: "center", font: `400 12.5px ${D}` }}>
      <div style={{ display: "flex", width: "max-content", animation: "zmarq 70s linear infinite" }}>{items}{items}</div>
    </div>
  );
}

const NAV: [string, string][] = [["Home", "/"], ["ZEON Teams", "/teams"], ["Customer Discovery", "/voh"], ["Production tracker", "/track"], ["Sizing charts", "/sizing"], ["About ZEON", "/#about"]];
const PUBLIC_TABS: [string, string, string][] = [["Home", "/", "home"], ["Teams", "/teams", "users"], ["Track", "/track", "truck"], ["Discovery", "/voh", "chat"], ["Account", "/signin", "user"]];
const PUBLIC_ACTIVE: Record<string, string> = { Home: "Home", "ZEON Teams": "Teams", "Production tracker": "Track", "Customer Discovery": "Discovery", "": "Account" };

export function TabBar({ items, active }: { items: [string, string, string][]; active: string }) {
  return (
    <nav aria-label="App" className="ztabs only-mobile" style={{ display: "flex" }}>
      {items.map(([lab, href, ic]) => {
        const on = lab === active;
        const c = on ? BLUE : MUTED;
        return (
          <Link key={lab} href={href} aria-current={on ? "page" : undefined}
            style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "8px 2px 6px", font: `${on ? 600 : 500} 10.5px ${D}`, color: c, minWidth: 0 }}>
            <Icon name={ic} size={22} color={c} sw={on ? 2.2 : 1.8} />
            <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>{lab}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export async function SiteHeader({ active = "Home" }: { active?: string }) {
  const profile = await currentProfile();
  const acctHref = profile ? "/me" : "/signin";
  const acctLabel = profile ? "My dashboard" : "Log in / Create account";
  const iconBtn = (n: string, href: string, lab: string) => (
    <Link href={href} aria-label={lab} style={{ width: 40, height: 40, borderRadius: 999, display: "grid", placeItems: "center", color: NAVY, border: `1px solid ${BD}`, background: "#FFFFFF" }}><Icon name={n} size={18} /></Link>
  );
  const tabs = PUBLIC_TABS.map(([l, h, i]) => (l === "Account" ? [profile ? "Me" : "Account", acctHref, i] : [l, h, i]) as [string, string, string]);
  return (
    <>
      <header className="only-desktop" style={{ background: "#FFFFFF", borderBottom: `1px solid ${BD}`, display: "block" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "14px 24px", padding: "14px clamp(20px,4vw,48px)" }}>
          <Link href="/" aria-label="ZEON home" style={{ display: "block" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/zeon-logo.png" alt="ZEON" style={{ height: 24, display: "block" }} />
          </Link>
          <nav aria-label="Main" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 24px" }}>
            {NAV.map(([l, h]) => (
              <Link key={l} href={h} style={{ font: `${l === active ? 700 : 500} 13.5px ${D}`, color: l === active ? NAVY : INK2, padding: "8px 2px", whiteSpace: "nowrap" }}>{l}</Link>
            ))}
          </nav>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {iconBtn("search", "/track", "Find an order")}
            <Link href={acctHref} style={{ display: "inline-flex", alignItems: "center", gap: 8, font: `600 13px ${D}`, color: NAVY, border: `1px solid ${BD}`, padding: "9px 14px", borderRadius: 999, minHeight: 40 }}>
              <Icon name="user" size={16} /> {acctLabel}
            </Link>
            {iconBtn("cart", profile ? "/me" : "/signin?next=/me", "My orders")}
          </div>
        </div>
      </header>
      <div className="only-mobile" style={{ position: "sticky", top: 0, zIndex: 40, alignItems: "center", justifyContent: "space-between", background: "#FFFFFF", borderBottom: `1px solid ${BD}`, padding: "8px 8px 8px 16px" }}>
        <Link href="/" aria-label="ZEON home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/zeon-logo.png" alt="ZEON" style={{ height: 20, display: "block" }} />
        </Link>
        <div style={{ display: "flex", alignItems: "center" }}>
          {[["search", "/track", "Find an order"], ["cart", profile ? "/me" : "/signin?next=/me", "My orders"], ["user", acctHref, acctLabel]].map(([n, h, l]) => (
            <Link key={n} href={h} aria-label={l} style={{ width: 40, height: 40, borderRadius: 999, display: "grid", placeItems: "center", color: NAVY }}><Icon name={n} size={20} /></Link>
          ))}
        </div>
      </div>
      <TabBar items={tabs} active={PUBLIC_ACTIVE[active] ?? ""} />
    </>
  );
}

const FOOT_COLS: [string, [string, string][]][] = [
  ["SHOP", [["Design your scrubs", "/start"], ["Accessories", "/accessories"], ["Pinterest catalogue", T.PIN_CATALOGUE], ["Sizing charts", "/sizing"], ["Track an order", "/track"]]],
  ["TEAMS", [["ZEON Teams", "/teams"], ["Start a team order", "/account"], ["Log in", "/signin"], ["ZEON staff", "/staff/signup"], ["User flow map", "/flow"]]],
  ["COMMUNITY", [["Voice of Healthcare", "/voh"], ["Pinterest inspiration", T.PIN_INSPO], ["WhatsApp", T.WA_LINK]]],
];

export function SiteFooter() {
  return (
    <footer id="about" className="zpad-mobile" style={{ background: T.DARK, padding: "56px clamp(20px,4vw,48px) 40px", color: "#fff" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 40, justifyContent: "space-between" }}>
        <div style={{ flex: "1 1 320px", minWidth: 0, maxWidth: 440 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/zeon-logo-white.png" alt="ZEON" style={{ height: 24, display: "block", marginBottom: 18 }} />
          <p style={{ font: `400 14px/1.7 ${D}`, color: "rgba(255,255,255,.72)", margin: "0 0 14px" }}>ZEON is a Nigerian healthcare apparel and workforce infrastructure company. Together we serve those who serve others.</p>
          <div style={{ font: `500 11px ${M}`, letterSpacing: ".1em", color: T.GOLD }}>STRIVE FOR MASTERY</div>
        </div>
        {FOOT_COLS.map(([head, links]) => (
          <div key={head} style={{ flex: "0 1 180px", minWidth: 0 }}>
            <div style={{ font: `500 11px ${M}`, letterSpacing: ".1em", color: "rgba(255,255,255,.6)", marginBottom: 12 }}>{head}</div>
            {links.map(([l, h]) => (
              <a key={l} href={h} target={h.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" style={{ display: "block", font: `400 13.5px ${D}`, color: "rgba(255,255,255,.85)", padding: "5px 0" }}>{l}</a>
            ))}
          </div>
        ))}
      </div>
      <div style={{ borderTop: "1px solid rgba(255,255,255,.12)", marginTop: 36, paddingTop: 18, font: `400 12px/1.6 ${D}`, color: "rgba(255,255,255,.6)" }}>
        © {new Date().getFullYear()} ZEON Ltd · Benin City, Edo State · {T.CONTACT_EMAIL} · +234 902 700 6456
      </div>
    </footer>
  );
}

/** Public page shell: scripture bar, header, content, footer. */
export async function PublicPage({ active, children }: { active?: string; children: ReactNode }) {
  return (
    <>
      <Marquee />
      <SiteHeader active={active} />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}

/** Order-flow header with tag and stepper (like the PRD 1d frame). */
export function FlowHeader({ tag, steps, cur, right, back = "/" }: { tag: string; steps: string[]; cur: number; right?: ReactNode; back?: string }) {
  return (
    <>
      <header className="only-desktop" style={{ display: "block" }}>
        <div style={{ background: "#FFFFFF", borderBottom: `1px solid ${BD}`, display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between", padding: "14px clamp(20px,4vw,40px)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Link href="/" aria-label="ZEON home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/zeon-logo.png" alt="ZEON" style={{ height: 22, display: "block" }} />
            </Link>
            <span style={{ font: `500 12px ${M}`, color: MUTED, letterSpacing: ".1em", borderLeft: `1px solid ${BD}`, paddingLeft: 14 }}>{tag}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, font: `400 13px ${D}`, color: INK2 }}>{right}</div>
        </div>
        <div style={{ background: "#FFFFFF", borderBottom: `1px solid ${BD}`, padding: "16px clamp(20px,4vw,40px)", overflowX: "auto" }}>
          <div style={{ display: "flex", alignItems: "center", minWidth: "max-content", maxWidth: 1000 }}>
            {steps.map((lab, idx) => {
              const i = idx + 1;
              const done = i < cur, now = i === cur;
              return (
                <div key={lab} style={{ display: "flex", alignItems: "center" }}>
                  {i > 1 ? <div style={{ width: 40, minWidth: 14, height: 1, background: "#DBE1EA", margin: "0 12px" }} /> : null}
                  <div style={{ display: "flex", alignItems: "center", gap: 9, flex: "none" }}>
                    <span style={{ width: 26, height: 26, borderRadius: 999, background: done ? GREEN_B : now ? BLUE : BD, color: done || now ? "#fff" : MUTED, font: `600 12px ${D}`, display: "grid", placeItems: "center" }}>
                      {done ? <Icon name="check" size={14} color="#fff" sw={3} /> : i}
                    </span>
                    <span style={{ font: `${now ? 600 : 500} 13px ${D}`, color: done || now ? NAVY : MUTED, whiteSpace: "nowrap" }}>{lab}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </header>
      <div className="only-mobile" style={{ position: "sticky", top: 0, zIndex: 40, flexDirection: "column", background: "#FFFFFF", borderBottom: `1px solid ${BD}`, padding: "6px 14px 10px 6px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Link href={back} aria-label="Back" style={{ width: 40, height: 40, borderRadius: 999, display: "grid", placeItems: "center", color: NAVY }}><Icon name="back" size={20} /></Link>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ font: `500 10px ${M}`, letterSpacing: ".1em", color: MUTED, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tag}</div>
            <div style={{ font: `600 15px ${P}`, color: NAVY }}>{steps[cur - 1]}</div>
          </div>
          <span style={{ font: `500 12px ${M}`, color: MUTED }}>{cur} / {steps.length}</span>
        </div>
        <div style={{ display: "flex", gap: 4, margin: "8px 0 0 10px" }}>
          {steps.map((s, i) => <span key={s} style={{ flex: 1, height: 4, borderRadius: 999, background: i + 1 < cur ? GREEN_B : i + 1 === cur ? BLUE : BD }} />)}
        </div>
      </div>
    </>
  );
}
