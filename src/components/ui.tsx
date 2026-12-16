// Building blocks matching the prototype's lib.py helpers (same sizes, colours and spacing).
import Link from "next/link";
import type { CSSProperties, ReactNode, ChangeEvent } from "react";
import { Icon } from "./Icon";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, INK2, MUTED, BD, FBD, SOFT, ROW, BLUE_S, GREEN, GREEN_B, GREEN_S, GOLD_T, GOLD_S, RED, RED_S, P, D, M } = T;

type Kind = "primary" | "navy" | "ghost" | "onnavy" | "white" | "wa" | "gold" | "text" | "danger";
type Size = "lg" | "md" | "sm" | "xs";

export function btnStyle(kind: Kind = "primary", size: Size = "md"): CSSProperties {
  const pad = { lg: "15px 28px", md: "12px 22px", sm: "9px 16px", xs: "7px 12px" }[size];
  const fs = { lg: "15px", md: "13.5px", sm: "12.5px", xs: "12px" }[size];
  const mh = { lg: 50, md: 44, sm: 40, xs: 34 }[size];
  const k: Record<Kind, CSSProperties> = {
    primary: { color: "#FFFFFF", background: BLUE, border: `1px solid ${BLUE}` },
    navy: { color: "#FFFFFF", background: NAVY, border: `1px solid ${NAVY}` },
    ghost: { color: NAVY, background: "#FFFFFF", border: "1px solid #C9D1DE" },
    onnavy: { color: "#FFFFFF", background: "transparent", border: "1px solid rgba(255,255,255,.32)" },
    white: { color: NAVY, background: "#FFFFFF", border: "1px solid #FFFFFF" },
    wa: { color: "#FFFFFF", background: T.WA_GREEN, border: `1px solid ${T.WA_GREEN}` },
    gold: { color: NAVY, background: T.GOLD, border: `1px solid ${T.GOLD}` },
    text: { color: BLUE, background: "transparent", border: "1px solid transparent", paddingLeft: 0, paddingRight: 0 },
    danger: { color: "#FFFFFF", background: RED, border: `1px solid ${RED}` },
  };
  return {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    font: `600 ${fs} ${D}`, padding: pad, borderRadius: 999, textDecoration: "none", cursor: "pointer",
    boxSizing: "border-box", minHeight: mh, maxWidth: "100%", textAlign: "center", ...k[kind],
  };
}

const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href);

