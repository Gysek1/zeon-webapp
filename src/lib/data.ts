// Reference data ported from the prototype (data.py, p_collect.py, p_member.py, lib.py).
// Rates: ZEON x MEMACH Commercial BOQ, Sept 2026.

export const COLOURS: Record<string, string> = {
  Purple: "#5B2D8E", "Navy Blue": "#1F2F5C", Pink: "#D9739B", Teal: "#138A8A", Ash: "#9EA2A8",
  White: "#FFFFFF", "Dark Navy Blue": "#141E3C", "Sky Blue": "#7FB8E6", "Light Blue": "#A9CBEA",
  Wine: "#6B1F2E", "Ceil Blue": "#8FB4D9", Green: "#2E7D4F", Black: "#1B1B1F", Maroon: "#6A1B2A",
  "Royal Blue": "#2346B5", Magenta: "#B0306E", Grey: "#8D939C", "To be confirmed": "#E3E7EE",
};
export const SHADE: Record<string, string> = {
  Purple: "ZN-PU-04", "Navy Blue": "ZN-NV-02", Pink: "ZN-PK-07", Teal: "ZN-TL-03", Ash: "ZN-AS-01", White: "ZN-WH-00",
  "Dark Navy Blue": "ZN-NV-05", "Sky Blue": "ZN-SK-02", "Light Blue": "ZN-LB-01", Wine: "ZN-WN-01", "Ceil Blue": "ZN-CB-01",
  Green: "ZN-GR-02", Black: "ZN-BK-00", Maroon: "ZN-MR-01", "Royal Blue": "ZN-RB-03", Magenta: "ZN-MG-01", Grey: "ZN-GY-02", "To be confirmed": "—",
};
export const colourHex = (c?: string | null) => (c && COLOURS[c]) || (c && /^#/.test(c) ? c : "#E3E7EE");

export const UNIFORM_TYPES = ["Scrubs", "Premium scrubs", "Ankara scrubs", "Lab coat", "Chef top", "Server top", "Shirt top", "Shirts", "Jacket", "Scrub cap"];

// MEMACH template (used by "Load the MEMACH example" on order setup)
export const MEMACH_MAIN: [string, string, string, number, number][] = [
  ["Consultants", "Scrubs", "Purple", 3, 2], ["Medical Officers", "Scrubs", "Navy Blue", 7, 2], ["Head Nurse & Nurse Manager", "Scrubs", "Purple", 2, 2],
  ["Nurses", "Scrubs", "Pink", 32, 2], ["Anaesthetic Technicians", "Scrubs", "Teal", 3, 2], ["Hospital Orderly", "Scrubs", "Ash", 8, 2],
  ["Kitchen Chef & Cooks", "Chef top", "White", 5, 2], ["Kitchen Servers", "Server top", "Dark Navy Blue", 2, 2], ["Logistics", "Shirt top", "Sky Blue", 3, 2],
  ["Frontdesk Officers", "Jacket", "Navy Blue", 8, 1],
];
export const MEMACH_ANKARA: [string, string, string, number, number][] = [
  ["Consultants", "Ankara scrubs", "Purple", 3, 1], ["Medical Officers", "Ankara scrubs", "Navy Blue", 7, 1], ["Head Nurse & Nurse Manager", "Ankara scrubs", "Purple", 2, 1],
  ["Nurses", "Ankara scrubs", "Pink", 32, 1], ["Anaesthetic Technicians", "Ankara scrubs", "Teal", 3, 1], ["Hospital Orderly", "Ankara scrubs", "Ash", 8, 1],
  ["Kitchen Chef & Cooks", "Shirt top", "White", 5, 1], ["Kitchen Servers", "Shirt top", "Dark Navy Blue", 2, 1], ["Frontdesk Officers", "Shirt top", "Navy Blue", 8, 1],
  ["Logistics", "Shirt top", "Light Blue", 3, 1], ["Facility", "Shirt top", "Navy Blue", 4, 1], ["Admin", "Shirts", "To be confirmed", 6, 1],
];

// Women's chart (XS–6XL): size, chest, waist, hip (cm)
export const SIZES_F: [string, string, string, string][] = [
  ["XS", "76–81", "58–63", "84–89"], ["S", "82–87", "64–69", "90–95"], ["M", "88–93", "70–76", "96–101"], ["L", "94–100", "77–83", "102–108"],
  ["XL", "101–107", "84–91", "109–115"], ["2XL", "108–115", "92–99", "116–123"], ["3XL", "116–123", "100–107", "124–131"], ["4XL", "124–131", "108–115", "132–139"],
  ["5XL", "132–139", "116–123", "140–147"], ["6XL", "140–147", "124–131", "148–155"],
];
export const SIZES_M: [string, string, string, string][] = [
  ["XS", "84–89", "70–75", "86–91"], ["S", "90–95", "76–81", "92–97"], ["M", "96–101", "82–87", "98–103"], ["L", "102–108", "88–94", "104–110"],
  ["XL", "109–115", "95–101", "111–117"], ["2XL", "116–123", "102–109", "118–125"], ["3XL", "124–131", "110–117", "126–133"], ["4XL", "132–139", "118–125", "134–141"],
  ["5XL", "140–147", "126–133", "142–149"], ["6XL", "148–155", "134–141", "150–157"],
];
export const SIZE_KEYS = SIZES_F.map((s) => s[0]);

export const GUIDE: [string, string, string][] = [
  ["chest", "Chest", "Around the fullest part, under the arms, tape level"], ["waist", "Waist", "Natural waist, just above the navel"],
  ["hip", "Hip", "Around the fullest part of the hips"], ["shoulder", "Shoulder", "Shoulder point to shoulder point, across the back"],
  ["neck", "Neck", "Around the base of the neck, one finger under the tape"], ["tlen", "Top length", "Shoulder seam at the neck down to where the top should end"],
  ["sleeve", "Sleeve length", "Shoulder point to the end of the sleeve"], ["rsleeve", "Round sleeve", "Around the upper arm at its widest (bicep)"],
  ["trlen", "Trouser length", "Waist to ankle, outside the leg"], ["thigh", "Thigh", "Around the fullest part of one thigh"],
  ["knee", "Knee", "Around the knee, leg slightly bent"], ["crotch", "Crotch length", "Front waist, between the legs, to back waist"],
];

// ---- price per set — (key, item, basis, fabric, workmanship, name+logo, per set before packing & VAT)
export type PriceSet = { key: string; item: string; basis: string; fabric: number; work: number; brand: number; per: number };
export const PRICE_SETS: PriceSet[] = [
  { key: "std", item: "Standard scrub set (top + trouser)", basis: "4 yd + 10% · ₦3,500/yd", fabric: 15400, work: 9000, brand: 2000, per: 26400 },
  { key: "prem", item: "Premium scrub set (top + trouser)", basis: "5 yd + 10% · consultants, MOs", fabric: 19250, work: 9500, brand: 2000, per: 30750 },
  { key: "ank", item: "Ankara scrub set", basis: "4 yd + 10% · ₦2,500/yd", fabric: 11000, work: 8500, brand: 2000, per: 21500 },
  { key: "top", item: "Chef, server or shirt top", basis: "3 yd + 10% · ₦3,500/yd", fabric: 11550, work: 6000, brand: 2000, per: 19550 },
  { key: "jkt", item: "Front-desk corporate jacket", basis: "3 yd + 10% · ₦3,500/yd", fabric: 11550, work: 6000, brand: 1500, per: 19050 },
];
export const PACKING = 1000;
export const DELIVERY = 20000;
export const VAT = 0.075;
export const DEPOSIT_SHARE = 0.7;

// which price set a uniform type uses
export const priceKeyFor = (uniformType: string): string => {
  const u = uniformType.toLowerCase();
  if (u.includes("premium")) return "prem";
  if (u.includes("ankara")) return "ank";
  if (u.includes("jacket")) return "jkt";
  if (u.includes("chef") || u.includes("server") || u.includes("shirt") || u.includes("top")) return "top";
  return "std";
};
export const priceFor = (uniformType: string) => PRICE_SETS.find((p) => p.key === priceKeyFor(uniformType))!.per;

export const ETA_WEEKS: [string, string][] = [
  ["Weeks 1–2", "Deposit, measurements, fabric and colour approval, first-article sample and sign-off"],
  ["Weeks 3–4", "Bulk scrub production, embroidery and branding in parallel"],
  ["Week 5", "Ankara line, name tags, quality inspection"],
  ["Week 6", "Packing by name, department and size · delivery (can be in batches)"],
];

export const STAGES = ["Order received", "Deposit paid", "Materials sourced", "Cutting", "Sewing", "Customisation", "Quality check", "Packaging", "Dispatched", "Delivered"];
export const STAGES_INDIV = ["Order received", "Payment made", "Materials sourced", "Cutting", "Sewing", "Customisation", "Quality check", "Packaging", "Dispatched", "Delivered"];

// ---- Nigerian health institution types
export const INSTITUTION_GROUPS: [string, [string, string][]][] = [
  ["Tertiary", [["fth", "Federal teaching hospital"], ["sth", "State / university teaching hospital"], ["fmc", "Federal medical centre"],
    ["fsh", "Federal specialist hospital (neuropsychiatric, orthopaedic, eye, ear, cancer)"], ["ssh", "State specialist hospital"],
    ["mil", "Military, police or paramilitary hospital"], ["res", "Medical research institute"]]],
  ["Secondary", [["gh", "General hospital"], ["cot", "Cottage / district hospital"], ["chc", "Comprehensive health centre"],
    ["psh", "Private specialist hospital"], ["ph", "Private hospital"], ["mis", "Mission / faith-based hospital"], ["mat", "Maternity / women and children hospital"]]],
  ["Primary & community", [["phc", "Primary healthcare centre"], ["post", "Health post / dispensary"], ["cli", "Clinic"], ["uhc", "University or staff health centre"],
    ["pha", "Community pharmacy"], ["lab", "Medical laboratory / diagnostic centre"], ["rad", "Radiology / imaging centre"],
    ["den", "Dental clinic"], ["eye", "Eye clinic / optometry"], ["reh", "Physiotherapy / rehabilitation centre"], ["hosp", "Hospice / home care"]]],
  ["Training & industry", [["med", "Medical school / college of medicine"], ["son", "School of nursing and midwifery"], ["cht", "College of health sciences and technology"],
    ["fop", "Faculty of pharmacy / allied health"], ["pharma", "Pharmaceutical company"], ["hmo", "HMO / health insurer"], ["ngo", "NGO / public health programme"]]],
];
export const INSTITUTION_LABEL: Record<string, string> = Object.fromEntries(INSTITUTION_GROUPS.flatMap(([, o]) => o));
export const FEDERAL_KEYS = ["fth", "fmc", "fsh"];

export const CADRE_GROUPS: [string, [string, string][]][] = [
  ["Hospital roles", [["c_cons", "Consultant"], ["c_mo", "Medical officer"], ["c_hn", "Head nurse / nurse manager"], ["c_nur", "Nurse"],
    ["c_anae", "Anaesthetic technician"], ["c_ord", "Hospital orderly"], ["c_chef", "Kitchen chef / cook"], ["c_serv", "Kitchen server"],
    ["c_log", "Logistics / driver"], ["c_fd", "Front desk officer"], ["c_fac", "Facility staff"], ["c_adm", "Admin staff"]]],
  ["All healthcare cadres", [["doc", "Doctor"], ["dent", "Dentist"], ["nurse", "Nurse / midwife"], ["phar", "Pharmacist"], ["mls", "Medical laboratory scientist"],
    ["physio", "Physiotherapist"], ["radio", "Radiographer"], ["diet", "Dietitian"], ["dt", "Dental therapist / technologist"],
    ["opt", "Optometrist"], ["chew", "Community health officer / CHEW"], ["pt", "Pharmacy technician"], ["lt", "Laboratory technician"],
    ["anaes", "Anaesthetic technician"], ["hrec", "Health records officer"], ["env", "Environmental health officer"], ["sup", "Support / non-clinical staff"]]],
];
export const CADRE_LABEL: Record<string, string> = Object.fromEntries(CADRE_GROUPS.flatMap(([, o]) => o));
export const CAREER_STAGES: [string, string][] = [["stu", "Student"], ["int", "Intern / house officer"], ["nysc", "NYSC corps member"], ["jun", "Junior officer (e.g. Nursing Officer II, Pharmacist II)"],
  ["res", "Resident / registrar"], ["sen", "Senior officer (Senior / Principal)"], ["chief", "Chief / Assistant Director"], ["dir", "Consultant / Director"], ["oth", "Other"]];
export const CONHESS: [string, string][] = Array.from({ length: 15 }, (_, i) => [`c${String(i + 1).padStart(2, "0")}`, `CONHESS ${String(i + 1).padStart(2, "0")}`]);
export const SALARY: [string, string][] = [["s0", "Prefer not to say"], ["s1", "Under ₦100,000 a month"], ["s2", "₦100,000 – ₦200,000"], ["s3", "₦200,000 – ₦350,000"],
  ["s4", "₦350,000 – ₦500,000"], ["s5", "₦500,000 – ₦1,000,000"], ["s6", "Above ₦1,000,000"]];

// ---- short research questions (ZEON end-user research questionnaire for HCPs)
export const RESEARCH_QS: [string, string[]][] = [
  ["How do you usually order your scrubs?", ["Online", "Retail store", "Tailor", "Department rep"]],
  ["How long do your scrubs usually take to arrive?", ["Under a week", "1–2 weeks", "2–4 weeks", "Over a month"]],
  ["How important is customisation — fit, colour, design?", ["Very important", "Important", "Neutral", "Not important"]],
  ["What matters most in a scrub?", ["Comfort", "Durability", "Pockets", "Breathability", "Stain resistance"]],
];

// ---- the scripture bar, word for word
export const VERSES: [string, string][] = [
  ["Your horn will the Lord exalt like the horn of an unicorn: you will be anointed with fresh oil", "Psalms 92:10 — The Unicorn Dream, To be a Unicorn by 2030"],
  ["You will flourish like the palm tree: you will grow like a cedar in Lebanon", "Psalms 92:12"],
  ["And the Gentiles will come to your light, and kings to the brightness of your rising", "Isa.60.3"],
  ["For thus says the LORD: ‘You shall not see wind, nor shall you see rain; yet that valley shall be filled with water, so that you, your cattle, and your animals may drink.’", "2Kgs.3.17"],
  ["Let no one despise your youth, but be an example to the believers in word, in conduct, in love, in spirit, in faith, in purity.", "1Tim.4.12 — Being a generational reference"],
  ["You are the salt of the earth; You are the light of the world. A city that is set on a hill cannot be hidden.", "Matt.5.13/14"],
  ["Though your beginning was small, Yet your latter end would increase abundantly.", "Job.8.7"],
];

// ---- accessories & other products (ZEON Company Profile 12/9/26, average Nigerian prices)
export const ACC_CATS: [string, string][] = [["coats", "Coats & jackets"], ["protect", "Caps & protective wear"], ["foot", "Footwear & socks"], ["linen", "Hospital linen"], ["kits", "Kits & devices"]];
export type Accessory = { key: string; name: string; desc: string; lo: number; hi: number; unit: string; cat: string };
export const ACCESSORIES: Accessory[] = [
  { key: "labcoat", name: "Ward coat / lab coat", desc: "Professional coat for ward rounds, consultation, pharmacy, laboratory and clinical supervision.", lo: 12000, hi: 25000, unit: "piece", cat: "coats" },
  { key: "scrubjacket", name: "Scrub jacket / warm-up jacket", desc: "Snap or zip-front jacket for cold theatres, wards and night shifts.", lo: 15000, hi: 30000, unit: "piece", cat: "coats" },
  { key: "fleece", name: "Fleece jacket", desc: "Warm, soft outerwear for cold environments, night shifts and institutional branding.", lo: 18000, hi: 35000, unit: "piece", cat: "coats" },
  { key: "cap", name: "Theatre cap / scrub cap", desc: "Reusable or disposable cap that keeps hair contained in theatre and clinical settings.", lo: 2000, hi: 6000, unit: "piece", cat: "protect" },
  { key: "gown", name: "Isolation & surgical gown", desc: "Protective gown for theatre, isolation rooms and clinical barrier protection.", lo: 5000, hi: 18000, unit: "piece", cat: "protect" },
  { key: "apron", name: "Apron / lead apron", desc: "Reusable clinical apron, or a lead apron for radiology and protective procedures.", lo: 8000, hi: 250000, unit: "piece", cat: "protect" },
  { key: "masks", name: "Surgical / face masks", desc: "Disposable masks for routine clinical, theatre and infection-control use.", lo: 2500, hi: 5000, unit: "box of 50", cat: "protect" },
  { key: "shoecovers", name: "Shoe covers", desc: "Disposable covers for theatre, isolation areas and clean clinical environments.", lo: 2000, hi: 8000, unit: "pack", cat: "protect" },
  { key: "sleeves", name: "Arm sleeves", desc: "Protective or compression-style sleeves for comfort, coverage and hygiene.", lo: 2000, hi: 6000, unit: "pair", cat: "protect" },
  { key: "sneakers", name: "New Balance footwear", desc: "Supportive footwear for healthcare workers who stand and walk through long shifts.", lo: 25000, hi: 50000, unit: "pair", cat: "foot" },
  { key: "clogs", name: "Clogs / Crocs", desc: "Slip-resistant, easy-clean footwear for long hours on wards and theatre floors.", lo: 8000, hi: 25000, unit: "pair", cat: "foot" },
  { key: "socks", name: "Compression socks", desc: "Graduated support socks for nurses, doctors and staff on long standing shifts.", lo: 4000, hi: 12000, unit: "pair", cat: "foot" },
  { key: "bedsheet", name: "Hospital linen — bedsheets", desc: "Bed sheet and pillowcase sets for wards, theatre recovery and patient rooms.", lo: 5000, hi: 18000, unit: "set", cat: "linen" },
  { key: "drapes", name: "Hospital linen — drapes", desc: "Privacy curtains and drapes for wards, consulting rooms and procedure areas.", lo: 10000, hi: 40000, unit: "panel / set", cat: "linen" },
  { key: "kit", name: "Complete medical essentials kit", desc: "Gift-ready kit: stethoscope, pen torch, reflex hammer, scissors, tourniquet, pulse oximeter, case and charm.", lo: 45000, hi: 120000, unit: "kit", cat: "kits" },
  { key: "stethoscope", name: "Digital stethoscope", desc: "Advanced auscultation device for clearer sound capture and digital clinical use.", lo: 250000, hi: 600000, unit: "unit", cat: "kits" },
];
export const accImg = (key: string) => `/acc/acc-${key}.jpg`;
export const accRange = (acc: Record<string, number> | null | undefined) => {
  let lo = 0, hi = 0, n = 0;
  for (const a of ACCESSORIES) { const q = acc?.[a.key] || 0; if (q > 0) { lo += q * a.lo; hi += q * a.hi; n += q; } }
  return { lo, hi, n };
};

export const PERSONALISATION_ADDONS: [string, number][] = [["Velcro patch", 2500], ["Metal name tag", 3500]];

export const HERO_PHOTOS = [
  { src: "/photos/bisola.jpg", ar: 2 / 3, alt: "Pharmacist Lawal Abisola in a navy zip-front ZEON scrub with name embroidery", cap: "Name embroidery, zip-front scrub", pos: "50% 22%" },
  { src: "/photos/group-2.jpg", ar: 1.5, alt: "Nine pharmacists in ZEON scrubs of different colours", cap: "Outfitted as one team", pos: "50% 40%" },
  { src: "/photos/female-group.jpg", ar: 1.5, alt: "Five pharmacists in teal, blue, green, magenta and royal-blue ZEON scrubs", cap: "Every role in its own colour", pos: "50% 45%" },
];

// ---- production tracker stages by pathway
export const ST_TEAM = ["Order received", "Deposit paid", "Measurements & first article", "Materials sourced", "Cutting", "Sewing", "Customisation", "Quality check", "Packaging", "Balance paid", "Dispatched", "Delivered"];
export const ST_GROUP = ["Order received", "Paid in full", "Team released", "Materials sourced", "Cutting", "Sewing", "Customisation", "Quality check", "Packaging", "Dispatched", "Delivered"];
export const ST_SOLO = ["Order received", "Paid in full", "Materials sourced", "Cutting", "Sewing", "Customisation", "Quality check", "Packaging", "Dispatched", "Delivered"];
export const stagesFor = (kind: string) => (kind === "team" ? ST_TEAM : kind === "group" ? ST_GROUP : ST_SOLO);

// ---- Voice of Healthcare discovery script (sections the AI researcher follows)
export const VOH_SECTIONS = ["Introduction", "Warm up", "Apparel experience", "Work & community", "Technology & shopping", "The dream", "Closing"];

// ---- volunteer roles shown on the representative dashboard
export const VOL_ROLES: { key: string; name: string; team: string; resp: string[]; deliv: string[]; time: string }[] = [
  { key: "ra", name: "Research assistant", team: "Voice of Healthcare", resp: ["Run discovery interviews with healthcare workers using ZEON’s script", "Record consent and upload transcripts or notes the same day", "Flag surprising answers and emotional language to the research lead"], deliv: ["10 completed interviews a month", "A short insight note after every 5 interviews"], time: "4–6 hours a week · remote or on your campus" },
  { key: "brand", name: "Brand marketing and promotion", team: "Marketing", resp: ["Share ZEON stories, offers and order links with your networks", "Plan one campus or hospital activation per quarter", "Collect photos and testimonials from happy wearers (with consent)"], deliv: ["4 social posts a month", "1 activation report a quarter"], time: "3–5 hours a week" },
  { key: "amb", name: "Campus / hospital ambassador", team: "Community", resp: ["Be ZEON’s point person in your institution", "Help new reps set up individualised team orders", "Bring feedback from wearers back to the team"], deliv: ["2 new team orders a quarter", "Monthly check-in call"], time: "2–4 hours a week" },
  { key: "content", name: "Content creator — photo and video", team: "Content & storytelling", resp: ["Film short behind-the-scenes and day-in-the-life clips", "Support documentaries such as “The Heart of Care”", "Follow the brand guide and consent rules"], deliv: ["2 short videos a month", "Raw footage shared in the team folder"], time: "3–6 hours a week" },
  { key: "sales", name: "Sales and partnerships associate", team: "Sales", resp: ["Introduce ZEON Teams to procurement officers and heads of department", "Book demos and follow up enquiries on WhatsApp", "Log leads in the ZEON sales sheet"], deliv: ["5 qualified institutional leads a month", "Weekly lead update"], time: "4–8 hours a week · commission on closed orders" },
  { key: "cx", name: "Customer experience support", team: "Operations", resp: ["Answer members’ questions about sizing, payment and delivery", "Help hand out orders at your institution", "Escalate issues to ZEON within 24 hours"], deliv: ["Response within 4 working hours", "Hand-out checklist for every delivery"], time: "2–4 hours a week, more on delivery days" },
  { key: "field", name: "Discovery field agent", team: "Voice of Healthcare", resp: ["Help colleagues complete the questionnaire on paper or online", "Book AI or in-person interviews for people who prefer to talk", "Keep a simple log of who took part"], deliv: ["20 completed questionnaires a month"], time: "2–3 hours a week" },
];

// ---- flow steppers
export const ADMIN_STEPS = ["Order path & account", "Order setup", "Product design", "Accessories", "Customisation", "Review & payment"];
export const REP_STEPS = ["Order path & account", "Order setup", "Invite & track"];
export const INDIV_STEPS = ["Profile", "Product design", "Accessories", "Personalise", "Sizing", "Review & pay"];
export const TEAM_STEPS = ["Create profile", "Measurements", "Done"];
