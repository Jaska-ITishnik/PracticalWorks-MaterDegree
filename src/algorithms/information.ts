/** Discrete information measures in bits. No UI, locale or browser dependencies. */
export const probabilityTolerance = 1e-9;
export type InformationIssue = 'probability' | 'sum' | 'names' | 'pairs' | 'categories';
export class InformationError extends Error {
  constructor(public readonly issue: InformationIssue) {
    super(issue);
  }
}
export type Outcome = { name: string; probability: number };
export function measureEntropy(outcomes: Outcome[]) {
  if (
    !outcomes.length ||
    outcomes.length > 32 ||
    outcomes.some((o) => !o.name.trim() || o.name.length > 60) ||
    new Set(outcomes.map((o) => o.name.trim())).size !== outcomes.length
  )
    throw new InformationError('names');
  if (
    outcomes.some((o) => !Number.isFinite(o.probability) || o.probability < 0 || o.probability > 1)
  )
    throw new InformationError('probability');
  const sum = outcomes.reduce((s, o) => s + o.probability, 0);
  if (Math.abs(sum - 1) > probabilityTolerance) throw new InformationError('sum');
  const rows = outcomes.map((o) => ({
    ...o,
    contribution: o.probability === 0 ? 0 : -o.probability * Math.log2(o.probability),
  }));
  return { sum, rows, bits: rows.reduce((s, o) => s + o.contribution, 0) };
}
export const pdfX = ['1', '1', '1', '0', '0', '0', '1', '0', '0'];
export const pdfY = ['0', '1', '1', '0', '0', '1', '0', '0', '1'];
/** Comma, semicolon or whitespace separated literal categories, never executable code. */
export function parseObservations(text: string): string[] {
  if (text.length > 20000) throw new InformationError('pairs');
  const stripped = text.trim().replace(/^\[/, '').replace(/\]$/, '').trim();
  if (!stripped) return [];
  // Empty comma/semicolon fields are errors rather than silently dropped observations.
  if (/(^|[,;])\s*([,;]|$)/.test(stripped)) throw new InformationError('pairs');
  return stripped.split(/[,;\s]+/);
}
export function measureMutualInformation(x: string[], y: string[]) {
  if (
    !x.length ||
    x.length !== y.length ||
    x.length > 512 ||
    [...x, ...y].some((s) => !s.trim() || s.length > 60)
  )
    throw new InformationError('pairs');
  const xs = [...new Set(x)],
    ys = [...new Set(y)];
  if (xs.length > 16 || ys.length > 16) throw new InformationError('categories');
  const xCounts = new Map(xs.map((a) => [a, 0])),
    yCounts = new Map(ys.map((b) => [b, 0]));
  const joint = new Map<string, number>();
  x.forEach((a, i) => {
    const b = y[i],
      key = JSON.stringify([a, b]);
    xCounts.set(a, xCounts.get(a)! + 1);
    yCounts.set(b, yCounts.get(b)! + 1);
    joint.set(key, (joint.get(key) ?? 0) + 1);
  });
  const cells = xs.flatMap((a) =>
    ys.map((b) => {
      const count = joint.get(JSON.stringify([a, b])) ?? 0;
      const probability = count / x.length;
      const px = xCounts.get(a)! / x.length,
        py = yCounts.get(b)! / x.length;
      return {
        x: a,
        y: b,
        count,
        probability,
        px,
        py,
        contribution: count === 0 ? 0 : probability * Math.log2(probability / (px * py)),
      };
    }),
  );
  const raw = cells.reduce((s, c) => s + c.contribution, 0);
  // Only remove possible negative floating-point residue; real MI is nonnegative.
  const bits = raw < 0 && raw > -1e-12 ? 0 : raw;
  return {
    count: x.length,
    xs,
    ys,
    cells,
    xMarginals: xs.map((value) => ({
      value,
      count: xCounts.get(value)!,
      probability: xCounts.get(value)! / x.length,
    })),
    yMarginals: ys.map((value) => ({
      value,
      count: yCounts.get(value)!,
      probability: yCounts.get(value)! / x.length,
    })),
    bits,
    nats: bits * Math.LN2,
  };
}
