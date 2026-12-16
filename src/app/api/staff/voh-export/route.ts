import { currentProfile } from "@/lib/auth";
import { admin } from "@/lib/supabase/admin";
import { CADRE_LABEL } from "@/lib/data";

const esc = (v: unknown) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

export async function GET() {
  const me = await currentProfile();
  if (!me || me.role !== "staff") return new Response("Not allowed", { status: 403 });
  const { data } = await admin().from("voh_sessions").select("*").order("created_at", { ascending: false }).limit(5000);
  const head = ["Session", "Date", "Status", "Minutes", "Name", "Cadre", "Career stage", "Institution", "Summary", "Themes", "Quotes", "Reviewed"];
  const rows = (data || []).map((s) => [s.id, s.created_at, s.status, Math.round((s.duration_sec || 0) / 60), s.participant?.name, CADRE_LABEL[s.participant?.cadre] || s.participant?.cadre, s.participant?.stage, s.participant?.institution, s.summary,
    ((s.insights?.themes || []) as { tag: string; point: string }[]).map((t) => `${t.tag}: ${t.point}`).join(" | "), ((s.insights?.quotes || []) as string[]).join(" | "), s.insights?.reviewed_at ? "yes" : "no"]);
  const csv = [head, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="voice-of-healthcare.csv"' } });
}
