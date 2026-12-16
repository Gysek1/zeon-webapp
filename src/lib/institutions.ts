// Institutions ZEON already has on file (logo, approved colours, house styles).
export type Institution = { key: string; name: string; short: string; type: string; typeKey: string; city: string; logo?: string; colours: [string, string][]; styles: string[] };

export const KNOWN_INSTITUTIONS: Institution[] = [
  { key: "memach", name: "Merry Ehanire Mother and Child Hospital (MEMACH)", short: "MEM", type: "Private specialist hospital", typeKey: "psh", city: "GRA, Benin City", logo: "/brand/memach.png",
    colours: [["Consultants", "Purple"], ["Medical officers", "Navy Blue"], ["Nurses", "Pink"], ["Anaesthetic", "Teal"], ["Orderlies", "Ash"]],
    styles: ["Nurses’ combat top", "Consultants’ V-neck set", "Front-desk jacket"] },
  { key: "ubth", name: "University of Benin Teaching Hospital (UBTH)", short: "UBT", type: "Federal teaching hospital", typeKey: "fth", city: "Benin City",
    colours: [["House officers", "Navy Blue"], ["Interns", "Purple"], ["Nurses", "Sky Blue"]], styles: ["House officer V-neck set", "Combat jogger"] },
  { key: "uch", name: "University College Hospital (UCH), Ibadan", short: "UCH", type: "Federal teaching hospital", typeKey: "fth", city: "Ibadan",
    colours: [["Pharmacists", "Navy Blue"], ["Pharmacy interns", "Wine"], ["Nurses", "Sky Blue"]], styles: ["Pharmacy zip-front scrub"] },
];

export function searchInstitutions(q: string): Institution[] {
  const s = q.trim().toLowerCase();
  if (s.length < 2) return [];
  return KNOWN_INSTITUTIONS.filter((i) => i.name.toLowerCase().includes(s) || i.short.toLowerCase() === s || i.key.includes(s));
}

/** Three-letter institution code for order IDs, e.g. "MEM" for MEMACH. */
export function instCode(name: string): string {
  const known = KNOWN_INSTITUTIONS.find((i) => name.toLowerCase().includes(i.name.toLowerCase().split(" (")[0]) || name.toLowerCase().includes(i.key));
  if (known) return known.short;
  const paren = name.match(/\(([A-Za-z]{2,})\)/);
  if (paren) return paren[1].slice(0, 3).toUpperCase();
  const caps = name.replace(/[^A-Za-z\s]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !/^(the|and|of|for|hospital)$/i.test(w));
  const code = (caps.length >= 3 ? caps.slice(0, 3).map((w) => w[0]).join("") : (caps[0] || "ZEN").slice(0, 3)).toUpperCase();
  return code.padEnd(3, "X");
}
