// Omega / AETERNA kernel demo — consent/policy gates, abstention, decision log.
// Mirrors logic in the source repo: monorepo/packages/consent-core (ring-exact,
// deny-by-default receipts), monorepo/packages/policy-engine (deny wins,
// purpose-limited grants, audit log), apps/api/omega_ai/scorer.py (citation
// grounding gate, 0.25 threshold) + offline.py (keyword-overlap scorer).
// Doctrine: never claim superintelligence; prefer abstention over confident
// error; capability is subordinate to consent and policy.
import { createHash } from "node:crypto";

export const RINGS = ["family", "friends", "work", "public"];
export const MIN_CONSISTENCY = 0.25;
export const MIN_CONFIDENCE = 0.6;

export function isReceiptActive(r, now = new Date()) {
  if (!r || r.revokedAt) return false;
  if (r.expiresAt) { const t = Date.parse(r.expiresAt); if (Number.isNaN(t) || t <= now.getTime()) return false; }
  return true;
}
// Exact-ring match only; no hierarchy, no cross-ring inheritance.
export function canAccess(requiredRing, receipt, now = new Date()) {
  return !!receipt && isReceiptActive(receipt, now) && receipt.ring === requiredRing;
}

const STOP = new Set("the a an and or but in on at to for of with is are was were be been i you he she it we they my your his her its our their this that these those as by from not no so have has had what which who whom yourself".split(" "));
const words = (t) => new Set((t.toLowerCase().match(/[a-z][a-z\-']{2,}/g) || []).filter(w => !STOP.has(w)));
export function consistencyScore(text, citations) {
  const w = words(text); if (!w.size) return 0;
  const corpus = words(citations.map(c => c.text || "").join(" "));
  if (!corpus.size) return 0;
  return [...w].filter(x => corpus.has(x)).length / w.size;
}

export class DecisionLog {
  constructor() { this.entries = []; this.prev = "GENESIS"; }
  append(kind, detail) {
    const body = JSON.stringify({ seq: this.entries.length, kind, detail, prev: this.prev });
    const hash = createHash("sha256").update(body).digest("hex");
    const e = { seq: this.entries.length, kind, detail, prev: this.prev, hash };
    this.entries.push(e); this.prev = hash; return e;
  }
  verify() {
    let prev = "GENESIS";
    for (const e of this.entries) {
      const body = JSON.stringify({ seq: e.seq, kind: e.kind, detail: e.detail, prev });
      if (e.prev !== prev || createHash("sha256").update(body).digest("hex") !== e.hash) return false;
      prev = e.hash;
    } return true;
  }
}

/**
 * Evaluate a proposed AI action. Order is fixed and capability comes last:
 *  1. consent gate (ring-exact receipt)   2. policy gate (explicit deny wins,
 *     purpose must match grant)            3. grounding gate (citations +
 *     consistency)                          4. confidence gate (abstain below
 *     threshold rather than guess).
 * Returns {decision: "ALLOW"|"DENY"|"ABSTAIN", reasons[], score} and logs it.
 */
export function evaluate(req, log = new DecisionLog(), now = new Date()) {
  const reasons = [];
  const done = (decision, score = null) => {
    const r = { decision, reasons, score };
    log.append(decision, { action: req.action, ring: req.ring, reasons, score });
    return r;
  };
  if (!canAccess(req.ring, req.receipt, now)) { reasons.push("consent: no active exact-ring receipt (deny-by-default)"); return done("DENY"); }
  if (req.receipt.purpose !== req.purpose) { reasons.push(`policy: purpose '${req.purpose}' != granted '${req.receipt.purpose}'`); return done("DENY"); }
  if ((req.denials || []).includes(req.action)) { reasons.push("policy: explicit denial wins over grant"); return done("DENY"); }
  if (!req.citations?.length) { reasons.push("grounding: no citations — abstain rather than invent"); return done("ABSTAIN", 0); }
  const score = consistencyScore(req.draft || "", req.citations);
  if (score < MIN_CONSISTENCY) { reasons.push(`grounding: consistency ${score.toFixed(2)} < ${MIN_CONSISTENCY} — abstain`); return done("ABSTAIN", score); }
  if ((req.confidence ?? 0) < MIN_CONFIDENCE) { reasons.push(`confidence ${req.confidence} < ${MIN_CONFIDENCE} — abstain over confident error`); return done("ABSTAIN", score); }
  reasons.push("consent, policy, grounding, confidence gates all passed");
  return done("ALLOW", score);
}
