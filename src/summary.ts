export interface UsageRecord {
  date: string;
  service: string;
  region: string;
  cost_usd: number | null;
  requests: number;
  errors: number;
}

export type Period = 'day' | 'week';

export interface DateWindow {
  start: string;
  end: string;
}

interface Counts {
  requests: number;
  errors: number;
}

function shiftDate(date: string, days: number) {
  return new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
}

export function getComparisonPeriods(latestDate: string, period: Period) {
  const days = period === 'day' ? 1 : 7;
  return {
    current: { start: shiftDate(latestDate, 1 - days), end: latestDate },
    previous: { start: shiftDate(latestDate, 1 - 2 * days), end: shiftDate(latestDate, -days) },
  };
}

export function hasFullCoverage(dates: string[], window: DateWindow) {
  const expectedDays = (Date.parse(window.end) - Date.parse(window.start)) / 86_400_000 + 1;
  return dates.filter(date => date >= window.start && date <= window.end).length === expectedDays;
}

export function summarizePeriod(records: UsageRecord[], window: DateWindow) {
  const total: Counts = { requests: 0, errors: 0 };
  const byService = new Map<string, Counts>();

  for (const row of records) {
    if (row.date < window.start || row.date > window.end) continue;

    const counts = byService.get(row.service) ?? { requests: 0, errors: 0 };
    counts.requests += row.requests;
    counts.errors += row.errors;
    byService.set(row.service, counts);
    total.requests += row.requests;
    total.errors += row.errors;
  }

  return { total, byService };
}

export function compareTotals(current?: Counts, previous?: Counts) {
  const requests = current?.requests ?? 0;
  const errors = current?.errors ?? 0;
  const rate = current && current.requests > 0 ? 100 * errors / requests : null;
  const baselineRate = previous && previous.requests > 0 ? 100 * previous.errors / previous.requests : null;
  return {
    requests,
    errors,
    rate,
    baselineRate,
    rateChange: rate === null || baselineRate === null ? null : rate - baselineRate,
    errorChange: current && previous ? errors - previous.errors : null,
  };
}

export type Comparison = ReturnType<typeof compareTotals>;
export type ServiceComparison = Comparison & { service: string };

export function findAttentionService(services: ServiceComparison[]) {
  return services.reduce<ServiceComparison | undefined>((highest, row) => {
    if (row.rateChange === null || row.rateChange <= 0) return highest;
    if (row.errorChange === null || row.errorChange <= (highest?.errorChange ?? 0)) return highest;
    return row;
  }, undefined);
}

export function summarizeRegionAndCost(records: UsageRecord[], window: DateWindow, service: string) {
  const errorsByRegion = new Map<string, number>();
  let totalErrors = 0;
  let costCents = 0;
  let knownCosts = 0;
  let missingCosts = 0;

  for (const row of records) {
    if (row.date < window.start || row.date > window.end || (service && row.service !== service)) continue;

    totalErrors += row.errors;
    errorsByRegion.set(row.region, (errorsByRegion.get(row.region) ?? 0) + row.errors);
    if (row.cost_usd === null) {
      missingCosts++;
    } else {
      costCents += Math.round(row.cost_usd * 100);
      knownCosts++;
    }
  }

  let topRegion: { name: string; errors: number; share: number } | undefined;
  for (const [name, errors] of errorsByRegion) {
    if (errors > (topRegion?.errors ?? 0)) {
      topRegion = { name, errors, share: 100 * errors / totalErrors };
    }
  }

  return {
    topRegion,
    onlyRegion: errorsByRegion.size === 1 ? errorsByRegion.keys().next().value : undefined,
    regionCount: errorsByRegion.size,
    cost: knownCosts > 0 ? costCents / 100 : null,
    missingCosts,
  };
}
