import { admin, hasSupabase } from "@/lib/supabase/admin";
import { timingSafeEqual } from "crypto";
import { ok, fail, body, str, isEmail } from "@/lib/http";

// Creates an email + password account straight away (no confirmation email needed),
// then the browser signs in with the same details.
export async function POST(req: Request) {
  if (!hasSupabase()) return fail("The database isn’t connected yet. Please try again later.", 503);
  const b = await body(req);
  const email = str(b.email, 200).toLowerCase();
  const password = str(b.password, 200);
  const full_name = str(b.full_name, 120);
  if (!full_name) return fail("Please enter your full name.");
  if (!isEmail(email)) return fail("Please enter a valid email address.");
  if (password.length < 8) return fail("Your password needs at least 8 characters.");
  // Optional ZEON staff code: checked before the account is created.
  const staffCode = str(b.staff_code, 200);
  let role: "customer" | "staff" = "customer";
  if (staffCode) {
    const secret = process.env.ZEON_STAFF_INVITE_CODE || "";
    if (secret.length < 8) return fail("Staff sign-up isn’t switched on yet.", 503);
    const a = Buffer.from(staffCode), c = Buffer.from(secret);
    if (a.length !== c.length || !timingSafeEqual(a, c)) return fail("That staff code isn’t right.", 403);
    role = "staff";
  }
  const { data, error } = await admin().auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name } });
  if (error || !data.user) {
    const m = (error?.message || "").toLowerCase();
    if (m.includes("already") || m.includes("registered") || m.includes("exists")) return fail("An account with this email already exists. Please log in instead.", 409);
    return fail("We couldn’t create your account: " + (error?.message || "unknown error"));
  }
  const ref = "ZEON-" + full_name.replace(/^(dr|mrs|mr|ms|prof|pharm)\.?\s+/i, "").split(/\s+/)[0].toUpperCase().replace(/[^A-Z]/g, "").slice(0, 8) + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  await admin().from("profiles").upsert({
    id: data.user.id, email, full_name,
    phone: str(b.phone, 40) || null,
    org_name: str(b.org_name, 200) || null,
    org_email: str(b.org_email, 200) || null,
    org_type: str(b.org_type, 20) || null,
    referral_code: ref,
    role,
  });
  return ok({ userId: data.user.id });
}
