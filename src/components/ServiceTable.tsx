import { number, percent } from '../format';
import type { ServiceComparison } from '../summary';
import { RateChange } from './RateChange';

export function ServiceTable({ rows, service, onSelect }: {
  rows: ServiceComparison[];
  service: string;
  onSelect: (service: string) => void;
}) {
  return (
    <section className="panel breakdown" aria-labelledby="services-heading">
      <div className="section-heading">
        <h2 id="services-heading">Service breakdown</h2>
        {service && <button className="clear" onClick={() => onSelect('')}>Show all services</button>}
      </div>
      <div className="table-scroll">
        <table>
          <thead><tr>
            <th scope="col">Service</th>
            <th scope="col">Requests</th>
            <th scope="col" aria-sort="descending">Failed requests <span aria-hidden="true">↓</span></th>
            <th scope="col">Error rate</th>
            <th scope="col">Rate change <abbr title="Percentage points">(pp)</abbr></th>
          </tr></thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.service} className={row.service === service ? 'selected' : undefined} onClick={() => onSelect(row.service)}>
                <th scope="row"><button className="service-button" aria-pressed={row.service === service} onClick={event => { event.stopPropagation(); onSelect(row.service); }}>{row.service}</button></th>
                <td>{number.format(row.requests)}</td>
                <td>{number.format(row.errors)}</td>
                <td>{percent(row.rate)}</td>
                <td><RateChange value={row.rateChange} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
