"use client";
import { useState } from "react";
import { Card, H3, Badge, OptRow, Small } from "@/components/ui";
import { Garment } from "@/components/Garment";
import { SIZE_KEYS } from "@/lib/data";
import * as T from "@/lib/tokens";

/** A simple fit read-out: compares the chosen size with the next size up. */
export function TryOn({ size, fill }: { size: string; fill: string }) {
  const i = Math.max(0, SIZE_KEYS.indexOf(size));
  const up = SIZE_KEYS[Math.min(i + 1, SIZE_KEYS.length - 1)];
  const [s, setS] = useState(size || "M");
  const fit = s === size ? "Shoulders — true · Chest — true · Sleeve — true · Hip — as measured" : "Shoulders — about 1 cm wide · Chest — roomy · Sleeve — about 2 cm long · Hip — loose";
  return (
    <Card pad="20px 22px">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 12 }}><H3>Virtual try-on</H3><Badge kind="gold">BETA</Badge></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
        <div style={{ flex: "0 0 140px", height: 170, borderRadius: 14, background: T.NAVY, display: "grid", placeItems: "center" }}><Garment kind="top" fill={fill} label="Try-on preview" w={110} /></div>
        <div style={{ flex: "1 1 200px", minWidth: 0 }}>
          <OptRow value={s} onChange={setS} options={[[size || "M", `Size ${size || "M"}`], ...(up !== size ? [[up, `Try size ${up}`] as [string, string]] : [])]} />
          <div style={{ font: `500 12px ${T.D}`, color: T.MUTED, margin: "8px 0 6px" }}>Fit read-out</div>
          <div style={{ font: `400 13px/1.6 ${T.D}`, color: T.NAVY }}>{fit}</div>
          <div style={{ marginTop: 10 }}><Small>Try-on is a guide. Your stored measurements still decide the cut.</Small></div>
        </div>
      </div>
    </Card>
  );
}
