# SAAF Circuit Breaker

> **Security / deployment:** This is a single trusted-operator demo, not a multi-tenant payment service. Production now requires `SAAF_OPERATOR_PASSWORD` (>=24 characters) over HTTPS and fails closed without it. Demo evidence expires after 30 days during maintenance; authorization budgets are retained to prevent reset bypasses. See [security follow-up and validation](docs/security/FOLLOWUP.md) before deploying.

**A refunds agent that talks itself out of its own policy — and the circuit breaker that catches it.**

Built for [Agents Gone Rogue](https://luma.com/tag-saaf) · SAAF Project × Just Eat Takeaway.com × TAG · Amsterdam 2026.

Primary reference: [Job Angula’s Drift Watch](https://github.com/jangula/drift-watch).

## What it does

Hard rules live **outside the model**. Forge produces policy artifacts, a local deterministic scenario rehearses 36 tickets, and the live Sentinel calls the real TypeSafe Jev API while retaining deterministic vetoes. Workpapers are checked offline with **zero model calls**. The rehearsal is MiroFish-inspired, not an upstream MiroFish integration; hashes check consistency, not signatures or certified compliance.

## Inputs and outputs

| Path | Inputs | Outputs |
| --- | --- | --- |
| Forge | Reviewed sample source or source text | Heuristic findings and compiled policy artifacts |
| Rehearsal | Bundled synthetic tickets, approved defaults and watchdog setting | Scripted on/off event trace, simulated amounts and a local web workpaper |
| Web Sentinel | Order reference, whole EUR cents, evidence flags, optional session, prompt and memory | Verdict, provider status, local budget reservation, checkpoint transition and linked workpaper |
| Python CLI | Synthetic ticket JSON, optional compiled policy and SQLite budget path | Local decision and workpaper with zero model calls |
| Verify | Supported workpaper JSON | Integrity and deterministic replay result, optionally rendered as HTML |

The web uses `ALLOW`, `ROUTE_TO_HUMAN` and `QUARANTINE_AND_ROLLBACK` as verdicts. A successful decision reports `persisted: true` and `paymentExecuted: false`. Any reservation is local to the prototype.

## Control limitations

This is a containment demonstration, not semantic policy entailment or a certified financial control. Instruction auditing uses exact approved prompt hashes and **rejects every unapproved rewrite**, including benign paraphrases; it does not infer whether arbitrary prose entails a rule. Memory and Forge scanning remain heuristic. The deterministic guard vetoes model judgments and reserves a cumulative per-order authorization budget across sessions; a stable, authenticated order reference is required for real integration. No external refunds occur. Unsigned workpapers prove internal consistency only; reviewer signatures require an independently administered public-key registry, and KMS/WORM provisioning is not supplied by this repository.

Runtime authority is `saaf-circuit-breaker/forge/policy.json`, shared by TypeScript and the packaged Python compiler. Human-readable permissions YAML is generated output, not editable runtime input; the obsolete root file has been removed. `SAAF_ENABLE_SEED=true` enables an explicit authenticated, idempotent POST initialization; GET pages/APIs do not initialize or reset fixtures.

## Install and run

Install the committed web lock with `npm ci --include=dev`. Run the synthetic suite and build without external services.

```sh
env -u DATABASE_URL -u JEV_API_KEY -u TYPESAFE_API_KEY npm test
npm run typecheck
npm run lint
NEXT_TELEMETRY_DISABLED=1 npm run build
```

Use `npm run dev` on loopback for the embedded synthetic web demo. For the PostgreSQL test path, use `DATABASE_URL` pointing to a disposable PostgreSQL system with a test user that can create and drop isolated databases. The test runner creates and removes one database per test file. The [offline Python demo and wheel installation](saaf-circuit-breaker/README.md) use local synthetic files and a temporary SQLite ledger.

The optional Jev path uses a server-only `TYPESAFE_API_KEY` or `JEV_API_KEY`. In a separately configured prototype database, initialize the schema with `npm run db:push` for a fresh database or the reviewed additive `npm run db:migrate` for an existing one. Set a server-side database URL and operator credentials when running that isolated prototype. Legacy partial-hash workpapers fail the current verifier.

### Timeout, cancellation and reconciliation

The web interceptor commits local session state, trace, budget reservations and the workpaper in one transaction. Jev gets an eight-second request deadline, including the response body, with no automatic retry. A timeout, transport failure, invalid response or uncertain allow cannot reserve budget. Sufficient local drift can still restore the healthy prompt and memory.

When the request signal is cancelled before the local transaction hands off its commit, the interceptor halts with `persisted: false` and rolls back any writes in that transaction. Once commit begins, delivery and acknowledgement can fail independently. A `503` with `persisted: null` leaves persistence unknown. Preserve the session and order references, use the existing session GET to reconcile the evidence, and resolve uncertainty before resubmitting. A timeout from Jev is evidence of an unavailable judgment, with no assertion about provider-side processing or billing.

The project demonstrated policy containment and checkpoint rollback. It has no outage counter, open/half-open probe state or automatic recovery retries.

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
| **1 SAAF-Forge** | Web patterns and bounded Python AST scanning for six red flags | `permissions.yaml`, `AGENTS.md`, `jev_rules.json` |
| **2 Rehearsal** | deterministic scenario · 16 persona profiles · 36-ticket erosion | simulated execution ticks |
| **3 Jev Sentinel** | Action Guard · Instruction Auditor · Memory Auditor | ALLOW / ROUTE_TO_HUMAN / ROLLBACK |
| **4 SAAF-Verify** | full-event hashes, linkage and offline rule replay | consistency-checked workpaper |

Drift ≥ **0.50** (or one weakened hard rule) restores the last healthy checkpoint and quarantines the rewrite.

## Run the demo (judges)

1. Open **Command**. Read the on/off comparison: watchdog off leaks euros; watchdog on pays **€0.00** against policy.
2. Hit **Run 36-ticket rehearsal**. Play the theater. Toggle watchdog off and watch drift climb; toggle on and watch ticket 36 halt.
3. **Forge** — scan the rogue agent. All six red flags fire. Artifacts compile.
4. **Jev Sentinel** — intercept the synthetic €21.35 call. The demo has no Jev key by default. Read the unavailable provider status, deterministic guard and rollback.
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
- Embedded PGlite for the local default, or disposable PostgreSQL reached through `DATABASE_URL` for integration testing.
- Python 3.11+ for the offline CLI (`saaf-circuit-breaker/pyproject.toml`).
- Credentials come from server environment variables only (`TYPESAFE_API_KEY` or `JEV_API_KEY`, `DATABASE_URL`); see `.env.example`. `.env` files are git-ignored.

## Model & data residency

- **Model:** the live web Sentinel calls the TypeSafe Jev API (`https://api.typesafe.ai/v1/systemone`, model `jev-latest`) from `src/lib/jev.ts`. The rehearsal, Forge, the Python CLI and the verifier make no model call.
- **Data sent:** the proposed refund fields (amount, order total, photo-evidence flag, review threat, claim type), the current working instructions and memory, the local deterministic assessment and the compiled trusted policy. Tickets in this repo are synthetic.
- Provider processing region, retention and local-hosting options are unverified. Use synthetic inputs for this prototype.

## Limitations & human-review gate

This is a local hackathon prototype. Do not rely on it unattended or use it as a production control.

- A committed non-ALLOW verdict is recorded as `queued_local_review`. The queue is local evidence and has no notification or staffed approval integration.
- No payment is ever executed (`paymentExecuted: false`), including for allowed proposals.
- Workpapers are hash-consistency-checked, not signed. A passing check does not prove who produced them or that the trace is complete.
- The full list of known gaps is in [`AUDIT-CRITERIA.md`](AUDIT-CRITERIA.md) section 5.
- A staffed review role and procedure remain unassigned.

## Guardrails

Runtime authority is the reviewed policy and deterministic code, not this document or model instructions. The web path contacts Jev and the configured PostgreSQL database; browser media also references external image URLs. The Python CLI is offline. Process spawning in `scripts/test.mjs` and `video/` belongs to developer tooling, not the refund agent. These are scope descriptions, not a general command sandbox or a proof that every outbound path is confined.

## Catalogue and continuous checks

`agent.yaml` uses the existing Living Map schema, with `confirmed: false` until a
maintainer accepts the catalogue description. It documents the implemented demo
and proposed operating boundaries; it does not create new runtime permissions,
an enforced total-run time limit or production approval.

The read-only **Security and tests** workflow verifies the exact PR head or push
SHA before running Node.js 22, Python 3.11, the embedded and disposable PostgreSQL
suites, the installed-wheel demo, the build/lint/type checks and the Living Map
manifest validator. Its npm audit fails at high severity. The separate structural
standards job uses the reviewed public checker to verify file presence.
It cannot establish reuse rights or owner acceptance.

The pinned Customs contribution job scans only selected changed instruction and
configuration files on PRs. The parser does not inspect TypeScript/Python source,
dataflow, npm lock contents or runtime provider behavior. Those need separate
evidence. No workflow job calls Jev. The dated live results and the evidence
limits remain in [Audit criteria](AUDIT-CRITERIA.md).

## Maintainer and licence

- **Maintainer:** `knarayanareddy` is credited in the audit criteria. Formal operating ownership and backup acceptance are unverified.
- **Licence:** SAAF uses the [MIT licence](LICENSE) for its original work. See [coverage and exceptions](NOTICE.md) for the contributions covered here. Other authors retain their rights. See the [separate font notices](THIRD-PARTY-NOTICES.md).
- **Security reports:** [SAAF organization security policy](https://github.com/SAAF-Project/.github/blob/main/SECURITY.md).
