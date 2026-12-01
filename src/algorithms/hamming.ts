/**
 * Basic (non-extended) Hamming code with EVEN parity, as in the PDF (pp. 23–32).
 * Pure functions; no UI or locale dependencies.
 *
 * Positions are 1-based. Parity bits sit at powers of two (1, 2, 4, 8, 16, …).
 * Parity bit p covers every position i with (i & p) !== 0.
 * The number of parity bits r is the smallest r with 2^r ≥ m + r + 1 (m data bits).
 *
 * Limitation (HAM-02): the decoder assumes AT MOST ONE flipped bit per block.
 * With two or more errors the syndrome is the XOR of the error positions, so the
 * decoder may "correct" the wrong bit or point outside the block.
 */

export const dataLengths = [4, 8, 16] as const;
export type DataLength = (typeof dataLengths)[number];
export const maxTextBytes = 64;

export class HammingError extends Error {
  constructor(readonly issue: 'bits' | 'length' | 'text' | 'textLength') {
    super(issue);
  }
}

export const isPowerOfTwo = (n: number) => n > 0 && (n & (n - 1)) === 0;

/** Smallest r with 2^r ≥ m + r + 1. */
export function parityCount(m: number): number {
  if (!Number.isInteger(m) || m < 1) throw new HammingError('length');
  let r = 0;
  while (2 ** r < m + r + 1) r++;
  return r;
}

export type Layout = {
  m: number;
  r: number;
  n: number;
  parityPositions: number[];
  dataPositions: number[];
};

export function layout(m: number): Layout {
  const r = parityCount(m);
  const n = m + r;
  const parityPositions: number[] = [];
  const dataPositions: number[] = [];
  for (let i = 1; i <= n; i++) (isPowerOfTwo(i) ? parityPositions : dataPositions).push(i);
  return { m, r, n, parityPositions, dataPositions };
}

/** Positions (1-based) checked by parity bit p within a block of length n, including p itself. */
export function coverage(p: number, n: number): number[] {
  const out: number[] = [];
  for (let i = 1; i <= n; i++) if (i & p) out.push(i);
  return out;
}

const assertBits = (bits: string) => {
  if (!/^[01]*$/.test(bits)) throw new HammingError('bits');
};

export type ParityDetail = {
  position: number;
  /** Data positions this parity bit is computed from (p itself excluded). */
  covered: number[];
  ones: number;
  value: 0 | 1;
};

export type Encoded = Layout & {
  data: string;
  /** Codeword with parity bits still set to 0 (the PDF's "Стало" step). */
  withEmptyParity: string;
  codeword: string;
  parity: ParityDetail[];
};

export function encodeBlock(data: string): Encoded {
  assertBits(data);
  if (!data.length) throw new HammingError('length');
  const shape = layout(data.length);
  const word = Array<number>(shape.n + 1).fill(0);
  shape.dataPositions.forEach((pos, k) => (word[pos] = Number(data[k])));
  const withEmptyParity = word.slice(1).join('');
  const parity = shape.parityPositions.map((p): ParityDetail => {
    const covered = coverage(p, shape.n).filter((i) => i !== p);
    const ones = covered.reduce((sum, i) => sum + word[i], 0);
    return { position: p, covered, ones, value: (ones % 2) as 0 | 1 };
  });
  for (const detail of parity) word[detail.position] = detail.value;
  return { ...shape, data, withEmptyParity, codeword: word.slice(1).join(''), parity };
}

export type Check = {
  position: number;
  received: 0 | 1;
  /** Parity recomputed from the received data bits (what the sender would have sent). */
  recomputed: 0 | 1;
  mismatch: boolean;
};

export type Decoded = {
  checks: Check[];
  /** Sum of mismatching parity positions = XOR of all covered-ones checks. */
  syndrome: number;
  status: 'clean' | 'corrected' | 'outside';
  /** Codeword after correction (unchanged for 'clean' and 'outside'). */
  corrected: string;
  data: string;
};

/** Decode one received block of length n = m + r. Assumes at most one error. */
export function decodeBlock(received: string, m: number): Decoded {
  assertBits(received);
  const shape = layout(m);
  if (received.length !== shape.n) throw new HammingError('length');
  const bit = (i: number) => Number(received[i - 1]) as 0 | 1;
  const checks = shape.parityPositions.map((p): Check => {
    const ones = coverage(p, shape.n)
      .filter((i) => i !== p)
      .reduce((sum, i) => sum + bit(i), 0);
    const recomputed = (ones % 2) as 0 | 1;
    return { position: p, received: bit(p), recomputed, mismatch: recomputed !== bit(p) };
  });
  const syndrome = checks.reduce((sum, c) => sum + (c.mismatch ? c.position : 0), 0);
  let corrected = received;
  let status: Decoded['status'] = 'clean';
  if (syndrome > shape.n) status = 'outside';
  else if (syndrome > 0) {
    status = 'corrected';
    corrected = flip(received, syndrome);
  }
  const data = shape.dataPositions.map((i) => corrected[i - 1]).join('');
  return { checks, syndrome, status, corrected, data };
}

/** Flip the bit at 1-based position. */
export function flip(bits: string, position: number): string {
  if (position < 1 || position > bits.length) throw new HammingError('length');
  return (
    bits.slice(0, position - 1) + (bits[position - 1] === '1' ? '0' : '1') + bits.slice(position)
  );
}

/* ---------- Text mode (UTF-8, as corrected in HAM-02) ---------- */

export function textToBits(text: string): string {
  const bytes = new TextEncoder().encode(text);
  if (bytes.length > maxTextBytes) throw new HammingError('textLength');
  return Array.from(bytes, (b) => b.toString(2).padStart(8, '0')).join('');
}

export type TextBlock = { index: number; data: string; padding: number; encoded: Encoded };

/** Split UTF-8 bits into m-bit blocks; the last block is zero-padded and the padding is reported. */
export function encodeText(text: string, m: DataLength) {
  const bits = textToBits(text);
  const blocks: TextBlock[] = [];
  for (let start = 0, index = 0; start < bits.length; start += m, index++) {
    const chunk = bits.slice(start, start + m);
    const padding = m - chunk.length;
    blocks.push({
      index,
      data: chunk + '0'.repeat(padding),
      padding,
      encoded: encodeBlock(chunk + '0'.repeat(padding)),
    });
  }
  return { bits, bytes: bits.length / 8, blocks };
}

/**
 * Join decoded data blocks, drop padding using the original bit length, and decode UTF-8.
 * Invalid byte sequences (possible after uncorrected errors) become U+FFFD.
 */
export function bitsToText(dataBits: string, originalBits: number): string {
  const used = dataBits.slice(0, originalBits);
  const bytes = new Uint8Array(used.length / 8);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(used.slice(i * 8, i * 8 + 8), 2);
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

/** Bits of one character as the PDF intends (correct UTF-8/ASCII, HAM-01). */
export const charBits = (c: string) => textToBits(c);
