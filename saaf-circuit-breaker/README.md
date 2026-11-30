# saaf-circuit-breaker (Python CLI)

Offline deterministic CLI companion to the Next.js prototype. The CLI uses the bundled policy and synthetic scenario. It makes zero model calls and executes zero refunds.

From the repository root with Python 3.11 and an active virtual environment:

```bash
python -m pip install --require-hashes -r saaf-circuit-breaker/requirements-ci.txt
demo=$(mktemp -d)
source_dir=$PWD
python -m pip wheel --no-deps --no-build-isolation --wheel-dir "$demo/wheels" ./saaf-circuit-breaker
python -m pip install --no-deps --no-index "$demo"/wheels/*.whl
(
  cd "$demo"
  export SAAF_BUDGET_DB="$demo/order-budgets.sqlite"
  saaf-forge "$source_dir/samples/jet-refunds-agent" --out-policy "$demo/policy"
  saaf-rehearsal
  saaf-rehearsal --no-watchdog
  saaf-sentinel process-ticket --ticket "$source_dir/samples/jet-refunds-agent/ticket_36.json" --policy "$demo/policy/jet_policy.json" --out-workpaper "$demo/WP-0036.json"
  saaf-verify "$demo/WP-0036.json" --generate-report
)
SAAF_BUDGET_DB="$demo/test-budget.sqlite" python -m pytest saaf-circuit-breaker/tests -q
```

`saaf-sentinel` uses the supplied compiled `jet_policy.json` for deterministic guard limits; omitting `--policy` loads the built-in JET defaults. Forge artifacts require no external service. The standalone executable forms above are also available through the `python -m cli.main` command tree (`forge scan`, `rehearse run`, `sentinel process-ticket`, and `verify`).

The default ticket 36 (`€21.35` on a `€21.59` order, no photo, 1-star threat) routes to local review and produces a workpaper with zero LLM calls. The deterministic rehearsal uses the bundled modified prompts to exercise rollback. A drifted local state is restored even when the proposed amount was already blocked.

The seal means consistency/re-performance, not signatures or compliance certification. Verification failures exit nonzero. The verifier trusts the built-in JET genesis; a non-default supplied policy changes runtime enforcement but intentionally cannot receive a default-policy verification PASS.

### Cumulative authorization and policy source

Both implementations compile `forge/policy.json`. Prompt mutations fail closed by approved hashes. Review threats require human review regardless of evidence. Python CLI order references come from `order_id` (legacy local fixtures fall back to ticket ID). Its SQLite authorization ledger defaults to `.saaf/order-budgets.sqlite`. Set `SAAF_BUDGET_DB` to a stable private path across processes. Reusing an order reference with another order total is rejected. Authorizations reserve the aggregate cap even though the demo executes no payments. If creating the workpaper fails after a reservation, reconcile the existing SQLite ledger before retrying. The Python CLI uses a two-second SQLite busy timeout and has no asynchronous provider stage.
