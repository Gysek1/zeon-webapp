import type { ReactNode } from "react";

const S = "rgba(16,31,57,.35)", S2 = "rgba(16,31,57,.3)";
export type GarmentKind = "top" | "trouser" | "labcoat" | "cap" | "jacket";

/** Simple flat garment drawing used for selection, previews and the customisation simulation. */
export function Garment({ kind, fill, label, w = 200, children }: { kind: GarmentKind; fill: string; label: string; w?: number; children?: ReactNode }) {
  let shape: ReactNode;
  switch (kind) {
    case "trouser":
      shape = (<><path d="M52 14 H148 L160 196 H112 L100 74 L88 196 H40 Z" fill={fill} stroke={S} strokeWidth="2" /><path d="M52 30 H148" stroke={S2} strokeWidth="2" /><path d="M120 50 h22 v26 h-22z" fill="none" stroke={S2} strokeWidth="2" /></>);
      break;
    case "labcoat":
      shape = (<><path d="M72 12 L44 22 L12 60 L28 96 L44 84 L44 196 L156 196 L156 84 L172 96 L188 60 L156 22 L128 12 L100 70 Z" fill={fill} stroke={S} strokeWidth="2" /><path d="M100 70 V196" stroke={S2} strokeWidth="2" /><path d="M58 140 h28 v28 h-28z M114 140 h28 v28 h-28z" fill="none" stroke={S2} strokeWidth="2" /></>);
      break;
    case "cap":
      shape = (<><path d="M30 120 Q30 40 100 40 Q170 40 170 120 Z" fill={fill} stroke={S} strokeWidth="2" /><path d="M26 120 H174 V138 H26 Z" fill={fill} stroke={S} strokeWidth="2" /><path d="M170 128 q20 6 14 30 q-10 -8 -20 -10" fill={fill} stroke={S} strokeWidth="2" /></>);
      break;
    case "jacket":
      shape = (<><path d="M72 12 L44 22 L12 60 L28 96 L44 84 L44 196 L156 196 L156 84 L172 96 L188 60 L156 22 L128 12 L112 60 L100 50 L88 60 Z" fill={fill} stroke={S} strokeWidth="2" /><path d="M100 50 V196" stroke={S2} strokeWidth="2" /><circle cx="108" cy="110" r="4" fill={S} /><circle cx="108" cy="140" r="4" fill={S} /></>);
      break;
    default:
      shape = (<><path d="M70 18 L48 26 L14 52 L28 86 L46 76 L46 190 L154 190 L154 76 L172 86 L186 52 L152 26 L130 18 Q100 62 70 18 Z" fill={fill} stroke={S} strokeWidth="2" /><path d="M70 18 Q100 62 130 18" fill="none" stroke={S} strokeWidth="2" /><path d="M60 128 h30 v30 h-30z M112 128 h30 v30 h-30z" fill="none" stroke={S2} strokeWidth="2" /></>);
  }
  return (
    <svg viewBox="0 0 200 210" width={w} role="img" aria-label={label} style={{ display: "block", maxWidth: "100%", height: "auto" }}>
      {shape}
      {children}
    </svg>
  );
}
