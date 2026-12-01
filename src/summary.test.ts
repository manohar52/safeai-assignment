import { expect, test } from 'vitest';
import { compareTotals, findAttentionService, getComparisonPeriods, hasFullCoverage, summarizePeriod, summarizeRegionAndCost } from './summary';

test('compares adjacent calendar windows and weights rates by requests', () => {
  expect(getComparisonPeriods('2026-11-01', 'day')).toEqual({
    current: { start: '2026-11-01', end: '2026-11-01' },
    previous: { start: '2026-10-31', end: '2026-10-31' },
  });

  const { current, previous } = getComparisonPeriods('2026-10-30', 'week');
  expect(current).toEqual({ start: '2026-10-24', end: '2026-10-30' });
  expect(previous).toEqual({ start: '2026-10-17', end: '2026-10-23' });

  const records = [
    { service: 'search', region: 'ap-southeast-1', cost_usd: 10, date: '2026-10-24', requests: 100, errors: 10 },
    { service: 'search', region: 'ap-southeast-1', cost_usd: 10, date: '2026-10-30', requests: 900, errors: 0 },
    { service: 'search', region: 'ap-southeast-1', cost_usd: 10, date: '2026-10-23', requests: 1000, errors: 5 },
  ];
  const latest = summarizePeriod(records, current);
  const baseline = summarizePeriod(records, previous);
  expect(latest.byService.get('search')).toEqual({ requests: 1000, errors: 10 });
  expect(compareTotals(latest.total, baseline.total)).toMatchObject({
    rate: 1,
    baselineRate: 0.5,
    rateChange: 0.5,
    errorChange: 5,
  });
  expect(compareTotals(latest.byService.get('search'), undefined).rateChange).toBeNull();
});

test('prioritizes added failures among services with rising error rates', () => {
  const baseline = { requests: 100, errors: 5 };
  const services = [
    { service: 'tiny', ...compareTotals({ requests: 10, errors: 6 }, baseline) },
    { service: 'improving', ...compareTotals({ requests: 2000, errors: 50 }, baseline) },
    { service: 'lower-volume', ...compareTotals({ requests: 20, errors: 4 }, baseline) },
    { service: 'search', ...compareTotals({ requests: 100, errors: 20 }, baseline) },
  ];
  expect(findAttentionService(services)?.service).toBe('search');
  expect(findAttentionService(services.slice(1, 3))).toBeUndefined();
});

test('requires every date in a window for a comparison', () => {
  const { current, previous } = getComparisonPeriods('2026-10-03', 'day');
  expect(hasFullCoverage(['2026-10-01', '2026-10-03'], current)).toBe(true);
  expect(hasFullCoverage(['2026-10-01', '2026-10-03'], previous)).toBe(false);

  const week = getComparisonPeriods('2026-10-03', 'week').current;
  expect(hasFullCoverage(['2026-10-01', '2026-10-02', '2026-10-03'], week)).toBe(false);
});

test('summarizes regional failures and excludes missing costs in the selected scope', () => {
  const { current } = getComparisonPeriods('2026-10-30', 'day');
  const records = [
    { date: current.end, service: 'search', region: 'east', requests: 500, errors: 30, cost_usd: null },
    { date: current.end, service: 'auth', region: 'west', requests: 500, errors: 10, cost_usd: 20.43 },
    { date: '2026-10-29', service: 'auth', region: 'west', requests: 500, errors: 80, cost_usd: 100 },
  ];

  expect(summarizeRegionAndCost(records, current, '')).toEqual({
    topRegion: { name: 'east', errors: 30, share: 75 },
    onlyRegion: undefined,
    regionCount: 2,
    cost: 20.43,
    missingCosts: 1,
  });
  expect(summarizeRegionAndCost(records, current, 'search')).toMatchObject({
    topRegion: { name: 'east', errors: 30, share: 100 },
    onlyRegion: 'east',
    cost: null,
    missingCosts: 1,
  });
});
