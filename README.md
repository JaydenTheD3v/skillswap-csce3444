# SkillSwap

SkillSwap helps University of North Texas students find peers with complementary skills, arrange study sessions, and message each other. Built for CSCE 3444 by Skill Builders — Jayden Price, Dinojah Mahendiran, Krishala Panta, Doris Umuhire, and Jose Valdez.

## Local setup

Use Node.js 22 LTS or newer and npm.

1. Run `npm ci`.
2. Copy `.env.example` to `.env.local` and supply the project settings below.
3. Apply both database migrations and configure Auth.
4. Run `npm run dev` and open the URL Vite prints.

| Variable | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL, such as `https://YOUR-PROJECT.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser publishable key or legacy anon key |

Vite bundles these values into browser assets at build time. Keep all database passwords, secret keys, and service-role keys off the frontend and out of Git.

## Supabase setup

1. Review the existing schema and Auth triggers on a staging copy first. The profile migration expects `public.profiles.id` to be the UUID primary key aligned with `auth.users.id`, with a text `name` column. It preserves existing rows and adds missing profile fields. Review extra required columns and existing signup triggers for compatibility before applying. It intentionally grants browser clients access only to the profile fields SkillSwap uses. Review existing integrations that rely on broader profile privileges.
2. In the Supabase SQL Editor, run each migration once in order and verify it commits. Use an administrative SQL Editor session. Keep the files under version control as the migration record.
   - [202612100001_profiles.sql](supabase/migrations/202612100001_profiles.sql)
   - [202612100002_sessions_messages.sql](supabase/migrations/202612100002_sessions_messages.sql)
3. Enable the Email provider in Authentication. Set the Site URL to the deployed HTTPS origin. Add the exact development and deployment confirmation URLs to the redirect allowlist, such as `http://localhost:5173/profile` and `https://YOUR-HOST/profile`. If confirmation is enabled, test delivery with your Supabase SMTP configuration.
4. Use two approved test accounts to check the full workflow. Confirm one account cannot update the other's profile or cancel the other's session. Use a third account to confirm it cannot read or post to their conversation.

Profiles include a signed-in directory with names, majors, bios, availability, and skill lists. Study-session locations and meeting links are visible to signed-in students while the session is listed. Share only campus locations and meeting links intended for that audience. Supabase access tokens and RLS control who can access application data.

## Deploy

Set both Vite variables in the host's build environment. Use `npm ci` and `npm run build`, then publish `dist/`. Configure the host to serve `index.html` for client route requests such as `/profile`, `/sessions`, and `/messages`, while serving assets normally. Rebuild when frontend environment variables change. Test direct links, confirmation redirects, login, and reload persistence on the deployment URL.

## Technical architecture

- React and React Router render the existing SkillSwap screens. The Supabase client restores the browser session and notifies the app about auth changes. The signed-in route guard covers profiles, Discover, Sessions, and Messages.
- The profile editor saves details and skill lists to Supabase. Discover ranks real profiles using the existing whole-skill matching algorithm. Mutual matches rank first and cards show what each student can offer.
- Sessions store an absolute start time and display it in the viewer's time zone. Database policies protect creation and admission, and a database function locks the session during joins and cancellations. Session cancellations keep the record and remove it from upcoming results.
- Messaging stores a unique pair of participants per conversation and pages text history. RLS restricts reads and sends to the pair and assigns the sender from the authenticated user.

## Verification and known limits

- `npm test` runs the matching and session-input tests. `npm run build` checks production bundling.
- The release was exercised in Chromium at 390 px and 1280 px using mocked Supabase HTTP responses. Checks covered signup confirmation messaging, rejected and successful login, reload persistence, profile edits, matching, messaging history, session creation and participation, cancellation, logout, and horizontal overflow.
- Both SQL migrations were exercised against local PostgreSQL through PGlite with a minimal Supabase Auth schema and separate authenticated and anonymous identities. Checks covered preservation of existing profiles, account confirmation and backfill, profile ownership, session validation and host permissions, and private conversation access.
- The hosted Supabase schema, email delivery, production redirect URLs, and two-account workflows still require verification on the team's project. No live migrations were applied.
- Messages and conversation lists refresh on demand. The setup accepts email accounts allowed by the project's Supabase settings. There is no built-in UNT domain allowlist. Skills stored by the earlier browser-only prototype are device-local and can be re-entered in My Profile.

## Final presentation

**Feature summary.** SkillSwap connects students through reciprocal skill matching, gives them a persistent campus profile, and lets them turn a match into a private conversation or scheduled study session. Authentication and ownership checks protect the account and session workflows.

**Suggested 90-second demo.** Prepare two confirmed test accounts in different browser profiles with complementary skills and a test session.

1. **0–20 seconds** — Sign in as Alex. Open My Profile to show the skills Alex can teach and wants to learn.
2. **20–40 seconds** — Open Discover, switch on Matches only, and explain the mutual match with Jamie. Open Jamie's profile.
3. **40–65 seconds** — Send Jamie a message. Switch to Jamie's browser and refresh the conversation to show delivery, then send a reply.
4. **65–90 seconds** — Open Sessions. Join a session from Jamie's account, then switch to the host view and show the cancel action. Mention support for campus locations and external HTTPS meeting links.
