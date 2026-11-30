import type { Sample } from '../algorithms/adc';
export type ChartPoint = { time: number; value: number };
export function AdcChart({
  curve,
  samples,
  stage,
  selected,
  pdf,
  levels,
  label,
  xLabel,
  yLabel,
  originalLabel,
  quantizedLabel,
  levelLabel,
}: {
  curve: ChartPoint[];
  samples: Sample[];
  stage: number;
  selected: number;
  pdf: boolean;
  levels: number[];
  label: string;
  xLabel: string;
  yLabel: string;
  originalLabel: string;
  quantizedLabel: string;
  levelLabel: string;
}) {
  const x = (v: number) => 65 + v * 660;
  const y = (v: number) => 190 - v * 13;
  const position = (s: Sample, i: number) => (pdf ? i / 5 : s.time!);
  return (
    <svg className="adc-chart" viewBox="0 0 780 390" role="img" aria-label={label}>
      <title>{label}</title>
      <desc>
        {originalLabel}. {quantizedLabel}. {levelLabel}.
      </desc>
      {[-10, -5, 0, 5, 10].map((v) => (
        <g key={v}>
          <line x1="65" x2="725" y1={y(v)} y2={y(v)} stroke="#e0e5e1" />
          <text x="55" y={y(v) + 4} textAnchor="end">
            {v}
          </text>
        </g>
      ))}
      {stage >= 2
        ? levels.map((v, i) => (
            <line
              key={i}
              x1="65"
              x2="725"
              y1={y(v)}
              y2={y(v)}
              stroke="#98733d"
              strokeDasharray="3 6"
              opacity=".45"
            />
          ))
        : null}
      <path d="M65 45V330H735" stroke="#64786e" fill="none" />
      <text x="65" y="25">
        {yLabel}
      </text>
      <text x="390" y="377" textAnchor="middle">
        {xLabel}
      </text>
      {(pdf ? [0, 0.2, 0.4, 0.6, 0.8, 1] : [0, 0.25, 0.5, 0.75, 1]).map((v) => (
        <text key={v} x={x(v)} y="350" textAnchor="middle">
          {pdf ? Math.round(v * 5) + 1 : v}
        </text>
      ))}
      {!pdf ? (
        <polyline
          points={curve.map((p) => `${x(p.time)},${y(p.value)}`).join(' ')}
          stroke="#176c57"
          strokeWidth="2"
          fill="none"
        />
      ) : null}
      {stage >= 1 || pdf
        ? samples.map((s, i) => (
            <g key={i} opacity={i === selected ? 1 : 0.65}>
              <line
                x1={x(position(s, i))}
                x2={x(position(s, i))}
                y1={y(0)}
                y2={y(s.value)}
                stroke="#6377aa"
                strokeDasharray="2 3"
              />
              <circle
                cx={x(position(s, i))}
                cy={y(s.value)}
                r={i === selected ? 6 : 3}
                fill="#4767ad"
                stroke="white"
              />
              {stage >= 2 ? (
                <>
                  <line
                    x1={x(position(s, i))}
                    x2={x(position(s, i))}
                    y1={y(s.value)}
                    y2={y(s.quantized)}
                    stroke="#b66c26"
                  />
                  <rect
                    x={x(position(s, i)) - 4}
                    y={y(s.quantized) - 4}
                    width="8"
                    height="8"
                    fill="#a4671d"
                    stroke={i === selected ? '#382b19' : 'white'}
                    strokeWidth="2"
                  />
                </>
              ) : null}
            </g>
          ))
        : null}
    </svg>
  );
}
