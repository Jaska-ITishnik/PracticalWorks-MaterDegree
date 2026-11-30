import { inputRange, type Sample } from '../algorithms/adc';

export type ChartPoint = { time: number; value: number };
export type Level = { value: number; index: number; code: string };

const W = 820;
const H = 400;
const L = 64;
const R = 736;
const T = 22;
const B = 312;

/**
 * Presentation-only ADC chart. Each stage adds one visual layer:
 * 0 curve · 1 sample stems · 2 level grid + snap to level · 3 binary codes.
 */
export function AdcChart({
  curve,
  samples,
  stage,
  selected,
  onSelect,
  pdf,
  levels,
  step,
  bits,
  yLimit,
  text,
}: {
  curve: ChartPoint[];
  samples: Sample[];
  stage: number;
  selected: number;
  onSelect: (index: number) => void;
  pdf: boolean;
  levels: Level[];
  step: number;
  bits: number;
  /** Half-height of the visible voltage range (non-PDF mode). */
  yLimit: number;
  text: { label: string; desc: string; x: string; y: string; outside: string };
}) {
  const yMin = pdf ? -0.5 : -yLimit;
  const yMax = pdf ? 4.5 : yLimit;
  const x = (t: number) => L + t * (R - L);
  const y = (v: number) => B - ((v - yMin) / (yMax - yMin)) * (B - T);
  const sx = (s: Sample, i: number) => x(pdf ? (i + 0.5) / samples.length : s.time!);
  const yTicks = pdf
    ? [0, 1, 2, 3, 4]
    : yLimit > 5.5
      ? [-10, -5, 0, 5, 10].filter((v) => Math.abs(v) <= yLimit)
      : [-5, -2.5, 0, 2.5, 5];
  const xTicks = pdf ? samples.map((_, i) => i) : [0, 0.25, 0.5, 0.75, 1];
  const spacing = (R - L) / Math.max(1, samples.length);
  const showAllCodes = stage >= 3 && bits * 7.8 + 6 <= spacing;
  const labelLevels = stage >= 2 && levels.length <= 16;
  const dense = samples.length > 96;
  const sel = samples[selected];
  const deltaPx = Math.abs(y(step) - y(0));

  return (
    <svg
      className={`adc-svg stage-${stage}`}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={text.label}
    >
      <title>{text.label}</title>
      <desc>{text.desc}</desc>
      <defs>
        <pattern id="adc-hatch" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M0 8L8 0" className="adc-hatch-line" />
        </pattern>
      </defs>

      {/* Region outside the −5…+5 V converter range */}
      {!pdf && yLimit > inputRange.max * 1.08 + 1e-9 ? (
        <g className="adc-outside">
          <rect x={L} y={y(yMax)} width={R - L} height={y(5) - y(yMax)} fill="url(#adc-hatch)" />
          <rect x={L} y={y(-5)} width={R - L} height={y(yMin) - y(-5)} fill="url(#adc-hatch)" />
          <text x={R - 6} y={y(yMax) + 16} textAnchor="end">
            {text.outside}
          </text>
        </g>
      ) : null}

      {/* Highlight band for the selected sample */}
      {(stage >= 1 || pdf) && sel ? (
        <rect
          className="adc-focus"
          x={Math.max(L, sx(sel, selected) - Math.max(6, Math.min(16, spacing / 2)))}
          width={Math.max(12, Math.min(32, spacing))}
          y={T}
          height={B - T}
          rx="6"
        />
      ) : null}
      {yTicks.map((v) => (
        <g key={v} className="adc-grid">
          <line x1={L} x2={R} y1={y(v)} y2={y(v)} />
          <text x={L - 10} y={y(v) + 5} textAnchor="end">
            {v}
          </text>
        </g>
      ))}

      {/* Quantization levels */}
      {stage >= 2
        ? levels.map((level) => (
            <g key={level.index} className="adc-level">
              <line x1={L} x2={R} y1={y(level.value)} y2={y(level.value)} />
              {labelLevels ? (
                <text x={R + 8} y={y(level.value) + 4}>
                  {stage >= 3 ? level.code : `#${level.index}`}
                </text>
              ) : null}
            </g>
          ))
        : null}

      <path d={`M${L} ${T - 6}V${B}H${R + 4}`} className="adc-axis" />
      <text x={L} y={T - 8} className="adc-axis-title" textAnchor="start" dx="8">
        {text.y}
      </text>
      <text x={(L + R) / 2} y={H - 6} textAnchor="middle" className="adc-axis-title">
        {text.x}
      </text>
      {xTicks.map((v) => (
        <text
          key={v}
          x={pdf ? x((v + 0.5) / samples.length) : x(v)}
          y={B + 22}
          textAnchor="middle"
          className="adc-tick"
        >
          {pdf ? v + 1 : v}
        </text>
      ))}

      {!pdf ? (
        <polyline
          className="adc-curve"
          points={curve.map((p) => `${x(p.time).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')}
        />
      ) : null}

      {stage >= 1 || pdf
        ? samples.map((s, i) => {
            const cx = sx(s, i);
            const active = i === selected;
            return (
              <g
                key={i}
                className={active ? 'adc-sample is-active' : 'adc-sample'}
                onClick={() => onSelect(i)}
              >
                <line className="adc-stem" x1={cx} x2={cx} y1={y(0)} y2={y(s.value)} />
                {stage >= 2 ? (
                  <line className="adc-snap" x1={cx} x2={cx} y1={y(s.value)} y2={y(s.quantized)} />
                ) : null}
                <circle
                  className="adc-dot"
                  cx={cx}
                  cy={y(s.value)}
                  r={active ? 7 : dense ? 2.5 : 4.5}
                />
                {stage >= 2 ? (
                  <rect
                    className="adc-square"
                    x={cx - (active ? 6 : dense ? 2.5 : 4.5)}
                    y={y(s.quantized) - (active ? 6 : dense ? 2.5 : 4.5)}
                    width={active ? 12 : dense ? 5 : 9}
                    height={active ? 12 : dense ? 5 : 9}
                  />
                ) : null}
                {stage >= 3 && (showAllCodes || active) ? (
                  <text className="adc-code" x={cx} y={B + 46} textAnchor="middle">
                    {s.code}
                  </text>
                ) : null}
                {/* Larger invisible hit target */}
                <rect
                  className="adc-hit"
                  x={cx - Math.max(4, spacing / 2)}
                  width={Math.max(8, spacing)}
                  y={T}
                  height={B - T}
                />
              </g>
            );
          })
        : null}

      {/* Δ bracket next to the selected sample */}
      {stage >= 2 && sel && !pdf && deltaPx >= 12 ? (
        <g className="adc-delta">
          {(() => {
            const q = sel.quantized;
            const other = q + step <= inputRange.max + 1e-9 ? q + step : q - step;
            const bx = sx(sel, selected) + 16;
            return (
              <>
                <path
                  d={`M${bx - 4} ${y(q)}H${bx}V${y(other)}H${bx - 4}`}
                  className="adc-delta-line"
                />
                <text x={bx + 6} y={(y(q) + y(other)) / 2 + 5}>
                  Δ
                </text>
              </>
            );
          })()}
        </g>
      ) : null}
    </svg>
  );
}
