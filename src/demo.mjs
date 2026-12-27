import { evaluate, DecisionLog } from "./kernel.mjs";
const now = new Date("2026-12-27T12:00:00Z");
const receipt = { id: "r1", subjectNodeId: "member-1", ring: "family", purpose: "summarize", grantedAt: "2026-12-01T00:00:00Z", revokedAt: null, dataHash: "demo", adapter: null };
const cites = [{ chunk_id: "c1", text: "Grandmother Rosa planted tomatoes every spring in the Santa Fe garden" }];
const base = { action: "summarize-memory", ring: "family", purpose: "summarize", receipt, citations: cites,
  draft: "Rosa planted tomatoes every spring in the garden", confidence: 0.9 };
const cases = [
  ["grounded + consented", base],
  ["wrong ring (work receipt, family data)", { ...base, receipt: { ...receipt, ring: "work" } }],
  ["revoked receipt", { ...base, receipt: { ...receipt, revokedAt: "2026-12-20T00:00:00Z" } }],
  ["purpose creep (share != summarize)", { ...base, purpose: "share" }],
  ["explicit denial wins", { ...base, denials: ["summarize-memory"] }],
  ["no citations", { ...base, citations: [] }],
  ["ungrounded draft", { ...base, draft: "Rosa won a sailing championship in Hawaii" }],
  ["low confidence", { ...base, confidence: 0.4 }],
];
const log = new DecisionLog();
for (const [name, req] of cases) {
  const r = evaluate(req, log, now);
  console.log(`${r.decision.padEnd(7)} ${name} — ${r.reasons.join("; ")}`);
}
console.log(`\nDecision log: ${log.entries.length} entries, hash-chain verify = ${log.verify()}`);
console.log("Note: a working kernel demo, not superintelligence and not a production system.");
