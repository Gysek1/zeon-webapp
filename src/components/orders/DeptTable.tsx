"use client";
import { Icon } from "@/components/Icon";
import { Panel, Badge, Swatch } from "@/components/ui";
import { COLOURS, SHADE, UNIFORM_TYPES, colourHex } from "@/lib/data";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, MUTED, FBD, ROW, D, M, P } = T;
export type DeptRow = { id?: string; key: string; line: "main" | "ankara"; name: string; uniform_type: string; colour: string; users: number; units: number };

const cell: React.CSSProperties = { width: "100%", border: `1px solid ${FBD}`, borderRadius: 8, padding: "7px 8px", font: `400 13px ${D}`, color: NAVY, background: "#fff", minHeight: 36 };

export function DeptTable({ title, rows, onChange, line }: { title: string; rows: DeptRow[]; onChange: (rows: DeptRow[]) => void; line: "main" | "ankara" }) {
  const mine = rows.filter((r) => r.line === line);
  const others = rows.filter((r) => r.line !== line);
  const upd = (key: string, patch: Partial<DeptRow>) => onChange([...others, ...mine.map((r) => (r.key === key ? { ...r, ...patch } : r))].sort((a, b) => (a.line === b.line ? 0 : a.line === "main" ? -1 : 1)));
  const del = (key: string) => onChange(rows.filter((r) => r.key !== key));
  const add = () => onChange([...rows, { key: Math.random().toString(36).slice(2), line, name: "", uniform_type: line === "ankara" ? "Ankara scrubs" : "Scrubs", colour: "Navy Blue", users: 1, units: line === "ankara" ? 1 : 2 }]);
  const tu = mine.reduce((s, r) => s + (r.users || 0), 0), tq = mine.reduce((s, r) => s + (r.users || 0) * (r.units || 0), 0);
  const w = "36px minmax(150px,1.6fr) minmax(120px,1fr) minmax(150px,1.4fr) 74px 74px 60px 34px";
  return (
    <Panel title={title} right={<Badge kind="grey">{tu} staff · {tq} garments</Badge>}>
      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: 820 }}>
          <div style={{ display: "grid", gridTemplateColumns: w, gap: 10, alignItems: "center", padding: "11px 20px", background: ROW, font: `500 10.5px ${M}`, letterSpacing: ".08em", color: MUTED, textTransform: "uppercase" }}>
            <span>S/N</span><span>Department</span><span>Uniform type</span><span>Colour name &amp; shade</span><span>Apparel users</span><span>Units / person</span><span>Total</span><span />
          </div>
          {mine.map((r, i) => (
            <div key={r.key} style={{ display: "grid", gridTemplateColumns: w, gap: 10, alignItems: "center", padding: "9px 20px", borderBottom: "1px solid #F2F5F9" }}>
              <span style={{ font: `500 12px ${M}`, color: MUTED }}>{i + 1}</span>
              <input aria-label={`Department ${i + 1}`} value={r.name} placeholder="e.g. Nurses" onChange={(e) => upd(r.key, { name: e.target.value })} style={cell} />
              <select aria-label="Uniform type" value={r.uniform_type} onChange={(e) => upd(r.key, { uniform_type: e.target.value })} style={cell}>
                {[...new Set([...UNIFORM_TYPES, r.uniform_type])].map((u) => <option key={u}>{u}</option>)}
              </select>
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Swatch color={colourHex(r.colour)} size={18} />
                <select aria-label="Colour" value={r.colour} onChange={(e) => upd(r.key, { colour: e.target.value })} style={cell}>
                  {[...new Set([...Object.keys(COLOURS), r.colour])].map((c) => <option key={c} value={c}>{c}{SHADE[c] && SHADE[c] !== "—" ? ` · ${SHADE[c]}` : ""}</option>)}
                </select>
              </span>
              <input aria-label="Apparel users" type="number" min={0} value={r.users} onChange={(e) => upd(r.key, { users: Math.max(0, parseInt(e.target.value || "0", 10)) })} style={{ ...cell, textAlign: "center" }} />
              <input aria-label="Units per person" type="number" min={0} max={20} value={r.units} onChange={(e) => upd(r.key, { units: Math.max(0, parseInt(e.target.value || "0", 10)) })} style={{ ...cell, textAlign: "center" }} />
              <b style={{ font: `600 13px ${D}`, color: NAVY }}>{(r.users || 0) * (r.units || 0)}</b>
              <button type="button" aria-label={`Remove ${r.name || "row"}`} onClick={() => del(r.key)} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${FBD}`, background: "#fff", display: "grid", placeItems: "center" }}><Icon name="x" size={14} color={MUTED} /></button>
            </div>
          ))}
          <div style={{ display: "grid", gridTemplateColumns: w, gap: 10, padding: "11px 20px", font: `600 13px ${P}`, color: NAVY }}>
            <span /><span>Total</span><span /><span /><span style={{ textAlign: "center" }}>{tu}</span><span /><span>{tq} garments</span><span />
          </div>
        </div>
      </div>
      <div style={{ padding: "12px 20px" }}>
        <button type="button" onClick={add} style={{ font: `600 12.5px ${D}`, color: BLUE, background: "transparent", border: "1px dashed #9DBEFB", borderRadius: 10, padding: "10px 14px", width: "100%", display: "flex", justifyContent: "center", gap: 8, alignItems: "center" }}>
          <Icon name="plus" size={15} color={BLUE} /> Add a department row
        </button>
      </div>
    </Panel>
  );
}
