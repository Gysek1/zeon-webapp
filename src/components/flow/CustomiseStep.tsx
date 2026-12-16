"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Garment, type GarmentKind } from "@/components/Garment";
import { Mono, Switch, Field, OptRow, B, A, Tag, Note, Checkbox, ErrorText, vstyle } from "@/components/ui";
import { uploadFile } from "@/lib/upload";
import { saveTarget, type Target } from "./DesignStep";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, BD, MUTED, INK2, P, D } = T;
type Custom = { ctype?: "emb" | "vel" | "tag"; logo?: string; logo_on?: boolean; text_on?: boolean; place?: string; font?: string; thread?: string; l1?: string; l2?: string; rules?: Record<string, string>; lock?: boolean; approved?: boolean; piece?: string; logo_upload_id?: string };

const POS: Record<string, Record<string, [number, number]>> = {
  top: { lc: [128, 74], rc: [72, 74], ls: [176, 62], rs: [24, 62] }, trouser: { lc: [124, 60], rc: [76, 60], ls: [130, 120], rs: [70, 120] },
  labcoat: { lc: [130, 100], rc: [70, 100], ls: [176, 70], rs: [24, 70] }, cap: { lc: [100, 82], rc: [100, 82], ls: [60, 95], rs: [140, 95] },
};
const THREAD: Record<string, string> = { white: "#FFFFFF", navy: "#101F39", gold: "#CEA561" };
const PLACE: Record<string, string> = { lc: "Left chest", rc: "Right chest", ls: "Left sleeve", rs: "Right sleeve" };
const TYPE: Record<string, string> = { emb: "Embroidery", vel: "Velcro patch", tag: "Name tag" };
const CATS: [string, string][] = [["r1", "Scrub tops"], ["r2", "Lab coats"], ["r3", "Scrub trousers"], ["r4", "Scrub caps"], ["r5", "Chef & server tops"]];

