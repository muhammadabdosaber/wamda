# Changelog

Notable changes, newest first. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/); the project is pre-release and
unversioned, so entries are grouped by change rather than by release.

**House rule:** an entry says what *ran*, not what was written. If something was
added but never executed, say so — that distinction is the whole point of
`docs/00-verification.md`.

## Unreleased

### Fixed — voice transcripts in فصحى: `scribe_v2`, and bidi marks stripped

New voice notes came back in Modern Standard Arabic. Deployed code equalled
`main`; the cause was the vendor-side behaviour of the `scribe_v1` name (bidi
marks, MSA rewrite). `scribe_v2` reproduced the November transcripts on 4/4
recordings tried. `providers.ts` now pins `scribe_v2` and strips U+202A-U+202E.
Ran: `deno check`, `deno test` 16/16. **Not deployed** — hosted still on
`scribe_v1`; see `docs/00-verification.md`.

### Fixed — zero-byte voice recording stuck as "saved on your device"

Found on hosted 2026-12-12: the newest voice note's Storage object was 0 bytes
(earlier ones 615 KB / 1.1 MB), `ai_jobs` showed `transcribe` →
`transcription_failed`, and the note stayed in the outbox forever. Cause of the
empty take (iOS recorder vs. IndexedDB read-back) is **not established**.
Now: an empty take is refused with a message instead of saved; `sync()` drops a
zero-byte voice note from the outbox; recorder uses `start(1000)`.
Ran: `npm run verify` (56/56). **Not run:** on a real phone, and no unit test for
the empty path. PWA only — nothing to push on Supabase; live after merge.

### Changed — the repository is public (SB-055)

`muhammadabdosaber/wamda` is public since 2026-11-01. `main` is protected by a
ruleset: PR required, code-owner review, the three CI checks green, no force
push or deletion; the owner bypasses. Secret scanning with push protection,
private vulnerability reporting, Dependabot alerts on; CI on a fork PR waits
for the owner's approval; merged branches delete themselves. Anthropic keys
rotated by the owner beforehand. **Ran:** each setting read back with
`gh api`. **Not yet:** a real fork PR through the gate. Nothing on hosted
changed.

### Added — ready to go public as `wamda` (SB-055)

AGPL-3.0 license, `CODEOWNERS` over migrations/functions/CI/dependencies,
read-only `GITHUB_TOKEN` for CI so fork PRs cannot write, an *Idea* issue
template, private vulnerability reporting link, and a review checklist for
outside PRs in `CONTRIBUTING.md`. Security docs and README stop listing
SB-052 and SB-051 as open — both were closed with evidence in October.

**Ran:** a pattern scan of all history and every PR head — nothing real on
GitHub; one real-looking key in a local-only stash. `npm run verify` 56/56.
**Not yet:** the visibility switch and GitHub settings — owner steps.
Nothing on hosted changes.

### Added — the task's name in the notification, and a reminder at its own time (SB-054)

The 08:00 summary now shows the most urgent task's title, with «ومهمة أخرى»
etc. when there are more. New: a reminder at each task's own due time —
`push-task-due` every minute, «حان موعد مهمة» + the title, once per task per
due time, claimed before sending so overlapping runs cannot double-send.
Date-only times (00:00 / 23:59) are left to the summary. A notification tap
now opens Tasks and the task's note — the app had been ignoring the link and
opening on Capture. `verify_jwt = false` for the cron functions now lives in
`config.toml`.

**Ran:** `verify.sql` 34/34; the sender on the local Edge Runtime, claim and
release proven against a dead endpoint; 56 web tests. **Not yet:** a real
due-time reminder on the phone. Not on hosted.

### Fixed — `functions/push` depended on hosted-only grants

`service_role` SELECT on `push_subscriptions` came from hosted defaults; a
local stack has none, and the sender, ignoring the query error, saw "no
devices". Grants are now explicit, and the read throws.

### Done — SB-051: a notification reaches the phone with the app closed

First delivery 2026-10-21: on the owner's iPhone lock screen, app fully
closed, tapping it opened Tasks; Apple's push service answered `201`.
`push-due-tasks` is scheduled on hosted (hourly, sends at 08:00 local). The
scheduled 08:00 send has not been observed yet.

### Fixed — the notifications toggle said "on" for a subscription the server never had

It read only the browser's subscription, which the first failed save had left
behind. Now a browser subscription missing on the server is stored when the
screen opens, and "on" means the server has it.

### Fixed — no phone could ever subscribe to notifications (SB-051)

Found the first time the owner subscribed on his iPhone: the subscription was
never stored. The client sent `auth` where the column is `auth_secret`
(`400`), and sent `user_id` in an upsert whose grant only covers four columns
(`403`). Both fixed and proven against local PostgREST; a test now pins the
column names. The toggle also no longer shows "on" after a failed save.
Runbook: `VAPID_PUBLIC_KEY` is needed server-side too.

### Changed — enrichment on Claude Sonnet 5.5 (effort `medium`)

Compared on 24 real notes against production Sonnet 5 and Haiku 5.5, same
prompt. Sonnet 5.5: same price, median 3.1 s vs 4.6 s, category agreement
24/24, better key points. Haiku 5.5 was 10x cheaper but misfiled a recording
test as a task and a timed plan as a task, not an event; at this volume the
saving is cents. Record: `docs/00-verification.md` "Enrichment model
comparison".

### Fixed — `ai_jobs.cost_usd` was 2.5x too high since SB-034

`PRICING` in `pipeline.ts` still held Opus 5 rates after enrichment moved to
Sonnet. Now Sonnet 5.5 rates. Past rows are left as recorded.

### Fixed — the SB-052 fix is finally on `main`; `push` gets the same gate

`requireCronSecret` (`312e41d`) was deployed to hosted on 2026-08-22 but never
merged. On 2026-10-07 `sweep` was deployed from `main` with SB-053 and the old
service-role gate came back: **two weeks of `403` on every sweep tick**
(2026-10-07 14:15 → 2026-10-21 14:36 UTC), until the owner redeployed from the
fix branch. No notes were stranded. Now cherry-picked onto `main`, with
`functions/push` — written after the fix branch forked — switched to the same
gate, and CLAUDE.md rule 6 rewritten to say `CRON_SECRET` and
`--no-verify-jwt`. Record: `docs/00-verification.md` "SB-053 deploy, and the
SB-052 regression it caused".

### Added — key points: a multi-item note split into one line per item (SB-053)

A spoken note holding several things now comes back as a list, one item per
line, with the speech filler dropped and the owner's own dialect kept; the
summary shrinks to one sentence about what the note is. A single-thought note
gets no list. New `note_enrichments.key_points` column, `PROMPT_VERSION`
`2026-10-07.1`, rendered in the detail sheet, included in `export`.

**What ran, all on the local stack:** `verify.sql` — `ALL SCHEMA CHECKS
PASSED`, 32 assertions; the real `enrich` function writing `key_points` for a
three-item note and `[]` for a one-thought note; the client's RLS read; the
sheet itself, light and dark, at 375×812. `npm run verify` green. **What did
not:** `deno check` (no Deno on this machine). **Not on hosted** — `db push`
first, then deploy `enrich transcribe sweep export`.

### Fixed — a rejected enrichment write no longer marks the note `ready`

`pipeline.ts` ignored the `note_enrichments` upsert's error, so a failed
write fell through to `status: 'ready'` with no enrichment row — a note that
looks stuck forever. It now throws, returning the note to `queued` for the
sweep. Found while adding SB-053, whose column makes deploy order matter.

### Corrected — SB-052 reported fixed, checked live, still broken; this week's digest missed

Reported resolved. Checked before updating anything: **still `403` on every
tick**, latest 2026-08-22 05:45 UTC. Worse, the Saturday 03:00 UTC deadline
this ledger named a week ago came and went — `digest-enqueue` fired on
schedule and was rejected the same way, so this week's review did not run.
No damage otherwise: note statuses unchanged.

A diagnostic someone deployed straight to hosted on 2026-08-21 13:16 UTC
(not through this repository — confirmed via `git log --all`) added a safe
length/hash comparison to the `403` body, and it complicates the standing
theory: the bearer `pg_cron` sends is 219 characters, shaped like a real
service-role key; what it is compared against is 41, which is neither this
project's 3-character placeholder convention nor a real key's 100+. "Stale
key from a rotation" does not explain a 41-character comparison value. Not
diagnosed further — that boundary is deliberate. Full trace:
`docs/00-verification.md` "SB-052 correction (2026-08-22)".


### Added — web push: the reminder that reaches a closed app (SB-051)

