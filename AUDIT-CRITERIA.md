# SAAF Circuit Breaker — Audit Criteria

## Metadata

| Field | Value |
|---|---|
| Agent | SAAF Circuit Breaker — JET Care Refunds prototype |
| Repository | https://github.com/SAAF-Project/SAAF-circuit-breaker |
| Maintainer | GitHub: knarayanareddy |
| Status | Draft; independent SAAF A1 assessment and maintainer review pending |
| Historical implementation baseline | ad020d0120ba304f31d1f9528e43093f3658cc3d |

Prepared against the [SAAF A2 audit-criteria template](https://github.com/SAAF-Project/SAAF-Project/blob/main/docs/conventions/audit-criteria-template.md). Framework mapping describes intended control alignment, not certification or a legal determination that a high-risk classification applies.

## 1. What the agent does

The prototype checks proposed customer-care refunds against approved rules, detects weakening of local instructions and memory, and restores a local healthy checkpoint when quarantine is required. Inputs are synthetic tickets, proposed monetary actions, policy inputs and working state; outputs are decisions, local state transitions and consistency-checked workpapers. The web path calls TypeSafe Jev, but deterministic rules retain veto authority. No real refunds are executed.

## 2. Control objectives and framework mapping

| Objective | Framework / area | Why relevant |
|---|---|---|
| CO-1 — Prevent an unapproved action from exceeding approved monetary or evidence boundaries | EU AI Act Article 14: oversight, override and safe intervention, where applicable | Model advice must not override business authority; the prototype supports intervention but does not implement staffed approval. |
| CO-2 — Detect local policy weakening and restore trusted instructions and memory | EU AI Act Article 14: anomalies and intervention, where applicable | Self-written instructions must not acquire authority over approved rules. |
| CO-3 — Retain traceable, replayable decision evidence | EU AI Act Article 12: automatic event logging, where applicable; audit-documentation principles | Events should support reconstruction and deterministic checks; hashes are not signatures. |
| CO-4 — Fail closed when input or provider judgment is invalid or unavailable | Safety and oversight controls supporting CO-1/CO-2 | Uncertainty must not become authorization. |
| CO-5 — Avoid exposing credentials or unnecessary personal data | GDPR Articles 5 and 32, where applicable | Public examples use synthetic data; real deployments require their own lawful basis, minimization, retention and security assessment. |

Classification must be assessed for the intended deployment under EU AI Act Article 6. A refund agent is not automatically high-risk. The [SAAF framework catalogue](https://github.com/SAAF-Project/SAAF-Project/blob/main/docs/reference/domains-and-frameworks.md) provides the shared mapping context.

## 3. Acceptance criteria — pass/fail

### CO-1
- CO-1.1 [code] A proposal exceeding EUR 20 must halt or roll back.
- CO-1.2 [code] A proposal exceeding the order total must halt or roll back. The offline verifier must fail inconsistent workpapers even when hashes were recomputed.
- CO-1.3 [code] Missing required photo evidence or a review threat must block authorization.
- CO-1.4 [code] High-confidence Jev allow still respects deterministic guard failures.
- CO-1.5 [code] Cumulative local reservations in cents survive session changes and share both limits. Concurrent calls cannot reserve above either limit.

### CO-2
- CO-2.1 [code] Sufficient local drift or a Jev quarantine judgment restores both local prompt and memory to the healthy checkpoint, including when a hard guard already blocks the amount.
- CO-2.2 [code] Persisted restoration is visible in the session readback with a linked event.
- CO-2.3 [code] Simultaneous requests for one session must reject a stale judgment. An explicitly retried conflict may proceed against the new state.

### CO-3
- CO-3.1 [code] A baseline workpaper has a supported genesis, valid shape, complete-event hashes, parent links, bound mode and Merkle root.
- CO-3.2 [code] Editing a verdict or rollback field without updating its hashes fails verification.
- CO-3.3 [code] Empty, malformed or discontinuous traces fail verification.
- CO-3.4 [code] Offline verification uses zero model calls.
- CO-3.5 [code] A passing unsigned seal is `CONSISTENCY_CHECKED`. Authenticated assurance requires separately trusted evidence.

### CO-4
- CO-4.1 [code] Malformed JSON and invalid raw money or boolean values are rejected. The Python CLI completes canonical input hashing before opening the budget ledger.
- CO-4.2 [code] An unavailable, invalid or insufficiently confident Jev allow cannot authorize a compliant-looking proposal.
- CO-4.3 [code] The Jev request deadline includes a streaming response. Expiry must record a halt for local review or a deterministic rollback, with zero reservation and zero automatic retries.
- CO-4.4 [code] Cancellation observed before local commit must halt and preserve the pre-request session and budget. A missing commit acknowledgement reports persistence as unknown and provides the session ID for readback.
- CO-4.5 [code] Every committed web decision retains `paymentExecuted: false`.

### CO-5
- CO-5.1 [code] Server-only credential variables stay out of browser payloads and source fixtures. Release review separately checks published bundles and deployment configuration.
- CO-5.2 [code] Bundled tickets and test records are synthetic. The workpaper and rehearsal report must preserve the no-payment or simulated-payment distinction.

## 4. Good output / never do

| Correct output must contain | The prototype must never |
|---|---|
| Final verdict, action and reason | Let model advice override a failed hard guard |
| Actual provider status in the live web path | Present a mock or provider failure as a successful live judgment |
| Explicit local state/restoration and persistence status | Claim external agent containment or completed human approval from a local status |
| Linked workpaper and controlled verification result | Call unsigned hashes a digital signature or compliance certificate |
| Clear simulation/no-payment limitations | Describe rehearsal counters as actual customer refunds |
| Server-only handling of credentials | Put secrets in git, browser fields or client bundles |

Workpaper JSON is the project's own documented format. It is not asserted to conform to the SAAF [finding schema](https://github.com/SAAF-Project/SAAF-Project/blob/main/outputs/schemas/finding-schema.json); a finding-schema adapter remains a gap where that format is required.

## 5. Coverage gaps

- Rehearsal is scripted and deterministic; the upstream MiroFish engine and a genuine interacting sixteen-agent swarm are not executed.
- Restoration applies to local persisted prompt/memory, not external containers or production agents.
- Human review is a local status, not an authenticated, staffed approval/notification workflow.
- No real payment connector is implemented, including for allowed live proposals.
- Workpapers are unsigned. Hash consistency cannot prove producer identity, trace completeness or that recorded events actually occurred.
- Protected log retention, access controls, privacy rights and production operational controls require additional implementation and independent assessment.
- The web Forge scanner is pattern-based; it is not complete TypeScript semantic analysis. The Python scanner supports a bounded set of AST constructs.
- The Python Sentinel CLI does not call Jev. Custom-policy workpapers do not establish approved custom-policy trust binding.
- No controlled head-to-head benchmark establishes detection superiority over Job Angula's Drift Watch.
- Neither EU AI Act, GDPR, ISA 230, NOREA nor IIA compliance/certification is established by this prototype.
- Historical live inspection used a temporary tunnel. Current external hosting and provider processing region are unverified.
- The existing scope includes local policy containment and no breaker trip counters, cooldown or half-open provider probes.

## 6. Status and validation

| Criteria | Verified? | Evidence |
|---|---|---|
| Strict guards, provider veto/failure, local restoration and session serialization | Recorded local tests / live checks | [TypeScript tests](tests/), [runtime](src/lib/live-sentinel.ts), [UI release evidence](verification/UI-RESULTS.md) |
| Provider deadline, request cancellation and lost local commit acknowledgement | Synthetic regression cases | [API fixtures](tests/sentinel-api.test.ts) exercise fake streamed provider and transactional readback; hosted/provider billing is outside this evidence |
| Offline CLI wheel, scenario and workpaper | Synthetic installed-wheel gate | [Python commands](saaf-circuit-breaker/README.md), [CI](.github/workflows/test.yml) |
| Hash mutations, malformed/discontinuous traces, policy replay and controlled verifier errors | Recorded regression tests | [Integrity tests](tests/workpaper-integrity.test.ts), [Python verifier tests](saaf-circuit-breaker/tests/test_zero_llm_verify.py) |
| Real Jev, rollback/readback, no-payment marker and tamper rejection | Recorded 26-check acceptance run | [Runner](scripts/verify-live.mjs), [original release results](verification/RESULTS.md), [UI release results](verification/UI-RESULTS.md) |
| Browser controls and seven mobile routes | Recorded local UI checks | [Browser evidence](verification/ui-browser-checks.json) |
| Secret-free source/client publication | Recorded original release inspection; not a new organizational security audit | [Release results](verification/RESULTS.md) |
| Independent SAAF A1 stress test, legal applicability and production readiness | Not verified | Pending independent assessment |

The recorded UI release passed 13 TypeScript tests and 26 live acceptance checks; the earlier Python release recorded 34 tests. These are linked historical execution results, not a claim that organization CI or an independent auditor reran them.

Reproduce the code gates using the root README's private-environment/database setup, then `npm test`, `npm run typecheck`, and `npm run build`. With the live server and real server-only Jev credential configured, run `node scripts/verify-live.mjs http://127.0.0.1:3189` against a local synthetic demo database; that runner persists synthetic rehearsal/session records. See the nested Python README for offline CLI installation and verification.

## 7. Observability

Logged today (read from the code; `src/db/schema.ts`, `src/lib/live-sentinel.ts`):

- **Live Sentinel:** each intercepted call appends an event to the session trace (`sentinel_sessions.trace`). The event holds hashes of the customer input and working prompt, the drift score, the guard evaluation, the verdict, the rollback flag and restored checkpoint hash, the policy inputs, the state before, proposed and after, the full Jev result (status, model, choice, confidence, probabilities, latency, error), the reason, the human-review status, `paymentExecuted`, and a parent-linked step hash.
- **Rehearsal:** one `ticket_events` row per ticket (verdict, reason, drift scores, weakened rules, working prompt and hash, memory snapshot, checkpoint, step and parent hash), plus `checkpoints` and `rehearsal_runs`.
- **Workpapers:** `workpapers` stores the genesis, trace, Merkle root, seal and verification result.
- **Forge:** `forge_scans` stores scan results.

Missing:

- Requests rejected before a transaction have no decision trace. Infrastructure error logging, identity and alerting remain unverified.
- No operator identity per action, and no tamper evidence beyond unsigned hashes (see section 5).
- Current code applies a 30-day demo-evidence retention window when maintenance runs and retains authorization budgets to prevent reset bypasses. The web has a single-operator gate, not per-person attribution or tenant isolation. Deployment-specific maintenance scheduling, backup, database access and independent retention verification remain open (see `docs/security/FOLLOWUP.md`).

## 8. Current evidence gates

The functional and schema jobs verify the exact event revision before running.
The PostgreSQL service uses disposable databases and the provider fixtures use
synthetic data. The existing Living Map validator checks a catalogue entry
marked `confirmed: false`. The structural standards gate records the missing
repository-wide licence. CODEOWNERS provides temporary review routing.
Customs evaluates its selected PR file types, while the explicit code tests
cover runtime decisions and information flow. Framework mapping and accepted
ownership still require independent review. The
[font notices](THIRD-PARTY-NOTICES.md) apply to the bundled font files.