export function CustomiseStep({ target, initial, admin, instLogo, instShort, fillColour, nextHref, lockedNote, defaults }: {
  target: Target; initial: Custom; admin: boolean; instLogo?: string | null; instShort: string; fillColour: string; nextHref: string; lockedNote?: string | null; defaults: { l1: string; l2: string };
}) {
  const router = useRouter();
  const [c, setC] = useState<Custom>({ ctype: "emb", logo: instLogo ? "hosp" : "nurse", logo_on: true, text_on: true, place: "lc", font: "block", thread: "white", l1: defaults.l1, l2: defaults.l2, piece: "top", rules: { r1: "lt", r2: "lt", r3: "t", r4: "l", r5: "n" }, lock: true, approved: false, ...initial });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [logoName, setLogoName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (p: Partial<Custom>) => setC({ ...c, ...p, approved: "approved" in p ? p.approved : false });
  const piece = (c.piece || "top") as GarmentKind;
  const pos = POS[piece]?.[c.place || "lc"] || [128, 74];
  const th = THREAD[c.thread || "white"], thd = c.thread === "white" ? "#101F39" : th;
  const fill = piece === "labcoat" ? "#FFFFFF" : fillColour;
  const lg: Record<string, string> = { hosp: instShort.slice(0, 6).toUpperCase(), pharm: "Rx", rad: "RAD", nurse: "RN", lab: "LAB", upload: "LOGO" };
  const showLogo = c.logo_on && c.ctype !== "tag", showText = c.text_on && c.ctype !== "tag";

  const go = async () => {
    setBusy(true); setErr("");
    const r = await saveTarget(target, "customisation", { customisation: c });
    if (!r.ok) { setErr(r.error || "Couldn’t save."); setBusy(false); return; }
    router.push(nextHref);
  };
  const onLogo = async (f: File | undefined) => {
    if (!f) return;
    try { const u = await uploadFile(f, "logo", target.orderId, target.memberId); setLogoName(u.name); set({ logo: "upload", logo_upload_id: u.id }); }
    catch (e) { setErr((e as Error).message); }
  };

  const logos: [string, string, React.ReactNode][] = [
    // eslint-disable-next-line @next/next/no-img-element
    ...(instLogo ? [["hosp", instShort, <img key="i" src={instLogo} alt="" style={{ width: 26, height: 30, objectFit: "contain" }} />] as [string, string, React.ReactNode]] : []),
    ["pharm", "Pharmacy", <Icon key="p" name="plus" size={24} color="#1F7A46" sw={3} />], ["rad", "Radiography", <Icon key="r" name="spark" size={24} color={BLUE} />],
    ["nurse", "Nursing", <Icon key="n" name="shield" size={24} color="#C0392B" />], ["lab", "Laboratory", <Icon key="l" name="star" size={24} color="#8A6B1F" />],
    ["upload", logoName ? "Uploaded" : "Upload", <Icon key="u" name="upload" size={22} color={MUTED} />],
  ];

  const left = (
    <>
      <input ref={fileRef} type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={(e) => onLogo(e.target.files?.[0])} />
      <Mono>Customisation type</Mono>
      <div style={{ margin: "10px 0 18px" }}><OptRow value={c.ctype || "emb"} onChange={(v) => set({ ctype: v })} variant="blue" radius={10} options={[["emb", "Embroidery"], ["vel", "Velcro"], ["tag", "Name tag"]]} /></div>
      <Switch on={!!c.logo_on} onChange={(v) => set({ logo_on: v })} label="Logo embroidery" sub="On / off" />
      <div style={{ height: 12 }} />
      <div style={{ font: `500 12px ${D}`, color: INK2, marginBottom: 8 }}>Official department &amp; hospital logos</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8, marginBottom: 14 }}>
        {logos.map(([k, lab, vis]) => {
          const v = vstyle(c.logo === k, "card");
          return (
            <button key={k} type="button" aria-label={lab} aria-pressed={c.logo === k} onClick={() => (k === "upload" && !c.logo_upload_id ? fileRef.current?.click() : set({ logo: k }))}
              style={{ background: v.background, border: `2px solid ${v.borderColor}`, borderRadius: 11, padding: "8px 4px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, minHeight: 64 }}>
              {vis}<span style={{ font: `500 10.5px ${D}`, color: NAVY }}>{lab}</span>
            </button>
          );
        })}
      </div>
      <div style={{ font: `500 12px ${D}`, color: INK2, marginBottom: 8 }}>Placement</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 18 }}>
        {Object.entries(PLACE).map(([k, l]) => {
          const v = vstyle(c.place === k, "card");
          return <button key={k} type="button" aria-pressed={c.place === k} onClick={() => set({ place: k })} style={{ font: `500 12.5px ${D}`, padding: "9px 15px", borderRadius: 9, background: v.background, color: v.color, border: `1px solid ${v.borderColor}`, minHeight: 38, width: "100%" }}>{l}</button>;
        })}
      </div>
      <div style={{ borderTop: "1px solid #EEF1F6", paddingTop: 16 }}>
        <Switch on={!!c.text_on} onChange={(v) => set({ text_on: v })} label="Text embroidery" sub="Name and department" />
        <div style={{ height: 12 }} />
        <Field label="Line 1" id="l1" value={c.l1 || ""} onChange={(v) => set({ l1: v.toUpperCase().slice(0, 22) })} />
        <Field label="Line 2" id="l2" value={c.l2 || ""} onChange={(v) => set({ l2: v.toUpperCase().slice(0, 24) })} />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <div style={{ flex: "1 1 120px" }}><div style={{ font: `500 12px ${D}`, color: INK2, marginBottom: 7 }}>Font</div><OptRow value={c.font || "block"} onChange={(v) => set({ font: v })} options={[["block", "Block"], ["script", "Script"]]} /></div>
          <div style={{ flex: "1 1 120px" }}><div style={{ font: `500 12px ${D}`, color: INK2, marginBottom: 7 }}>Thread</div>
            <div style={{ display: "flex", gap: 8 }}>{Object.entries(THREAD).map(([k, col]) => <button key={k} type="button" aria-label={`${k} thread`} aria-pressed={c.thread === k} onClick={() => set({ thread: k })} style={{ width: 32, height: 32, borderRadius: 999, background: col, border: `3px solid ${c.thread === k ? BLUE : BD}` }} />)}</div>
          </div>
        </div>
      </div>
    </>
  );

  const overlay = (
    <g transform={`translate(${pos[0]} ${pos[1]})`}>
      <g opacity={showLogo ? 1 : 0}><circle r="11" fill={th} stroke={thd} strokeWidth="1.5" /><text y="3.5" textAnchor="middle" fontFamily="DM Sans,sans-serif" fontSize="7" fontWeight="700" fill={thd}>{lg[c.logo || "nurse"]}</text></g>
      <g opacity={c.ctype === "vel" ? 1 : 0}><rect x="-16" y="-10" width="32" height="20" rx="3" fill="#2A2F38" stroke={th} /><text y="3" textAnchor="middle" fontFamily="DM Sans,sans-serif" fontSize="6" fontWeight="700" fill="#FFFFFF">{lg[c.logo || "nurse"]}</text></g>
      <g opacity={showText ? 1 : 0}><text y="24" textAnchor="middle" fontFamily={c.font === "script" ? "cursive" : "DM Sans,sans-serif"} fontSize="7" fontWeight="700" fill={thd}>{c.l1}</text><text y="33" textAnchor="middle" fontFamily="DM Sans,sans-serif" fontSize="5.5" fill={thd}>{c.l2}</text></g>
      <g opacity={c.ctype === "tag" ? 1 : 0}><rect x="-22" y="-8" width="44" height="16" rx="3" fill="#C9CDD3" stroke="#8A8F99" /><text y="2.5" textAnchor="middle" fontFamily="DM Sans,sans-serif" fontSize="6" fontWeight="700" fill="#101F39">{c.l1}</text></g>
    </g>
  );
  const desc = `${PLACE[c.place || "lc"]} · ${TYPE[c.ctype || "emb"]} · ${c.thread || "white"} thread`;

  const mid = (
    <>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}><OptRow value={piece} onChange={(v) => setC({ ...c, piece: v })} options={[["top", "Top"], ["trouser", "Trouser"], ["labcoat", "Lab coat"], ["cap", "Cap"]]} /></div>
      <div style={{ background: "#F2F5F9", borderRadius: 18, padding: 24, display: "grid", placeItems: "center", minHeight: 320 }}>
        <Garment kind={piece} fill={fill} label={`Customisation simulation: ${piece}`} w={300}>{overlay}</Garment>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, margin: "14px 0" }}>
        <div style={{ minWidth: 0 }}><div style={{ font: `600 13.5px ${P}`, color: NAVY }}>{desc}</div><div style={{ font: `400 12px ${D}`, color: MUTED, marginTop: 2 }}>Proof v1 · {admin ? "Approve before anything is cut" : "your personal mockup"}</div></div>
        {c.approved ? <Tag kind="green">APPROVED</Tag> : <Tag>PENDING</Tag>}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
        {c.approved ? <B kind="navy" onClick={() => setC({ ...c, approved: false })}><Icon name="check" size={16} color="#fff" sw={3} /> Approved</B> : <B onClick={() => setC({ ...c, approved: true })}>Approve mockup</B>}
        <A href={T.WA_LINK} kind="ghost">Request changes</A>
      </div>
      <div style={{ font: `400 12px/1.5 ${D}`, color: MUTED, textAlign: "center", maxWidth: 420, margin: "12px auto 0" }}>Version-controlled. Cutting cannot begin until one mockup is approved — this prevents design disputes after production.</div>
    </>
  );

  const right = admin ? (
    <>
      <Mono>Per-category rules</Mono>
      <div style={{ height: 12 }} />
      {CATS.map(([k, n]) => (
        <div key={k} style={{ border: `1px solid ${BD}`, borderRadius: 11, padding: 12, marginBottom: 8 }}>
          <div style={{ font: `600 12.5px ${D}`, color: NAVY, marginBottom: 8 }}>{n}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
            {[["lt", "Logo & text"], ["l", "Logo only"], ["t", "Text only"], ["n", "None"]].map(([o, l]) => {
              const on = (c.rules?.[k] || "n") === o, v = vstyle(on);
              return <button key={o} type="button" aria-pressed={on} onClick={() => set({ rules: { ...c.rules, [k]: o } })} style={{ font: `500 11px ${D}`, padding: "6px 4px", borderRadius: 7, background: v.background, color: v.color, border: `1px solid ${v.borderColor}`, minHeight: 30, width: "100%" }}>{l}</button>;
            })}
          </div>
        </div>
      ))}
      <Checkbox id="lockset" on={!!c.lock} onChange={(v) => setC({ ...c, lock: v })}>Lock these settings — members cannot change them on their invite form.</Checkbox>
    </>
  ) : (
    <>
      <Mono>Personalisation add-ons</Mono>
      <div style={{ height: 12 }} />
      {[["Name + department embroidery", "Included"], ["Department logo", "Included"], ["Velcro patch", "₦2,500"], ["Metal name tag", "₦3,500"]].map(([a, b]) => (
        <div key={a} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "10px 0", borderBottom: "1px solid #F2F5F9", font: `400 12.5px ${D}`, color: INK2 }}><span>{a}</span><b style={{ color: NAVY }}>{b}</b></div>
      ))}
      {lockedNote ? <><div style={{ height: 14 }} /><Note kind="grey" icon="lock">{lockedNote}</Note></> : null}
    </>
  );

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch", background: "#FFFFFF", borderBottom: `1px solid ${BD}` }}>
        <div style={{ flex: "1 1 300px", minWidth: 0, padding: "26px 24px", borderRight: `1px solid ${BD}` }}>{left}</div>
        <div style={{ flex: "2 1 420px", minWidth: 0, padding: "26px 28px", background: T.BG }}>{mid}</div>
        <div style={{ flex: "1 1 280px", minWidth: 0, padding: "26px 22px", borderLeft: `1px solid ${BD}` }}>
          {right}
          <div style={{ height: 18 }} />
          <ErrorText>{err}</ErrorText>
          <B onClick={go} disabled={busy} style={{ width: "100%" }}>{busy ? <span className="zspin" /> : null} {admin ? "Continue to order review & payment" : "Continue to sizing"} <Icon name="arrow" size={16} color="#fff" /></B>
        </div>
      </div>
    </>
  );
}
