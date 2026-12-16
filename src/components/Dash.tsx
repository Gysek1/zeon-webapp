import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { Marquee, TabBar } from "./Chrome";
import * as T from "@/lib/tokens";
import { initials } from "@/lib/auth";

const { NAVY, BLUE, P, D } = T;

export type NavItem = [label: string, href: string, icon: string, short?: string];

export function DashShell({ items, active, name, org, points, children }: { items: NavItem[]; active: string; name: string; org: string; points?: number | null; children: ReactNode }) {
  const ini = initials(name);
  return (
    <>
      <div className="only-desktop" style={{ display: "block" }}><Marquee /></div>
      {/* phone top bar */}
      <div className="only-mobile" style={{ position: "sticky", top: 0, zIndex: 40, alignItems: "center", gap: 10, background: NAVY, padding: "10px 10px 10px 16px" }}>
        <span style={{ width: 34, height: 34, borderRadius: 999, background: BLUE, color: "#fff", display: "grid", placeItems: "center", font: `600 12px ${D}`, flex: "none" }}>{ini}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ font: `600 14px ${D}`, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
          <div style={{ font: `400 11.5px ${D}`, color: "rgba(255,255,255,.65)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{org}</div>
        </div>
        {points != null ? <span style={{ font: `600 12px ${D}`, color: T.GOLD, marginRight: 4 }}>{points.toLocaleString()} pts</span> : null}
        <Link href="/" aria-label="ZEON home" style={{ width: 40, height: 40, borderRadius: 999, display: "grid", placeItems: "center" }}><Icon name="home" size={20} color="#fff" /></Link>
      </div>
      <div className="zdash">
        <aside className="zdash-side">
          <Link href="/" aria-label="ZEON home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/zeon-logo-white.png" alt="ZEON" style={{ height: 20, display: "block", margin: "6px 8px 26px" }} />
          </Link>
          <nav aria-label="Dashboard" style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {items.map(([lab, href, ic]) => {
              const on = lab === active;
              return (
                <Link key={lab} href={href} aria-current={on ? "page" : undefined}
                  style={{ display: "flex", alignItems: "center", gap: 11, font: `${on ? 600 : 400} 13.5px ${D}`, color: on ? "#FFFFFF" : "rgba(255,255,255,.7)", background: on ? "rgba(255,255,255,.1)" : "transparent", padding: "11px 14px", borderRadius: 9 }}>
                  <Icon name={ic} size={17} color={on ? "#FFFFFF" : "rgba(255,255,255,.6)"} />{lab}
                </Link>
              );
            })}
          </nav>
          {points != null ? (
            <div style={{ marginTop: 22, background: "rgba(206,165,97,.14)", border: "1px solid rgba(206,165,97,.3)", borderRadius: 12, padding: 16 }}>
              <div style={{ font: `600 12.5px ${P}`, color: T.GOLD, marginBottom: 5 }}>ZEON Points</div>
              <div style={{ font: `600 22px ${P}`, color: "#fff", marginBottom: 4 }}>{points.toLocaleString()}</div>
              <div style={{ font: `400 11.5px/1.5 ${D}`, color: "rgba(255,255,255,.6)" }}>Redeemable on your next order.</div>
            </div>
          ) : null}
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 18, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,.12)" }}>
            <span style={{ width: 30, height: 30, borderRadius: 999, background: BLUE, color: "#fff", display: "grid", placeItems: "center", font: `600 11px ${D}`, flex: "none" }}>{ini}</span>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ font: `500 12.5px ${D}`, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
              <div style={{ font: `400 11px ${D}`, color: "rgba(255,255,255,.6)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{org}</div>
            </div>
          </div>
          <form action="/auth/signout" method="post" style={{ marginTop: 10 }}>
            <button type="submit" style={{ display: "flex", alignItems: "center", gap: 8, background: "transparent", border: 0, color: "rgba(255,255,255,.6)", font: `500 12.5px ${D}`, padding: "8px 6px" }}>
              <Icon name="logout" size={15} color="rgba(255,255,255,.6)" /> Sign out
            </button>
          </form>
        </aside>
        <main className="zdash-main">{children}</main>
      </div>
      <TabBar items={items.map(([l, h, i, s]) => [s || l, h, i] as [string, string, string])} active={items.find((x) => x[0] === active)?.[3] || active} />
    </>
  );
}
