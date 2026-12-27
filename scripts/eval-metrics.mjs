import { readFileSync } from 'node:fs';

// One record per timed batch. Never infer usage or price from output length.
const batches = JSON.parse(readFileSync(process.argv[2], 'utf8'));
if (!Array.isArray(batches) || !batches.length) throw Error('Expected non-empty JSON array');
for (const row of batches) {
  if (!Number.isSafeInteger(row.cases) || row.cases < 1 ||
      !Number.isSafeInteger(row.passed) || row.passed < 0 || row.passed > row.cases ||
      !Number.isFinite(row.elapsedMs) || row.elapsedMs <= 0 ||
      (row.costUsd != null && (!Number.isFinite(row.costUsd) || row.costUsd < 0))) {
    throw Error('Invalid batch counts, elapsedMs or costUsd');
  }
}
const sum = field => batches.reduce((n, row) => n + row[field], 0);
const durations = batches.map(row => row.elapsedMs).sort((a,b) => a-b);
const mid = Math.floor(durations.length / 2);
const totalUsd = batches.every(row => row.costUsd != null) ? sum('costUsd') : null;
console.log(JSON.stringify({
  batches: batches.length, cases: sum('cases'), passed: sum('passed'),
  medianBatchMs: (durations[mid] + durations[Math.floor((durations.length-1)/2)]) / 2,
  totalUsd, usdPerCase: totalUsd === null ? null : totalUsd / sum('cases')
}, null, 2));