export function A({ href, children, kind = "primary", size = "md", style, newTab, ...rest }: { href: string; children: ReactNode; kind?: Kind; size?: Size; style?: CSSProperties; newTab?: boolean; "aria-label"?: string }) {
  const s = { ...btnStyle(kind, size), ...style };
  if (isExternal(href)) return <a className="zbtn" href={href} style={s} target={newTab || href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" {...rest}>{children}</a>;
  return <Link className="zbtn" href={href} style={s} {...rest}>{children}</Link>;
}

export function B({ children, onClick, kind = "primary", size = "md", style, type = "button", disabled, ...rest }: { children: ReactNode; onClick?: () => void; kind?: Kind; size?: Size; style?: CSSProperties; type?: "button" | "submit"; disabled?: boolean; "aria-label"?: string }) {
  return (
    <button className="zbtn" type={type} onClick={onClick} disabled={disabled} style={{ ...btnStyle(kind, size), ...(disabled ? { opacity: 0.55, cursor: "not-allowed" } : {}), ...style }} {...rest}>
      {children}
    </button>
  );
}

export function TLink({ href, children, style }: { href: string; children: ReactNode; style?: CSSProperties }) {
  if (isExternal(href)) return <a href={href} target="_blank" rel="noopener noreferrer" style={style}>{children}</a>;
  return <Link href={href} style={style}>{children}</Link>;
}

// ---------- type ----------
export const Kicker = ({ children, color = BLUE, mb = 14 }: { children: ReactNode; color?: string; mb?: number | string }) => (
  <div style={{ font: `500 11.5px ${M}`, letterSpacing: ".12em", color, marginBottom: mb, textTransform: "uppercase" }}>{children}</div>
);
export const Mono = ({ children, color = MUTED, size = "10.5px" }: { children: ReactNode; color?: string; size?: string }) => (
  <span style={{ font: `500 ${size} ${M}`, letterSpacing: ".1em", color, textTransform: "uppercase" }}>{children}</span>
);
export const H1 = ({ children, color = NAVY, size = "46px", mb = 16 }: { children: ReactNode; color?: string; size?: string; mb?: number | string }) => (
  <h1 className="zh1" style={{ font: `600 ${size}/1.08 ${P}`, color, margin: `0 0 ${typeof mb === "number" ? mb + "px" : mb}`, letterSpacing: "-.022em", textWrap: "balance" }}>{children}</h1>
);
export const H2 = ({ children, color = NAVY, size = "28px", mb = 8, id }: { children: ReactNode; color?: string; size?: string; mb?: number | string; id?: string }) => (
  <h2 id={id} className="zh2" style={{ font: `600 ${size}/1.18 ${P}`, color, margin: `0 0 ${typeof mb === "number" ? mb + "px" : mb}`, letterSpacing: "-.02em" }}>{children}</h2>
);
export const H3 = ({ children, color = NAVY, size = "15px", mb = 4 }: { children: ReactNode; color?: string; size?: string; mb?: number | string }) => (
  <h3 style={{ font: `600 ${size}/1.3 ${P}`, color, margin: `0 0 ${typeof mb === "number" ? mb + "px" : mb}` }}>{children}</h3>
);
export const Para = ({ children, color = INK2, size = "14.5px", mb = 0, maxw = "640px" }: { children: ReactNode; color?: string; size?: string; mb?: number | string; maxw?: string }) => (
  <p style={{ font: `400 ${size}/1.65 ${D}`, color, margin: `0 0 ${typeof mb === "number" ? mb + "px" : mb}`, maxWidth: maxw }}>{children}</p>
);
export const Small = ({ children, color = MUTED, size = "12px", style }: { children: ReactNode; color?: string; size?: string; style?: CSSProperties }) => (
  <div style={{ font: `400 ${size}/1.5 ${D}`, color, ...style }}>{children}</div>
);

// ---------- badges ----------
const BADGE = { blue: ["#0050C8", BLUE_S], green: [GREEN, GREEN_S], gold: [GOLD_T, GOLD_S], red: [RED, RED_S], grey: ["#5E6167", SOFT], navy: ["#FFFFFF", NAVY], new: ["#FFFFFF", BLUE] } as const;
export type BadgeKind = keyof typeof BADGE;
export const Badge = ({ children, kind = "blue" }: { children: ReactNode; kind?: BadgeKind }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, font: `500 11.5px ${D}`, color: BADGE[kind][0], background: BADGE[kind][1], padding: "4px 10px", borderRadius: 999, whiteSpace: "nowrap", justifySelf: "start", alignSelf: "flex-start" }}>{children}</span>
);
const TAG = { gold: [GOLD_T, GOLD_S], blue: ["#0050C8", BLUE_S], green: [GREEN, GREEN_S], grey: ["#5E6167", SOFT], red: [RED, RED_S] } as const;
export const Tag = ({ children, kind = "gold" }: { children: ReactNode; kind?: keyof typeof TAG }) => (
  <span style={{ font: `500 10.5px ${M}`, letterSpacing: ".08em", color: TAG[kind][0], background: TAG[kind][1], padding: "4px 9px", borderRadius: 999, whiteSpace: "nowrap" }}>{children}</span>
);

