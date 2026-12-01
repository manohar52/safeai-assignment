import { number, percent } from '../format';
import type { ServiceComparison } from '../summary';
import { RateChange } from './RateChange';

export function AttentionCallout({ row, onSelect }: {
  row: ServiceComparison;
  onSelect: (service: string) => void;
}) {
  return (
    <aside className="callout" aria-label="Service to investigate">
      <div>
        <strong>{row.service} had {number.format(row.errorChange ?? 0)} more failed requests</strong>
        <p>Error rate rose from {percent(row.baselineRate)} to {percent(row.rate)} <span className="separator">·</span> <RateChange value={row.rateChange} /></p>
      </div>
      <button onClick={() => onSelect(row.service)}>View {row.service} <span aria-hidden="true">→</span></button>
    </aside>
  );
}
