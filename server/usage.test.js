import { expect, test } from 'vitest';
import { loadUsage, normalizeUsage } from './usage.js';

test('normalizes service names and removes only matching records', () => {
  const row = {
    date: '2026-10-01',
    service: 'payments-api',
    region: 'ap-south-1',
    requests: 100,
    errors: 5,
    p95_ms: null,
    cost_usd: -1,
  };
  const records = normalizeUsage([
    row,
    { ...row, service: ' Payments-API ' },
    { ...row, region: 'us-east-1' },
  ]);

  expect(records).toEqual([
    { ...row, cost_usd: null },
    { ...row, region: 'us-east-1', cost_usd: null },
  ]);
});

test('cleaning the bundled data preserves expected traffic and errors', async () => {
  const records = await loadUsage();

  expect(records).toHaveLength(240);
  expect(new Set(records.map(({ service }) => service)).size).toBe(8);
  expect(records.reduce((sum, { requests }) => sum + requests, 0)).toBe(44_817_354);
  expect(records.reduce((sum, { errors }) => sum + errors, 0)).toBe(168_255);
});
