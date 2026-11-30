/**
 * Course map. `formula` is mathematical notation and is intentionally not translated.
 * `status` reflects whether the lab has a real, tested simulator.
 */
export const labs = [
  {
    slug: 'adc',
    number: '01',
    pages: '1–6',
    icon: '∿',
    status: 'ready',
    formula: 'N = 2ⁿ · Δ = (Vmax − Vmin) / (N − 1)',
  },
  {
    slug: 'information',
    number: '02',
    pages: '7–10',
    icon: 'H',
    status: 'ready',
    formula: 'H = − Σ pᵢ · log₂ pᵢ [bit]',
  },
  {
    slug: 'shannon-fano',
    number: '03',
    pages: '11–15',
    icon: '⑂',
    status: 'ready',
    formula: 'L = Σ pᵢ · ℓᵢ ≥ H',
  },
  {
    slug: 'huffman',
    number: '04',
    pages: '16–22',
    icon: '⋈',
    status: 'ready',
    formula: 'w = w₁ + w₂, w₁ ≤ w₂ ≤ wₖ',
  },
  {
    slug: 'hamming',
    number: '05',
    pages: '23–32',
    icon: '⊕',
    status: 'soon',
    formula: '2ʳ ≥ m + r + 1',
  },
  {
    slug: 'automata',
    number: '06',
    pages: '33–36',
    icon: '⇄',
    status: 'soon',
    formula: 'δ(q, a) = q′',
  },
  {
    slug: 'gray',
    number: '07',
    pages: '37–39',
    icon: '▧',
    status: 'soon',
    formula: 'g = b ⊕ (b ≫ 1)',
  },
] as const;

export type Lab = (typeof labs)[number];
export type LabSlug = Lab['slug'];
