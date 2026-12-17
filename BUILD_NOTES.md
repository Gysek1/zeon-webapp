# ZEON web app — build notes

Real version of the ZEON MVP clickable prototype (claude.ai design canvas
e97003a0-bc66-44b7-9875-df12fb833b17). Prototype generator source: /home/claude/proto/*.py.

## Stack
- Next.js 16 (App Router, TypeScript). `cacheComponents` is OFF (previous caching model) to keep
  auth pages simple. Middleware is called `proxy.ts` in Next 16.
- Supabase: Postgres + Auth (email + password, like the prototype) + Storage (private bucket `uploads`).
- Claude (Anthropic Messages API) for Kemi and the Voice of Healthcare interviewer.
- ElevenLabs for speech-to-text and text-to-speech in Voice of Healthcare (Claude has no voice API).
- Deployed on Vercel from GitHub repo `zeon-web`.

## Security model
- RLS ON for every table with NO policies → the anon/authenticated keys can't read or write tables.
- All data access goes through the Next.js server with the service-role key (`src/lib/supabase/admin.ts`),
  after an explicit check in code (`src/lib/auth.ts`).
- Signed-in users: admins, reps, individual buyers, ZEON staff. Staff = profiles.role 'staff'
  (emails in ZEON_STAFF_EMAILS get it automatically on first sign-in).
- Team members invited by link don't need an account: the invite code + a per-member secret
  token (stored in the browser) lets them fill their profile and sizes.
- VoH participants can be anonymous: session id + secret token.
- Files: private bucket; uploads via server-issued signed upload URLs; viewing via signed URLs.

## Env vars (Vercel)
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY,
ANTHROPIC_API_KEY, ANTHROPIC_MODEL (optional, default claude-sonnet-5-5),
ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID (optional), ZEON_STAFF_EMAILS,
NEXT_PUBLIC_SITE_URL, ZEON_BANK_NAME, ZEON_BANK_ACCOUNT_NAME, ZEON_BANK_ACCOUNT_NUMBER

## Routes (prototype artboard → route)
Main → /            teams → /teams         account → /account      signin → /signin
setup-admin → /orders/new?type=admin        setup-rep → /orders/new?type=rep
design-admin → /orders/[id]/design          catalogue-admin → /orders/[id]/accessories
customize-admin → /orders/[id]/customise    admin-review → /orders/[id]/review
admin-dashboard → /orders/[id] (admin)      rep-dashboard → /orders/[id] (rep)
tracker-admin/rep/member → /orders/[id]/tracker   tracker (public) → /track
invite-member → /t/[code]   sizing-member → /t/[code]/sizing   member-dashboard-team → /t/[code]/me
invite-individual → /i/[code] (group member, or /start for a solo buyer)
design/catalogue/customize/sizing-individual + member-review → /my/[orderId]/... 
member-dashboard → /me   reviews → /reviews   sizing → /sizing   flow → /flow
voh → /voh   voh-live → /voh/live   voh-complete → /voh/complete
staff-dashboard → /staff   staff-production → /staff/production   staff-discovery → /staff/discovery

## Progress
(see bottom of file; updated as pages land)

### Done (backend)
- lib: tokens, data, institutions, orders (types, loaders, pricing, codes), auth, claude (Kemi + VoH prompts), voh, http, upload (client), useAuth (client)
- APIs: /api/auth/register, /api/orders (+[id] actions: setup, design, accessories, customisation, request_boq, approve_boq, pay_plan, rep_pct, extras, submit_solo),
  /api/join, /api/members/[id] (design, accessories, customisation, sizes, confirm, remove), /api/uploads (sign, record, remove) + GET /api/uploads/[id],
  /api/payments, /api/requests, /api/research, /api/reviews, /api/kemi, /api/voh/{session,turn,stt,tts,finish,feedback}, /api/staff (+/join)
- UI: ui.tsx, Icon, Chrome (Marquee, SiteHeader, Footer, FlowHeader, TabBar, PublicPage), Dash (DashShell), Floating (Kemi), Share, ResearchPopup, Pricing, InstLookup, Faq
- Pages: / (landing), /teams, /signin, /auth/update-password, /auth/callback, /auth/signout
### Next: /account, /me, order setup, flow steps, dashboards, trackers, invites, VoH pages, staff pages, sizing, track, reviews, accessories, flow
- Pages done: /account, /me, /orders/new, /orders/[id] (+setup, design, accessories, customise, review, tracker, roster), /api/orders/[id]/roster (CSV),
  /t/[code], /i/[code], /start, /my/[mid] (+design, accessories, customise, sizing, review, tracker), /api/profile
- Still to do: /sizing, /track, /accessories, /reviews, /flow, /voh, /voh/live, /voh/complete, /staff (+production, discovery, requests, join), not-found, build + test


## Deployment (17 Dec 2026)
- Supabase project `zeon-web` (ref rfdspqbxgtsevqjmyppk, eu-west-2 London); migration 0001 applied.
- Vercel project `zeon-webapp` (functions in lhr1), linked to GitHub Gysek1/zeon-webapp; pushes to main deploy production at https://zeon-webapp.vercel.app.

## OpenAI switch
- `src/lib/ai.ts` picks OpenAI when OPENAI_API_KEY is set, else Claude. Kemi uses gpt-6-luna, typed interview + summaries gpt-6.2-sol (Responses API).
- Voice of Healthcare live call: GPT-Live (`gpt-live-1.1`) over WebRTC. Browser sends its SDP offer to /api/voh/live; the server calls POST /v1/live/sessions with the interview instructions, earlier turns as `input`, and a data-channel allow-list (browser may only close/mute). Transcript deltas are grouped into turns in the browser and saved via /api/voh/log. The interviewer ends on the line in VOH_END_LINE; the browser wraps up 6 s after hearing it.
- If live can't connect, the page falls back to the step-by-step path (/api/voh/turn + ElevenLabs or browser voice) or typing.
