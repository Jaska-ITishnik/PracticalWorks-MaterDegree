/**
 * Course map. `formula` is mathematical notation and is intentionally not translated.
 */
export const labs = [
  {
    slug: 'adc',
    number: '01',
    pages: '1–6',
    icon: '∿',
    formula: 'N = 2ⁿ · Δ = (Vmax − Vmin) / (N − 1)',
  },
  {
    slug: 'information',
    number: '02',
    pages: '7–10',
    icon: 'H',
    formula: 'H = − Σ pᵢ · log₂ pᵢ [bit]',
  },
  {
    slug: 'shannon-fano',
    number: '03',
    pages: '11–15',
    icon: '⑂',
    formula: 'L = Σ pᵢ · ℓᵢ ≥ H',
  },
  {
    slug: 'huffman',
    number: '04',
    pages: '16–22',
    icon: '⋈',
    formula: 'w = w₁ + w₂, w₁ ≤ w₂ ≤ wₖ',
  },
  {
    slug: 'hamming',
    number: '05',
    pages: '23–32',
    icon: '⊕',
    formula: '2ʳ ≥ m + r + 1',
  },
  {
    slug: 'automata',
    number: '06',
    pages: '33–36',
    icon: '⇄',
    formula: 'δ(q, a) = q′',
  },
  {
    slug: 'gray',
    number: '07',
    pages: '37–39',
    icon: '▧',
    formula: 'g = b ⊕ (b ≫ 1)',
  },
] as const;

export type Lab = (typeof labs)[number];
export type LabSlug = Lab['slug'];
