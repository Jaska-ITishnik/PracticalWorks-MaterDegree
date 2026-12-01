import { describe, expect, it } from 'vitest';
import {
  HammingError,
  bitsToText,
  coverage,
  decodeBlock,
  encodeBlock,
  encodeText,
  flip,
  layout,
  parityCount,
  textToBits,
} from '../src/algorithms/hamming';

const allWords = (m: number) =>
  Array.from({ length: 2 ** m }, (_, v) => v.toString(2).padStart(m, '0'));

describe('Hamming layout', () => {
  it('derives r from 2^r >= m + r + 1', () => {
    expect([1, 4, 8, 11, 12, 16, 26, 27].map(parityCount)).toEqual([2, 3, 4, 4, 5, 5, 5, 6]);
    expect(layout(16).parityPositions).toEqual([1, 2, 4, 8, 16]);
    expect(layout(16).n).toBe(21);
    expect(layout(8).n).toBe(12);
    expect(layout(4).n).toBe(7);
  });
  it('matches the PDF coverage rule: bit 12 is checked by parity bits 4 and 8', () => {
    const checkers = layout(16).parityPositions.filter((p) => coverage(p, 21).includes(12));
    expect(checkers).toEqual([4, 8]);
    expect(coverage(2, 7)).toEqual([2, 3, 6, 7]);
  });
});

describe('Hamming encoding', () => {
  it('encodes the textbook (7,4) word 1011 as 0110011 with even parity', () => {
    const e = encodeBlock('1011');
    expect(e.withEmptyParity).toBe('0010011');
    expect(e.codeword).toBe('0110011');
    expect(e.parity.map((p) => p.value)).toEqual([0, 1, 0]);
  });
  it('reproduces the corrected habr blocks (HAM-01) computed with the PDF algorithm', () => {
    expect(textToBits('ha')).toBe('0110100001100001');
    expect(textToBits('br')).toBe('0110001001110010');
    const ha = encodeBlock(textToBits('ha'));
    expect(ha.withEmptyParity).toBe('000011001000011000001');
    expect(ha.codeword).toBe('010111011000011100001');
    expect(encodeBlock(textToBits('br')).codeword).toBe('000111010010011010010');
    // The PDF's own data bits (hex digits read as decimal) give the PDF's printed word.
    expect(encodeBlock('0100010000111101').codeword).toBe('100110000100001011101');
  });
  it('every codeword has even parity in every check group', () => {
    for (const word of allWords(8)) {
      const e = encodeBlock(word);
      for (const p of e.parityPositions) {
        const ones = coverage(p, e.n).filter((i) => e.codeword[i - 1] === '1').length;
        expect(ones % 2).toBe(0);
      }
    }
  });
});

describe('Hamming decoding', () => {
  it('reports no error for every clean 4- and 8-bit codeword', () => {
    for (const m of [4, 8]) {
      for (const word of allWords(m)) {
        const d = decodeBlock(encodeBlock(word).codeword, m);
        expect(d.syndrome).toBe(0);
        expect(d.status).toBe('clean');
        expect(d.data).toBe(word);
      }
    }
  });
  it('corrects every single-bit error exhaustively for 4 and 8 data bits', () => {
    for (const m of [4, 8]) {
      for (const word of allWords(m)) {
        const e = encodeBlock(word);
        for (let pos = 1; pos <= e.n; pos++) {
          const d = decodeBlock(flip(e.codeword, pos), m);
          expect(d.syndrome).toBe(pos);
          expect(d.status).toBe('corrected');
          expect(d.corrected).toBe(e.codeword);
          expect(d.data).toBe(word);
        }
      }
    }
  });
  it('corrects every single-bit error for sampled 16-bit words', () => {
    for (let v = 0; v < 2 ** 16; v += 997) {
      const word = v.toString(2).padStart(16, '0');
      const e = encodeBlock(word);
      for (let pos = 1; pos <= 21; pos++)
        expect(decodeBlock(flip(e.codeword, pos), 16).data).toBe(word);
    }
  });
  it('finds the PDF bit-11 error from mismatching checks 1 + 2 + 8', () => {
    const e = encodeBlock(textToBits('ha'));
    const d = decodeBlock(flip(e.codeword, 11), 16);
    expect(d.checks.filter((c) => c.mismatch).map((c) => c.position)).toEqual([1, 2, 8]);
    expect(d.syndrome).toBe(11);
    expect(bitsToText(d.data, 16)).toBe('ha');
  });
  it('is honest about two errors: miscorrection or a position outside the block (HAM-02)', () => {
    const e4 = encodeBlock('1011');
    const two = flip(flip(e4.codeword, 1), 2);
    const d4 = decodeBlock(two, 4);
    expect(d4.syndrome).toBe(3); // 1 XOR 2
    expect(d4.status).toBe('corrected');
    expect(d4.data).not.toBe('1011'); // bit 3 was wrongly flipped
    const e8 = encodeBlock('10110011');
    const d8 = decodeBlock(flip(flip(e8.codeword, 4), 9), 8);
    expect(d8.syndrome).toBe(13);
    expect(d8.status).toBe('outside');
    // Two errors always give a nonzero syndrome (a XOR b) that is neither error position,
    // so the basic decoder never restores the original codeword.
    for (let a = 1; a <= 7; a++)
      for (let b = a + 1; b <= 7; b++) {
        const d = decodeBlock(flip(flip(e4.codeword, a), b), 4);
        expect(d.syndrome).toBe(a ^ b);
        expect(d.syndrome).not.toBe(0);
        expect(d.corrected).not.toBe(e4.codeword);
      }
  });
  it('rejects invalid input', () => {
    expect(() => encodeBlock('10a1')).toThrow(HammingError);
    expect(() => encodeBlock('')).toThrow(HammingError);
    expect(() => decodeBlock('0110', 4)).toThrow(HammingError);
    expect(() => flip('0101', 5)).toThrow(HammingError);
  });
});

describe('Hamming text mode (UTF-8)', () => {
  it('round-trips multilingual text with padding and corrects one error per block', () => {
    for (const text of ['habr', 'Salom, dunyo', 'Привет', 'o‘zbek', '🙂']) {
      for (const m of [4, 8, 16] as const) {
        const { bits, blocks } = encodeText(text, m);
        const totalPadding = blocks.reduce((s, b) => s + b.padding, 0);
        expect(blocks.length * m - totalPadding).toBe(bits.length);
        const damaged = blocks.map((b, i) => flip(b.encoded.codeword, (i % b.encoded.n) + 1));
        const recovered = damaged.map((w) => decodeBlock(w, m).data).join('');
        expect(bitsToText(recovered, bits.length)).toBe(text);
      }
    }
  });
  it('uses UTF-8 bytes, not ord().zfill(8), for non-ASCII characters', () => {
    expect(textToBits('ж')).toBe('1101000010110110');
    expect(encodeText('', 8).blocks).toEqual([]);
    expect(() => textToBits('x'.repeat(65))).toThrow(HammingError);
  });
});
