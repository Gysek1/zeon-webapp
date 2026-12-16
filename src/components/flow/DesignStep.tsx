"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Garment } from "@/components/Garment";
import { Card, H1, H2, H3, Para, Small, Note, Tag, Badge, B, A, Row, Col, Field, TextArea, OptRow, ErrorText, Select, vstyle } from "@/components/ui";
import { uploadFile, fileMeta, type UploadRow } from "@/lib/upload";
import { postJSON } from "@/lib/useAuth";
import { PRICE_SETS } from "@/lib/data";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, BD, BLUE_S, GREEN, GREEN_B, GREEN_S, INK2, MUTED, P, D, naira } = T;

export type Target = { orderId: string; memberId?: string | null };
type Design = { fork?: "upd" | "sfc"; sets?: number; setType?: string; colours?: string; fabric?: string; desc?: string; sketch?: { neck?: string; slv?: string; pock?: string; fit?: string; colour?: string; saved?: boolean } };

const RETAIL_NOTE = (<><b style={{ fontWeight: 600 }}>The ZEON retail catalogue is not operational yet.</b> We don’t sell ready-made scrubs off the shelf for now — every scrub is made to order from your design, your Pinterest picks or a ZEON designer’s proof.</>);
const COLS: [string, string, string][] = [["navy", "Navy", "#1F2F5C"], ["wine", "Wine", "#6B1F2E"], ["teal", "Teal", "#138A8A"], ["ceil", "Ceil blue", "#8FB4D9"]];

export async function saveTarget(t: Target, action: string, data: Record<string, unknown>) {
  return t.memberId ? postJSON(`/api/members/${t.memberId}`, { action, ...data }) : postJSON(`/api/orders/${t.orderId}`, { action, ...data });
}

