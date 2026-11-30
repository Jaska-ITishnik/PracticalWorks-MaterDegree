/** Endpoint-inclusive teaching ADC. Pure calculations; no UI or locale dependencies. */
export type Wave = 'sine' | 'triangle';
export type AdcConfig = {
  wave: Wave;
  frequency: number;
  amplitude: number;
  sampling: number;
  bits: number;
};
export type Sample = {
  time: number | null;
  value: number;
  quantized: number;
  index: number;
  code: string;
  error: number;
  clipped: boolean;
};
export const inputRange = { min: -5, max: 5 } as const;
export const defaultAdc: AdcConfig = {
  wave: 'sine',
  frequency: 2,
  amplitude: 4,
  sampling: 16,
  bits: 4,
};
export function validateAdc(c: AdcConfig): boolean {
  return (
    (c.wave === 'sine' || c.wave === 'triangle') &&
    Number.isFinite(c.frequency) &&
    c.frequency >= 0.1 &&
    c.frequency <= 20 &&
    Number.isFinite(c.amplitude) &&
    c.amplitude >= 0 &&
    c.amplitude <= 10 &&
    Number.isInteger(c.sampling) &&
    c.sampling >= 1 &&
    c.sampling <= 512 &&
    Number.isInteger(c.bits) &&
    c.bits >= 1 &&
    c.bits <= 12
  );
}
export function signal(c: AdcConfig, time: number): number {
  const phase = 2 * Math.PI * c.frequency * time;
  return (
    c.amplitude * (c.wave === 'sine' ? Math.sin(phase) : (2 / Math.PI) * Math.asin(Math.sin(phase)))
  );
}
export function quantize(value: number, bits: number): Omit<Sample, 'time'> {
  if (!Number.isFinite(value) || !Number.isInteger(bits) || bits < 1 || bits > 12)
    throw new RangeError('Invalid ADC input');
  const levels = 2 ** bits,
    step = 10 / (levels - 1);
  const bounded = Math.max(-5, Math.min(5, value));
  const index = Math.min(levels - 1, Math.max(0, Math.floor((bounded + 5) / step + 0.5)));
  const quantized = -5 + index * step;
  return {
    value,
    quantized,
    index,
    code: index.toString(2).padStart(bits, '0'),
    error: quantized - value,
    clipped: bounded !== value,
  };
}
export function simulateAdc(c: AdcConfig) {
  if (!validateAdc(c)) throw new RangeError('Invalid ADC configuration');
  const samples: Sample[] = Array.from({ length: c.sampling }, (_, k) => ({
    time: k / c.sampling,
    ...quantize(signal(c, k / c.sampling), c.bits),
  }));
  return {
    samples,
    levels: 2 ** c.bits,
    step: 10 / (2 ** c.bits - 1),
    aliasing: c.wave === 'sine' && c.amplitude > 0 && c.sampling <= 2 * c.frequency,
  };
}
export const pdfValues = [0.4, 1.2, 2.8, 3.1, 2.5, 1.4] as const;
/** Source-only manual rule: nonnegative volts rounded to nearest integer, ties upward. */
export function pdfExample(): Sample[] {
  return pdfValues.map((value) => {
    const quantized = Math.floor(value + 0.5);
    return {
      time: null,
      value,
      quantized,
      index: quantized,
      code: quantized.toString(2).padStart(4, '0'),
      error: quantized - value,
      clipped: false,
    };
  });
}
