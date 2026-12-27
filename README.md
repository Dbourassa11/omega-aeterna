# Omega / AETERNA — Kernel Demo

**Author:** David Charles Bourassa · **Owner:** Quantum Concepts LLC, Santa Fe, New Mexico
See [AUTHORSHIP.md](AUTHORSHIP.md) and [LICENSE](LICENSE) (all rights reserved, portfolio review only).

A small, runnable demonstration of the governance kernel at the heart of the
Omega platform (source: `Dbourassa11/Omega-platform`): **AETERNA** is the
partnership kernel under Omega Eternal Horizons — identity, consent, ethics,
trust, and repair — and every higher capability must pass through it.

**Doctrine, enforced in code:** never claim superintelligence; prefer
abstention over confident error; capability is subordinate to consent and policy.

## Architecture

```
proposed AI action
  -> 1. Consent gate   ring-exact receipt, deny-by-default, no cross-ring
                       inheritance (mirrors monorepo/packages/consent-core)
  -> 2. Policy gate    purpose must match the grant; explicit denial wins
                       (mirrors monorepo/packages/policy-engine)
  -> 3. Grounding gate citations required; keyword-overlap consistency
                       >= 0.25 or ABSTAIN (mirrors apps/api/omega_ai/scorer.py)
  -> 4. Confidence     below 0.60 -> ABSTAIN rather than guess
  -> ALLOW / DENY / ABSTAIN, appended to a SHA-256 hash-chained decision log
```

Key decisions: consent is checked *before* capability (a confidence-1.0 action
with no receipt is still DENY — see tests); abstention is a first-class outcome,
not an error; every decision is logged with a tamper-evident hash chain.

## Quickstart (Node >= 20, zero dependencies)

```bash
node src/demo.mjs   # 8 scenarios: allow / deny x4 / abstain x3
node --test         # 18 tests, 18 pass, 0 fail (verified 2026-12-27)
```

## Demo output (actual, captured 2026-12-27)

```
ALLOW   grounded + consented — consent, policy, grounding, confidence gates all passed
DENY    wrong ring (work receipt, family data) — consent: no active exact-ring receipt (deny-by-default)
DENY    revoked receipt — consent: no active exact-ring receipt (deny-by-default)
DENY    purpose creep (share != summarize) — policy: purpose 'share' != granted 'summarize'
DENY    explicit denial wins — policy: explicit denial wins over grant
ABSTAIN no citations — grounding: no citations — abstain rather than invent
ABSTAIN ungrounded draft — grounding: consistency 0.20 < 0.25 — abstain
ABSTAIN low confidence — confidence 0.4 < 0.6 — abstain over confident error

Decision log: 8 entries, hash-chain verify = true
Note: a working kernel demo, not superintelligence and not a production system.
```

## Honest stage

This is a **working kernel demo**, extracted/mirrored from the larger Omega
platform codebase (TypeScript monorepo: consent-core, policy-engine, ai-core,
vault-core, cosmos-engine, economic-kernel; FastAPI backend; Solidity phi-split
contracts). It is not a production system, has no users, makes no live model
calls, and claims no superintelligence or autonomous capability. The grounding
scorer is a deterministic keyword-overlap proxy, labelled as such in the source.