export function DesignStep({ target, initial, uploads, admin, selname, split, nextHref, skipHref, designerBriefSent }: {
  target: Target; initial: Design; uploads: UploadRow[]; admin: boolean; selname: string; split: [string, string]; nextHref: string; skipHref: string; designerBriefSent?: boolean;
}) {
  const router = useRouter();
  const [d, setD] = useState<Design>({ fork: "upd", sets: admin ? undefined : 1, setType: "std", fabric: "Antimicrobial", ...initial });
  const [files, setFiles] = useState<UploadRow[]>(uploads);
  const [tool, setTool] = useState(false);
  const [brief, setBrief] = useState(false);
  const [sent, setSent] = useState(!!designerBriefSent);
  const [bdesc, setBdesc] = useState("");
  const [bwhen, setBwhen] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const kindRef = useRef<"design" | "pinterest">("design");
  const sk = d.sketch || {};
  const setSk = (p: Partial<NonNullable<Design["sketch"]>>) => setD({ ...d, sketch: { neck: "v", slv: "short", pock: "6", fit: "fitted", colour: "navy", ...sk, ...p, saved: p.saved ?? false } });
  const fill = (COLS.find((c) => c[0] === (sk.colour || "navy")) || COLS[0])[2];

  const pick = (kind: "design" | "pinterest") => { kindRef.current = kind; fileRef.current?.click(); };
  const onFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setErr(""); setBusy("upload");
    try {
      for (const f of Array.from(list)) { const u = await uploadFile(f, kindRef.current, target.orderId, target.memberId); setFiles((x) => [...x, u]); }
    } catch (e) { setErr((e as Error).message); }
    setBusy(null);
    if (fileRef.current) fileRef.current.value = "";
  };
  const removeFile = async (u: UploadRow) => {
    const r = await postJSON("/api/uploads", { action: "remove", kind: u.kind, order_id: target.orderId, member_id: target.memberId || null, upload_id: u.id });
    if (r.ok) setFiles((x) => x.filter((y) => y.id !== u.id)); else setErr(r.error || "Couldn’t remove the file.");
  };
  const sendBrief = async () => {
    setErr("");
    const r = await postJSON("/api/requests", { kind: "designer_brief", order_id: target.orderId, member_id: target.memberId || null, brief: bdesc, best_time: bwhen });
    if (r.ok) setSent(true); else setErr(r.error || "Couldn’t send the brief.");
  };
  const go = async (href: string, which: string) => {
    setBusy(which); setErr("");
    const r = await saveTarget(target, "design", { design: d });
    if (!r.ok) { setErr(r.error || "Couldn’t save."); setBusy(null); return; }
    router.push(href);
  };

  const option = (icon: React.ReactNode, title: string, badge: React.ReactNode, body: React.ReactNode, btn: React.ReactNode) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 16px", alignItems: "center", border: `1px solid ${BD}`, borderRadius: 16, padding: "18px 20px", background: "#FFFFFF", marginBottom: 12 }}>
      {icon}
      <div style={{ flex: "1 1 220px", minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}><span style={{ font: `600 16px ${P}`, color: NAVY }}>{title}</span>{badge}</div>
        <div style={{ font: `400 13.5px/1.55 ${D}`, color: INK2, marginTop: 4 }}>{body}</div>
      </div>
      <div style={{ flex: "none", display: "flex", flexDirection: "column", gap: 8, alignItems: "stretch" }}>{btn}</div>
    </div>
  );
  const sq = (bg: string, inner: React.ReactNode) => <span style={{ width: 52, height: 52, borderRadius: 12, background: bg, display: "grid", placeItems: "center", flex: "none" }}>{inner}</span>;
  const sub = (txt: string, tg: React.ReactNode) => <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap", margin: "6px 0 4px" }}><span style={{ font: `500 13px ${D}`, color: BLUE }}>{txt}</span>{tg}</div>;
  const designFiles = files.filter((f) => f.kind === "design" || f.kind === "pinterest");

  return (
    <>
      <input ref={fileRef} type="file" multiple accept="image/*,application/pdf" style={{ display: "none" }} onChange={(e) => onFiles(e.target.files)} />
      <div style={{ marginBottom: 24 }}>
        <H1 size="32px" mb={10}>Product design</H1>
        <div style={{ font: `400 15px/1.6 ${D}`, color: INK2, marginBottom: 14 }}>Name of selection: <b style={{ fontWeight: 500, color: NAVY }}>{selname}</b> · {split[0]}: <b style={{ fontWeight: 500, color: NAVY }}>{split[1]}</b></div>
        <Note kind="gold" icon="lock">{RETAIL_NOTE}</Note>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginTop: 18 }}>
          <span style={{ font: `600 14px ${P}`, color: NAVY }}>Do you have a scrubs design or an idea?</span>
          <OptRow value={d.fork || "upd"} onChange={(k) => setD({ ...d, fork: k })} variant="card" options={[["upd", "Yes — I have a design or an idea"], ["sfc", "No — not yet"]]} />
        </div>
      </div>
      <Row gap="22px" align="stretch">
        <div style={{ flex: "1 1 420px", minWidth: 0, background: "#FFFFFF", border: `2px solid ${vstyle(d.fork !== "sfc", "card").borderColor}`, borderRadius: 22, padding: "28px 28px 16px" }}>
          <H2 size="22px" mb={0}>Unique product design</H2>
          {sub("Yes — I have a scrubs design or an idea", <Tag kind="blue">MAKE-TO-ORDER</Tag>)}
          <Para size="14px" mb={18}>Bring your own design or sketch one here. It is made only for your {admin ? "institution" : "order"} and checked with you before anything is cut.</Para>
          {option(sq(BLUE, <Icon name="upload" size={22} color="#fff" />), "Upload a clear picture of your style", designFiles.length ? <Badge kind="green">{designFiles.length} file{designFiles.length === 1 ? "" : "s"} uploaded</Badge> : null,
            <>Front and back photo, a sketch or a PDF. A clear, well-lit picture lets us match it exactly.<br /><b style={{ fontWeight: 600, color: NAVY }}>Upload as many as you like</b> — or compile all your designs into one PDF and upload that.</>,
            designFiles.length ? <B kind="ghost" size="sm" onClick={() => pick("design")} disabled={busy === "upload"}><Icon name="plus" size={15} /> Add more</B> : <B size="sm" onClick={() => pick("design")} disabled={busy === "upload"}>{busy === "upload" ? <span className="zspin" /> : <Icon name="upload" size={15} color="#fff" />} Upload</B>)}
          {option(sq(BLUE_S, <Icon name="pen" size={22} color={BLUE} />), "Design Your Scrubs", <><Tag>NEW</Tag>{sk.saved ? <Badge kind="green"><Icon name="check" size={12} color={GREEN} sw={3} /> Saved</Badge> : null}</>,
            "Ideate in the browser — silhouette, pockets, panels, trims. Save as your collection.", <B kind="ghost" size="sm" onClick={() => { setTool(!tool); if (!d.sketch) setSk({}); }}>{tool ? "Close" : "Open"}</B>)}
        </div>
        <div style={{ flex: "1 1 400px", minWidth: 0, background: "#FFFFFF", border: `2px solid ${vstyle(d.fork === "sfc", "card").borderColor}`, borderRadius: 22, padding: "28px 28px 16px" }}>
          <H2 size="22px" mb={0}>Inspiration &amp; design help</H2>
          {sub("No — I don’t have a design or an idea yet", <Tag kind="grey">WE’LL HELP</Tag>)}
          <Para size="14px" mb={18}>Start from ZEON’s inspiration boards, or hand your brief to a ZEON designer. Your scrubs are still made to order.</Para>
          {option(sq(NAVY, <span style={{ font: `700 18px ${P}`, color: T.GOLD }}>P</span>), "ZEON Pinterest inspiration", null, "Pick references from @ZEONHEALTH, then upload them here with your notes.",
            <><A href={T.PIN_INSPO} kind="ghost" size="sm">Browse</A><B kind="ghost" size="xs" onClick={() => pick("pinterest")}><Icon name="upload" size={14} /> Upload picks</B></>)}
          {option(sq(GREEN_S, <Icon name="chat" size={22} color={GREEN} />), "Talk to a ZEON designer", null, "Request a unique scrub design. A human takes your brief and returns a proof in 2–3 days.",
            sent ? <Badge kind="green"><Icon name="check" size={12} color={GREEN} sw={3} /> Booked</Badge> : <B kind="ghost" size="sm" onClick={() => setBrief(!brief)}>Book</B>)}
          {brief || sent ? (
            <div style={{ border: `1px solid ${BD}`, borderRadius: 14, padding: "16px 18px", background: T.ROW, margin: "-2px 0 12px" }}>
              {sent ? (
                <><Note kind="green" icon="check">Brief sent to ZEON’s design team. A designer will WhatsApp you within 24 hours and send your first proof in 2–3 days. Keep going — the proof is attached to this order.</Note>
                  <div style={{ marginTop: 10 }}><A href={T.WA_LINK} kind="wa" size="sm"><Icon name="chat" size={15} color="#fff" /> Chat with the designer now</A></div></>
              ) : (
                <><H3 size="15px" mb={10}>Your brief for the ZEON designer</H3>
                  <TextArea label="What should the designer create?" id="bdesc" value={bdesc} onChange={setBdesc} rows={3} placeholder={admin ? "e.g. Department scrubs for our nurses and consultants — modern and fitted, hospital logo on the chest, a pen pocket on the sleeve." : "e.g. Navy scrubs for ward rounds — fitted, with a pen pocket on the sleeve and space for my name on the chest."} />
                  <Field label="Best time to reach you on WhatsApp" id="bwhen" value={bwhen} onChange={setBwhen} placeholder="e.g. Weekdays after 4pm" />
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}><B size="sm" onClick={sendBrief}>Send brief</B><B kind="ghost" size="sm" onClick={() => setBrief(false)}>Cancel</B></div></>
              )}
            </div>
          ) : null}
        </div>
      </Row>

      {tool ? (
        <Card pad="22px 24px" style={{ marginTop: 18 }}>
          <Row align="center">
            <Col basis="260px"><H3 size="17px">Design Your Scrubs</H3><Small>A quick sketch for ZEON’s designers — they turn it into a proof.</Small></Col>
            <div style={{ flex: "none", display: "flex", gap: 8 }}>
              {sk.saved ? <Badge kind="green"><Icon name="check" size={12} color={GREEN} sw={3} /> Saved to your collection</Badge> : <B size="xs" onClick={() => setD({ ...d, sketch: { ...sk, saved: true } })}>Save to my collection</B>}
              <B kind="ghost" size="xs" onClick={() => setTool(false)}>Close</B>
            </div>
          </Row>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 22, alignItems: "flex-start", marginTop: 16 }}>
            <div style={{ flex: "1 1 300px", minWidth: 0 }}>
              {([["Neckline", "neck", [["v", "V-neck"], ["mandarin", "Mandarin"], ["round", "Round"]]], ["Sleeves", "slv", [["short", "Short"], ["long", "Long"]]], ["Pockets", "pock", [["2", "2"], ["4", "4"], ["6", "6 combat"]]], ["Fit", "fit", [["fitted", "Fitted"], ["regular", "Regular"], ["relaxed", "Relaxed"]]]] as [string, "neck" | "slv" | "pock" | "fit", [string, string][]][]).map(([l, k, o]) => (
                <div key={k} style={{ marginBottom: 14 }}>
                  <div style={{ font: `500 12px ${D}`, color: INK2, marginBottom: 7 }}>{l}</div>
                  <OptRow value={sk[k] || o[0][0]} onChange={(v) => setSk({ [k]: v })} options={o} />
                </div>
              ))}
              <div style={{ font: `500 12px ${D}`, color: INK2, marginBottom: 7 }}>Colour</div>
              <div style={{ display: "flex", gap: 8 }}>
                {COLS.map(([k, n, c]) => <button key={k} type="button" aria-label={n} aria-pressed={(sk.colour || "navy") === k} onClick={() => setSk({ colour: k })} style={{ width: 34, height: 34, borderRadius: 999, background: c, border: `3px solid ${(sk.colour || "navy") === k ? BLUE : "#E3E7EE"}` }} />)}
              </div>
            </div>
            <div style={{ flex: "0 1 260px", minWidth: 200, background: "#F2F5F9", borderRadius: 16, padding: 18, display: "grid", placeItems: "center", gap: 8 }}>
              <Garment kind="top" fill={fill} label="Your design preview" w={210} />
              <Tag kind="blue">LIVE PREVIEW</Tag>
            </div>
          </div>
        </Card>
      ) : null}

      <Card pad="24px 26px" style={{ marginTop: 18 }}>
        <Row align="center">
          <Col basis="260px"><H3 size="17px">Your design files &amp; notes</H3><Small>Attached to this order. ZEON makes exactly what you send.</Small></Col>
          {designFiles.length ? <div style={{ flex: "none" }}><Badge kind="green">{designFiles.length} file{designFiles.length === 1 ? "" : "s"} uploaded</Badge></div> : null}
        </Row>
        <div style={{ height: 14 }} />
        {designFiles.map((u) => (
          <div key={u.id} style={{ display: "flex", gap: 12, alignItems: "center", border: `1px solid ${BD}`, borderRadius: 12, padding: "10px 12px", marginBottom: 8, background: "#FFFFFF" }}>
            <span style={{ width: 36, height: 36, borderRadius: 9, background: BLUE_S, display: "grid", placeItems: "center", flex: "none" }}><Icon name={u.mime?.startsWith("image/") ? "camera" : "doc"} size={18} color={BLUE} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <a href={`/api/uploads/${u.id}`} target="_blank" rel="noopener noreferrer" style={{ display: "block", font: `600 13px ${D}`, color: NAVY, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{u.name}</a>
              <Small>{fileMeta(u)}{u.kind === "pinterest" ? " · Pinterest pick" : ""}</Small>
            </div>
            <Icon name="check" size={16} color={GREEN_B} sw={3} />
            <button type="button" aria-label={`Remove ${u.name}`} onClick={() => removeFile(u)} style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${BD}`, background: "#fff", display: "grid", placeItems: "center" }}><Icon name="x" size={13} color={MUTED} /></button>
          </div>
        ))}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "6px 0 14px" }}>
          <B size="sm" onClick={() => pick("design")} disabled={busy === "upload"}>{busy === "upload" ? <span className="zspin" /> : <Icon name="plus" size={15} color="#fff" />} Add files</B>
        </div>
        <Note kind="blue" icon="doc"><b style={{ fontWeight: 600 }}>No limit on uploads.</b> Got lots of designs? Compile them into one PDF — front, back, details and your notes — and upload that single file.</Note>
        <div style={{ height: 16 }} />
        <Row gap="12px">
          {admin ? null : <Col basis="220px"><Select label="Scrub set" id="settype" value={d.setType || "std"} onChange={(v) => setD({ ...d, setType: v })} options={PRICE_SETS.filter((p) => ["std", "prem", "ank"].includes(p.key)).map((p) => [p.key, `${p.item.split(" (")[0]} — ${naira(p.per)}`])} /></Col>}
          {admin ? null : <Col basis="140px"><Field label="Number of sets" id="qty" type="number" value={String(d.sets ?? 1)} onChange={(v) => setD({ ...d, sets: Math.max(1, Math.min(20, parseInt(v || "1", 10) || 1)) })} /></Col>}
          <Col basis="200px"><Field label="Colours" id="cols" value={d.colours || ""} onChange={(v) => setD({ ...d, colours: v })} placeholder={admin ? "e.g. Purple, navy, pink, teal" : "e.g. Navy"} /></Col>
          <Col basis="200px"><Field label="Fabric" id="fabric" value={d.fabric || ""} onChange={(v) => setD({ ...d, fabric: v })} placeholder="Antimicrobial" /></Col>
        </Row>
        <TextArea label="Describe exactly what you want" id="desc" value={d.desc || ""} onChange={(v) => setD({ ...d, desc: v })} rows={3} placeholder="e.g. Mandarin collar, six combat pockets, zip chest pocket for pens, contrast piping in gold." />
      </Card>

      <ErrorText>{err}</ErrorText>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "space-between", alignItems: "center", marginTop: 20, background: "#FFFFFF", border: `1px solid ${BD}`, borderRadius: 16, padding: "16px 20px" }}>
        <div style={{ flex: "1 1 300px", minWidth: 0 }}>
          <div style={{ font: `600 15px ${P}`, color: NAVY }}>Next: accessories &amp; other products</div>
          <Small>Add lab coats, caps, footwear and more — or skip straight to {admin ? "customisation" : "personalisation"}.</Small>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <B kind="ghost" onClick={() => go(skipHref, "skip")} disabled={!!busy}>{busy === "skip" ? <span className="zspin" /> : null} Skip accessories</B>
          <B onClick={() => go(nextHref, "next")} disabled={!!busy}>{busy === "next" ? <span className="zspin" /> : null} Continue to accessories <Icon name="arrow" size={16} color="#fff" /></B>
        </div>
      </div>
    </>
  );
}
