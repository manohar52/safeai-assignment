import { DatePicker } from './DatePicker';
import type { Period } from '../summary';

export function DashboardFilters({ period, date, dates, service, services, onPeriodChange, onDateChange, onServiceChange }: {
  period: Period;
  date: string;
  dates: string[];
  service: string;
  services: string[];
  onDateChange: (date: string) => void;
  onPeriodChange: (period: Period) => void;
  onServiceChange: (service: string) => void;
}) {
  return (
    <div className="filters">
      <fieldset className="period-control">
        <legend>Period</legend>
        <div className="period-options">
          <button aria-pressed={period === 'day'} onClick={() => onPeriodChange('day')}>1 day</button>
          <button aria-pressed={period === 'week'} onClick={() => onPeriodChange('week')}>7 days</button>
        </div>
      </fieldset>
      <DatePicker label={period === 'day' ? 'Date' : 'Week ending'} value={date} dates={dates} onChange={onDateChange} />
      <label className="filter">
        Service
        <select value={service} onChange={event => onServiceChange(event.target.value)}>
          <option value="">All services</option>
          {services.map(name => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
    </div>
  );
}