**Client half live on hosted 2026-08-21 20:46 UTC** (PR #38) — confirmed by
fetching the deployed `sw.js` and finding this feature's own notification tag
in it. The backend half is **not** live: the two migrations, `functions/push`,
the VAPID secrets and the cron job's Vault secrets are all owner steps, listed
in `docs/13-tasks.md` "SB-051".

SB-050 put a count on the Tasks tab; it only works while the app is open,
which is precisely when nobody needs reminding. This is the other half: one
summary notification per day — **at 08:00 in the user's own timezone**, read
from `profiles.timezone`, not at a fixed UTC hour — saying how many open tasks
are overdue or due today. One notification, not one per task: a burst of five
buzzes is noise, and noise is what this product exists to remove.

**The encryption is proven against the RFC, not against itself.** Web push
payloads are AES128GCM-encrypted to the device's own key pair (RFC 8291) under
an ES256-signed VAPID JWT (RFC 8292). The plan called for spiking
`npm:web-push` first; that was impossible here (no Docker, no Deno on the
build machine), and a dependency whose Node-compat failure would only surface
on hosted is the worst kind in a project that just spent five days with a
silently broken cron. So `_shared/webpush.ts` implements both RFCs on
WebCrypto — and RFC 8291 section 5 publishes a complete worked example, which
the test reproduces **byte for byte**, on two runtimes (Node locally, Deno in
CI). A wrong info string, the two public keys in the wrong order, or a `0x01`
record delimiter would all fail it.

**Two new tables, both with RLS, grants and assertions in the same change.**
`push_subscriptions` (one per device, column-scoped update grant so a client
may rotate its own keys but not clear the sender's `disabled_at`) and
`push_deliveries` (one per user per local day — how "once a day" survives an
hourly schedule, a retry and a redeploy). `verify.sql` is now **31
assertions**, up from 26; the new ones proved on a real Postgres in CI that a
completed, an archived, a due-in-five-days and another user's task are all
correctly excluded, and that `push_due_candidates()` is unreachable from the
client.

**The cost this task actually paid** was the service worker.
`vite-plugin-pwa` moved from `generateSW` to `injectManifest`, because a
worker Workbox writes for you has nowhere to put a `push` listener. The
worker is now `web/src/sw.ts` — and it carries **no display text of its own**:
it imports the app's i18n catalogue, which the built `dist/sw.js` was
confirmed to contain. That is rule 2 surviving a place it could easily have
been broken, since a queued push message with Arabic baked in would arrive
hours after the wording changed.

Also: a `PushToggle` on the Tasks screen that asks for permission from a real
tap (a denied prompt is permanent, so it is never asked on load) and, when
switched off, **deletes** the row rather than flagging it — if the only way to
stop notifications were uninstalling the app, that is what a user would do.

**Not done, and the task stays open until it is:** no notification has reached
a real device. That needs a VAPID pair the owner mints himself
(`docs/15-runbook.md`), `supabase functions deploy push`, the two Vault
secrets for the new hourly cron job — and SB-052 fixed first, since that
schedule reads its key the same way the currently-broken ones do. iOS gives a
web app push only once it is on the Home Screen, so the acceptance line names
the device on purpose.

Ran: `npm run verify` (typecheck across two projects now — the worker needs
WebWorker lib types — RTL guard, **46 tests**, injectManifest build), 14 Deno
tests, 31 schema assertions. All green in CI.


### Docs — the root files brought current, and CLAUDE.md rewritten around production

**Live on hosted since 2026-08-21 19:54 UTC.** This merge also shipped SB-050
(the due-soon badge) to production — confirmed by fetching the deployed
bundle and finding a string that exists only in that feature, not by trusting
a green check. The PWA half only: SB-050 carries no migration and no Edge
Function, and hosted was already at 20/20 migrations. SB-052 is untouched by
it and still failing.

The 2026-08-20 pass covered `docs/`; this one covers everything above it,
which had drifted further. `README.md` still said the client had **never
talked to the server** and that nothing requiring a vendor key had ever run
— both false since 2026-08-09/13. `SECURITY.md` opened its weakness table
with "the project has never been deployed" and listed export, account
deletion, audio retention and `ai_jobs` retention as unfixed; all four
shipped. `CONTRIBUTING.md` still asked contributors to hold off on anything
large pending an "unspecified significant design change" that landed on
2026-08-03 and has since shipped. CI's database job was labelled `12 schema
assertions` (26) and carried a header saying the workflow had never run on a
real runner (it has, on every push and PR since 2026-08-02).

**`CLAUDE.md` was rewritten around the one fact it never mentioned: this is
live software.** It now opens with what production *is* — the Pages URL, the
Supabase project ref, and the fact that merging to `main` auto-deploys the PWA
to the owner's real notes while migrations and Edge Functions do **not** ride
along. New rule 6 records that `sweep`/`digest` are service-only and that
changing that gate has already broken its own cron caller once. New traps
section: `cron.job_run_details` reports `succeeded` when `pg_net` merely
*queued* the call, so a job can fail every five minutes and look healthy —
the truth is in `net._http_response`. Also added: the vendor model ids in one
place (`claude-sonnet-5` enrichment, `claude-opus-5` digest, `scribe_v1`,
`embed-multilingual-v3.0`), the real function list (8, not 6), the real counts
(38 tests, 26 assertions, 9 Deno tests), and two "do nots" that were only
folklore before — never rewrite the ledgers, never read raw key material to
diagnose.

Corrected in `docs/11-features.md` against the live database rather than from
memory: embeddings were still marked `⬜ blocked — no key` in §2 while §3
described them running (hosted `ai_jobs`: 50 succeeded `embed` calls); the
private audio bucket and per-user signed URLs were `⬜` (both hosted buckets
are `public: false` with a MIME allowlist, queried live); and
`action_dismissed_at` was described as existing only on the local database
(it is on production). `docs/adr/0005-hybrid-search.md` got dated update notes
rather than an edit — its "the semantic arm has never run" cost is now
history, and the 0.6 distance floor belongs beside it.

**SB-052 re-checked live, not assumed: still broken.** Every one of the last
eight `net._http_response` rows is `403 {"error":{"code":"forbidden"}}`,
through 2026-08-21 13:15 UTC — five days now. No damage yet (hosted:
`ready: 17`, `draft: 7`, `failed: 1`, nothing stranded, pipeline succeeding as
recently as 2026-08-20), but `digest-enqueue` fires 2026-08-22 03:00 UTC and
will be rejected the same way. Owner action, unchanged: re-set the Vault
service-role secret.

**SB-051 (web push) written up as a real plan** rather than a paragraph:
build order, the `push_subscriptions` schema with its RLS/grant/assertion
obligation, VAPID key placement (the one `VITE_` variable that is supposed to
be public), the `generateSW` → `injectManifest` switch that is the task's
hidden cost, a service-only sender modelled on `sweep`, the Vault-secret cron
job, and the iOS constraint that makes "installed to the Home Screen" a
precondition rather than a detail. It opens with two gates: fix SB-052 first,
and spike the Deno web-push sender for 30 minutes before designing anything
around it.

### SB-052: hosted cron rejected with 403 for 5 days — root cause found, fixed structurally

`sweep`/`digest` had been rejected on every hosted cron tick since 2026-08-17.
Two owner-led Vault updates with a verified-correct key still failed —
proof it wasn't a paste error, which is what forced real diagnosis. A
temporary length+hash diagnostic (never a real secret value; reverted after
use) found it: `SUPABASE_SERVICE_ROLE_KEY` inside the deployed function had
silently become a 41-character new-format key when Supabase migrated its API
keys on 2026-08-16, while Vault still held the old 219-character one. The
code was comparing against a platform-managed credential Supabase can move
without warning.

Fixed structurally, not patched: `requireServiceRole()` → `requireCronSecret()`,
comparing against a `CRON_SECRET` this project generates and owns. Found one
more real bug finishing this — a `CRON_SECRET` deploy without
`--no-verify-jwt` gets silently rejected by Supabase's platform gateway
before the function code even runs, since the gateway expects the bearer to
decode as a real JWT and a random secret doesn't. Documented directly on the
function so a plain redeploy can't reintroduce it. **Confirmed live
2026-08-22 12:55 UTC**: a real `200` with real execution, not an error path.

This Saturday's digest tick (2026-08-22 03:00 UTC) fired before the fix
landed and was very likely missed — no weekly digest this week. Next tick,
2026-08-29, runs on the fixed path.


### Docs brought current, and a live hosted regression found in the process (SB-052)

A full pass over every doc in `docs/` against the actual current state of the
project — most of it had drifted since the last time each file was touched.
Fixed: `docs/09-status-handoff.md` and `docs/12-roadmap.md` still described
Cohere/ElevenLabs as blocking (both keys landed 2026-08-13 and 2026-08-09
respectively — SB-005, SB-007); `docs/15-runbook.md` still said "never
deployed" and "nothing scheduled" (SB-016 shipped 2026-08-09, four `pg_cron`
jobs have been `active: true` since); `docs/06-integration-plan.md`'s phase
table and `docs/11-features.md`'s digest/sweep rows both understated work that
had actually run (SB-018's digest, SB-045's embedding backfill); test and
schema-assertion counts (`21 tests`, `12 checks`) were stale across eight
files — actual current numbers, re-run for this pass: **38 tests**, **26
schema assertions** (`supabase/tests/verify.sql`, re-run against a clean
`db reset`, all pass). `docs/13-tasks.md`'s own Next-up table disagreed with
one of its own task sections (SB-005 marked `blocked` in the table, `done` in
its write-up).

**Found while checking, not assumed: SB-052.** A 2026-08-17 entry in
`docs/00-verification.md` recorded hosted `sweep`/`digest` cron calls getting
rejected with `403` and stopped there, unresolved. Re-checked live against the
hosted project (read-only `net._http_response` query, no secret material
read) — **still failing**, every tick from 17:45–18:15 UTC on 2026-08-20,
three days after it was first found. No notes are currently stranded, but the
weekly digest's next tick (Sat 2026-08-22, 03:00 UTC) will fail the same way
unless the owner re-sets the Vault service-role secret first — filed as
SB-052, ahead of everything else in the backlog, since it's the one live
production issue right now.

Also corrected in passing: `frame-ancestors` is closed on hosted (confirmed
live via `curl` against `wamda-a8k.pages.dev`) though `docs/08-security.md`
still called it an open gap; several docs still named Claude Opus 5 as the
enrichment model after SB-034 moved it to Sonnet 5; SB-027 ("a destination for
accepted suggestions") was still marked blocked on the redesign, which landed
and shipped the task half of it (SB-036/037/038/033/050) — only the
`event`/calendar half remains.

### Tasks: a due date that reaches you before you open the Tasks tab (SB-050)

The Tasks tab now carries a count of **open tasks that are overdue or due
today**, and an overdue row is marked `متأخرة` instead of being visually
identical to one due tonight. Nothing new is stored — `action_due_at` and its
index already existed; what was missing was reach, since the app opens on
Capture and the reminder lived only on the screen you had to remember to visit.

This **ran**: against six real task rows through a real signed-in session on
the local stack, the badge showed `2` from the Capture tab, correctly excluding
a completed-but-overdue task, one due in three days, and two with no date. The
Arabic dual (`مهمتان`) is `Intl.PluralRules`, not a hand-written plural.
`inset-inline-end` was confirmed to resolve to `left` in the live RTL document
— the RTL guard proves the physical form is absent, this proves the logical one
mirrors. 38 tests (up from 21), typecheck, guard, and build all green.

Two things worth recording because they were found by running it, not reading
it. Ticking a task off left the badge stale at `2` while the heading beneath it
read `مهمة واحدة` — the screen and the badge are separate readers of the same
rows, and only one knew; `setNoteCompleted` now fires `NOTE_CHANGED_EVENT`, and
the badge was re-proved moving `1 → 2` live. And the foreground clock refresh
(`useNow`) was proven at minute granularity rather than assumed: a task set to
fall due in 45 seconds gained its `متأخرة` chip from a `focus` event alone, no
reload. That check failed on the first attempt because the browser pane reports
`visibilityState: hidden` — the guard was right and the harness was wrong.

**Not done, deliberately:** no notification leaves the app. No Notification API,
no service-worker push, no VAPID, no subscription table. The owner scoped this
to in-app; the closed-app half is filed as SB-051, which is *not* blocked on
deployment (SB-016 is done and live).


### Security — full-codebase review, first fixes (SECURITY_REVIEW.md)

A structured security review of the whole codebase (multi-tenant isolation,
auth, OWASP, secrets, billing readiness, portability, code quality) is now
in `SECURITY_REVIEW.md` at the repo root, with per-finding severity and a
status column. Verdict: 0 Critical; 1 High — `sweep` and `digest` are
service-only but accept the public anon key as sufficient JWT, so anyone
with the bundle can trigger real vendor spend.

That High is now fixed, with owner sign-off since it touches the
authorization flow: `requireServiceRole()` in `_shared/http.ts` compares
the bearer to `SUPABASE_SERVICE_ROLE_KEY` at the top of both handlers, and
4 new Deno tests prove the anon-style/missing/empty bearers all get 403
while the service key passes (9 tests total, all green). Not yet live on
hosted — needs `supabase functions deploy sweep digest`. Also owner-approved:
OTP expiry shortened 3600 → 600 s in `config.toml` (hosted after the next
config push). Owner-deferred: column-scoping the `notes` INSERT grant, folded
into the future billing schema work.

Also fixed in this pass (non-schema, non-auth): `/search`'s Cohere embedding
call now goes through the same `enforceRateLimit` gate as enrich/transcribe
(built and type-checked; the 429 path has not run live — no Cohere key in
this worktree); the `audio-url` service-role write now filters by `user_id`
per the docs/08 invariant; `web/public/_headers` ships clickjacking and
sniffing protection Cloudflare Pages will serve on the next deploy
(confirmed present in `dist/` by a real build); `npm audit fix` cleared the
nanoid dev-tree advisory (tree now 0 vulnerabilities, ran for real); CI's
web job gained an `npm audit --omit=dev --audit-level=high` step (not yet
executed on a runner). `deno check`, the 5 Deno tests, and the full
`npm run verify` suite all pass after the changes.

### Added — browse past weekly reviews, not just the latest (SB-049)

The weekly review screen kept only `.limit(1)` — every week was already
stored forever with no retention job, so history was being thrown away on
the client for no reason. `Digest.tsx` now fetches up to 26 rows and shows a
week picker (reusing the Notes category filter bar's chip styling); the
newest week is selected by default, and each older chip is labelled from its
`period_start`/`period_end` at render time via `Intl.DateTimeFormat` rather
than a stored string. Verified live: seeded a second week locally and
confirmed switching chips swaps in that week's own content. See
`docs/00-verification.md` "SB-049".

### Fixed — sign-in was dead: the deployed anon key was a *masked* key

`VITE_SUPABASE_ANON_KEY` in Cloudflare held `eyJhbGci` followed by 200 `•`
characters — pasted from a UI that shows the key obscured, and
length-preserving enough (8 + 200 = 208, the real key's exact length) to
look plausible. `•` is `U+2022`, illegal in an HTTP header value, so `fetch`
threw *before dispatching*: no Network entry, no console error, just a
generic error on screen. Found by downloading the deployed bundle and
counting code points. Fixed by re-entering the real key and redeploying; a
real click on «أرسل رمز الدخول» now produces `POST /auth/v1/otp → 200` and
the UI advances to code entry. Owner then signed in with the emailed code
and confirmed the app working, including the Tasks screen that had been
stuck on «جارٍ تجهيز البيانات…». Filed SB-047 to make a malformed config
fail loudly instead of falling back. See `docs/00-verification.md`
"SB-046 · Part two".

### Fixed — production deploy was live with empty Supabase config

`wamda-a8k.pages.dev` had no Git connection — prior deploys were manual
`wrangler pages deploy` runs. After connecting the GitHub repo, the very
first Git-triggered build ran before `VITE_SUPABASE_URL`/
`VITE_SUPABASE_ANON_KEY` were saved as Production variables, so it shipped
with both empty. Two "fresh checkout" fallbacks (CSP `connect-src` narrowing
to `'self'`, the Supabase client defaulting to `127.0.0.1:54421`) hid this as
a normal-looking but fully non-functional site instead of an error. Fixed by
triggering one more deployment now that the variables are saved — no app
code changed. See `docs/00-verification.md` "SB-046".

### Fixed — search then said "too many results", plus three UX gaps

Owner tried the just-fixed search and reported it gathered "تقريبا كل
الملاحظات" (almost every note). Root cause: the semantic arm ranked every
note with an embedding and excluded none of them — with today's small corpus,
that meant nearly the whole corpus qualified and rode fusion into results for
any query. Added a distance floor to the semantic arm, but reused `relate_note()`'s
0.78-similarity cutoff was wrong and caught before shipping — that number is
for a different comparison (document-vs-document, not query-vs-document).
Measured the real distribution instead (6 notes, 3 queries, real Cohere
calls): landed on distance ≤ 0.6, a permissive floor grounded in real numbers,
not a precisely tuned one — see `docs/00-verification.md` "SB-045" for the
measurements.

Same report also flagged: no result count (added, matching `taskCount`'s
plural pattern), the search box scrolling away with long result lists (now
sticky), and clicking a result doing nothing (now opens the same note-detail
sheet `Notes.tsx` uses). Verified live against a fresh local corpus and a
real signed-in session: relevant results only, count visible, input pinned
while scrolling, click opens the real note.

### Fixed — search always said "no results", for three stacked reasons

Owner report, arriving with a real `COHERE_API_KEY`: searching the exact text
of an existing note returned nothing. It took three separate bugs, each
hidden by the one before it, to actually fix.

`functions/search` defaults to hybrid mode, which embeds the query before
touching the lexical arm — with no Cohere key ever set on hosted, that throw
happened before a lexical match had any chance to run, on every search, ever.
Compounding it, `Search.tsx` had `.catch(() => setHits([]))`: any error, for
any reason, rendered as a plain empty state, no console line, indistinguishable
from a real zero-match search. Fixed by surfacing the real `ApiError` code
through the existing `errorLabel()` catalogue — the same contract `Notes.tsx`
already uses for its own unreachable-server state.

Setting the key did not finish the job either: all 14 `ready` notes had
already exhausted `sweep`'s `MAX_ATTEMPTS` retry cap while the key was
missing, so the fixed key alone would never have retried them on any future
cron tick. Added a narrow `forceEmbedBackfill` flag to `sweep` — bypasses the
cap in the embedding-backfill path only, never sent by the cron trigger — ran
it once, and confirmed `embedded: 14, failures: []`, then confirmed a normal
unforced run afterward reports zero remaining candidates.

Verified at every layer that could be verified without an owner's own
session: the Cohere key itself (direct API call, real vector back), the
secret's presence on hosted, the backfill's real embedded count, and the web
build (typecheck, RTL guard, 23 tests). **Not verified:** the actual search
returning results inside the real signed-in app — no owner session was
available to complete that last hop. See `docs/00-verification.md` "SB-045".

### Fixed — the priority rail on Tasks could never show a color, for any priority

Owner review, before the enrichment fix below shipped: no task ever showed a
colored indicator regardless of priority. Root cause is CSS specificity, not
logic: `.task-row .rail { background: transparent; }` is two classes
(specificity 0,2,0) and beats a one-class modifier like `.rail-urgent`
(0,1,0) **regardless of source order** — so the transparent background always
won, silently, for every priority level. Confirmed with a computed-style
check in a real browser (`getComputedStyle(rail).backgroundColor` ===
`rgba(0,0,0,0)` even with `class="rail rail-urgent"` applied), not by reading
the rule and assuming. Fixed by removing the competing `background` entirely
from the base `.rail` rule — a plain `<span>` paints nothing by default,
which was always the intended "no rail" state for `normal`/no-priority rows.
Re-verified the same way post-fix: `urgent` → `rgb(186,26,26)`, `high` →
`rgb(148,163,184)`, `low` → `rgb(203,213,225)`, `normal` → still transparent.

### Fixed — enrichment invented priority, and answered in the wrong dialect

Owner review of the first batch of really-classified notes (SB-012) found two
real problems, both structural rather than wording: `priority` was `NOT
NULL`, so a note that stated no urgency still got one — a bug-report note
("مشكلة في صفحة التسجيل") came back `high` purely because "مشكلة" sounds
alarming. And the prompt hardcoded Modern Standard Arabic output regardless
of the note's own dialect, so an Egyptian Arabic recording came back
summarized in فصحى, third person — "المستخدم يجرب..." instead of the owner's
own voice.

`priority` is now nullable end to end — schema, JSON Schema, prompt, and
client (`priorityLabel` renders no chip for `null`, matching the existing
`"none"`-action contract). The prompt now matches the note's dialect and
writes in first person. Same fix applied to the digest prompt, which turned
out to have never actually run yet (`weekly_digests`: zero rows).

Also found while re-verifying: ElevenLabs was writing audio-event tags
("[يسعل]") directly into `raw_text` because `tag_audio_events` was never set.
Fixed with `tag_audio_events: false`, confirmed against the real recording
that produced one.

Verified against the real Anthropic API with the real shipped prompt module,
not a copy: the flagged note now returns `priority: null`; a note with an
actual stated deadline still correctly returns `urgent` with the right
resolved date — the fix removes the false positive, not the feature.

### Closed — SB-012: voice capture proven end to end on hosted, real speech

After the Storage bucket fix, the next recording — made directly from Safari,
a real spoken sentence rather than a silence test — ran the entire pipeline
clean: upload, `transcribe` (ElevenLabs, confidence 0.925, correct Arabic
text), `enrich` (`category: task`, `priority: normal`), `notes.status =
ready`. Confirmed via `supabase db query --linked` against `notes` and
`note_enrichments`, not read off the app's UI.

Six real, independently-discovered bugs stood between the first attempt and
this: a grant regression silently dropping `audio_path`, iOS's
codec-qualified MIME type failing an exact-match check, a missing hosted
`ELEVENLABS_API_KEY`, a diagnostic banner that discarded the real error code
off every failure, a stale client session, and hosted Storage's
`allowed_mime_types` stuck on a value from before its defining migration ever
ran. None were visible by reading the code — every one came from a real
device hitting the real hosted stack. Full trace in `docs/00-verification.md`.

Still open: Android, in both a browser and an installed PWA — untested in
either direction.

### Fixed — hosted Storage rejected every non-Chrome recording since the bucket was created

After the microphone was fixed and silence detection deployed, an iPhone
recording hit a new failure the (now-working) banner named exactly: `mime
type audio/mp4 is not supported`. `20260801000400_rls.sql` creates the
`audio` bucket with `insert ... on conflict (id) do nothing`, and its array
has named all 7 real recording MIME types since it was written — but the
hosted bucket row already existed, created narrower, before that migration
ever ran. `on conflict do nothing` silently kept the old
`{audio/webm, audio/ogg}` list forever; no edit to that `INSERT` could ever
have reached hosted.

Fixed with a new migration that `UPDATE`s the row directly (the one statement
`on conflict do nothing` can't swallow), plus a `verify.sql` assertion so this
can't drift silently again. Verified locally first (`supabase db reset`, full
replay, `verify.sql` clean including the new check), then pushed to hosted and
re-queried the live row to confirm — not just that the push exited clean.

### Added — a recording that captures no sound now says so

With the error-code fix deployed, the banner named the real problem for the
first time (`unauthenticated` — a stale session, cleared by signing out and
in), and the next recording ran the whole hosted path successfully: upload →
`transcribe` → ElevenLabs `200`, `scribe_v1`, 442 ms, `ai_jobs.succeeded`.
The transcript was still empty.

The cause turned out to be upstream of every line of code here, and was
established by parsing the stored audio rather than by inference: a valid
20.34-second WebM/Opus file whose 340 audio frames are all the *identical*
minimum size. Opus is variable-bitrate, so speech cannot produce uniform
minimum frames — the microphone was delivering digital silence. (Checked
separately and ruled out: the same bytes sent to ElevenLabs as `note.m4a`
versus `note.webm` returned empty either way, so `providers.ts`'s hardcoded
filename is not the cause, though it is still wrong and is now tracked.)

Nothing downstream could ever have caught this — by the time audio reaches the
server, "dead microphone" and "unclear audio" are the same bytes. So the check
lives where the signal still exists: `Capture.tsx` now meters the live stream
with a Web Audio `AnalyserNode`, warns during the take after 2.5 s of no
signal, and warns again after saving if the whole take was silent. The note
still saves — durability was never what failed.

Verified in the browser against the real component, in **both** directions: a
synthetic silent stream raised both warnings; a 440 Hz oscillator stream
raised neither. The threshold (peak `0.01`) comes from the measurement above,
not a guess. `npm run verify` passed clean. Not yet tried against a real
microphone on a phone.

### Fixed — the diagnostic banner reported "internal_error" for every failure, real code discarded

After the unmount fix below shipped, a real recording on the deployed PWA
still failed and the banner just said `internal_error` — no signal in it at
all. Root cause: `web/src/data/api.ts`'s `invoke()` read
`error.context.error.code` directly, but `@supabase/supabase-js`'s
`FunctionsHttpError.context` is the raw, unparsed `Response` object (the
SDK's own docs read it with `await error.context.json()`). Every real code
this app's functions ever returned — `rate_limited`, `missing_configuration`,
`unauthenticated`, anything — collapsed to the same generic `internal_error`.
`timeline()` (the notes-list fetch) had it worse: hardcoded `"internal_error"`
unconditionally, never even trying.

Confirmed against a real response, not a mock: called the running local
`notes` function with no auth header, got a genuine
`401 {"error":{"code":"unauthenticated"}}`, and replayed both the old and new
extraction logic against it — old → `internal_error`, new → `unauthenticated`.
Fixed by reading the body properly (`await context.clone().json()`) in one
shared `errorCodeFrom()` helper used by both `invoke()` and `timeline()`.
`npm run verify` passed clean. Does not by itself explain the user's original
failed recording — it explains why the banner couldn't say what did.

### Fixed — the diagnostic banner never rendered: it was set on an unmounted component

The banner above was deployed, then re-tested for real: no error shown, the
app just redirected straight to the notes screen as usual, both in Safari and
in Chrome on the same iPhone. Root cause: `App.tsx`'s `onSaved` callback
switches the active tab (unmounting `Capture`) the instant a note is saved
locally, but `sync()` — and any failure it finds — resolves *after* that,
asynchronously. The banner's `syncError` state lived on `Capture`, so
`setSyncError` was firing on a component already gone; nothing was wrong with
the detection, only with where the result was rendered.

Moved `syncError` up to `App.tsx` (which already owns `tab` and outlives the
tab switch), rendered above the tab content so it's visible regardless of
which tab is active. `Capture` now takes an `onSyncError` callback instead of
owning this state itself. `npm run verify` passed clean; the local stack was
unavailable (Docker down) so this could not be re-run through a live
simulation before shipping — confirmed by static verification (typecheck,
build) and code review, not by execution. **Still not confirmed against a
real device.**

### Added — a diagnostic error banner when a voice note's own first sync fails

The iPhone Safari fix below was deployed, then re-tested for real — and the
upload still silently failed, with no visible symptom beyond the note's
loader spinning forever (confirmed on-device via screenshot: two notes stuck
on "جارٍ التحليل…"). `sync()` failures have always been silent by design
(a transient network blip shouldn't alarm anyone), but that same silence made
it impossible to learn what the real, current failure actually is without
physically connecting the phone to a Mac for Safari's remote inspector.

`sync()` now returns which notes failed and why (`ApiError.code` or the raw
`Error.message`, not user-facing copy). `Capture.tsx` shows it only when the
note that fails is the one **just recorded** in that same session — not a
stale retry from earlier — as a dismissible banner, so the actual error is
readable directly off the screen instead of requiring a cable and a Mac.

### Fixed — voice capture from iPhone Safari was silently rejected by Storage

The `audio_path` fix below was deployed to production, then re-tested with a
real recording from an iPhone — the one device SB-012 had flagged as never
verified. `audio_path` persisted correctly this time, but the audio itself
never reached Storage: iOS Safari's `MediaRecorder` reports a codec-qualified
MIME type (`audio/mp4;codecs=mp4a.40.2`), and the `audio` bucket's
`allowed_mime_types` is an exact-match allow-list against the base type —
Chrome's plain `audio/webm` happened to already match, which is why three
prior Chrome recordings all worked and nothing caught this until a phone was
actually used. Confirmed by direct reproduction: the same signed upload URL
rejected `Content-Type: audio/webm;codecs=opus` with `415 invalid_mime_type`
and accepted the codec-stripped `audio/mp4` immediately after.

Made silent by the identical bug class as the fix below: `api.ts`'s `sync()`
discarded `uploadToSignedUrl`'s `{ error }`, so a rejected upload let the code
continue straight to `transcribe()` against audio that didn't exist.

Fixed in `web/src/`: `Capture.tsx` now strips the codec suffix before the
recorded `Blob`'s type is set; `api.ts` derives the Storage path extension
from the real recorded MIME type instead of a hardcoded `"webm"`, and now
checks the upload's result, throwing (so the outbox retries) instead of
silently continuing. `npm run verify` passed clean. Evidence:
`docs/00-verification.md` → "SB-007 (cont'd) · Deployed, then a second real
bug on a real phone" and bug #9.

### Fixed — every voice note since 2026-08-04 was silently orphaned

`supabase/functions/notes/index.ts`'s `/audio-url` handler wrote `audio_path`
and `status` through the caller's RLS-scoped client, and never checked the
write's result. SB-023 (2026-08-04) had correctly scoped that client's UPDATE
grant on `notes` down to four user-owned columns — `audio_path` and `status`
were never in that list, being server-computed. Every call since silently hit
`permission denied for column audio_path` and swallowed it: the client
uploaded real audio to a real Storage path, then moved on believing capture
had succeeded, while the note row never got a pointer to it. No error
anywhere a person or the sweep worker would see.

Caught 2026-08-11, seven days later, by the first real voice recording made
after the grant changed — found by checking `storage.objects` against
`notes.audio_path` directly rather than trusting a 200 response. Fixed by
writing those two columns through the service-role client already used for
every other server-computed write on `notes` (`transcribe`, `enrich`), and by
checking the result instead of discarding it. The one orphaned note was
repaired by hand (its audio was genuinely intact) and became the first note
in the project transcribed from real spoken Arabic rather than test silence.
Evidence: `docs/00-verification.md` → "SB-007 (cont'd)" and bug #8.

### SB-007 — First real transcription: the ElevenLabs key unblocks the ASR stage

`ELEVENLABS_API_KEY` added to `supabase/functions/.env`. Re-ran `transcribe`
against the two `source = 'voice'` notes already sitting `failed` in the local
DB since 2026-08-02 — both succeeded for real (`provider: elevenlabs`,
`model: scribe_v1`), `raw_text` and `transcript_confidence` persisted, both
correctly held at `draft` because confidence landed under the 0.6 review
threshold. No code change needed: the observed response shape matched what
`ScribeASR.transcribe` already assumed, now recorded in
`docs/04-ai-pipeline.md`.

**Caveat, not a defect:** both existing recordings turned out to be
silence/noise from the original `MediaRecorder` smoke test, not speech — this
proves the pipeline mechanics end to end but not ASR quality on real Arabic
speech. That's SB-013, now unblocked. Evidence: `docs/00-verification.md` →
"SB-007 · First real transcription".

### Fixed — the flaky `database` CI job, and a silently-ignored exclude name

The job failed twice on 2026-08-11 with
`failed to bind host port for 0.0.0.0:54424 ... address already in use`,
starting `supabase_inbucket_*`. Both times a plain re-run passed.

It failed during `supabase start`, **before any of the 12 assertions ran** —
so a red check carried no information about the schema, while still looking
exactly like one that did. That is the dangerous shape of flake: it trains you
to re-run, and the re-run habit is what lets a real schema break through.

Fixed by not starting the container. The job neither sends nor reads email, so
`mailpit` is now excluded, along with `logflare` and `supavisor` which it also
never uses. A container that is never created cannot fail to bind. This
removes the observed failure rather than retrying around it; why the port was
held on a fresh runner is still unknown, and no longer reachable from here.

**`supabase start --help` documents a set of exclude names its own validator
rejects.** The help text lists `inbucket`, `storage`, `functions`,
`analytics`; the validator accepts `mailpit`, `storage-api`, `logflare`,
`supavisor` and warns — but does **not** fail — on anything else. So a wrong
name silently starts the container you meant to skip.

That cost a wrong first attempt at this fix, caught only by reading the run
log: it excluded `inbucket` (ignored, so Mailpit kept starting) and
"corrected" the already-valid `storage-api` to `storage` (also ignored, so
storage kept starting too). The job went green anyway, which is precisely the
problem — it proved nothing. The authoritative list is the one the warning
prints, and the workflow now says so.

### Fixed — the category filter bar was invisible on real data

The bar was gated at `available.length > 1`, on the theory that one category
offers no real choice. The owner opened the production app with two `مهمة`
notes, saw no bar, and reported the categories as missing. They were: a
control that hides until your data happens to diversify is indistinguishable
from a broken one, and the gate was wrong.

Now shown whenever any note has been categorised at all.

Verified by reproducing the owner's exact state rather than reasoning about
it — the timeline response was filtered client-side to a single category, so
the screen held one distinct category and one card. Before: no bar. After:
`الكل` + `مهمة`, and clicking `مهمة` still filters with `aria-pressed`
tracking. No data was modified to run the test.

### Fixed — production `site_url` pointed at localhost

`site_url` was `http://127.0.0.1:3000` **on the hosted project**, pushed there
during SB-016. Every production sign-in email's fallback link — *"اضغط هنا
لتسجيل الدخول مباشرة"* — sent real users to their own machine. Unnoticed
because the app signs in with a six-digit code and never follows that link.

One `config.toml` serves both environments, so the value now comes from the
environment: local reads `127.0.0.1:3000` from a gitignored `.env` (verified
via `GOTRUE_SITE_URL` in the auth container after a restart), production got
`https://wamda-a8k.pages.dev` via an inline override on the push.
`additional_redirect_urls` lists both literally — it is an allow-list.

Found while pushing the email-template rename below: the template diff was
clean on `site_url` *because* remote and local already agreed on the wrong
value.

**`supabase config push` does not prompt.** It was run with stdin closed
expecting a confirmation step; there isn't one. The diff is printed and
applied in the same breath. Every invocation is the change, not a preview —
now warned about in `config.toml` itself.

### Fixed — the sign-in email still said "الدماغ الثاني" (local + hosted)

The rename to **ومضة** never reached `supabase/config.toml` or
`supabase/templates/magic_link.html`, so every sign-in email still carried the
old product name — the first thing a new user sees. Both now say ومضة, and the
template's colours moved from the Forest palette (`#1f2421`, `#e6efe9`,
`#3e6b5c`) to Cool Slate, which the rebrand had also missed.

Proven by sending a real OTP through the restarted local stack and reading
what landed in Mailpit: subject `رمز الدخول إلى ومضة`, body headed ومضة, and
the delivered HTML contains `#334155`/`#e2e8f0` with no Forest hex and no
occurrence of the old name.

**The subject needs a full restart, not a container restart.** It is baked into
the auth container's environment as `GOTRUE_MAILER_SUBJECTS_MAGIC_LINK` when
the CLI creates the container, while the body is served over HTTP with
`GOTRUE_MAILER_TEMPLATE_RELOADING_ENABLED=true` and hot-reloads. So
`docker restart` changes the body and silently leaves the old subject — a
half-applied fix that looks whole. `supabase stop && supabase start` is
required. (Local data survives; only `--no-backup` deletes the volumes. Note
count was 16 before and 16 after.)

**Hosted: applied 2026-08-11** — see the entry above.

### Shipped — second design round: loader, nav icons, notes grid, avatar menu (SB-039…042)

Ported the two new Cool Slate exports, theme only, and drove all four in a
real browser on the local stack signed in as a real user.

- **Loader** (SB-039). The literal `…` on five screens is now a pulsing mark
  with a label and list-shaped skeletons — a card ghost for Notes, a 56px row
  ghost for Tasks. The export's skeleton is a *form*, drawn for the capture
  screen; copying it onto a list would promise a layout the data never takes.
  Verified by delaying the timeline fetch in-page to hold the state open.
- **Nav icons** (SB-040). `add_circle` · `description` · `check_circle`
  redrawn as inline SVG, plus a fully-rounded active pill. Redrawn rather than
  loaded: the export pulls Material Symbols from a CDN and the app ships
  `font-src 'self'`, so the glyphs would have been blocked in production.
- **Notes** (SB-041). One note per row at every width, a
  badge-and-time head row, a 3-line clamped summary, and a horizontally
  scrolling category filter bar. The bar is driven by the app's real seven
  categories with labels from the catalogue — not the export's four hardcoded
  Arabic strings — and only offers a chip for a category actually on screen.
  The accept/dismiss buttons were **kept**; the export drops them, and they are
  a working, owner-tested feature (SB-033).
- **Avatar menu** (SB-042). Sign-out moved out of the header and behind an
  avatar — it was the most destructive control in the app, one stray tap away.
  Escape closes it and returns focus to the trigger; it anchors to the avatar's
  trailing edge in both RTL and LTR. The avatar is inline SVG because the
  export's remote image is blocked by `img-src 'self'`.

Two leftovers from the Cool Slate rebrand fixed on the way past: the tab bar's
shadow and the detail sheet's scrim were both still Forest green. Nothing fails
when a shadow tint is wrong, which is how they survived the palette port.

Also recorded a real measurement trap: with the browser pane hidden the
renderer stops compositing, so CSS transitions freeze mid-flight and
`requestAnimationFrame` never fires. A computed-style read through a hidden
pane reported the wrong tab as active until the transition was neutralised —
the app was correct the whole time. See `docs/00-verification.md`.

### Shipped — SB-016 done: hosted Supabase + Cloudflare Pages, live at wamda-a8k.pages.dev

Migrations, all 8 Edge Functions, the real `ANTHROPIC_API_KEY` secret,
`ALLOWED_ORIGIN` locked to the real PWA origin, and live `pg_cron`
schedules (sweep every 5 min, digest weekly, `ai_jobs` retention daily —
all `active: true`) are running on a real hosted Supabase project, and the
PWA itself is live at https://wamda-a8k.pages.dev. Three real bugs found
and fixed by actually running the deploy, not reading it: (1) the hosted
project's default email provider rejected the custom OTP template — fixed
via Resend as custom SMTP; (2) `_shared/pipeline.ts` sent
`betas`/`fallbacks` unconditionally, which Sonnet 5 rejects (`400`) —
removed both; (3) `_shared/http.ts`'s `json()` used a CORS header frozen
at module load instead of computed fresh per request, which would have
made `ALLOWED_ORIGIN` unreliable — fixed. A real note went capture →
sign-in → enrich → `ready` from the production URL itself, no localhost
involved. See `docs/00-verification.md` "SB-016".

### Decided — switched the enrichment model from Opus 5 to Sonnet 5 (SB-034 revised)

Owner reviewed the SB-034 addendum data and chose Sonnet 5:
83.3% category/priority agreement with Opus 5, self-consistent on the
haircut-retry test that broke Haiku, ~0.6x Opus's per-token cost.
`ENRICHMENT_MODEL` in `_shared/enrichment.ts` changed to `claude-sonnet-5`.
No `PROMPT_VERSION` bump — `note_enrichments` is keyed on
`(note_id, language, prompt_version)`, not `model`, so existing Opus 5
enrichments are untouched; only new enrichments use Sonnet 5. Not yet
re-verified end to end against a live run — that happens as part of SB-016's
hosted deploy.

### Investigated — added Sonnet 5 to the Opus vs Haiku enrichment comparison (SB-034 addendum)

Re-ran SB-034's methodology fresh with all three models in one run (36 real
API calls against the owner's same 12 real notes): Sonnet 5 tracked Opus 5
at 83.3% category/priority agreement and stayed self-consistent on the
haircut-retry test that broke Haiku (task/task/task, matching Opus), at
~0.6x Opus's per-token cost — a real structural saving, not a caching
artifact, since Sonnet's cache minimum (1,024 tokens) clears this prompt
the way Haiku's (4,096) doesn't. No model swap made; this is evidence for
the owner's decision, not a decision.

### Decided — revised the enrichment cost target from < $0.015 to < $0.02

Root-caused the SB-020 finding first: split the 14 real successful `enrich`
calls by cache hit/miss — hits average $0.0094, misses $0.0220, a ~12.5x
rate difference on the cached system prompt (`PRICING.cacheWrite` vs
`cacheRead`, `_shared/pipeline.ts`). Anthropic's cache TTL is 5 minutes, and
this product's own design (capture whenever a thought occurs, ADR-0001)
spreads real notes through the day, so most `enrich` calls land outside any
5-minute window and pay the cache-write price. The old $0.015 target was a
2-note best-case spot-measurement (SB-000f) from calls fired seconds apart.
$0.02 is set at the measured cache-miss price, not a discount off it, so the
current $0.018827 average now reads as under target honestly. No change to
the enrichment model or prompt — Opus 5 stays (SB-034 already tested and
rejected a cheaper model on quality grounds); this is a target correction,
not a quality tradeoff.

### Added — success metrics: capture latency, stuck notes, cost per note (SB-020)

Scoped with the owner first: SQL views checked manually in Studio, no new
page, no digest folding. Capture latency (open → durable) is newly
instrumented client-side — `outbox.ts` times its own IndexedDB write and
sends it on sync; `stuck_notes` and `note_cost`/`cost_summary` are views
over data `ai_jobs`/`notes` already carried. Verified in a real browser
end to end (73 ms captured, landed in Postgres, picked up by the view
immediately) and deliberately broken once (`stuck_notes` missing its
archived-note exclusion, caught before trusting it). Two real findings:
2 notes have been stuck 38.6 hours, and average enrichment cost ($0.0188
over 11 real notes) is above the $0.015 target. Also fixed a real bug
found along the way: `create or replace function` with an added parameter
creates an ambiguous overload instead of replacing the function unless the
old signature is dropped first.

### Added — `failed_ai_jobs`, a queryable view of currently-failing pipeline stages (SB-019)

Scoped with the owner first: a view, not push alerting; `ai_jobs` only, the
functions' `console.log` calls stay free-text. Shows one row per note+stage
whose *latest* attempt is failed — a stage that failed then succeeded on
retry does not appear. Proven wrong on purpose first: a naive version
without the "latest attempt" logic was caught showing a fixed stage as still
broken, before the real view was verified clean. Read against the owner's
real `ai_jobs` data: 15 currently-failing note+stage pairs, all attributable
to known blockers (missing Cohere/ElevenLabs keys).

### Decided — staying on Claude Opus 5 for enrichment, not Haiku 4.5 (SB-034)

An abandoned branch had already swapped the model for a ~5x cost estimate
but never checked output quality and never merged. Measured it for real:
ran the production prompt/schema through both models against the owner's
12 real notes. `suggested_action` agreed only 25% of the time, and Haiku
classified three retries of the *same real event* (a haircut) as
`task`/`event`/`event` — inconsistent with itself, not just with Opus,
which called all three `task` correctly. Cost was 4.26x cheaper for Haiku
as measured (not the ~5x estimated) — Haiku 4.5's prompt-cache minimum
(4,096 tokens, confirmed against Anthropic's docs) is higher than the
system prompt itself (~2,169 tokens), so Haiku never benefits from caching
at all here, while Opus 5 (512-token minimum) does from the second call on.

Per the task's own standing rule — don't switch on price alone when a
wrong category means the user re-files things themselves — `ENRICHMENT_MODEL`
stays `claude-opus-5`. Full comparison: `docs/04-ai-pipeline.md` "Model
choice: Opus 5 vs Haiku 4.5 (SB-034)".

### Fixed — weekly digest silently stored fence-wrapped JSON as prose (SB-018)

The digest's `collect` step (`supabase/functions/digest/index.ts`) asks the
model for JSON but the Batch API has no structured-outputs equivalent to
enforce it. First real run: the model wrapped valid JSON in a ` ```json `
fence, `JSON.parse` threw, and the existing fallback (correctly, by design)
kept the raw text rather than dropping the week — but that meant the fence
and all ended up stored as the digest's single `headline` field.

- Strip a ` ```(json)? ... ``` ` fence before parsing; fall through to the
  old raw-text fallback only if what's left still doesn't parse.
- Re-run for real: a second batch parsed cleanly into
  `{headline, themes, open_loops, wins, suggestion}` from the owner's real
  notes, and the (previously never-exercised) `Digest.tsx` screen rendered
  it correctly in a real signed-in session.

Evidence: `docs/00-verification.md` "SB-018", `docs/04-ai-pipeline.md`
"Stage 6".

### Closed — SB-017 and SB-018 (weekly digest), for real

SB-017 had proven the schedule mechanism but was blocked on
`ANTHROPIC_API_KEY`, which turned out to not actually be missing — it was
sitting in the main checkout's `supabase/functions/.env` (gitignored, so a
`git worktree` never gets a copy) the whole time. Copied it into this
worktree, reloaded the stack, and both tasks closed with real evidence: a
real Anthropic Batch submission from `digest-enqueue` firing on its own
schedule, and a real collected digest a user can actually read. See
`docs/09-status-handoff.md` "Operational gotchas" for the worktree-`.env`
trap, recorded so it doesn't cost time again.

### Added — archive and dismiss now queue while offline (SB-028)

`archiveNote`, `dismissNoteAction`, and `restoreNoteAction` were direct
PostgREST writes that threw when unreachable — honest, but every other
mutation in this app is local-first.

- All three now share `writeNoteField()`: attempt the real write, and on any
  failure — offline, or a network error while nominally online
  (`navigator.onLine` is not trustworthy here either, see the comment in
  `Notes.tsx`) — queue it instead of throwing.
- New IndexedDB store, `noteActions`, keyed `noteId:field` — a later action
  on the same field overwrites an earlier queued one rather than racing it
  on replay (dismiss then undo, both offline, correctly collapses to a
  no-op instead of two conflicting requests).
- `sync()` replays the queue first, on the same reconnect trigger every
  other mutation already uses.
- **No UI code changed.** The existing optimistic update in `Notes.tsx` was
  already gated on the mutation function not throwing; making it not throw
  was the entire fix.

**Proven with the backend genuinely down**, not simulated: stopped the
`kong` container, dismissed a real note — the card updated immediately,
confirmed queued in IndexedDB, confirmed *not* yet on the server. Restarted
`kong`, called `sync()`, confirmed the queue drained and the server row now
carries the exact timestamp queued while offline — not a new one from the
replay. Reloaded the page: durable, not an in-memory illusion.

Evidence: `docs/00-verification.md`, "SB-028".

### Fixed — `vite dev` rendered a blank page under the CSP added for SB-003

Found live while building SB-028: `vite dev` on port 5174 served a page
where `#root` stayed permanently empty, no console error, nothing to
explain it. `@vitejs/plugin-react` injects an **inline** `<script>`
preamble into dev-served HTML for Fast Refresh
(`window.__vite_plugin_react_preamble_installed__`), which the strict
`script-src 'self'` (no `unsafe-inline`) added for SB-003 blocked outright
— silently, since an inline-script CSP block does not always surface as a
`securitypolicyviolation` the way a blocked `connect-src` request reliably
does. Every component module then failed importing with `"@vitejs/plugin-react
can't detect preamble"`, and `main.tsx` never reached `createRoot(...).render(...)`.

Two sources carried the header into dev, only one of which was intentional:
`server.headers` in `vite.config.ts`, and — unnoticed — the CSP meta-tag
plugin, whose `transformIndexHtml` hook runs during `vite dev` too, not only
`vite build`, without an explicit `apply` filter.

Fixed by removing the header from `server.headers` entirely and adding
`apply: "build"` to the meta plugin, so `vite dev` carries no CSP at all.
Correct on reflection, not a workaround: CSP protects the shipped app;
Vite's own dev-time tooling was never part of what ships. `vite preview` and
the built `dist/index.html` — the actual production-representative surfaces
SB-003's original proof rested on — were unaffected throughout; SB-003's
"dev mode re-checked" claim was corrected in place rather than left standing.

Evidence: `docs/00-verification.md`, the SB-003 correction and "SB-028".

### Added — weekly digest schedule, mechanism proven live (SB-017, blocked on a key)

Same gap, same mechanism as SB-001's sweep schedule, applied to `digest`'s
two actions. `20260807000300_digest_schedule.sql` schedules
`digest-enqueue` (Saturdays 03:00 UTC) and `digest-collect` (every 6 hours —
enqueue is weekly, but the Batch API can take up to 24h, so collect keeps
polling), both conditional on two Vault secrets read live at call time.

**Caught before it shipped:** a first draft used `format(...)` to bake the
actual secret values into the stored `cron.job` command text. That would
have put the service-role key in cleartext, readable by anyone who could
`select command from cron.job`, and needed the migration re-run on every key
rotation. Rewritten to match `sweep-worker`'s pattern exactly — a live
lookup subquery in the job body, never a baked-in literal.

**Proven live:** with the secrets set, both jobs were temporarily
fast-forwarded to fire every minute and both fired on their own timer within
the session — `cron.job_run_details` `succeeded` for each, `net._http_response`
confirming the real `digest` function was reached (`500
missing_configuration` — this worktree has no `ANTHROPIC_API_KEY`, so
`requireEnv` throws before either action's logic runs). Restored to the real
cadence, then unscheduled and secrets removed — same reasoning as SB-001,
nothing useful in leaving a keyless job to fail on a timer forever locally.

**Filed `blocked`, not `done`:** the mechanism works, but the task's actual
accept line — a real row in `digest_batches` — needs a real
`messages.batches.create()` call, which needs the key.

Evidence: `docs/00-verification.md`, "SB-017 · Schedule the weekly digest".

### Added — export everything and delete everything (SB-014, SB-015)

The two user-rights endpoints the product spec named from day one and had
never built.

**`GET /export` (SB-014).** Runs entirely under the caller's own client — no
service role, no `user_id` filter to get wrong; RLS is the reason no other
user's data is reachable, not application code remembering to check. Returns
every note the caller owns (including archived, unlike the timeline), with
full `raw_text`, every enrichment, and every tag with its labels. Format
documented in `docs/03-api.md`.

**`POST /delete-account` (SB-015).** Requires `confirm_email` to match the
caller's own authenticated email exactly — the endpoint *is* the
confirmation step, since no settings UI exists yet to put one in front of
it. The deletion itself is one call, `auth.admin.deleteUser()`, which
cascades through every table with a `references auth.users ... on delete
cascade` FK (already true before this change). This task's own code is the
Storage audio cleanup, which no Postgres FK reaches — deleted first, so a
failure there leaves the account, and the ability to retry, intact.

**Proven with real data, not a mock:**

- `/export` called against the real owner's account: `200`, 13 KB, exactly
  their 14 real notes, correctly split 2 archived / 1 completed / 10
  enriched-and-tagged.
- Cross-user isolation for `/export` proven fresh with a disposable test
  user: empty before they had data, exactly their own note after capturing
  one.
- `/delete-account` run through a full cycle on that same disposable user —
  given a real enrichment, tag, tag label, embedding, `ai_jobs` row, and a
  real uploaded audio object first. A wrong `confirm_email` was rejected and
  the account confirmed still present; the correct one deleted it. All 10
  tables checked (`notes` through `storage.objects`, including `auth.users`
  itself) read exactly zero afterward, and a direct `GET` on the deleted
  audio object returned `400` — the bytes are gone, not just the row.
- The real owner's 14 notes, `auth.users` row, and 2 real audio objects were
  confirmed present and untouched before and after.

Evidence: `docs/00-verification.md`, "SB-014/015".

### Added — audio retention actually enforced (SB-009)

`profiles.audio_retention_days` existed since the first migration and
nothing had ever read it — storing a user's voice longer than promised is a
privacy failure, not a cleanup task.

- **`public.notes_audio_expired()`** (migration `20260807000200_audio_retention.sql`)
  finds notes whose audio has outlived their own owner's setting — a
  per-user join, since retention is not a single global cutoff.
- **`sweep` now consumes it**: deletes the object from the `audio` bucket via
  the **Storage API**, then clears `notes.audio_path`. Deliberately not a raw
  SQL delete on `storage.objects` — that removes only the metadata row and
  orphans the bytes, the opposite of the goal. Reuses the existing sweep
  schedule; no new cron or Vault wiring needed.
- The note **survives with its transcript** — only `audio_path` is touched.

**Proven with a real upload and a real delete, not a mock:** uploaded an
actual object to the bucket via the Storage REST API, attached it to a note
backdated 40 days past the 30-day default, restarted the stack, and `POST
/sweep` returned `audio_purged: 1`. Confirmed three ways: the
`storage.objects` row is gone; a direct `GET` on the deleted object returned
`400` — the bytes themselves are gone, not just the catalog row; the note's
`raw_text` and `status` are unchanged. A second `sweep` call returned
`audio_purged: 0` (idempotent). A control note captured *today* with real
audio survived two sweep passes untouched — the boundary holds both ways.

Evidence: `docs/00-verification.md`, "SB-009 · Enforce audio retention".

### Added — `ai_jobs` retention (SB-004)

`ai_jobs` takes a row per stage per note per attempt and grew without limit.
`public.purge_old_ai_jobs(p_days default 90)` (migration
`20260807000100_ai_jobs_retention.sql`) deletes rows older than the window
and returns the count removed; `pg_cron` calls it daily at 03:00 UTC. No
Vault secrets needed — unlike the sweep/digest schedules this never leaves
Postgres, so it schedules unconditionally. Window recorded in
`docs/02-database-schema.md`'s new **Retention** section.

Proven live in `verify.sql`: a 120-day-old row and a 10-day-old row inserted,
the function called, the old one confirmed gone and the recent one confirmed
to survive. Confirmed on the running local stack too — `cron.job` shows it
scheduled and active, and the owner's 57 real `ai_jobs` rows (oldest from
2026-08-02) were untouched, correctly, since none are near 90 days yet. Left
scheduled — no reason to turn it off, unlike SB-001's sweep.

Evidence: `docs/00-verification.md`, "SB-004 · `ai_jobs` retention".

### Added — `ALLOWED_ORIGIN` now actually gates the preflight (SB-010)

Before, `ALLOWED_ORIGIN` only decorated the CORS header value — every
`OPTIONS` preflight still got a `204` no matter who asked, leaving
enforcement entirely to the calling browser honouring a mismatched
`Access-Control-Allow-Origin`. Now `preflight()` in `_shared/http.ts` rejects
a foreign or missing `Origin` at `403`, before any header naming the real
origin is ever sent back. Unset (every environment today) stays permissive.

**The first `deno test` in this project** (`_shared/http.test.ts`, 5 cases,
no framework import so it needs no network access) — proven the same way
`check-rtl.mjs` was proven: the old, unguarded code was swapped back in and
3 of 5 tests correctly failed, then the fix restored and all 5 passed. Wired
into CI alongside `deno check`. Also confirmed live against the real local
Edge Runtime after a full restart.

Evidence: `docs/00-verification.md`, "SB-010 · Pin `ALLOWED_ORIGIN`".

### Added — strict Content-Security-Policy (SB-003)

Load-bearing, not hardening: `supabase-js` keeps the session in
`localStorage`, so a single XSS is a full session compromise — CSP is the
control actually protecting it, per `docs/08-security.md`.

- **One policy, built once** in `web/vite.config.ts` from `VITE_SUPABASE_URL`,
  applied to `vite dev`, `vite preview`, and injected as a `<meta>` tag into
  the built HTML, so the three can never drift apart. No `unsafe-inline`, no
  `unsafe-eval`, no wildcard: `default-src 'self'`; `connect-src` adds only
  the Supabase origin; `object-src 'none'`; `base-uri`/`form-action 'self'`.
- **Removed the app's only 4 inline styles** (`Auth.tsx`, `Capture.tsx`) to
  actually reach zero `unsafe-inline` — moved to CSS classes carrying the
  exact same values, not a design change.
- **`securitypolicyviolation` listener** in `main.tsx` — console-visible
  reporting, since a `<meta>` CSP cannot carry `report-to`.

**Proven, not just configured:** header confirmed byte-for-byte via `curl -I`
on both `vite dev` and a real `vite preview` build. A genuine cross-origin
auth call (`POST .../auth/v1/otp`, different origin than the page) succeeded
under `connect-src`. Then, matching how `check-rtl.mjs` was proven — a
deliberate violation: `fetch("https://example.com/")` was blocked, and the
violation listener caught it with `disposition: "enforce"`, confirming this
blocks rather than merely reports. Dev mode (HMR, React Fast Refresh)
re-checked separately under the same header — nothing needed relaxing.

**Honest gap:** `frame-ancestors` and `report-to` cannot live in a `<meta>`
tag at all (spec limitation) — the served header carries `frame-ancestors
'self'`, the built HTML's fallback does not. Whatever host SB-016 deploys to
must set both at its own header layer.

Evidence: `docs/00-verification.md`, "SB-003 · Strict CSP".

### Added — per-user rate limit on `/enrich` and `/transcribe` (SB-002)

Both endpoints called paid vendor APIs with no bound: a runaway client loop
was a runaway bill. Closed with no new infrastructure — `ai_jobs` already
records every attempt, so it is the counter.

- **`public.rate_limit_hit(user_id, stage, limit, window_minutes)`**
  (migration `20260806000100_rate_limit.sql`) — a single SQL function, the
  same "one place, provable live" pattern as `notes_missing_embeddings`.
  Counts a user's `ai_jobs` rows for a stage in the trailing window.
  Pipeline-internal, not granted to `authenticated`.
- **`supabase/functions/_shared/rateLimit.ts`** — `enforceRateLimit()` calls
  it after note ownership is verified and before the pipeline runs. On a hit:
  `HttpError(429, "rate_limited")`, plus its own `ai_jobs` row so the
  rejection is itself observable. On a check failure: fails **open** — a
  broken telemetry read must not itself block a legitimate call, the same
  reasoning `recordJob` already uses.
- **Threshold: 60 calls / 15 minutes, per user, per stage.** Sized so the
  client's own sequential outbox replay (up to ~50 notes after a long offline
  stretch, SB-024) clears it comfortably, while a genuine runaway loop still
  trips it well short of real cost.
- **Wired into both endpoints** — `enrich/index.ts` and `transcribe/index.ts`
  — identically, right before `runEnrichment`/`runTranscription`.

**Proven, not just written:**

- `verify.sql` (live Postgres): trips exactly at the Nth call and not before;
  counters are scoped per stage, not shared across a user's stages; calls
  outside the window don't count.
- **61 real sequential `POST /functions/v1/enrich` calls** against the running
  local stack, under a locally-minted JWT for the real owner account (no
  client session exists in this worktree). Calls 1–60 reached the vendor path
  and failed on the missing key (`500 missing_configuration` — proof they got
  that far); call 61 was rejected by the gate itself, before `runEnrichment`
  was called (`429 rate_limited`). `ai_jobs` matched exactly: 60 + 1. The
  note's own status was untouched throughout. Test rows deleted afterward.
- **Not proven:** behavior under real concurrency (all 61 calls were
  sequential) or real vendor latency (every call here failed fast). Recorded
  honestly as a gap, not silently assumed away.

Evidence: `docs/00-verification.md`, "SB-002 · Per-user rate limit".

### Verified — the sweep schedule recovered a stranded note on its own timer (SB-001)

The claim every earlier sweep note deferred — *a `pg_cron` job fires by itself
and rescues a note with no client open* — now has evidence, not just a
mechanism. Nothing in the code changed; the migration was already on `main`.
What ran, on the local stack (2026-08-06):

- Set the two Vault secrets the migration reads at call time — the sweep URL
  pointed at kong via `host.docker.internal:54421`, and the local service-role
  key — then re-ran the `do` block of `20260801000800_sweep_schedule.sql`. It
  took the scheduled branch and registered `sweep-worker` (`*/5 * * * *`).
- A note stranded in `enriching` with a 15-minute-old `updated_at` was returned
  to `queued` **by the cron's own timer** — no browser, no hand-fired command.
  Proof from three angles: `cron.job_run_details` runid 3 `succeeded` at
  18:35:00 UTC; `net._http_response` `200 {"unstuck":1,...}`; the note's status
  and `updated_at` flipped at that same instant.
- **What did not run:** the retry pass that follows the unstick tried to enrich
  the two genuinely-stranded `queued` notes and failed with
  `missing_configuration` — this environment has no vendor keys — so they
  returned to `queued`, not `failed`. Only the *unstick* arm is proven live;
  enrich/embed still wait on SB-005/SB-007, and a hosted run on SB-016.
- Left inert afterward on purpose: `sweep-worker` unscheduled and both secrets
  deleted, so a keyless `*/5` does not drive real notes to the 5-attempt
  `failed` cap. `cron.job` and `vault.secrets` are empty again.
- **Operational note:** the local stack had last been started from a since-
  deleted worktree, so kong could not mount its email template and stayed down
  (exit 127). A `supabase stop && supabase start` from a live checkout rebuilt
  the containers with valid mounts; the database volume (14 real notes) was
  untouched. Same class of breakage recorded before under the owner's test
  session.

Evidence: `docs/00-verification.md`, "SB-001 · A note recovered by the schedule".

### Fixed — a captured note that fails enrichment no longer vanishes (SB-032), and capture confirms by showing the note again

Owner feedback the moment the redesign hit his own stack: he added two notes,
they "weren't added", and the save gave no sign it worked.

- **The notes *were* saved** — synced to the server — but their enrichment
  failed (`ai_jobs`: `stage=enrich, error_code=missing_configuration`, no
  `ANTHROPIC_API_KEY` in this environment), so they stalled at `status=queued`.
  The timeline only returned `ready` notes, so they were invisible in both the
  list and the outbox: exactly SB-032.
- **Fix (SB-032):** `functions/notes` timeline now returns every non-archived
  note, not just `ready`. A note with no enrichment renders as a processing
  card; a `failed` one says so honestly (`statusFailed`) rather than claiming to
  still be analysing. Verified: two stranded notes reappeared as "جارٍ التحليل…".
- **Reverted the SB-037 capture change.** Dropping the hand-off to the notes tab
  for an in-place "تم الحفظ" read as *failure* to the owner. Capture hands off to
  the notes tab again — with SB-032, the just-captured note is right there at the
  top of the list, which is the strongest confirmation there is. The in-place
  toast and its unused `captureSaved` string / `.saved-status` style were removed.
- **Note for operators:** enrichment cannot run without
  `supabase/functions/.env` carrying `ANTHROPIC_API_KEY`; until then every new
  note shows as "processing". That is now visible rather than silent.

### Added — the Tasks screen, note detail, and answered-suggestion feedback (SB-036, SB-037, SB-038, SB-033, SB-021, SB-023)

Completes the redesign's behavioural surfaces, on top of the theme (SB-031a).

- **Tasks screen (SB-036)** — a fifth tab, `web/src/features/Tasks.tsx`. A
  *filter over notes*, not a container (ADR-0004): notes whose enrichment reads
  `category = 'task'`, grouped by `action_due_at` into اليوم / هذا الأسبوع /
  لاحقًا, overdue folding into today. No new column and no new endpoint — it
  reuses the timeline. Priority rail per row (`urgent`→`--danger`,
  `high`→`--secondary` #56642b, `low`→`--border`, `normal`→none). Open-count per
  group uses a new `taskCount` plural; **verified on real data rendering the
  `one`, `two`, and `few` Arabic forms** (1, 2, 3 tasks).
- **`completed_at` (SB-038)** — migration `20260804000100`; a task can be ticked
  done. Distinct from `archived_at` (which is "gone for good"). Completion
  writes optimistically and **persists across reload** (verified).
- **Column-scoped update grant (SB-023)** — migration `20260804000200` revokes
  the blanket `update` on `notes` and re-grants only
  `(archived_at, action_dismissed_at, completed_at, updated_at)`. An
  authenticated client can no longer set `status`, rewrite `raw_text`, or forge
  `client_created_at`. Asserted in `verify.sql` (**PASS**).
- **Note detail (SB-037 / SB-021)** — `web/src/features/NoteDetail.tsx`. Tapping
  a task row or a note card opens the source note: the exact `raw_text`
  captured, its date, and the AI's read side by side. The timeline still omits
  `raw_text`; this is a single-row PostgREST read under RLS.
- **Answered-suggestion feedback (SB-033)** — accepting or dismissing a
  suggestion now shows a visible "تمّت / تم التجاهل" resolved state with an undo,
  instead of two links silently vanishing. `restoreNoteAction` clears the
  timestamp. Verified: click → resolved line appears → undo restores the chips.
- **Capture confirms in place (SB-037)** — the save no longer hands off to the
  notes tab; capture stays put and shows "تم الحفظ ✓", so the next thought goes
  straight in. Verified: app stays on the capture tab, textarea clears.

### Added — self-hosted fonts, and a CDN dependency removed (SB-011)

- The app now bundles **Public Sans** (Latin) and **Noto Sans Arabic** (Arabic),
  self-hosted woff2 in `web/public/fonts/`, split by `unicode-range` so each
  glyph picks the right face. Both are variable (weight 400–700, one file each);
  ~189 KB total, precached by the service worker.
- **Removed the Google Fonts `<link>`** from `index.html` that pulled IBM Plex
  Sans Arabic over a CDN — a network dependency that failed the instant the user
  was offline, in an offline-first PWA. Verified: no request to `fonts.gstatic`
  / `fonts.googleapis`, and Arabic renders in Noto (measured, not assumed).
- Retired the unused `amiri-*.woff2` that were sitting inert on disk; the
  redesign's face is Public Sans, not Amiri.

Verified end to end in a browser against the live local stack: `npm run verify`
(typecheck + RTL guard + 22 tests + build) and `verify.sql` (**ALL SCHEMA CHECKS
PASSED**, including the new grant + `completed_at` assertions). Tasks grouping,
completion + reload persistence, note-detail raw text, resolved state + undo,
in-place save, RTL↔LTR rail mirroring, and dark mode all driven and read back
via the browser tools.

### Added — the Stitch design export, and its theme (SB-031a)

- `docs/design/` carries three screens exported from Google Stitch (Capture,
  Notes, Tasks). The three `DESIGN.md` files are byte-identical, so the theme
  is unambiguous. `docs/design/README.md` records the rule we settled on:
  **theme only** — where the export contradicts behaviour that is already built
  and tested, the built behaviour wins.
- `web/src/styles/global.css` now carries the "Forest Edition" palette, the
  design's type scale and spacing scale, and its squarer radii (16px → 8px).
  PWA `theme_color` and `<meta name="theme-color">` follow.
- New tokens `--border`, `--surface-sunken`, `--on-accent`, `--on-danger`,
  `--danger-ink`, and the design's `--stack-*` / `--gutter` scale.

### Changed — what we did not take from the design

The export costs one tap per capture (it replaces the autofocused textarea with
a button), deletes the accept/dismiss buttons from note cards, ships no dark
palette, names three fonts that carry no Arabic glyphs, and specifies
line-heights between 1.33 and 1.5 that clip Arabic diacritics. None of that was
adopted. Its `rtl:flex-row-reverse` double-reverses an already-mirrored flex row
— a bug visible in its own `screen.png` — and its search field is written in
physical properties that break under `dir=ltr`.

Verified: typecheck, RTL guard, 21/21 tests, build, and the capture screen
driven in a browser at 375×812 in **both** colour schemes, with every colour
read back from `getComputedStyle`.

Two bugs this caught, both introduced by the port and both fixed before commit:
a `*/` inside a comment silently truncated the stylesheet (bundle 7.09 → 6.75
KB once fixed), and `color: #fff` hardcoded on `.btn` made every filled button
**1.70:1** under the new dark palette, where `--accent` inverts to a light sage.
Measured again in the live page after the fix: **10.56:1**.

**Not verified:** Chromium only, 375×812 only. The notes and tasks screens have
not been built, so nothing here shows the theme on a card-dense screen.

### Added — note actions and capture feedback (PR #3, open)

- `notes.action_dismissed_at` (migration `20260802000100_note_action_state.sql`)
  records that the user responded to a suggested-action chip, keeping
  `note_enrichments` read-only to the client.
- `archiveNote` / `dismissNoteAction` in `web/src/data/api.ts`; the chips in
  `Notes.tsx` now do something, with a per-card busy and error state.
- `Capture.tsx` shows a "جارٍ الحفظ…" state and locks the input while saving;
  `App.tsx` hands off to the notes tab afterwards.

Verified: typecheck, 21/21 tests, RTL guard, and the save → lock → redirect flow
driven in a browser in unconfigured mode. **Not verified:** the migration has
been applied nowhere, so archive and dismiss have never run against a real
database (SB-029).

### Fixed — capture latency, and the reason it was traded away (SB-024, SB-025)

- Capture releases on the IndexedDB write again; `sync()` runs behind it,
  unawaited. PR #3 had made it await a full outbox drain — **measured at
  6 640 ms per note** against the live local stack, so a 21-note backlog would
  have locked the composer for about two minutes.
- The notes timeline now renders unsynced outbox rows beside server rows,
  deduped by `client_id`. This is what made the awaited sync unnecessary, and
  it fixes a worse case on its own: an offline user saw an empty list while
  their notes sat safely on the device.
- `sync()` emits `sb:synced`, so a local placeholder becomes its enriched card
  without a manual refresh.
- `readOnly` instead of `disabled` on the textarea — a disabled field loses
  focus, which closes the keyboard on a phone.
- A failed local write keeps the text and shows an error instead of clearing
  the field silently.

Measured after the fix: **95 ms** from Save to the note on screen with 8 notes
still queued. Verified offline, online, and across a reload; archive confirmed
persisting server-side; 42 enrichments succeeded beside 42 failed embeddings
with every note still reaching `ready`.

### Added — project documentation and agent handoff

- `CLAUDE.md` — repository guide for agents: read order, the five rules, the
  traps that have cost real time.
- `docs/10-product-spec.md` — problem, principles in priority order, journeys,
  scope, success metrics (none instrumented yet), product risks.
- `docs/11-features.md` — full feature inventory, 74 entries, each marked
  `working` / `partial` / `built, unrun` / `not built`.
- `docs/12-roadmap.md` — milestones M0–M7, each with an observable exit
  criterion.
- `docs/13-tasks.md` — the backlog: SB-001…SB-022, with acceptance criteria and
  a starting file each.
- `docs/14-testing.md` — the four test layers, and what is deliberately not
  automated.
- `docs/15-runbook.md` — local stack, deploy steps, and the failures that have
  actually happened here.
- `docs/16-glossary.md` — domain terms, Arabic normalization terms, and the
  real enum keys with their Arabic labels.
- `docs/adr/` — seven decision records written retroactively from the design
  docs: local-first capture, language as a parameter, Supabase + RLS, flat
  notes, hybrid search, PWA over native, stage isolation.
- `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`.
- `.github/workflows/ci.yml` — web verify, `deno check`, and `verify.sql`
  against a real Postgres. All three jobs green on a real runner; the 12 schema
  assertions reproduced there, ending in `ALL SCHEMA CHECKS PASSED`.

### Fixed — what CI caught on its first run

- **`npm:@anthropic-ai/sdk` was unpinned.** The runner resolved 0.115.0, where
  the usage counters are `number | null`, and `deno check` failed on
  `pipeline.ts:324` — code that passes locally. Pinned to `0.115.0`, and
  `EnrichOutput.usage` widened to match the SDK; `costUsd` and both `ai_jobs`
  writes already treated those fields as nullable, so this declaration was the
  odd one out. No behaviour change: nothing outside `pipeline.ts` reads it.
- **The CI workflow had two faults of its own.** `version: latest` for the
  Supabase CLI resolves through an unauthenticated GitHub API call and was
  rate-limited; the `if: always()` stop step then ran a CLI that was never
  installed. CLI pinned to 2.109.1, stop step made tolerant.
- `.github/` PR and issue templates.
- `.claude/agents/second-brain-builder.md` and `second-brain-verifier.md` — the
  continuation agents.

Documentation only; no application behaviour changed. The `docs/16-glossary.md`
enum tables were corrected against
`supabase/migrations/20260801000200_enums_and_tables.sql` and
`web/src/i18n/ar.ts` after an initial draft got them wrong.

### Added — a schedule for the sweep worker

- `supabase/migrations/20260801000800_sweep_schedule.sql` — a `pg_cron` job
  that POSTs to the deployed `sweep` function every 5 minutes through
  `pg_net`. The function URL and service role key are read from **Vault at
  call time**, never embedded in the committed file; with either secret
  absent the migration raises a `NOTICE` and leaves the job unscheduled
  rather than failing the deploy. `cron.schedule` replaces by name, so it is
  re-runnable once the secrets exist.

Verified in CI: the migration applies to a fresh Postgres, logs the
`sweep-worker cron job NOT scheduled` notice, and the run still ends in
`ALL SCHEMA CHECKS PASSED` — the safe path reproduced on a machine that never
had secrets.

**Not verified: sweeping.** No cron job has ever fired and no note has ever
been recovered with no client open. That needs the two Vault secrets in an
environment that should really sweep (SB-001).

### Added — sweep worker

- `supabase/functions/sweep` — unsticks notes stranded in
  `transcribing`/`enriching`, retries stale `queued` notes, and backfills
  `note_embeddings` for `ready` notes whose embedding stage degraded, via
  `notes_missing_embeddings()` (migration `20260801000700_sweep.sql`).
- Retries capped at 5 failed attempts per (note, stage), read from `ai_jobs`;
  past the cap the note is marked `failed` rather than retried forever.
- Pipeline logic shared by `enrich`, `transcribe`, and `sweep` moved into
  `_shared/pipeline.ts` — one copy, not two.

Verified locally end to end against a fresh `supabase db reset`: stuck-note
unstick, queued retry with grace period, retry-cap-to-`failed`, embedding
backfill. Enrichment and embedding calls themselves only exercised the failure
path — no vendor keys in that worktree.

**Still open:** nothing schedules it. No `pg_cron` job exists in any migration
(SB-001); the digest has the same gap.

### Added — first working system

- Postgres schema with Arabic normalization, generated search vectors, RLS on
  every table, and hybrid-search RPCs. 12 assertions pass against a live
  database.
- Five Edge Functions: `notes`, `transcribe`, `enrich`, `search`, `digest`.
  Type-checked against the real Anthropic SDK typings.
- React 19 + Vite PWA: Arabic RTL, offline capture to IndexedDB, outbox replay,
  i18n with correct Arabic plurals. 21 tests, RTL guard, 124 KB gzipped build.
- Email OTP auth with an Arabic RTL template — verified end to end through a
  local mail catcher.
- AI enrichment **run for real** on Claude Opus 5: two Arabic notes reached
  `ready` with correct categories, priorities, tags, and a resolved relative
  date ("الخميس" → the correct upcoming Thursday in `Asia/Dubai`).
- Prompt caching **measured** at ~2169 cached tokens per call; cost
  $0.008–0.011 per note against a $0.015 estimate.

### Fixed — seven bugs found by running things

Missing table grants · PostgREST type inference through embedded relations ·
`Messages` type requiring equal *text* across catalogues · dual Vite type
identities · notes stranded in a non-terminal state on enrichment failure ·
`sync()` burning retry attempts while signed out · an optional stage treated as
fatal, discarding a paid-for enrichment. Details in
`docs/00-verification.md`.

### Not done

Nothing requiring `COHERE_API_KEY` or `ELEVENLABS_API_KEY` has ever run: no
embeddings, no semantic search, no note relations, no transcription, no
cross-lingual retrieval. The weekly digest has never executed. Never deployed.
