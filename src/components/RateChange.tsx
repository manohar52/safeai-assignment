export function RateChange({ value }: { value: number | null }) {
  if (value === null) return <span title="Comparison unavailable">—</span>;
  const rounded = Number(value.toFixed(2));
  const tone = rounded > 0 ? 'up' : rounded < 0 ? 'down' : 'flat';
  return <span className={`change ${tone}`}>{rounded > 0 ? '+' : ''}{rounded.toFixed(2)} pp</span>;
}
