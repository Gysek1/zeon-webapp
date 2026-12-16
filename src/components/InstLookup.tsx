"use client";
import { useMemo, useState } from "react";
import { Icon } from "./Icon";
import { Card, H3, Small, Badge, Tag, Switch, Swatch } from "./ui";
import { searchInstitutions, type Institution } from "@/lib/institutions";
import { colourHex } from "@/lib/data";
import * as T from "@/lib/tokens";

const { NAVY, BLUE, BD, FBD, MUTED, INK2, ROW, P, D, M } = T;

/** Search an institution to load its logo, approved colours and house styles. */
export function InstLookup({ initial = "", onUse }: { initial?: string; onUse?: (i: Institution | null) => void }) {
  const [q, setQ] = useState(initial);
  const [use, setUse] = useState(true);
  const hits = useMemo(() => searchInstitutions(q), [q]);
  const hit = hits[0];
  return (
    <Card pad="18px 20px">
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}><Icon name="search" size={16} color={BLUE} /><H3 mb={0}>Find your institution</H3></div>
      <Small>Type your hospital or school — if ZEON already has it on file, its logo, approved colours and house styles load automatically.</Small>
      <div style={{ display: "flex", gap: 8, alignItems: "center", border: `1px solid ${FBD}`, borderRadius: 10, padding: "6px 6px 6px 12px", margin: "12px 0" }}>
        <Icon name="search" size={16} color={MUTED} />
        <input aria-label="Search institution" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. MEMACH, UBTH, UCH"
          style={{ flex: 1, minWidth: 0, border: 0, font: `400 14px ${D}`, color: NAVY, padding: "6px 0", background: "transparent", outline: "none" }} />
        {q.trim().length >= 2 ? <Badge kind={hit ? "green" : "grey"}>{hits.length ? `${hits.length} match${hits.length > 1 ? "es" : ""}` : "Not on file yet"}</Badge> : null}
      </div>
      {hit ? (
        <div style={{ border: `1px solid ${BD}`, borderRadius: 12, padding: 14 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
            {hit.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={hit.logo} alt="" style={{ width: 44, height: 44, objectFit: "contain", borderRadius: 10, border: `1px solid ${BD}`, background: "#fff", padding: 4 }} />
            ) : (
              <span style={{ width: 44, height: 44, borderRadius: 10, background: NAVY, color: "#fff", font: `600 13px ${P}`, display: "grid", placeItems: "center" }}>{hit.short}</span>
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ font: `600 13.5px ${P}`, color: NAVY }}>{hit.name}</div>
              <div style={{ font: `400 11.5px ${D}`, color: MUTED }}>{hit.type} · {hit.city}</div>
            </div>
          </div>
          <div style={{ font: `500 10.5px ${M}`, letterSpacing: ".1em", color: MUTED, marginBottom: 6 }}>APPROVED COLOURS</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
            {hit.colours.map(([d, c]) => (
              <span key={d} style={{ display: "inline-flex", alignItems: "center", gap: 6, font: `400 11.5px ${D}`, color: INK2, background: ROW, borderRadius: 999, padding: "4px 10px 4px 5px" }}><Swatch color={colourHex(c)} size={14} />{d}</span>
            ))}
          </div>
          <div style={{ font: `500 10.5px ${M}`, letterSpacing: ".1em", color: MUTED, marginBottom: 6 }}>HOUSE STYLES ON FILE</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>{hit.styles.map((s) => <Tag key={s} kind="blue">{s}</Tag>)}</div>
          {onUse ? (
            <Switch on={use} onChange={(v) => { setUse(v); onUse(v ? hit : null); }} label="Use this logo, colours and house styles" sub="You can still change anything per department." />
          ) : null}
          {onUse && use ? <div style={{ marginTop: 10 }}><button type="button" onClick={() => onUse(hit)} style={{ font: `600 12px ${D}`, color: BLUE, background: "transparent", border: 0, padding: 0 }}>Apply to this order →</button></div> : null}
        </div>
      ) : q.trim().length >= 2 ? (
        <Small>Not on file yet — no problem. Enter your details below and upload your logo later; ZEON adds your colours to the colour library.</Small>
      ) : null}
    </Card>
  );
}
