import { readFile } from 'node:fs/promises';

export function normalizeUsage(rows) {
  const seen = new Set();
  const records = [];

  for (const row of rows) {
    // Compare all supplied fields after normalizing the service name.
    const { date, region, requests, errors, p95_ms, cost_usd } = row;
    const service = row.service.trim().toLowerCase();
    const key = JSON.stringify([date, service, region, requests, errors, p95_ms, cost_usd]);

    if (seen.has(key)) continue;
    seen.add(key);

    records.push({
      date, service, region, requests, errors,
      p95_ms: p95_ms ?? null,
      cost_usd: cost_usd >= 0 ? cost_usd : null,
    });
  }

  return records.sort((a, b) => a.date.localeCompare(b.date) ||
    a.service.localeCompare(b.service) || a.region.localeCompare(b.region));
}

export async function loadUsage() {
  const file = new URL('../data/service-usage.json', import.meta.url);
  return normalizeUsage(JSON.parse(await readFile(file, 'utf8')));
}
