"use client";
import { useState } from "react";
import { Icon } from "./Icon";
import * as T from "@/lib/tokens";

export function Faq({ items }: { items: [string, string][] }) {
  const [open, setOpen] = useState<number[]>([0]);
  return (
    <>
      {items.map(([q, a], i) => {
        const on = open.includes(i);
        return (
          <div key={q} style={{ borderBottom: `1px solid ${T.BD}` }}>
            <button type="button" aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])}
              style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, background: "transparent", border: 0, padding: "18px 0", textAlign: "left", font: `600 15px ${T.P}`, color: T.NAVY }}>
              {q}<Icon name={on ? "minus" : "plus"} size={18} color={T.NAVY} />
            </button>
            {on ? <p style={{ font: `400 14px/1.65 ${T.D}`, color: T.INK2, margin: "0 0 18px", maxWidth: 720 }}>{a}</p> : null}
          </div>
        );
      })}
    </>
  );
}
