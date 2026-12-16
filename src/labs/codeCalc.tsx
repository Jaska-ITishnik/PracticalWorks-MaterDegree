import { sumExpression, WorkLines, type CalcStep } from '../components/lab/LabKit';
import type { Locale, Translate } from '../i18n';

type Row = { symbol: string; count: number; probability: number; code: string };

/**
 * Shared worked calculation for the Shannon–Fano and Huffman labs:
 * counts → probabilities → (construction) → lengths → L, H, efficiency, payload, fixed-length comparison.
 * `construction` is the method-specific step (splits or merges).
 */
export function codeSteps({
  rows,
  symbolCount,
  entropy,
  average,
  payloadBits,
  construction,
  t,
  language,
}: {
  rows: Row[];
  symbolCount: number;
  entropy: number;
  average: number;
  payloadBits: number;
  construction: CalcStep;
  t: Translate;
  language: Locale;
}): CalcStep[] {
  const f = (n: number) =>
    new Intl.NumberFormat(language, { maximumFractionDigits: 4 }).format(
      Math.abs(n) < 5e-13 ? 0 : n,
    );
  const s = (symbol: string) => JSON.stringify(symbol);
  const k = rows.length;
  const fixedLength = Math.max(1, Math.ceil(Math.log2(k)));
  const fixedBits = symbolCount * fixedLength;
  const diff = fixedBits - payloadBits;
  const percent = fixedBits ? f((100 * Math.abs(diff)) / fixedBits) : '0';
  return [
    {
      title: t('code.c.count'),
      formula: 'pᵢ = nᵢ / N',
      work: (
        <WorkLines
          lines={rows.map((r) => `p(${s(r.symbol)}) = ${r.count}/${symbolCount} = ${f(r.probability)}`)}
        />
      ),
      note: t('code.c.countNote', { total: symbolCount }),
    },
    construction,
    {
      title: t('code.c.lengths'),
      formula: 'ℓᵢ = |codeᵢ|',
      work: <WorkLines lines={rows.map((r) => `${s(r.symbol)} → ${r.code} → ℓ = ${r.code.length}`)} />,
      note: t('code.c.lengthsNote'),
    },
    {
      title: t('code.c.average'),
      formula: 'L = Σ pᵢ · ℓᵢ',
      work: `L = ${rows.map((r) => `${f(r.probability)}·${r.code.length}`).join(' + ')}`,
      result: t('code.c.averageUnit', { value: f(average) }),
    },
    {
      title: t('code.c.entropy'),
      formula: 'H = −Σ pᵢ · log₂ pᵢ',
      work: `H = ${sumExpression(rows.map((r) => f(-r.probability * Math.log2(r.probability))))}`,
      result: t('code.c.averageUnit', { value: f(entropy) }),
      note: t('code.c.entropyNote'),
    },
    {
      title: t('code.c.efficiency'),
      formula: 'η = H / L',
      work: `η = ${f(entropy)} / ${f(average)}`,
      result: t('code.c.efficiencyResult', {
        eff: f(average ? (100 * entropy) / average : 100),
        red: f(average - entropy),
      }),
      note: t('code.c.efficiencyNote'),
    },
    {
      title: t('code.c.payload'),
      formula: 'Σ nᵢ · ℓᵢ',
      work: rows.map((r) => `${r.count}·${r.code.length}`).join(' + '),
      result: t('code.c.payloadUnit', { value: payloadBits }),
    },
    {
      title: t('code.c.fixed'),
      formula: t('code.c.fixedFormula'),
      work: `⌈log₂ ${k}⌉ → ${fixedLength};  ${symbolCount} × ${fixedLength} = ${fixedBits}`,
      result: t('code.c.payloadUnit', { value: fixedBits }),
      note: t(diff >= 0 ? 'code.c.saved' : 'code.c.lost', {
        k,
        fixed: fixedBits,
        payload: payloadBits,
        diff: Math.abs(diff),
        percent,
      }),
    },
  ];
}
