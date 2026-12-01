import { number, percent } from '../format';
import type { Comparison, summarizeRegionAndCost } from '../summary';
import { RateChange } from './RateChange';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const share = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });

export function Totals({ totals, service, baseline, regionAndCost }: {
  totals: Comparison;
  service: string;
  baseline: string;
  regionAndCost: ReturnType<typeof summarizeRegionAndCost>;
}) {
  const { topRegion, onlyRegion, regionCount, cost, missingCosts } = regionAndCost;

  return (
    <section aria-label={service ? `${service} metrics` : 'All services metrics'} className="metrics" aria-live="polite">
      <div className="panel metric">
        <h2>Error rate</h2>
        <strong>{percent(totals.rate)}</strong>
        <div className="comparison">
          {number.format(totals.errors)} failed out of {number.format(totals.requests)} requests
        </div>
        <div className="comparison">
          {totals.rateChange === null ? 'Comparison unavailable' : <><RateChange value={totals.rateChange} /> vs. {baseline}</>}
        </div>
      </div>
      <div className="panel metric">
        <h2>{onlyRegion ? 'Service region' : 'Region with most failures'}</h2>
        <strong className="metric-region">{onlyRegion ?? topRegion?.name ?? '—'}</strong>
        <div className="comparison">
          {onlyRegion
            ? `${number.format(totals.errors)} failed requests`
            : topRegion
            ? `${number.format(topRegion.errors)} failures · ${share.format(topRegion.share / 100)} of failures`
            : regionCount > 0 ? 'No failed requests' : 'No regional data'}
        </div>
      </div>
      <div className="panel metric">
        <h2>{missingCosts ? 'Known cost (USD)' : 'Total cost (USD)'}</h2>
        <strong>{cost === null ? '—' : usd.format(cost)}</strong>
        {missingCosts > 0 && (
          <div className="comparison">
            Cost unavailable for {number.format(missingCosts)} {missingCosts === 1 ? 'record' : 'records'}
          </div>
        )}
      </div>
    </section>
  );
}
