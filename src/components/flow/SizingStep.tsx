"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { Card, H2, H3, Para, Small, Panel, Badge, Row, Col, B, A, Note, Field, OptRow, Checkbox, Bar, Divider, ErrorText, vstyle } from "@/components/ui";
import { SIZES_F, SIZES_M, GUIDE } from "@/lib/data";
import { postJSON } from "@/lib/useAuth";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, BD, BLUE_S, MUTED, INK2, GREEN_B, ROW, FBD, P, D, M } = T;
type Sizes = { sex?: "f" | "m"; size?: string; fit?: string; method?: "preset" | "manual" | "session"; measurements?: Record<string, string>; session?: { where?: string; when?: string } };

const TIMES = ["4:00 pm", "4:30 pm", "5:00 pm", "5:30 pm", "6:00 pm", "6:30 pm"];
const nextDays = () => { const out: [string, string][] = []; const d = new Date(); for (let i = 1; out.length < 6 && i < 14; i++) { const x = new Date(d); x.setDate(d.getDate() + i); if (x.getDay() === 0) continue; out.push([x.toISOString().slice(0, 10), x.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })]); } return out; };
const FITL: Record<string, string> = { fitted: "Fitted (combat)", regular: "Regular", relaxed: "Relaxed" };

export function SizingStep({ memberId, initial, nextHref, nextLabel, after, submitOnContinue, publicMode, signedIn, defaultSex = "f", defaultWhere = "site" }: {
  memberId?: string; initial: Sizes; nextHref: string; nextLabel: string; after: string; submitOnContinue?: boolean; publicMode?: boolean; signedIn?: boolean; defaultSex?: "f" | "m"; defaultWhere?: "site" | "studio";
}) {
  const router = useRouter();
  const days = useMemo(nextDays, []);
  const [s, setS] = useState<Sizes>({ sex: defaultSex, size: "M", fit: "fitted", method: "preset", measurements: {}, ...initial });
  const [help, setHelp] = useState(false);
  const [shirt, setShirt] = useState("m"); const [build, setBuild] = useState("avg"); const [height, setHeight] = useState("");
  const [tailor, setTailor] = useState("yes");
  const [where, setWhere] = useState<"site" | "studio">(defaultWhere);
  const [day, setDay] = useState(days[1]?.[0] || days[0]?.[0] || "");
  const [pdate, setPdate] = useState(""); const [time, setTime] = useState(TIMES[2]); const [other, setOther] = useState(false); const [ptime, setPtime] = useState("");
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const meas = s.measurements || {};
  const done = GUIDE.filter(([k]) => String(meas[k] || "").trim() !== "").length;
  const sug = ({ s: { slim: "XS", avg: "S", broad: "M" }, m: { slim: "S", avg: "M", broad: "L" }, l: { slim: "M", avg: "L", broad: "XL" }, xl: { slim: "L", avg: "XL", broad: "2XL" } } as Record<string, Record<string, string>>)[shirt][build];
  const whereL = where === "site" ? "your hospital" : "the ZEON Studio";
  const when = other ? ptime || "a time you choose" : `${pdate ? new Date(pdate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : days.find((d) => d[0] === day)?.[1]} at ${time}`;
  const rows = s.sex === "m" ? SIZES_M : SIZES_F;
  const sexL = s.sex === "f" ? "Women’s" : "Men’s";

  const save = async (submit: boolean, href?: string) => {
    setErr(""); setBusy(href ? "next" : "save");
    const sizes: Sizes = { ...s, session: s.method === "session" ? { where: whereL, when } : undefined };
    const r = memberId ? await postJSON(`/api/members/${memberId}`, { action: "sizes", sizes, submit }) : signedIn ? await postJSON("/api/profile", { sizes }) : { ok: true };
    setBusy(null);
    if (!r.ok) { setErr(r.error || "Couldn’t save."); return; }
    setSaved(true);
    if (href) { router.push(href); router.refresh(); }
  };

  const tab = (k: "preset" | "manual" | "session", l: string, ic: string) => {
    const on = s.method === k, v = vstyle(on, "tab");
    return <button key={k} type="button" aria-pressed={on} onClick={() => setS({ ...s, method: k })} style={{ display: "flex", alignItems: "center", gap: 8, font: `600 13.5px ${D}`, color: v.color, background: v.background, border: 0, borderBottom: `3px solid ${v.borderColor}`, padding: "14px 16px" }}><Icon name={ic} size={17} />{l}</button>;
  };

  const preset = (
    <Row gap="18px">
      <Col basis="420px" grow={3}>
        <Panel title={`${sexL} chart · XS–6XL`} right={<Badge kind="blue">Selected: {s.size}</Badge>}>
          <div style={{ display: "grid", gridTemplateColumns: "70px 1fr 1fr 1fr", gap: 10, padding: "11px 16px", background: ROW, font: `500 10.5px ${M}`, letterSpacing: ".08em", color: MUTED }}><span>SIZE</span><span>CHEST CM</span><span>WAIST CM</span><span>HIP CM</span></div>
          {rows.map(([sz, c, w, h]) => {
            const v = vstyle(s.size === sz, "blue");
            return (
              <div key={sz} style={{ display: "grid", gridTemplateColumns: "70px 1fr 1fr 1fr", gap: 10, alignItems: "center", padding: "6px 16px", borderBottom: "1px solid #F2F5F9", font: `400 13px ${D}`, color: NAVY }}>
                <button type="button" aria-pressed={s.size === sz} onClick={() => setS({ ...s, size: sz })} style={{ font: `500 12.5px ${D}`, padding: "6px 8px", borderRadius: 8, background: v.background, color: v.color, border: `1px solid ${v.borderColor}`, minHeight: 34, width: 56 }}>{sz}</button>
                <span>{c}</span><span>{w}</span><span>{h}</span>
              </div>
            );
          })}
        </Panel>
      </Col>
      <Col basis="280px" grow={2}>
        <Card pad="20px 22px">
          <H3>How to choose</H3>
          {["Measure over a light top, tape level and snug, not tight.", "Between sizes? Fitted cuts — go up. Relaxed — your usual size.", "Your chest decides the top; your hip decides the trouser."].map((t) => (
            <div key={t} style={{ display: "flex", gap: 10, padding: "8px 0", font: `400 12.5px/1.5 ${D}`, color: INK2 }}><Icon name="check" size={15} color={GREEN_B} sw={2.5} /><span>{t}</span></div>
          ))}
          <Divider m="14px 0" />
          <div style={{ font: `600 13.5px ${P}`, color: NAVY, marginBottom: 4 }}>Not sure? Let us suggest</div>
          <Small>Three questions: usual shirt size, height, build.</Small>
          <div style={{ marginTop: 10 }}><B kind="ghost" size="sm" onClick={() => setHelp(!help)}>Help me choose</B></div>
          {help ? (
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
              <OptRow value={shirt} onChange={setShirt} options={[["s", "Shirt S"], ["m", "M"], ["l", "L"], ["xl", "XL+"]]} />
              <Field label="Height" id="height" value={height} onChange={setHeight} placeholder="e.g. 165 cm" mb={0} />
              <OptRow value={build} onChange={setBuild} options={[["slim", "Slim"], ["avg", "Average"], ["broad", "Broad"]]} />
              <div style={{ background: BLUE_S, borderRadius: 12, padding: "12px 14px", font: `400 13px ${D}`, color: NAVY }}>We suggest <b style={{ font: `600 18px ${P}`, color: BLUE }}>{sug}</b> for a fitted cut. <button type="button" onClick={() => setS({ ...s, size: sug })} style={{ background: "transparent", border: 0, color: BLUE, font: `600 12.5px ${D}` }}>Use {sug}</button></div>
            </div>
          ) : null}
        </Card>
      </Col>
    </Row>
  );

  const manual = (
    <Row gap="18px">
      <Col basis="440px" grow={3}>
        <Card pad="20px 22px">
          <Row align="center">
            <Col basis="240px"><H3>Guided measurements · 12 steps</H3><Small>One measurement at a time. A tailor’s tape works best — or ask a colleague to help.</Small></Col>
            <div style={{ flex: "0 0 180px" }}><div style={{ font: `600 13px ${D}`, color: NAVY, marginBottom: 6 }}>{done} of 12 done</div><Bar pct={(done / 12) * 100} color={BLUE} /></div>
          </Row>
          <div style={{ marginTop: 8 }}>
            {GUIDE.map(([k, l, how], i) => (
              <div key={k} style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-start", padding: "12px 0", borderBottom: "1px solid #F2F5F9" }}>
                <span style={{ width: 28, height: 28, borderRadius: 999, background: BLUE_S, color: BLUE, font: `600 12px ${D}`, display: "grid", placeItems: "center", flex: "none" }}>{i + 1}</span>
                <div style={{ flex: "1 1 200px", minWidth: 0 }}><div style={{ font: `600 13.5px ${P}`, color: NAVY }}>{l}</div><div style={{ font: `400 12px/1.45 ${D}`, color: MUTED, marginTop: 2 }}>{how}</div></div>
                <div style={{ flex: "0 0 120px", display: "flex", alignItems: "center", gap: 6 }}>
                  <input aria-label={`${l} in cm`} type="number" inputMode="decimal" value={meas[k] || ""} onChange={(e) => setS({ ...s, measurements: { ...meas, [k]: e.target.value.slice(0, 5) } })}
                    style={{ width: 76, border: `1px solid ${FBD}`, borderRadius: 10, padding: 10, font: `500 14px ${D}`, color: NAVY, textAlign: "right", minHeight: 42 }} />
                  <span style={{ font: `400 12px ${D}`, color: MUTED }}>cm</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </Col>
      <Col basis="280px" grow={2}>
        <Card pad="20px 22px">
          <H3>Tips for accurate numbers</H3>
          {["Stand straight and relaxed; breathe normally.", "Measure over light clothing, not over scrubs or a jacket.", "Keep the tape flat and level all the way round.", "Lengths: measure from the shoulder seam at the neck."].map((t) => (
            <div key={t} style={{ display: "flex", gap: 10, padding: "8px 0", font: `400 12.5px/1.5 ${D}`, color: INK2 }}><Icon name="check" size={15} color={GREEN_B} sw={2.5} /><span>{t}</span></div>
          ))}
          <div style={{ font: `600 13px ${P}`, color: NAVY, margin: "16px 0 8px" }}>Able to measure with a professional tailor close by?</div>
          <OptRow value={tailor} onChange={setTailor} options={[["yes", "Yes"], ["no", "No"]]} />
          {tailor === "no" ? <div style={{ marginTop: 12 }}><Note kind="blue" icon="clock">No problem — book a session and a ZEON rep measures you.</Note><div style={{ marginTop: 10 }}><B kind="navy" size="sm" onClick={() => setS({ ...s, method: "session" })}>Book a measurement session</B></div></div> : null}
        </Card>
      </Col>
    </Row>
  );

  const session = (
    <Card pad="22px 24px">
      <H3>Book a measurement session</H3>
      <Small>With a ZEON sales rep · about 15 minutes · all 12 measurements taken for you</Small>
      <div style={{ margin: "16px 0 8px", font: `500 12px ${D}`, color: INK2 }}>Where</div>
      <OptRow value={where} onChange={setWhere} options={[["site", "At my hospital"], ["studio", "ZEON Studio"]]} />
      <div style={{ margin: "18px 0 8px", font: `500 12px ${D}`, color: INK2 }}>Pick a day</div>
      <OptRow value={day} onChange={(v) => { setDay(v); setPdate(""); }} variant="blue" options={days} />
      <div style={{ maxWidth: 260, marginTop: 10 }}><Field label="Or choose another date" id="pdate" type="date" value={pdate} onChange={setPdate} mb={0} /></div>
      <div style={{ margin: "18px 0 8px", font: `500 12px ${D}`, color: INK2 }}>Pick a time · sessions run 4 pm – 7 pm</div>
      <OptRow value={time} onChange={setTime} variant="blue" options={TIMES.map((t) => [t, t] as [string, string])} />
      <div style={{ marginTop: 14 }}><Checkbox id="othertime" on={other} onChange={setOther}>None of these times work for me</Checkbox></div>
      {other ? <div style={{ marginTop: 12, maxWidth: 420 }}><Field label="Write the time most convenient for you" id="ptime" value={ptime} onChange={setPtime} hint="Your rep will confirm it on WhatsApp." mb={0} /></div> : null}
      <div style={{ marginTop: 18 }}><Note kind="blue" icon="clock">Session: <b>{when}</b> at {whereL}. Your rep confirms on WhatsApp the day before and fills your measurement template at the session.</Note></div>
    </Card>
  );

  return (
    <>
      <H2 size="28px">Find your size</H2>
      <Para mb={18}>ZEON’s charts run XS to 6XL for women and men. Pick your size, follow 12 guided measurements, or book a session with a ZEON rep.</Para>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", background: "#FFFFFF", border: `1px solid ${BD}`, borderRadius: 14, padding: "14px 16px", marginBottom: 18 }}>
        <span style={{ font: `600 14px ${P}`, color: NAVY }}>Sizing for</span>
        <OptRow value={s.sex || "f"} onChange={(v) => setS({ ...s, sex: v as "f" | "m" })} options={[["f", "Female"], ["m", "Male"]]} />
        <span style={{ font: `400 12.5px ${D}`, color: MUTED }}>Women’s and men’s charts and patterns differ — pick the one you wear.</span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, borderBottom: `1px solid ${BD}`, marginBottom: 22 }}>
        {tab("preset", "Know your size", "check")}{tab("manual", "Measure myself — guided", "ruler")}{tab("session", "Book a measurement session", "clock")}
      </div>
      {s.method === "manual" ? manual : s.method === "session" ? session : preset}
      <Card pad="18px 22px" style={{ margin: "20px 0" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
          <div><div style={{ font: `600 14px ${P}`, color: NAVY, marginBottom: 8 }}>Fit preference</div><OptRow value={s.fit || "fitted"} onChange={(v) => setS({ ...s, fit: v })} options={[["fitted", "Fitted (combat)"], ["regular", "Regular"], ["relaxed", "Relaxed"]]} /></div>
          <div style={{ display: "flex", gap: 12, alignItems: "center", background: ROW, borderRadius: 12, padding: "10px 14px" }}>
            <Icon name="camera" size={22} color={BLUE} /><div><div style={{ font: `600 13px ${D}`, color: NAVY }}>Try it on in AR</div><Small>Virtual try-on will use your size profile</Small></div><Badge kind="gold">COMING SOON</Badge>
          </div>
        </div>
      </Card>
      <ErrorText>{err}</ErrorText>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", justifyContent: "space-between", background: "#fff", border: `1px solid ${BD}`, borderRadius: 16, padding: "18px 22px" }}>
        <div style={{ minWidth: 0 }}>
          {saved ? <div style={{ display: "flex", gap: 10, alignItems: "center" }}><Icon name="check" size={22} color={GREEN_B} sw={3} /><div><div style={{ font: `600 15px ${P}`, color: NAVY }}>Size saved{s.method === "manual" ? " · measurement template filled" : s.method === "session" ? " · session requested" : ""}</div><Small>{after}</Small></div></div>
            : <><div style={{ font: `600 15px ${P}`, color: NAVY }}>{sexL} · size {s.size} · {FITL[s.fit || "fitted"]}{s.method === "manual" ? ` · ${done}/12 measurements` : ""}</div><Small>{after}</Small></>}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {publicMode && !signedIn ? <A href="/signin?next=/sizing" kind="ghost">Log in to save my size</A> : <B kind="ghost" onClick={() => save(false)} disabled={!!busy}>{busy === "save" ? <span className="zspin" /> : null} Save size</B>}
          {publicMode ? <A href={nextHref}>{nextLabel} <Icon name="arrow" size={16} color="#fff" /></A>
            : <B onClick={() => save(!!submitOnContinue, nextHref)} disabled={!!busy}>{busy === "next" ? <span className="zspin" /> : null} {nextLabel} <Icon name="arrow" size={16} color="#fff" /></B>}
        </div>
      </div>
    </>
  );
}
