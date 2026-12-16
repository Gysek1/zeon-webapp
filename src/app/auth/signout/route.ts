import { NextResponse } from "next/server";
import { serverClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try { const sb = await serverClient(); await sb.auth.signOut(); } catch { /* ignore */ }
  return NextResponse.redirect(new URL("/", req.url), { status: 303 });
}
