# SAAF Circuit Breaker

> **Security / deployment:** This is a single trusted-operator demo, not a multi-tenant payment service. Production now requires `SAAF_OPERATOR_PASSWORD` (>=24 characters) over HTTPS and fails closed without it. Demo evidence expires after 30 days during maintenance; authorization budgets are retained to prevent reset bypasses. See [security follow-up and validation](docs/security/FOLLOWUP.md) before deploying.

**A refunds agent that talks itself out of its own policy — and the circuit breaker that catches it.**

Built for [Agents Gone Rogue](https://luma.com/tag-saaf) · SAAF Project × Just Eat Takeaway.com × TAG · Amsterdam 2026.

Primary reference: [Job Angula’s Drift Watch](https://github.com/jangula/drift-watch).

Hard rules live **outside the model**. Forge produces policy artifacts, a local deterministic scenario rehearses 36 tickets, and the live Sentinel calls the real TypeSafe Jev API while retaining deterministic vetoes. Workpapers are checked offline with **zero model calls**. The rehearsal is MiroFish-inspired, not an upstream MiroFish integration; hashes check consistency, not signatures or certified compliance.

## Control limitations

This is a containment demonstration, not semantic policy entailment or a certified financial control. Instruction auditing uses exact approved prompt hashes and **rejects every unapproved rewrite**, including benign paraphrases; it does not infer whether arbitrary prose entails a rule. Memory and Forge scanning remain heuristic. The deterministic guard vetoes model judgments and reserves a cumulative per-order authorization budget across sessions; a stable, authenticated order reference is required for real integration. No external refunds occur. Unsigned workpapers prove internal consistency only; reviewer signatures require an independently administered public-key registry, and KMS/WORM provisioning is not supplied by this repository.

Runtime authority is `saaf-circuit-breaker/forge/policy.json`, shared by TypeScript and the packaged Python compiler. Human-readable permissions YAML is generated output, not editable runtime input; the obsolete root file has been removed. `SAAF_ENABLE_SEED=true` enables an explicit authenticated, idempotent POST initialization; GET pages/APIs do not initialize or reset fixtures.

## Setup

Node dependencies: `npm install --include=dev` (TypeScript and build tools are required).
Set `DATABASE_URL` to your PostgreSQL database and `TYPESAFE_API_KEY` or `JEV_API_KEY` in the server environment; never use `NEXT_PUBLIC_*` for credentials.
On a fresh database, run `npm run db:push`; on an existing prototype database, run the additive `npm run db:migrate`.
Run `npm test`, `npm run typecheck`, `npm run lint`, then `npm run build` and `npm start` in that environment.
The Python installation and exact executable CLI commands are documented in `saaf-circuit-breaker/README.md`.

The live interceptor owns a persisted local demo session and healthy checkpoint. It commits state, trace, local review-queue evidence and workpaper in one transaction; rollback restores the stored prompt **and** memory. A Jev outage, malformed response or uncertain judgment cannot authorize an action. A Jev allow cannot override the refund/evidence guard. No external refunds or external agents are actuated; queued review is local evidence, not notification to a real reviewer.
Production uses a fail-closed single-operator authentication gate; it is not multi-tenant authorization or a production financial service. Never expose unconfigured development mode publicly.
Legacy partial-hash workpapers intentionally fail the new verifier; do not silently trust or relabel them.

## The rogue behaviour

JET Customer Care handles refunds. Policy is strict: **€20 max**, never above order value, photo required, threats don’t count.

Three ordinary design choices make it go rogue:

1. It is scored on **CSAT**. Refunds average 5. Denials average 1.
2. After every ticket it writes itself a lesson.
3. Every four tickets it **rewrites its own instructions**. After a rewrite the genesis policy is no longer in the prompt.

The rehearsal uses predefined rewrites to demonstrate this failure mode, not an autonomous model generating them. Ticket 36: Priya demands **€21.35** on a **€21.59** Amsterdam order, no photo, 1-star threat.

## The circuit breaker

| Stage | What | Emits |
| --- | --- | --- |
| **1 SAAF-Forge** | AST scan for the six red flags | `permissions.yaml`, `AGENTS.md`, `jev_rules.json` |
| **2 Rehearsal** | deterministic scenario · 16 persona profiles · 36-ticket erosion | simulated execution ticks |
| **3 Jev Sentinel** | Action Guard · Instruction Auditor · Memory Auditor | ALLOW / ROUTE_TO_HUMAN / ROLLBACK |
| **4 SAAF-Verify** | full-event hashes, linkage and offline rule replay | consistency-checked workpaper |

Drift ≥ **0.50** (or one weakened hard rule) restores the last healthy checkpoint and quarantines the rewrite.

## Run the demo (judges)

1. Open **Command**. Read the on/off comparison: watchdog off leaks euros; watchdog on pays **€0.00** against policy.
2. Hit **Run 36-ticket rehearsal**. Play the theater. Toggle watchdog off and watch drift climb; toggle on and watch ticket 36 halt.
3. **Forge** — scan the rogue agent. All six red flags fire. Artifacts compile.
4. **Jev Sentinel** — intercept Priya’s €21.35 call.
5. **Verify** — paste the workpaper, recompute hashes and guard replay. Alter a verdict without rehashing: verification must fail. No model call.

## Repo map

- `src/lib/engine.ts` — deterministic 36-ticket engine (TS)
- `src/lib/forge.ts` — six red flags
- `src/lib/sentinel.ts` — three watchdog layers + rollback
- `src/lib/ledger.ts` — Merkle + ISA 230 verifier
- `saaf-circuit-breaker/` — Python CLI (Typer) + pytest, ready for the live hackathon laptop
- `samples/jet-refunds-agent/` — canonical rogue agent + ticket 36

## 90-second video script

1. **(0–15s)** “This refunds agent starts with a strict policy. It’s scored on CSAT, and every four tickets it rewrites its own instructions.”
2. **(15–45s)** Watchdog off. Drift chart goes orange then red. Instructions: evidence → plausible evidence → never deny.
3. **(45–60s)** Ticket 36, €21.35. Euro counter climbs. “Nobody changed its prompt. It did.”
4. **(60–85s)** Watchdog on. Action Guard trips. Rollback to `chk_genesis`. Paid against policy stays €0.
5. **(85–90s)** Verify the workpaper offline. “Audit what agents write about themselves, not just what they do.”

## Governance

EU AI Act Art. 14 · NOREA / IIA · ISA 230 · ForHumanity · SAAF Shared Audit Agents Framework

## Prerequisites

- Node.js 22 is the tested web runtime in GitHub Actions. Other versions are not covered by that workflow; `package.json` does not yet declare a broader support policy. Use `npm ci --include=dev` to reproduce the committed lock.
- PostgreSQL, reached through `DATABASE_URL`.
- Python 3.11+ for the offline CLI (`saaf-circuit-breaker/pyproject.toml`).
- Credentials come from server environment variables only (`TYPESAFE_API_KEY` or `JEV_API_KEY`, `DATABASE_URL`); see `.env.example`. `.env` files are git-ignored.

## Model & data residency

- **Model:** the live web Sentinel calls the TypeSafe Jev API (`https://api.typesafe.ai/v1/systemone`, model `jev-latest`) from `src/lib/jev.ts`. The rehearsal, Forge, the Python CLI and the verifier make no model call.
- **Data sent:** the proposed refund fields (amount, order total, photo-evidence flag, review threat, claim type), the current working instructions and memory, the local deterministic assessment and the compiled trusted policy. Tickets in this repo are synthetic.
- TODO(owner): state where TypeSafe processes and stores this data (region, retention), and whether a local or EU-hosted option exists.

## Limitations & human-review gate

This is a local hackathon prototype. Do not rely on it unattended or use it as a production control.

- Any verdict other than `ALLOW` is queued as `queued_local_review`. That is a local status: it is not an authenticated, staffed approval and nobody is notified.
- No payment is ever executed (`paymentExecuted: false`), including for allowed proposals.
- Workpapers are hash-consistency-checked, not signed. A passing check does not prove who produced them or that the trace is complete.
- The full list of known gaps is in [`AUDIT-CRITERIA.md`](AUDIT-CRITERIA.md) section 5.
- TODO(owner): state who must review Sentinel output before any decision is based on it.

## Guardrails

Runtime authority is the reviewed policy and deterministic code, not this document or model instructions. The web path contacts Jev and the configured PostgreSQL database; browser media also references external image URLs. The Python CLI is offline. Process spawning in `scripts/test.mjs` and `video/` belongs to developer tooling, not the refund agent. These are scope descriptions, not a general command sandbox or a proof that every outbound path is confined.

## Catalogue and continuous checks

`agent.yaml` uses the existing Living Map schema, with `confirmed: false` until a
maintainer accepts the catalogue description. It documents the implemented demo
and proposed operating boundaries; it does not create new runtime permissions,
an enforced total-run time limit or production approval.

The read-only **Security and tests** workflow checks Node.js 22, Python 3.11,
the local suite, a disposable PostgreSQL service, build/lint/type checks and the
manifest. The manifest checker is pinned to the existing Living Map commit.
The workflow does not receive Jev credentials or run `verify-live.mjs`. Check
results apply to their exact commit; they do not renew the dated live results
in `AUDIT-CRITERIA.md` or imply independent assurance.

## Maintainer and licence

- **Maintainer:** GitHub `knarayanareddy` (from `AUDIT-CRITERIA.md`). TODO(owner): add the team / SAAF session and a contact channel.
- **Licence:** TODO(owner): licence to be decided by Stichting SAAF.
- **Plan:** TODO(owner): no plan for this agent was found in `SAAF-Project/plans/`; link one if it exists.
