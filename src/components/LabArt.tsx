import type { ReactElement } from 'react';
import type { LabSlug } from '../content/labs';

/**
 * Small decorative illustration for each lab's introduction.
 * It is aria-hidden: the surrounding translated text carries the meaning.
 * Colours come from CSS (`currentColor` = lab accent, `.art-soft` = tint).
 */
export function LabArt({ slug }: { slug: LabSlug }) {
  return (
    <svg className="lab-art" viewBox="0 0 320 180" aria-hidden="true" focusable="false">
      {art[slug]}
    </svg>
  );
}

const mono = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' };

const sine = Array.from({ length: 41 }, (_, i) => {
  const x = 20 + i * 7;
  const y = 80 - 45 * Math.sin((i / 40) * Math.PI * 2);
  return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
}).join(' ');

const art: Record<LabSlug, ReactElement> = {
  adc: (
    <g>
      {[35, 57.5, 80, 102.5, 125].map((y) => (
        <line key={y} x1="16" x2="304" y1={y} y2={y} className="art-grid" />
      ))}
      <path d={sine} className="art-line" />
      {[0, 5, 10, 15, 20, 25, 30, 35, 40].map((i) => {
        const x = 20 + i * 7;
        const y = 80 - 45 * Math.sin((i / 40) * Math.PI * 2);
        const q = 80 + Math.round((y - 80) / 22.5) * 22.5;
        return (
          <g key={i}>
            <line x1={x} x2={x} y1={80} y2={q} className="art-stem" />
            <rect x={x - 4} y={q - 4} width="8" height="8" className="art-fill" />
            <text x={x} y="166" textAnchor="middle" className="art-text" style={mono}>
              {Math.round((125 - q) / 22.5)
                .toString(2)
                .padStart(3, '0')}
            </text>
          </g>
        );
      })}
    </g>
  ),
  information: (
    <g>
      {[
        [0.5, 'A'],
        [0.25, 'B'],
        [0.125, 'C'],
        [0.125, 'D'],
      ].map(([p, s], i) => (
        <g key={s as string}>
          <rect
            x={34 + i * 52}
            y={140 - (p as number) * 220}
            width="36"
            height={(p as number) * 220}
            rx="5"
            className={i ? 'art-soft' : 'art-fill'}
          />
          <text x={52 + i * 52} y="162" textAnchor="middle" className="art-text" style={mono}>
            {s}
          </text>
        </g>
      ))}
      <text x="258" y="78" textAnchor="middle" className="art-big">
        H
      </text>
      <text x="258" y="108" textAnchor="middle" className="art-text" style={mono}>
        1.75 bit
      </text>
    </g>
  ),
  'shannon-fano': (
    <g>
      <rect x="110" y="12" width="100" height="28" rx="8" className="art-soft" />
      <text x="160" y="31" textAnchor="middle" className="art-text" style={mono}>
        ABCD
      </text>
      <path d="M140 40 L80 80 M180 40 L240 80" className="art-edge" />
      <text x="100" y="58" className="art-bit" style={mono}>
        0
      </text>
      <text x="212" y="58" className="art-bit" style={mono}>
        1
      </text>
      <rect x="50" y="80" width="60" height="28" rx="8" className="art-fill" />
      <text x="80" y="99" textAnchor="middle" className="art-text-on" style={mono}>
        A
      </text>
      <rect x="205" y="80" width="70" height="28" rx="8" className="art-soft" />
      <text x="240" y="99" textAnchor="middle" className="art-text" style={mono}>
        BCD
      </text>
      <path d="M228 108 L200 140 M252 108 L280 140" className="art-edge" />
      <rect x="180" y="140" width="40" height="26" rx="8" className="art-fill" />
      <text x="200" y="158" textAnchor="middle" className="art-text-on" style={mono}>
        B
      </text>
      <rect x="258" y="140" width="48" height="26" rx="8" className="art-soft" />
      <text x="282" y="158" textAnchor="middle" className="art-text" style={mono}>
        CD
      </text>
    </g>
  ),
  huffman: (
    <g>
      <circle cx="160" cy="34" r="20" className="art-fill" />
      <text x="160" y="40" textAnchor="middle" className="art-text-on" style={mono}>
        5
      </text>
      <path d="M146 48 L96 112 M174 48 L224 112" className="art-edge" />
      <circle cx="90" cy="126" r="18" className="art-soft" />
      <text x="90" y="132" textAnchor="middle" className="art-text" style={mono}>
        2
      </text>
      <circle cx="230" cy="126" r="18" className="art-soft" />
      <text x="230" y="132" textAnchor="middle" className="art-text" style={mono}>
        3
      </text>
      <text x="110" y="80" className="art-bit" style={mono}>
        0
      </text>
      <text x="200" y="80" className="art-bit" style={mono}>
        1
      </text>
    </g>
  ),
  hamming: (
    <g>
      {[1, 2, 3, 4, 5, 6, 7].map((n, i) => {
        const parity = n === 1 || n === 2 || n === 4;
        const flipped = n === 6;
        return (
          <g key={n}>
            <rect
              x={20 + i * 41}
              y="62"
              width="34"
              height="44"
              rx="6"
              className={parity ? 'art-fill' : flipped ? 'art-alert' : 'art-soft'}
            />
            <text
              x={37 + i * 41}
              y="90"
              textAnchor="middle"
              className={parity ? 'art-text-on' : 'art-text'}
              style={mono}
            >
              {parity ? 'P' : flipped ? '✕' : 'D'}
            </text>
            <text x={37 + i * 41} y="128" textAnchor="middle" className="art-small" style={mono}>
              {n}
            </text>
          </g>
        );
      })}
      <text x="160" y="160" textAnchor="middle" className="art-text" style={mono}>
        s = 110₂ = 6
      </text>
    </g>
  ),
  automata: (
    <g>
      <path d="M18 90 H52" className="art-arrow" />
      <circle cx="90" cy="90" r="34" className="art-soft" />
      <text x="90" y="97" textAnchor="middle" className="art-text" style={mono}>
        q0
      </text>
      <circle cx="230" cy="90" r="34" className="art-soft" />
      <circle cx="230" cy="90" r="27" className="art-ring" />
      <text x="230" y="97" textAnchor="middle" className="art-text" style={mono}>
        q1
      </text>
      <path d="M118 72 Q160 44 202 72" className="art-edge" />
      <path d="M202 108 Q160 136 118 108" className="art-edge" />
      <text x="160" y="46" textAnchor="middle" className="art-bit" style={mono}>
        1
      </text>
      <text x="160" y="146" textAnchor="middle" className="art-bit" style={mono}>
        0
      </text>
    </g>
  ),
  gray: (
    <g>
      {['000', '001', '011', '010', '110', '111', '101', '100'].map((code, i) => (
        <g key={code}>
          {code.split('').map((bit, j) => (
            <rect
              key={j}
              x={64 + i * 26}
              y={34 + j * 32}
              width="22"
              height="28"
              rx="4"
              className={bit === '1' ? 'art-fill' : 'art-soft'}
            />
          ))}
        </g>
      ))}
      <text x="160" y="148" textAnchor="middle" className="art-small" style={mono}>
        000 → 001 → 011 → 010 → …
      </text>
      <path d="M48 64 h-20 v64 h20" className="art-edge" />
    </g>
  ),
};
