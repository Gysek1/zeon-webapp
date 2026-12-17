# ZEON web app

Healthcare apparel ordering for Nigerian hospitals, teams and individuals — admin team orders, individualised
team orders, individual made-to-order scrubs, bank-transfer payments with receipt upload, production tracking,
ZEON staff tools, Kemi (OpenAI) and Voice of Healthcare (a live GPT-Live voice call). Claude + ElevenLabs remain as a fallback when no OpenAI key is set.

## Stack
Next.js 16 (App Router) · Supabase (Postgres, Auth, Storage) · OpenAI (GPT-Live, Responses) · optional Claude + ElevenLabs · Vercel.

## Set up
1. Create a Supabase project and run `supabase/migrations/0001_init.sql` in the SQL editor
   (it creates every table, turns on Row Level Security and makes the private `uploads` bucket).
2. Copy `.env.example` to `.env.local` (or Vercel → Settings → Environment Variables) and fill it in.
3. `npm install` then `npm run dev`.
4. Sign up on the site, then go to `/staff/join` and enter `ZEON_STAFF_INVITE_CODE` to become ZEON staff.

## Notes
- All database access happens on the server with the service-role key, after checking who is signed in.
  The public anon key can't read or write any table (RLS on, no policies).
- Accounts are created without a confirmation email. Password-reset emails need custom SMTP in Supabase
  (Authentication → SMTP), e.g. Resend — Supabase's built-in email only reaches your own team.
- Vercel's free Hobby plan is for non-commercial use; move to Pro before taking real orders.
