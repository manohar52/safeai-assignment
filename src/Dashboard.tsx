import { useMemo, useState } from 'react';
import { AttentionCallout } from './components/AttentionCallout';
import { DashboardFilters } from './components/DashboardFilters';
import { ServiceTable } from './components/ServiceTable';
import { Totals } from './components/Totals';
import { formatWindow } from './format';
import { useUsage } from './hooks/useUsage';
import { compareTotals, findAttentionService, getComparisonPeriods, hasFullCoverage, summarizePeriod, summarizeRegionAndCost, type Period, type UsageRecord } from './summary';

function UsageOverview({ records }: { records: UsageRecord[] }) {
  const [period, setPeriod] = useState<Period>('day');
  const [service, setService] = useState('');
  const [date, setDate] = useState('');
  const { dates, services } = useMemo(() => ({
    dates: [...new Set(records.map(row => row.date))].sort().reverse(),
    services: [...new Set(records.map(row => row.service))].sort(),
  }), [records]);

  const endDate = date || dates[0];
  const { windows, total, rows, attention, currentComplete, canCompare } = useMemo(() => {
    const windows = getComparisonPeriods(endDate, period);
    const current = summarizePeriod(records, windows.current);
    const currentComplete = hasFullCoverage(dates, windows.current);
    const canCompare = currentComplete && hasFullCoverage(dates, windows.previous);
    const previous = canCompare ? summarizePeriod(records, windows.previous) : undefined;
    const rows = services.map(service => ({
      service,
      ...compareTotals(current.byService.get(service), previous?.byService.get(service)),
    })).sort((a, b) => b.errors - a.errors);

    return {
      windows,
      currentComplete,
      canCompare,
      total: compareTotals(current.total, previous?.total),
      rows,
      attention: findAttentionService(rows),
    };
  }, [dates, endDate, period, records, services]);

  const selected = rows.find(row => row.service === service);
  const regionAndCost = summarizeRegionAndCost(records, windows.current, service);
  const baseline = formatWindow(windows.previous);

  return (
    <>
      <div className="heading">
        <div>
          <h1>Morning overview</h1>
          <p>{formatWindow(windows.current)} {canCompare && <> <span className="separator">·</span> Compared with {baseline}</>}</p>
          {!currentComplete && <p>Only available days are included in these totals.</p>}
        </div>
        <DashboardFilters
          period={period} date={endDate} dates={dates} service={service} services={services}
          onPeriodChange={setPeriod} onDateChange={setDate} onServiceChange={setService}
        />
      </div>
      {attention && <AttentionCallout row={attention} onSelect={setService} />}
      <Totals totals={selected ?? total} service={service} baseline={baseline} regionAndCost={regionAndCost} />
      <ServiceTable rows={selected ? [selected] : rows} service={service} onSelect={setService} />
    </>
  );
}

export function Dashboard() {
  const { state, retry } = useUsage();
  const records = state.status === 'ready' ? state.records : [];

  return (
    <>
      <header className="topbar">
        <div className="shell brand"><span className="brand-mark" aria-hidden="true">↗</span> Service operations</div>
      </header>
      <main className="shell">
        {records.length ? <UsageOverview records={records} /> : (
          <>
            <div className="heading"><h1>Morning overview</h1></div>
            {state.status === 'loading' && <p role="status">Loading service usage…</p>}
            {state.status === 'error' && (
              <div className="panel message" role="alert">
                <p>Couldn’t load service usage.</p>
                <button onClick={retry}>Try again</button>
              </div>
            )}
            {state.status === 'ready' && <p role="status">No usage records available.</p>}
          </>
        )}
      </main>
    </>
  );
}