// ---------- containers ----------
export const Card = ({ children, pad = "22px 24px", style, bg = "#FFFFFF", radius = 16 }: { children: ReactNode; pad?: string; style?: CSSProperties; bg?: string; radius?: number }) => (
  <div style={{ background: bg, border: `1px solid ${BD}`, borderRadius: radius, padding: pad, boxSizing: "border-box", minWidth: 0, ...style }}>{children}</div>
);
export const Section = ({ children, bg = T.BG, pad, style, id, ariaLabel }: { children: ReactNode; bg?: string; pad?: string; style?: CSSProperties; id?: string; ariaLabel?: string }) => (
  <section id={id} aria-label={ariaLabel} className="zsec" style={{ background: bg, padding: pad || "56px clamp(20px,4vw,48px)", ...style }}>{children}</section>
);
export const Row = ({ children, gap = "20px", align = "flex-start", style }: { children: ReactNode; gap?: string; align?: CSSProperties["alignItems"]; style?: CSSProperties }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap, alignItems: align, ...style }}>{children}</div>
);
export const Col = ({ children, basis = "320px", grow = 1, style }: { children: ReactNode; basis?: string; grow?: number; style?: CSSProperties }) => (
  <div style={{ flex: `${grow} 1 ${basis}`, minWidth: 0, ...style }}>{children}</div>
);
export const Grid = ({ children, minw = "220px", gap = "16px", style }: { children: ReactNode; minw?: string; gap?: string; style?: CSSProperties }) => (
  <div className="zgrid" style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit,minmax(min(${minw},100%),1fr))`, gap, ...style }}>{children}</div>
);
export const Kpi = ({ label, value, color = NAVY, sub }: { label: ReactNode; value: ReactNode; color?: string; sub?: ReactNode }) => (
  <Card pad="18px 20px" radius={14}>
    <div style={{ font: `400 12px ${D}`, color: MUTED, marginBottom: 8 }}>{label}</div>
    <div style={{ font: `600 26px ${P}`, color }}>{value}</div>
    {sub ? <div style={{ font: `400 11.5px ${D}`, color: MUTED, marginTop: 4 }}>{sub}</div> : null}
  </Card>
);
export const Bar = ({ pct, color = GREEN_B, h = 6 }: { pct: number; color?: string; h?: number }) => (
  <div style={{ height: h, background: "#EEF1F6", borderRadius: 999, width: "100%", overflow: "hidden" }}>
    <div style={{ width: `${Math.max(0, Math.min(100, pct))}%`, height: h, background: color, borderRadius: 999 }} />
  </div>
);
export const Divider = ({ m = "18px 0" }: { m?: string }) => <div style={{ height: 1, background: "#EEF1F6", margin: m }} />;

const NOTE = { blue: ["#F5F8FF", "#D8E5FF", "#0050C8"], gold: ["#FFFBF2", "#F0E0BE", GOLD_T], red: ["#FCF6F5", "#F3D2CC", RED], green: ["#F5FBF7", "#CDEBD8", GREEN], grey: ["#F7F9FC", BD, INK2] } as const;
export const Note = ({ children, kind = "blue", icon, style }: { children: ReactNode; kind?: keyof typeof NOTE; icon?: string; style?: CSSProperties }) => (
  <div style={{ display: "flex", gap: 10, alignItems: "flex-start", background: NOTE[kind][0], border: `1px solid ${NOTE[kind][1]}`, borderRadius: 12, padding: "12px 14px", font: `400 12.5px/1.55 ${D}`, color: NOTE[kind][2], ...style }}>
    {icon ? <Icon name={icon} size={16} color={NOTE[kind][2]} /> : null}
    <div style={{ minWidth: 0 }}>{children}</div>
  </div>
);

export const Panel = ({ title, children, right, pad = "0", style }: { title: ReactNode; children: ReactNode; right?: ReactNode; pad?: string; style?: CSSProperties }) => (
  <div style={{ background: "#FFFFFF", border: `1px solid ${BD}`, borderRadius: 16, overflow: "hidden", minWidth: 0, ...style }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "space-between", padding: "16px 22px", borderBottom: "1px solid #EEF1F6" }}>
      <h2 style={{ font: `600 15px ${P}`, color: NAVY, margin: 0 }}>{title}</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>{right}</div>
    </div>
    <div style={{ padding: pad }}>{children}</div>
  </div>
);

export function Table({ cols, rows, widths, minw = "720px" }: { cols: ReactNode[]; rows: ReactNode[][]; widths: string; minw?: string }) {
  const tmpl: CSSProperties = { display: "grid", gridTemplateColumns: widths, gap: 12, alignItems: "center", padding: "12px 20px" };
  return (
    <div style={{ overflowX: "auto" }}>
      <div style={{ minWidth: minw }}>
        <div style={{ ...tmpl, background: ROW, font: `500 10.5px ${M}`, letterSpacing: ".08em", color: MUTED, textTransform: "uppercase" }}>
          {cols.map((c, i) => <span key={i}>{c}</span>)}
        </div>
        {rows.map((r, i) => (
          <div key={i} style={{ ...tmpl, borderBottom: "1px solid #F2F5F9", font: `400 13px ${D}`, color: NAVY }}>
            {r.map((c, j) => <div key={j} style={{ minWidth: 0 }}>{c}</div>)}
          </div>
        ))}
        {rows.length === 0 ? <div style={{ padding: "18px 20px", font: `400 13px ${D}`, color: MUTED }}>Nothing here yet.</div> : null}
      </div>
    </div>
  );
}

export const Swatch = ({ color, size = 16, ring }: { color: string; size?: number; ring?: boolean }) => (
  <span aria-hidden="true" style={{ width: size, height: size, borderRadius: 999, background: color, border: ring ? `2px solid ${BLUE}` : "1px solid rgba(16,31,57,.18)", flex: "none", display: "inline-block", boxSizing: "border-box" }} />
);

export const PhotoBox = ({ src, alt, h = "190px", pos = "50% 30%", radius = 12 }: { src: string; alt: string; h?: string; pos?: string; radius?: number }) => (
  <div style={{ position: "relative", height: h, borderRadius: radius, overflow: "hidden", background: "#F2F5F9" }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={src} alt={alt} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, display: "block" }} />
  </div>
);

export const Line = ({ a, b, strong, color }: { a: ReactNode; b: ReactNode; strong?: boolean; color?: string }) => (
  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "9px 0", borderBottom: "1px solid #F2F5F9", font: `400 13px ${D}`, color: INK2 }}>
    <span>{a}</span>
    <span style={{ fontWeight: strong ? 600 : 500, color: color || NAVY, textAlign: "right", whiteSpace: "nowrap" }}>{b}</span>
  </div>
);

export const DashTitle = ({ title, sub, right }: { title: ReactNode; sub?: ReactNode; right?: ReactNode }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24 }}>
    <div style={{ minWidth: 0 }}>
      <h1 style={{ font: `600 25px ${P}`, color: NAVY, margin: "0 0 4px", letterSpacing: "-.018em" }}>{title}</h1>
      {sub ? <p style={{ font: `400 13.5px/1.55 ${D}`, color: INK2, margin: 0, maxWidth: 640 }}>{sub}</p> : null}
    </div>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>{right}</div>
  </div>
);

export const IconTile = ({ name, bg = BLUE_S, color = BLUE, size = 36, radius = 10, isize = 18 }: { name: string; bg?: string; color?: string; size?: number; radius?: number; isize?: number }) => (
  <span style={{ width: size, height: size, borderRadius: radius, background: bg, display: "grid", placeItems: "center", flex: "none" }}><Icon name={name} size={isize} color={color} /></span>
);

// ---------- form controls (controlled; use from client components) ----------
const labelStyle: CSSProperties = { display: "block", font: `500 12px ${D}`, color: INK2, marginBottom: 6 };
const inputStyle: CSSProperties = { width: "100%", boxSizing: "border-box", border: `1px solid ${FBD}`, borderRadius: 10, padding: "12px 14px", font: `400 14px ${D}`, color: NAVY, background: "#FFFFFF", minHeight: 46 };
const hintStyle: CSSProperties = { font: `400 11.5px/1.5 ${D}`, color: MUTED, marginTop: 5 };

export function Field({ label, id, value, onChange, type = "text", placeholder, hint, mb = 14, readOnly, required, autoComplete, inputMode, name }: {
  label: ReactNode; id: string; value: string; onChange?: (v: string) => void; type?: string; placeholder?: string; hint?: ReactNode; mb?: number; readOnly?: boolean; required?: boolean; autoComplete?: string; inputMode?: "text" | "numeric" | "decimal" | "tel" | "email"; name?: string;
}) {
  return (
    <div style={{ marginBottom: mb, minWidth: 0 }}>
      <label htmlFor={id} style={labelStyle}>{label}</label>
      <input id={id} name={name || id} type={type} value={value} required={required} autoComplete={autoComplete} inputMode={inputMode}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange?.(e.target.value)} placeholder={placeholder} readOnly={readOnly}
        style={{ ...inputStyle, background: readOnly ? "#F7F9FC" : "#FFFFFF" }} />
      {hint ? <div style={hintStyle}>{hint}</div> : null}
    </div>
  );
}

export function TextArea({ label, id, value, onChange, placeholder, rows = 4, mb = 14 }: { label: ReactNode; id: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number; mb?: number }) {
  return (
    <div style={{ marginBottom: mb }}>
      <label htmlFor={id} style={labelStyle}>{label}</label>
      <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        style={{ ...inputStyle, font: `400 14px/1.55 ${D}`, resize: "vertical" }} />
    </div>
  );
}

export function Select({ label, id, value, onChange, options, groups, mb = 14, hint }: {
  label: ReactNode; id: string; value: string; onChange: (v: string) => void; options?: [string, string][]; groups?: [string, [string, string][]][]; mb?: number; hint?: ReactNode;
}) {
  return (
    <div style={{ marginBottom: mb, minWidth: 0 }}>
      <label htmlFor={id} style={labelStyle}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle}>
        {options?.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        {groups?.map(([g, opts]) => (
          <optgroup key={g} label={g}>{opts.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</optgroup>
        ))}
      </select>
      {hint ? <div style={hintStyle}>{hint}</div> : null}
    </div>
  );
}

export function Stepper({ label, value, onChange, min = 0, max = 99999, step = 1, unit = "" }: { label: ReactNode; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; unit?: string }) {
  const clamp = (v: number) => Math.max(min, Math.min(max, v));
  const btn: CSSProperties = { width: 40, height: 40, borderRadius: 9, border: 0, background: SOFT, color: NAVY, display: "grid", placeItems: "center", cursor: "pointer" };
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ font: `500 12px ${D}`, color: INK2, marginBottom: 6 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, border: `1px solid ${FBD}`, borderRadius: 12, padding: 6, background: "#FFFFFF" }}>
        <button type="button" aria-label={`Decrease ${typeof label === "string" ? label : ""}`} onClick={() => onChange(clamp(value - step))} style={btn}><Icon name="minus" size={16} /></button>
        <input aria-label={typeof label === "string" ? label : "Value"} type="number" value={value}
          onChange={(e) => { const x = parseInt(e.target.value, 10); onChange(isNaN(x) ? min : clamp(x)); }}
          style={{ flex: 1, minWidth: 0, border: 0, textAlign: "center", font: `600 22px ${P}`, color: NAVY, background: "transparent" }} />
        {unit ? <span style={{ font: `400 13px ${D}`, color: MUTED, paddingRight: 4 }}>{unit}</span> : null}
        <button type="button" aria-label={`Increase ${typeof label === "string" ? label : ""}`} onClick={() => onChange(clamp(value + step))} style={btn}><Icon name="plus" size={16} /></button>
      </div>
    </div>
  );
}

export function Switch({ on, onChange, label, sub }: { on: boolean; onChange: (v: boolean) => void; label: ReactNode; sub?: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
      <div>
        <div style={{ font: `600 13.5px ${D}`, color: NAVY }}>{label}</div>
        {sub ? <div style={{ font: `400 12px/1.5 ${D}`, color: MUTED, marginTop: 2 }}>{sub}</div> : null}
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label={typeof label === "string" ? label : "Toggle"} onClick={() => onChange(!on)}
        style={{ width: 40, height: 24, borderRadius: 999, border: 0, background: on ? BLUE : "#C9D1DE", position: "relative", flex: "none", padding: 0, cursor: "pointer" }}>
        <span style={{ position: "absolute", top: 3, left: on ? 18 : 2, width: 18, height: 18, borderRadius: 999, background: "#FFFFFF", transition: "left .15s" }} />
      </button>
    </div>
  );
}

export function Checkbox({ id, on, onChange, children }: { id: string; on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
      <input type="checkbox" id={id} checked={on} onChange={(e) => onChange(e.target.checked)} style={{ width: 18, height: 18, margin: "2px 0 0", accentColor: BLUE, flex: "none" }} />
      <label htmlFor={id} style={{ font: `400 13px/1.55 ${D}`, color: INK2 }}>{children}</label>
    </div>
  );
}

export const VARIANTS = {
  seg: ["#101F39", "#FFFFFF", "#101F39", "#F0F3F8", "#5E6167", "#F0F3F8"],
  blue: ["#0064FB", "#FFFFFF", "#0064FB", "#FFFFFF", "#101F39", "#D7DEE9"],
  card: ["#F5F8FF", "#101F39", "#0064FB", "#FFFFFF", "#101F39", "#E3E7EE"],
  tab: ["#FFFFFF", "#101F39", "#0064FB", "transparent", "#5E6167", "transparent"],
  dark: ["#FFFFFF", "#101F39", "#FFFFFF", "rgba(255,255,255,.08)", "#FFFFFF", "rgba(255,255,255,.22)"],
  soft: ["#E6EFFF", "#0050C8", "#0064FB", "#FFFFFF", "#5E6167", "#E3E7EE"],
} as const;
export type Variant = keyof typeof VARIANTS;
export const vstyle = (on: boolean, v: Variant = "seg") => {
  const s = VARIANTS[v];
  return { background: on ? s[0] : s[3], color: on ? s[1] : s[4], borderColor: on ? s[2] : s[5] };
};

export function OptRow<K extends string>({ value, onChange, options, variant = "seg", gap = "6px", radius = 999, pad = "9px 15px", fs = "12.5px", ariaLabel }: {
  value: K; onChange: (k: K) => void; options: [K, ReactNode][]; variant?: Variant; gap?: string; radius?: number; pad?: string; fs?: string; ariaLabel?: string;
}) {
  return (
    <div role="group" aria-label={ariaLabel} style={{ display: "flex", flexWrap: "wrap", gap }}>
      {options.map(([k, l]) => {
        const v = vstyle(value === k, variant);
        return (
          <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}
            style={{ font: `500 ${fs} ${D}`, padding: pad, borderRadius: radius, cursor: "pointer", background: v.background, color: v.color, border: `1px solid ${v.borderColor}`, minHeight: 38 }}>
            {l}
          </button>
        );
      })}
    </div>
  );
}

export const ErrorText = ({ children }: { children: ReactNode }) =>
  children ? <div role="alert" style={{ font: `500 12.5px/1.5 ${D}`, color: RED, background: RED_S, borderRadius: 10, padding: "10px 12px", margin: "10px 0" }}>{children}</div> : null;
