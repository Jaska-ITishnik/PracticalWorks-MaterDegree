/** Presentation only: calculations and input validation live outside this component. */
export function InformationChart({
  rows,
  label,
  format,
}: {
  rows: { name: string; probability: number }[];
  label: string;
  format: (n: number) => string;
}) {
  return (
    <div className="information-chart" role="img" aria-label={label}>
      {rows.map((row, i) => (
        <div className="probability-bar" key={i}>
          <span title={row.name}>{row.name}</span>
          <div className="bar-track">
            <div style={{ width: `${row.probability * 100}%` }} />
          </div>
          <strong>{format(row.probability)}</strong>
        </div>
      ))}
    </div>
  );
}
