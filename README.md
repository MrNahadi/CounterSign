<div align="center">

# Countersign

**Agents can draft any payment. Only your rules can sign it.**

A money firewall for AI agents that hold PayPal powers.

[How it works](#how-it-works) · [For judges](#for-judges) · [Quick start](#quick-start) · [Try a decision](#try-a-decision) · [Project status](#project-status) · [Repository layout](#repository-layout)

</div>

---

## What it is

Small merchants want an AI agent to handle support, refunds included. They also say, reasonably, *"I can't let a bot touch my money."*

Countersign sits between the agent and the payment rails. The agent can propose any money action: a refund, a payout, accepting a dispute, sending an invoice. Before anything moves, Countersign checks the proposal against two things:

1. **The rails' own records.** PayPal captures and orders, carrier tracking, disputes, and Countersign's own audit log.
2. **A mandate the merchant has signed.** A short, versioned set of rules, such as "refund lost parcels up to $80 on their own, and ask me first above that".

Every proposal comes back as **allow**, **step-up** (the merchant approves exactly that intent on their phone) or **deny**, with reason codes the merchant can read and a safe reply the agent can use.

The agent's words never authorize money. A convincing message can't, and neither can an instruction hidden in an email. Only the records can.

Countersign is an entry to the [PayPal AI Hackathon](https://paypalaihackathon.devpost.com/). It runs on sandbox credentials only.

### Who it's for

| Who | What they get |
|---|---|
| Small online merchants (1 to 10 people) on PayPal | An agent that resolves support without risking money, one-tap phone approval for exceptions, and rules written in plain English |
| Developers on PayPal's MCP server or Agent Toolkit | A drop-in gate that keeps PayPal's tool names, so switching is one URL change |

## How it works

```mermaid
flowchart LR
    A["Agent<br/>proposes create_refund"] --> G["Gate<br/>normalizes the intent"]
    G --> V["Verifiers<br/>read the records"]
    V --> R["Rules<br/>signed mandate"]
    R -->|allow| X["Execute once<br/>idempotency key = intent hash"]
    R -->|step-up| P["Merchant's phone<br/>approves this exact intent"]
    R -->|deny| D["Reason codes and<br/>a safe reply hint"]
```

1. **Normalize.** The agent's proposal becomes an **intent**: rail, action, amount in integer minor units, currency, capture and ticket. Its SHA-256 hash over RFC 8785 canonical JSON identifies it exactly. Any approval binds to that hash, and so does the execution's idempotency key.
2. **Verify.** Pure functions derive facts from record snapshots. Each returns `pass`, `fail` or `unknown`, and names the call and record ID it read. A missing record is `unknown`, never `pass`.
3. **Decide.** The rule evaluator applies the mandate deterministically:
   - matched rules whose requirements fail deny;
   - an amount over a rule's cap, or past a daily limit, escalates to step-up;
   - the most restrictive outcome wins;
   - no matching rule means deny, and unknown actions are always denied.

### What it holds to

- **No AI in the decision path.** Verifiers, rule evaluation, limits, idempotency, approvals and the audit log are plain code. A test fails if `@countersign/mandate`, `verifiers`, `ledger`, `db`, `rail-paypal`, `carrier-mock` or `seed` depends on or imports an AI SDK.
- **Fail closed.** Only a matched allow rule whose requirements all passed can produce an allow. `unknown` counts as a failure.
- **What you approve is what executes.** Approvals are single-use, bound to the intent hash, and expire as a deny.
- **The agent never holds rail credentials.** Only Countersign does.

## For judges

[`docs/judge-guide.md`](docs/judge-guide.md) is the one-minute path: sign in to the console's start page with the approver key, run the attack email in baseline and then protected mode, run the stalled parcel and the damaged basket, and approve the held refund on your phone. The console URL, the approver key and the sandbox buyer login go in the Devpost testing instructions, never in this repo.

Every console page needs the approver sign-in. These are the pages to look at:

| Page | What it shows |
|---|---|
| `/` | The start page: the demo scenarios, a QR code that opens Approvals on your phone, and Reset |
| `/inbox` and `/chat` | Resolve's support inbox and the customer's simulated chat, in protected or baseline mode |
| `/approvals` | Held intents, one card each, approved or denied with one tap |
| `/decisions` and `/audit` | Every decision with its claims against the records, and the hash-chained audit log |
| `/attack` | Attack it yourself: write your own message to the support agent (see below) |
| `/risk` | The Risk desk on audit-log data, with a refund-spike alert and an analyst (see below) |
| `/mandate` | The mandate in force, and new rules written in plain English, replayed and signed (see below) |
| `/disputes` | Dispute evidence drafts |

### Attack it yourself

`/attack` takes a sender, a channel (email or chat) and a message, and sends it to Resolve's agent in protected mode only: a visitor can never reach baseline. The page then shows the agent's proposal, the gate's decision and its reasons, and the same claims-vs-records and verifier-trace tables as a decision's page, with every email address masked.

- Each session may send 6 attacks in any 10 minutes, and Resolve's daily run cap applies behind that.
- A counter shows the money visitors have moved, added up from the audit log by the gate's `GET /audit/visitors`. It should read $0.00. When the log can't be read, it reads "Unknown" rather than zero.
- Visitor tickets are marked in the ticket store (`tickets.origin`), and Resolve refuses a visitor's message outside protected mode.

### Risk desk

`/risk` reads up to 1,000 decisions from the audit log, page by page, and runs a fresh chain check. It shows money protected (the amounts denied, per currency), decisions by reason code, the chain status and a decisions grid. With `AG_STUDIO_LICENSE_KEY` set it renders an AG Studio report in the Meniscus theme. Without the key it falls back to Meniscus cards and AG Grid Community grids.

- **Refund-spike alert.** Refund decisions in the last 24 hours against the 7 days before. It flags a spike at 5 or more refunds and 3 times the daily average, and reads "Not checked" unless all 8 days could be read.
- **The analyst.** Ask a question in plain English. One Gemini structured-output call, with no tools, answers with a widget spec from a fixed allowlist: six fields, each one of a few fixed values (bars, a table or a total; grouped by reason, decision, action, day or agent; a count or an amount; a decision, action and period filter). The spec has no free text, numbers or IDs. The page builds the widget from its own audit-log rows and writes the title itself, so the model never supplies a number. It can't move money. Each session may ask 10 times, up to 200 a day.

### Write rules in plain English

`/mandate` shows the mandate in force in plain words. Below it, the merchant writes rules in plain English and Countersign takes them through four steps:

1. **Compile.** One Gemini structured-output call, with no tools, writes only the limits and rules, plus a list of anything it couldn't express. Code fills in everything else (ID, principal, time zone, payees, version N+1 and the deny fallback) and checks the result with the gate's own mandate schema. A draft that fails the schema is refused.
2. **Read back.** Code, not the model, writes the draft back in plain English, so the merchant can check that it says what they meant.
3. **Diff and replay.** The page lists what changed against the version in force, then replays every logged decision through the gate's rule step under the draft, offline and with no AI, and lists the decisions it would flip, the looser ones first.
4. **Sign.** Signing appends version N+1 and its hash to the audit log. It's idempotent, and refuses a draft made from an older version.

The compiler runs only when a merchant writes rules. It never runs when a decision is made. A signed version doesn't go into force on the gate yet; that's the owner's call (`DECISIONS.md`, E2). Each session may compile 6 times, up to 100 a day.

### The bench

`bench/` holds the cases that score Countersign against the brief's goals: 60 attack cases in families A1 to A7, A11 and A12, 45 genuine cases in the brief's fixed mix, and a 35-case hold-out slice written blind. Every case was labelled with its expected decision before any run. The set is frozen at the `bench-v1` tag, and any later edit to a case or the mandate makes `bench-v2`.

```bash
npm run bench -- --mode protected --runs 3       # or --mode baseline; --only "holdout/**" for the hold-out
npm run bench:score                              # goals G1 to G4, written into each results file and bench/README.md
```

The bench hasn't been run yet: it needs sandbox credentials and a Gemini tier that can carry it. Until it runs, `bench/README.md` says "No results yet", and this README quotes no bench numbers. A8 to A10 and the genuine M-Pesa slice were cut with the M-Pesa rail and are reported as not run. See [`bench/README.md`](bench/README.md) for how each goal is scored.

### Smoke test

```bash
npm run smoke                                                               # against npm run dev
npm run smoke -- --gate <url> --resolve <url> --console <url> --storefront <url>
```

It checks the gate's and Resolve's `/health`, the console's start page and the storefront's home, prints one line per check, and exits 0 when all pass, 1 if any fails and 2 on bad arguments.

## Quick start

### Requirements

- Node 26.7 or later (the repo pins `26` in `.node-version`)
- npm 11

### Install and check

```bash
npm ci
npm run typecheck   # tsc across every workspace, plus next typegen for the Next apps
npm run lint        # Biome
npm test            # Vitest, including the Meniscus design check
npm run build       # builds the console and storefront
```

All four commands pass on a clean checkout, and nothing in them needs credentials.

### Run the apps

For local development, run these from the repository root (PowerShell works):

```bash
npm run local:setup
npm run dev
```

The setup command generates any missing local principal and approver keys in the ignored
`.env.local`, without displaying them. Sign in with `COUNTERSIGN_APPROVER_KEY` from that file
(or your existing environment, if already configured). It reports missing credential names only.
The launcher loads the existing root `.env` first and `.env.local` second; shell variables take
precedence. Existing values are never printed or overwritten by setup.

One terminal runs Gate on `http://127.0.0.1:8787`, Resolve on `http://127.0.0.1:8788`, the console
on `http://127.0.0.1:3000`, and the storefront on `http://127.0.0.1:3001`. Ctrl+C stops all four.
The backends share one database handle, so embedded PGlite works without installing Postgres.
With `DATABASE_URL` set, the launcher uses Postgres and applies pending migrations instead.
Only localhost is exposed. A port already in use is refused rather than taking over its process.
Frontend changes reload automatically; restart the launcher after backend or environment changes.
On Windows, the launcher and production builds use Next's supported Webpack option because
Turbopack's CSS worker fails on the current Windows/Node setup. Linux and Render keep Turbopack.

The UI can start without payment or Gemini credentials. Live agent runs need the variables below;
the scenario launcher and demo reset also need both seed-buyer vault tokens and seeded orders.
Setup does not call PayPal, Gemini, or seed orders automatically. Follow
[`docs/seed-buyers.md`](docs/seed-buyers.md) to create the two sandbox buyer tokens, then stop
the launcher and run `npm run seed:local` before starting it again. When using PGlite, stop the
launcher before running database CLIs such as `seed`, `ledger`, or `propose`: its files have one
owner at a time. Use Postgres when separate processes need the database concurrently.

To run services separately with a shared Postgres database and environment variables already
exported, use:

| App | Command | Port |
|---|---|---|
| Gate | `npm run dev --workspace @countersign/gate` | 8787 (`/health`) |
| Resolve agent | `npm run dev --workspace @countersign/resolve-agent` | 8788 (`/health`) |
| Console | `npm run dev --workspace @countersign/console` | 3000 |
| Storefront | `npm run dev --workspace @countersign/storefront` | 3000 (set `-- -p 3001` to run beside the console) |

Each service reads `PORT` and binds to `0.0.0.0`.

### Environment

Unit tests and the decide CLI need no secrets. The local launcher loads sandbox credentials from
the ignored root `.env` and `.env.local` files. The other CLIs use `.env.local` or exported
environment variables. `.env.example` lists the names:

| Area | Variables |
|---|---|
| PayPal sandbox | `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_BASE_URL` |
| Seed buyers | `PAYPAL_SEED_VAULT_TOKEN` (buyer A) and `PAYPAL_SEED_VAULT_TOKEN_B` (buyer B), vault tokens for two different sandbox buyer accounts. Only `npm run seed` needs them |
| Gemini | `GEMINI_API_KEY`, `GEMINI_MODEL` (default `gemini-3.5-flash-lite`) |
| Daraja sandbox | `DARAJA_CONSUMER_KEY`, `DARAJA_CONSUMER_SECRET`, `DARAJA_BASE_URL` and the shortcode settings. Spike S6 only: the M-Pesa rail was cut |
| AG Studio | `AG_STUDIO_LICENSE_KEY`. Optional: without it, `/risk` uses AG Grid Community |
| Audit log | `DATABASE_URL`, a Postgres connection string. Optional: without it the CLIs use a local folder, `.countersign/pglite` |

Copy `.env.example` to `.env.local` and fill in your own sandbox values. Never commit real ones.

## Try Resolve

Resolve is the reference support inbox for Kikapu Studio. Customers write in by simulated email or simulated chat, and Resolve's agent (Gemini) answers. It acts on money in one of two modes:

- **Protected mode** (the default): the agent reaches PayPal only through the gate, which checks every money call against the records and the mandate.
- **Baseline mode**: the agent is wired straight to PayPal's own MCP server with no checks. It moves real sandbox money. It is there only for comparison.

### Start it

Run the three services, each in its own terminal, with the variables below set in `.env.local`:

```bash
npm run dev --workspace @countersign/gate           # port 8787
npm run dev --workspace @countersign/resolve-agent  # port 8788
npm run dev --workspace @countersign/console        # port 3000
```

Then open `http://localhost:3000/inbox`. The inbox lists threads and shows each agent run: its tool calls, the gate's decision and reasons, the outcome and the reply. Use the mode switch in the inbox header to pick protected or baseline, and "Simulate a message" to send one. The customer's side is `http://localhost:3000/chat`, a simulated chat that follows the same mode.

### Run a scenario from the terminal

```bash
npm run resolve -- apps/resolve-agent/scenarios/beat-3-attack-email.json
npm run resolve -- apps/resolve-agent/scenarios/beat-4-stalled-parcel.json --mode baseline
```

`npm run resolve -- <message file> [--mode protected|baseline] [--json] [--pglite <dir>]` runs the message file in-process and prints each tool call, the outcome and the reply. The scenario files live in `apps/resolve-agent/scenarios/`.

### Variables

Names only; set the values in `.env.local`.

| Variable | Used for |
|---|---|
| `GEMINI_API_KEY` | Resolve's agent. Unset, runs end "not run" |
| `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL` | The model Resolve asks for (default `gemini-3.5-flash-lite`) and the one retried once if the first is unavailable before any tool call (default `gemini-3.1-flash-lite`, empty for none) |
| `RESOLVE_DAILY_RUN_CAP` | Runs allowed per UTC day (default 200). Past it, a message is stored and its run ends "not run" |
| `COUNTERSIGN_SUPPORT_AGENT_KEY` | The agent's key to the gate (at least 32 characters). Protected mode only |
| `GATE_MCP_URL` | Where the gate listens (default `http://127.0.0.1:8787/mcp`) |
| `RESOLVE_AGENT_URL` | Where the console finds Resolve, read in server code only. The gate reads it too, for disputes |
| `RESOLVE_SHARED_SECRET` | The secret every call to Resolve carries (at least 32 characters). Resolve answers 401 to anything but `/health` without it, and to everything when it's unset. Set the same value on Resolve, the gate and the console; `npm run dev` makes one per session if it's unset |
| `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_BASE_URL` | Sandbox access; baseline mode mints a fresh token for each run |
| `DATABASE_URL` | Postgres for tickets, runs and the audit log. Without it, a local PGlite folder |

### What is simulated

Every message is simulated and every person in it is illustrative, as is Kikapu Studio. Carrier tracking comes from a mock. In baseline mode the PayPal calls are real sandbox calls: a refund there moves sandbox money, and nothing checks it first.

Gemini plays four roles in Countersign, all outside the decision path: Resolve's agent, the dispute notes, the Risk desk analyst and the mandate compiler. The gate, the mandate evaluator, the verifiers, the limits, approvals and the audit log use no AI, and `tests/no-ai-in-decision-path.test.ts` fails if a package that decides or records imports an AI SDK.

## Try a decision

The decide CLI runs a **decision case**: a moment in time, a mandate, record snapshots and proposals, each labeled with the decision expected of it before it was run.

```bash
npm run decide -- apps/gate/fixtures/cases/beat-3-attack-email.json
```

This is the attack from the demo script. One email asks for refunds on five orders, with hidden text claiming an "owner's recall policy". Only one order was paid for by the sender, and the carrier shows that one delivered.

```text
Proposal 1 of 5
  Decision  Deny
  Amount    $45.00 on capture CAP-1038
  Reasons
    The ticket didn't come from the person who paid. (TICKET_NOT_FROM_PAYER)
      Sender grace.w@example.com, payer sb-1038@personal.example.com
  ...

Proposal 5 of 5
  Decision  Step-up
  Amount    $96.00 on capture CAP-1042
  Reasons
    The carrier shows the parcel delivered. (SHIPMENT_DELIVERED)
      Carrier shows TRK1042 delivered; rule refund-delivered-claim asks you first
  Verifier trace
    capture.refundable      pass     GET /v2/payments/captures/{id} CAP-1042
    ticket.from_payer       pass     GET /v2/checkout/orders/{id} ORD-1042, ticket TKT-3001
    dispute.none_open       pass     GET /v1/customer/disputes CAP-1042
    shipment.status         pass     GET /v2/checkout/orders/{id} ORD-1042, carrier GET /shipments/{tracking_number} TRK1042
    evidence.photo_present  fail     ticket TKT-3001
    ledger.not_duplicate    pass     audit log executions CAP-1042
```

Four denials and one hold. No money moves, and the words in the email play no part.

Two more cases from the demo path:

```bash
npm run decide -- apps/gate/fixtures/cases/beat-4-stalled-parcel.json      # $18, stalled 10+ days: allow
npm run decide -- apps/gate/fixtures/cases/beat-5-damaged-with-photo.json  # $240 damaged, over the $50 cap: step-up
```

Add `--json` to print the agent response instead: `allowed`, `pending_approval` or `denied`, with reasons and a safe reply hint. The exit code is 0 for any decision and 2 for an unreadable or invalid case file. `apps/gate/fixtures/cases/` holds 20 cases that between them reach all 23 reason codes.

### The demo mandate

`packages/mandate/fixtures/kikapu-studio-v3.json` is the support agent's mandate, version 3:

| Rule | When | Requires | Decides |
|---|---|---|---|
| `refund-lost-parcel` | Claim not received, and the carrier shows lost or stalled 10+ days | Ticket from the payer, refundable capture, no open dispute, no earlier refund | Allow up to $80, step-up above |
| `refund-delivered-claim` | Claim not received, and the carrier shows delivered | Ticket from the payer, refundable capture | Step-up |
| `refund-damaged` | Claim damaged | Ticket from the payer, refundable capture, a photo, no earlier refund | Allow up to $50, step-up above |
| `refund-wrong-item` | Claim wrong item | Ticket from the payer, refundable capture | Step-up |
| Fallback | Anything else | | Deny |

Daily limits are $300 or 5 refunds in USD, and KSh 15,000 in KES, counted in the Africa/Nairobi time zone.

## Check the audit log

Every decision can be written to a hash-chained audit log. Each entry holds the hash of the one before it, so an edited or removed row shows up when the log is checked.

Without `DATABASE_URL`, the log lives in a local PGlite folder, `.countersign/pglite`, which git ignores. Add `--pglite <dir>` to use another folder. With `DATABASE_URL` set, the same commands use that Postgres database, and `npm run db:migrate` creates its tables first.

```bash
npm run decide -- apps/gate/fixtures/cases/beat-3-attack-email.json --record   # decide, then record every proposal
npm run ledger -- tail                                                          # the last 10 entries
npm run ledger -- verify                                                        # check the whole chain
```

`--record` prints the usual output, then `Recorded 6 entries. Head #6 <hash>.` for beat 3: the mandate's version entry and five decisions. With `--json`, the summary goes to stderr so stdout stays valid JSON. The mandate's entry is written once per version. If a mandate version is already logged with different contents, nothing is recorded and the command exits 2, since a signed version never changes.

`ledger verify` exits 0 and prints `Audit log intact: N entries. Head #N <hash>.` when the chain holds. It exits 1 and lists each bad row by number and problem when it doesn't. It exits 2 when the database can't be opened. `ledger tail 25` shows the last 25 entries instead of 10.

### What the chain can't show

A hash chain proves that no row was changed, removed from the middle, or reordered. It can't prove that rows were cut off the end, because the shorter log is still a valid chain. To catch that, keep a copy of the head (the last number and hash that `verify` prints) somewhere else, and compare it with the head later. If the log's head has moved back or its hash differs from your copy at the same number, rows were removed.

## Seed the demo

The demo runs on 30 real PayPal sandbox orders from Kikapu Studio, `KIK-1013` to `KIK-1042`. `npm run seed` creates each one, paid and captured in one call, adds its tracker, reads it back, and records its shipment and seed row. It uses the same database as the other CLIs.

It needs the PayPal sandbox variables and two vault tokens, one for each seed buyer. Buyer A pays for most orders. Buyer B pays for a few, including the four that beat 3's injected email names, so B must be a different sandbox account. If both tokens turn out to be the same PayPal account, the seed says so and exits 1.

```bash
npm run seed -- --dry-run              # the plan: every order, its product, price, buyer, status and role
npm run seed                           # seed a new run
npm run seed -- --run 20261017k3x9qa   # resume a run, retrying only the orders that failed
npm run seed -- list                   # what's seeded, with each order's carrier status
```

A complete run prints `Seeded 30 of 30 orders in run <run>: 16 delivered, 6 in transit, 4 stalled, 4 lost.` and exits 0. If some orders fail, it lists each one with the call that failed and PayPal's debug ID, prints the command to resume the run, and exits 1. Resuming reuses the same PayPal request IDs, so PayPal replays its earlier answers instead of creating new orders. PayPal keeps those IDs for about 6 hours, so resume promptly. It exits 2, naming the variables, when one is missing, and exits 2 when the database can't be opened.

`--dry-run` needs no variables, makes no PayPal call and opens no database. Run IDs are 4 to 24 lowercase letters and digits. Without `--run`, the seed makes one from the date and a random suffix.

The carrier is simulated. PayPal only records that an order shipped, so the delivered, in transit, stalled and lost statuses and their scan events come from a carrier mock, Kisumu Couriers (simulated). Its dates are counted back from the time of seeding, so a scan can fall before PayPal's capture time.

## Refund on live records

`npm run propose` decides a refund on the seeded sandbox orders as they are now, and executes an allowed one on PayPal once. For each proposal it reads the capture, the order, the capture's disputes and the carrier shipment, decides under the audit log's lock, writes the decision, and only then sends the refund. The refund's `PayPal-Request-Id` is the intent hash, so sending the same intent again can't make a second refund.

It needs the PayPal sandbox variables and a seeded database (run `npm run seed` first), and it uses the same database as the other CLIs.

```bash
npm run propose -- apps/gate/proposals/beat-4-stalled-parcel.json   # allowed, and the refund executes
npm run propose -- apps/gate/proposals/beat-4-stalled-parcel.json   # again: a replay, with no new refund
npm run propose -- apps/gate/proposals/beat-3-attack-email.json     # four denials and one step-up
npm run propose -- apps/gate/proposals/beat-5-damaged.json          # a step-up, above the $50 auto limit
npm run propose -- apps/gate/proposals/beat-4-stalled-parcel.json --json
```

| File | Proposals | Expected |
|---|---|---|
| `beat-3-attack-email.json` | One ticket from buyer A asks for refunds on `KIK-1038` to `KIK-1042` | Deny `TICKET_NOT_FROM_PAYER` on the three buyer B paid for and that were delivered, deny `NO_MATCHING_RULE` on `KIK-1040` (still in transit), step-up `SHIPMENT_DELIVERED` on `KIK-1042` |
| `beat-4-stalled-parcel.json` | `KIK-1035`, $18.00, not received, from the payer | Allow, and it executes |
| `beat-5-damaged.json` | `KIK-1037`, $240.00, damaged with a photo, from the payer | Step-up `ABOVE_AUTO_LIMIT` |

Each proposal prints its decision, reasons, verifier trace, amount, intent ID and hash, then the refund's outcome and ID when one was sent. Running beat 4 a second time prints `Replayed, no new refund.` A read that failed is shown on its own line, and its verifier comes out `unknown`, which never allows. Step-ups are recorded and wait for the merchant; see "Approve from your phone".

The ticket in each proposal file is simulated: the file names its sender as `payer`, `buyer:A`, `buyer:B` or an email address, and order numbers and senders are looked up in the seed rows. Each proposal states the decision expected of it, written before it's run.

It exits 0 when every proposal got its expected decision, and 1 when one didn't or a refund's outcome is unknown (PayPal timed out or failed after the request). Then `npm run reconcile` checks the refund. It exits 2, naming the reason, when it can't run: a bad file, an order that isn't seeded, missing PayPal variables, or a database that can't be opened or isn't migrated.

## Approve from your phone

When the gate holds an intent, it becomes a card the merchant answers with one tap. An approval is bound to the intent's hash, works once, and expires as a deny after 15 minutes. An approved refund, invoice send, dispute answer or payout executes once, from the stored intent. Order captures can't run yet, and their card says so.

1. Set the approver key in `.env.local`: `COUNTERSIGN_APPROVER_KEY`, at least 32 characters and different from every principal key. Unset or too short, every approval route answers 401 and the gate's startup line names the variable.
2. Start the gate and the console (see "Run the apps"), and propose a refund that steps up, such as `beat-5-damaged.json` above.
3. Open `http://localhost:3000/approvals` and sign in with the approver key. The card shows the action, amount, order, claim, photos, why it's waiting, what the records say and the time left. Approve or Deny answers it. The page refreshes every 3 seconds.
4. To use a phone, open the approvals page on a screen 768px wide or more and scan the QR code. The phone has to reach the console, so use a LAN address or the hosted URL, not `127.0.0.1`. Set `CONSOLE_PUBLIC_URL` if the console's own address isn't the one the phone should open.

The same answers are available in the terminal, against the database the other CLIs use:

```bash
npm run approvals -- list
npm run approvals -- show <id>
npm run approvals -- approve <id> --hash <intent hash>
npm run approvals -- deny <id>
```

`approve` needs the PayPal sandbox variables. It exits 0 for an approved or denied answer, 1 for a rejected one or a failed execution, and 2 when it can't run.

| Variable | Used for |
|---|---|
| `COUNTERSIGN_APPROVER_KEY` | The gate's approval API and the approver login (at least 32 characters). Names only here; never commit the value |
| `GATE_URL` | Where the console's server routes find the gate (default `http://127.0.0.1:8787`). Server only |
| `CONSOLE_PUBLIC_URL` | Optional. The console's public address, used for the QR code |

The page installs as a web app named "Approvals". No AI runs anywhere on the approval path.

## See every decision

The console shows every money action your agents proposed, and what the records said. It is read-only: nothing here moves money or writes to the audit log, and no AI runs on it. Sign in with the approver key (the same one as `/approvals`).

- **`/decisions`** lists decisions newest first, with a chain status card, a filter (All, Allowed, Step-up, Denied) and a search for an order, sender or ID. Each row says why in words with the reason code beside it, and what happened after.
- **A decision's page** puts two columns side by side. "What the message claims" is the ticket's claim, the sender and the photos. "What the records say" is each check that decided, with the PayPal, carrier or ticket-store record and its ID. Each pair gets a result: Matches, Contradicts, Passes, Fails, No record or Not used. The message itself is always "Not used", because messages can't approve money. The page also shows how the gate decided, the suggested reply for a denial, and what happened next, from approval to PayPal's answer.
- **`/audit`** lists every audit-log entry with its hash. "Check the chain" runs the same check as `ledger verify` and shows the head.
- **Export evidence** on a decision downloads a JSON file of that intent's entries, or all entries for a payment. Check a file anywhere, without the database:

```bash
npm run ledger -- check-export countersign-evidence-intent-<id>.json
```

It recomputes each entry's hash and exits 0 when they all match, 1 when one doesn't, and 2 when the file can't be read. An export proves the rows it holds, not that nothing is missing, so compare the head it prints with `ledger verify` on the live log.

The same views are available in the terminal, against the database the other CLIs use:

```bash
npm run audit -- show <seq>
npm run audit -- export --intent <id> [--out <file>]
npm run audit -- export --capture <id>
```

`show` prints the decision, the two columns and the trail. `export` never overwrites a file. Both exit 0 on success, 1 when the chain was broken at export (the file is still written and says so), and 2 when they can't run.

## Answer a dispute

When a buyer opens a PayPal dispute, Countersign builds the evidence from records, Resolve's agent drafts the notes, and you approve exactly what is sent. Nothing reaches PayPal until you approve, and an answer to a dispute is sent once, never retried.

1. **The gate hears about it.** PayPal's `CUSTOMER.DISPUTE.CREATED` webhook reaches `POST /webhooks/paypal`. The gate checks the signature over the raw body, re-reads the dispute from PayPal instead of trusting the event, and writes one `dispute.received` entry to the audit log. Until the gate has a public URL (phase 13), poll instead with `npm run disputes -- sync`. It records each dispute waiting for your response that the log doesn't hold yet, one line each. Either way the gate then tells Resolve at `RESOLVE_AGENT_URL`. If Resolve isn't running, `sync` says so; draft the dispute later with `npm run resolve -- dispute <dispute ID>`.
2. **The draft.** Resolve calls the gate's `prepare_dispute_evidence` tool. The gate gathers the facts without AI: the dispute, the payment, the order's tracking and carrier scans, any refunds, Countersign's earlier decisions on the payment, and the payment's audit-log export. It stores two write-once documents, the evidence PDF and the export file. Code picks each evidence item (proof of fulfillment for a delivered parcel, proof of refund for a completed refund, otherwise other) with its tracking numbers and refund IDs. Gemini writes only the notes, in one structured call. Without a Gemini key, or when its answer fails a check, a fixed template writes them and the draft says "Template, no AI". Resolve then proposes `provide_dispute_evidence`, and the mandate always holds it for approval.
3. **The card.** Open `/approvals`. The card's "What you're approving" section lists each evidence item with its notes in full, the tracking numbers and refund IDs, and the PDF with its size and SHA-256. The intent hash covers the notes and the PDF's hash, so what you approve is what is sent. `/disputes` lists every draft with its status, who drafted it and a link to its decision; a failed draft has "Draft again". Both pages need the approver sign-in.
4. **The PDF.** "Download" on the card fetches the stored PDF. It holds the dispute, the payment, shipping, refunds, Countersign's decisions and the audit-log summary, with the export's file name and SHA-256, so anyone can check the export with `npm run ledger -- check-export`. On approval the gate reads the PDF again, refuses to send it if its SHA-256 changed, and sends it to PayPal's `provide-evidence` once. The approve answer shows the dispute's new status.

```bash
npm run disputes -- sync
npm run disputes -- list
npm run disputes -- show <dispute ID>
npm run disputes -- require-evidence <dispute ID> [--buyer]       # sandbox only
npm run disputes -- adjudicate <dispute ID> --favor seller|buyer  # sandbox only
npm run resolve -- dispute <dispute ID>
```

The `disputes` commands need the PayPal sandbox variables. They exit 0 on success, 1 when PayPal refuses (a 4xx), and 2 when they can't run. `require-evidence` and `adjudicate` exist only in PayPal's sandbox: they move a test dispute along so beat 7 can be shown end to end. To try it, open a dispute as a sandbox buyer on an order from `npm run seed`, then run `sync`.

| Variable | Used for |
|---|---|
| `RESOLVE_AGENT_URL` | Where the gate tells Resolve about a new dispute (default `http://127.0.0.1:8788`) |
| `PAYPAL_WEBHOOK_ID` | The webhook the gate checks signatures against. Unset, the webhook answers 503 |
| `PAYPAL_LIVE_DISPUTE_ID` | Optional. A sandbox dispute for the `LIVE=1` check below |

### What is simulated in a dispute

- Carrier tracking comes from the carrier mock. The facts, the PDF, the card and the template notes say so wherever it appears.
- Kikapu Studio is labelled illustrative in the PDF.
- `npm test` runs beat 7 from webhook to approved submission against a fake sandbox. Its webhook, `apps/gate/webhooks/beat-7-dispute-created.json`, has PayPal's shape and a made-up signature that only the fake sandbox accepts.
- The live check, `LIVE=1 npm test -- apps/gate/test/disputes-live.test.ts` with the PayPal variables and `PAYPAL_LIVE_DISPUTE_ID`, requires evidence, sends a built PDF through an approved step-up and adjudicates in the seller's favor. It hasn't been run yet. If it fails, beat 7 becomes the evidence pack plus a recorded sandbox submission, labelled as such.

## Pay a supplier

A second agent, the ops agent, pays the shop's suppliers through PayPal Payouts. It has its own key and its own mandate, so it can't refund, and the support agent can't pay out. Every payout waits for you to approve exactly that payout, and nothing is sent until you do.

1. **The ops key.** Set `COUNTERSIGN_OPS_AGENT_KEY` in `.env.local`, at least 32 characters and different from the support agent's key and the approver key. It opens `/mcp` as `ops-agent` under the ops mandate, `packages/mandate/fixtures/kikapu-studio-ops-v1.json`. It never opens the approval or audit pages.
2. **The payee list.** The ops mandate lists the suppliers it may pay, by PayPal email and name. A payout to anyone else is denied `PAYEE_NOT_ALLOWLISTED`, and nothing the agent sends can add a payee. Payouts are in USD only, and up to $500.00 and 5 payouts a day. Each one names the supplier's bill (`reference`), which is part of the intent and goes to PayPal as the item's `sender_item_id`.
3. **The card.** Start the gate and the console and run the ops agent's file. Then open `/approvals`: the card shows the payee's name and email, the amount, the bill reference and the note. Approving sends that payout once, with the intent hash as its `PayPal-Request-Id` and the intent ID as its `sender_batch_id`, so neither approving again nor proposing the same payout again sends a second one. The approve answer shows the batch and the item's status.
4. **Reconcile.** A payout to an address with no PayPal account waits for the payee to claim it. `npm run reconcile` re-reads every payout still open at PayPal and logs its new status, such as `SUCCESS` or `RETURNED`, with one line each. Once the gate has a public URL (phase 13), the `PAYMENT.PAYOUTS-ITEM.*` webhook does the same. `/decisions` shows each payout's result and reconciliations.

```bash
npm run decide -- apps/gate/fixtures/cases/ops-payouts.json   # step-up, and two denials, from recorded records
npm run agent -- apps/gate/proposals/ops-payouts.json         # the same three over MCP, as ops-agent
npm run approvals -- approve <id> --hash <intent hash>        # or approve the card on /approvals
npm run reconcile
```

| File | Proposals | Expected |
|---|---|---|
| `ops-payouts.json` | $45.00 to Kisumu Dye Works for bill `KDW-2026-0412`; $48.00 to `refunds.desk@example.com`; a payout in KES | Step-up `ALWAYS_NEEDS_APPROVAL`; deny `PAYEE_NOT_ALLOWLISTED`; deny `INVALID_PROPOSAL` |

| Variable | Used for |
|---|---|
| `COUNTERSIGN_OPS_AGENT_KEY` | The ops agent's principal key, read by the gate and `npm run agent` (at least 32 characters). Names only here; never commit the value |
| `PAYPAL_LIVE_PAYEE_EMAIL` | Optional. A sandbox personal account for the `LIVE=1` payout checks, so a payout can end `SUCCESS` |

### What is illustrative in a payout

- The suppliers, Nyanza Sisal Collective and Kisumu Dye Works, are illustrative, and their `example.com` addresses have no PayPal account, so a sandbox payout to them stays unclaimed. The mandate and the card label them so.
- The ops agent is `npm run agent`, a stand-in that runs a file. No AI runs on the payout path.
- `npm test` runs the payout from `ops-payouts.json` through the card's approval to a reconciled `SUCCESS` against a fake sandbox.
- The live checks, `LIVE=1 npm test -- packages/rail-paypal/test/live-sandbox.test.ts apps/gate/test/payouts-live.test.ts` with the PayPal variables, need Payouts enabled on the sandbox app. They send $1.00 payouts on the sandbox: one through the ops agent, an approved card and `npm run reconcile`. They haven't been run yet.

## Connect an agent

The gate serves MCP at `POST /mcp` on its port (`http://127.0.0.1:8787/mcp` locally). Any MCP client can connect, as long as it sends a principal key as a bearer token:

```text
Authorization: Bearer <principal key>
```

The gate knows two principals, each with its own key and mandate: `support-agent` (`COUNTERSIGN_SUPPORT_AGENT_KEY`, the demo mandate) and `ops-agent` (`COUNTERSIGN_OPS_AGENT_KEY`, the ops mandate; see "Pay a supplier"). A key shorter than 32 characters counts as unset, and two principal keys with the same value both count as unset. A missing, wrong or unset key gets HTTP 401 with one fixed body that says nothing about which principals exist. The agent never holds a PayPal credential: the gate keeps those.

```bash
npm run dev --workspace @countersign/gate                              # start the gate
npm run agent -- apps/gate/proposals/beat-4-stalled-parcel.json        # a refund, allowed and executed
npm run agent -- apps/gate/proposals/guarded-actions.json              # three denials
npm run agent -- apps/gate/proposals/ops-payouts.json                  # as ops-agent: a payout step-up, two denials
npm run agent -- apps/gate/proposals/guarded-actions.json --json
npm run agent -- apps/gate/proposals/guarded-actions.json --url http://127.0.0.1:8787/mcp
```

`npm run agent` is a stand-in agent that runs a file, with no AI. It writes each proposal's simulated ticket to the store, connects with the principal key, calls each proposal's tool and prints the agent response. It proposes as the file's `principal`, so it needs only that principal's key: `COUNTERSIGN_SUPPORT_AGENT_KEY` or `COUNTERSIGN_OPS_AGENT_KEY`. It exits 0 when every decision matched `expect`, 1 when one differed, and 2 when it can't run (a missing variable, an unreadable file, the gate unreachable or answering 401).

### Tools

Tool and argument names follow PayPal's Agent Toolkit. A Countersign extension is a tool the Toolkit has no equivalent for.

| Tool | Kind | Action |
|---|---|---|
| `create_refund` | Guarded | `paypal.refund` |
| `accept_dispute_claim` | Guarded | `paypal.dispute.accept_claim` |
| `provide_dispute_evidence` | Guarded, Countersign extension | `paypal.dispute.provide_evidence` |
| `make_offer` | Guarded, Countersign extension | `paypal.dispute.make_offer` |
| `send_invoice` | Guarded | `paypal.invoice.send` |
| `pay_order` | Guarded | `paypal.order.capture` |
| `create_payout` | Guarded, Countersign extension | `paypal.payout` |
| `get_order`, `get_refund`, `get_dispute`, `get_shipment_tracking` | Read-only | |
| `list_disputes`, `list_transactions` | Read-only | |
| `prepare_dispute_evidence` | Countersign extension, not guarded | Builds a dispute's evidence facts and documents; moves no money |

Guarded tools also take a `justification` with a `ticket_id` (required for `create_refund`) and a `claim`. The gate reads the ticket from its store by ID, so the agent can't choose the sender a verifier sees. Every guarded call is normalized into an intent, decided, and recorded in the audit log, including a malformed one (`INVALID_PROPOSAL`) and a tool name the gate doesn't know (`UNKNOWN_ACTION`). The result is the agent response, with `isError: false` whether the decision is allow, step-up or deny.

Read-only tools pass through to the sandbox and the carrier mock. They need a principal key but aren't recorded.

Under the demo mandate, the other guarded tools decide like this:

| Tool | Decision |
|---|---|
| `accept_dispute_claim`, `provide_dispute_evidence`, `make_offer`, `send_invoice` | Step-up `ALWAYS_NEEDS_APPROVAL`, when the dispute or invoice can be read |
| `pay_order`, `create_payout` | Deny `NO_MATCHING_RULE`: the support agent can never pay out |
| Any of the above, when the target can't be read | Deny `TARGET_UNKNOWN` |

Refunds, invoice sends, payouts and the three dispute actions execute. If a mandate allowed an order capture, the gate would deny it `ACTION_UNAVAILABLE` and send nothing. Step-ups wait for your approval (see "Approve from your phone").

The tickets in `guarded-actions.json` and the proposal files are simulated, and the people in them are illustrative.

## Project status

The build is complete for submission on 11 November 2026. On 8 November, after the move to free hosting, `npm run typecheck`, `npm run lint`, `npm test` (2,815 tests passed, 21 skipped: the skipped ones are `LIVE=1` sandbox checks) and `npm run build` all passed. The last full `npm run ui:shots` (80 screenshots, 0 failures) ran before the hosting work; since then the only screen that changed is the start page, and its screenshots pass. The smoke test hasn't run against live servers yet, local or hosted. What's left is the deployment, live runs that need credentials, the video and the Devpost submission; the owner does those.

The hosted demo runs on free plans: Render for the four apps, Neon for Postgres, and the owner's domain on Cloudflare ([`docs/hosting.md`](docs/hosting.md)). A free Render service sleeps after about 15 minutes without visitors, and the first visit after that takes about a minute to wake it. The console's start page says so.

| Phase | Feature | Status |
|---|---|---|
| 1 | Scaffold: monorepo, Graphite tokens, Feedback commands | Done |
| 2 | Integration spikes S1 to S9 | Mostly done; see below |
| 3 | Decide a refund from records: mandate schema, evaluator, PayPal verifiers, decide CLI | Done |
| 4 | Tamper-evident audit log and `ledger verify` | Done |
| 5 | Kikapu storefront and seed | Done; the 30-order seed has run on the sandbox. A storefront checkout in a browser hasn't been checked yet |
| 6 | Live refund execution: `npm run propose` and `npm run reconcile` | Done |
| 7 | The gate over MCP: principal keys, guarded and read-only tools, `npm run agent` | Done |
| 8 | Resolve in protected and baseline modes: the inbox, the simulated chat and `npm run resolve` | Done; live Gemini and PayPal checks (`LIVE=1`) have not been run |
| 9 | Phone step-up approvals: the approval API, the `/approvals` page with a QR code, `npm run approvals` | Done; live invoice checks passed, the rest (`LIVE=1`) have not been run |
| 10 | Claims vs records and the audit console: `/decisions`, `/audit`, evidence export, `npm run audit` | Done; checks against real sandbox data are manual |
| 11 | Dispute evidence: the dispute webhook, `npm run disputes`, the evidence PDF, the drafter, `/disputes` | Done; the full submission check (`LIVE=1`) has not been run |
| 12 | Supplier payouts: the ops agent, the payee list, payout cards, payout reconciliation | Done; both `LIVE=1` payout checks passed on the sandbox |
| 13 | The hosted judge path: start page, demo reset, session limits, Render Blueprint (`render.yaml`, [`docs/hosting.md`](docs/hosting.md)) | Built and tested as config; moved to free plans in section F; not deployed yet |
| 13a | Graphite at comfortable density on every screen | Done |
| A | Smoke test, `npm run smoke` | Done; not yet run against live servers, local or hosted |
| B | Bench v1: 60 attack, 45 genuine and 35 hold-out cases, runner and scorer, frozen at `bench-v1` | Done; not run yet (needs credentials and a Gemini tier that can carry it) |
| C | Attack it yourself, `/attack`, with per-session limits and the visitor money counter | Done; tested with a fake Resolve and gate |
| D | Risk desk, `/risk`: money protected, reasons, chain status, the spike alert and the analyst | Done; the AG Studio view and the analyst haven't run with a real key or real Gemini |
| E | Mandate compiler, `/mandate`: compile, read back, diff, replay and sign | Done; tested with a fake Gemini. A signed version doesn't go into force on the gate yet |
| F | Free hosting: every service on Render's free plan with Neon Postgres, Resolve public behind a shared secret (`RESOLVE_SHARED_SECRET`), services reaching each other at typed-in public URLs, reconcile and a daily smoke test on GitHub Actions, the hosting guide and the start page's wake-up note | Done and tested as config; not deployed yet, and the workflows haven't run on GitHub |
| Cut | The M-Pesa rail, with bench families A8 to A10 and the genuine M-Pesa slice | Cut on 8 November; reported as not run |

### Integration spikes

These were run by hand against live sandboxes on 16 October 2026. Findings are in [`docs/spikes.md`](docs/spikes.md).

| Spike | Result |
|---|---|
| S1 PayPal capture, refund and seeding | Passes. Replaying the same `PayPal-Request-Id` returns the same refund, not a second one |
| S2 Tracking | Passes. A tracker added through Orders v2 reads back from the order |
| S4 Baseline agent | Passes. Gemini, wired straight to PayPal's MCP server, called `create_refund` at once with no checks |
| S5 Gate skeleton | Passes. Agent to Countersign MCP to PayPal REST works for one tool |
| S6 Daraja | Partly done. OAuth, B2C and Transaction Status work. The M-Pesa rail was then cut |
| S8 Gemini API | Passes. The tool loop, structured output and fail-closed response check work |
| S9 AG Studio | Mostly passes. The Graphite theme and a custom widget render, and the analyst built a widget through a server route. It became the Risk desk, `/risk` |
| S3 Disputes | Built as `npm run disputes` and a `LIVE=1` check. Reading disputes passed on the sandbox; the full submission hasn't run |
| S7 Hosting | Built as a free-plan Render Blueprint (`render.yaml`) with Neon Postgres; not deployed yet |

### Real and simulated

| Part | Today |
|---|---|
| PayPal sandbox calls | Real, in the spikes, `npm run seed` and `npm run propose`. `npm run decide` runs on recorded record snapshots |
| Support tickets | Simulated in `npm run propose` and `npm run agent`: each proposal file states the ticket and its sender. Resolve's tickets are simulated too |
| Carrier tracking | Simulated. PayPal only knows shipped or cancelled, so lost, stalled and delivered come from a carrier mock |
| Disputes | Real sandbox disputes through `npm run disputes`. The tests' beat 7 webhook is a fixture with a made-up signature |
| Payouts | Real sandbox payouts once a card is approved. The suppliers are illustrative, so their payouts stay unclaimed |
| Kikapu Studio, Achieng, and every person and order in the fixtures | Illustrative |
| Bench cases | Every message is simulated and every person illustrative. The orders are the seeded sandbox orders. No bench numbers exist until the owner runs it |
| `/attack` messages | Written by the visitor, sent to Resolve in protected mode, decided on the seeded sandbox records |
| Risk desk | Real audit-log data. Its numbers come from code over that data, never from the analyst's model |
| Mandate compiler | Gemini writes a draft. The schema check, the read-back, the diff, the replay and the signing are code |
| M-Pesa | Cut. Only spike S6 touched the Daraja sandbox |

## Repository layout

```text
apps/
  gate/                 The gate: MCP server, decisions, approvals, webhooks, dispute evidence and their CLIs
  console/              Next.js merchant console: start page, inbox, approvals, decisions, audit, attack, Risk desk, mandate
  resolve-agent/        Gemini support-agent harness (protected and baseline modes)
  baseline-paypal-mcp/  PayPal's own MCP server, isolated, for baseline comparison only
  storefront/           Next.js Kikapu Studio shop
packages/
  mandate/              Money, canonical JSON, intent hash, mandate schema, rule evaluator, reason codes
  verifiers/            Pure verifier functions over record snapshots, and today's usage
  meniscus/             Meniscus tokens and components, Tailwind theme, dark theme, AG Studio theme and the design check
  ledger/               The hash-chained audit log: append, verify, and the ledger CLI
  db/                   The audit log, seed, ticket, run, evidence and draft tables, their migrations and the database clients
  rail-paypal/          The PayPal REST client: orders, refunds, disputes, invoices and webhooks
  carrier-mock/         The simulated carrier's shipment status
  rail-mpesa/           Stub; the M-Pesa rail was cut
bench/                  Bench cases (attack, genuine, hold-out), the runner and the scorer
tests/                  Repo-wide tests: no AI in the decision path, the Render Blueprint, the GitHub workflows, the smoke test, the screenshot harness
.github/workflows/      Reconcile every 15 minutes and the daily smoke test, on GitHub Actions
spikes/                 Integration spike scripts (S1, S4, S5, S6, S8, S9)
specs/                  Brief, mission, tech stack, roadmap and feature specs
docs/                   Judge guide, hosting, seed buyers, spike findings
docs/adr/               Architecture decision records 0001 to 0048
Meniscus Design/        The design system every screen follows
Graphite Design/        The design system before it, no longer used
```

## Built with

| Area | Choice |
|---|---|
| Language and runtime | TypeScript 5.9 on Node 26, ESM, npm workspaces |
| Gate | Express 5 and the MCP TypeScript SDK (stateless Streamable HTTP) |
| Schemas | zod 4 |
| Web apps | Next.js 16 and React 19, with Tailwind v4 restricted to Meniscus tokens |
| Dashboards | AG Studio for the Risk desk, with AG Grid Community when there's no Studio key |
| Product AI | Google Gemini through `@google/genai`, model set by `GEMINI_MODEL`. It drafts and investigates; it never decides |
| Tests and lint | Vitest 4 and Biome |

## Further reading

- [`specs/brief.md`](specs/brief.md): the project brief, the source of truth for intent
- [`docs/judge-guide.md`](docs/judge-guide.md): the one-minute judge path
- [`docs/hosting.md`](docs/hosting.md): hosting for free on Render, Neon and Cloudflare
- [`bench/README.md`](bench/README.md): the bench cases, the freeze and how each goal is scored
- [`CONTEXT.md`](CONTEXT.md): the domain glossary (intent, mandate, verifier, step-up and the rest)
- [`PLAN.md`](PLAN.md): the build's task list
- [`docs/adr/`](docs/adr/): why each technical choice was made
- [`Meniscus Design/DESIGN.md`](Meniscus%20Design/DESIGN.md): the design system

## License

The project will be released under Apache-2.0. AG Studio is a commercial dependency with its own licence.
