/**
 * Deterministic finite automata over Σ = {0, 1} (PDF pp. 33–36).
 * Pure data + functions; no UI or locale dependencies.
 *
 * DFA-01: the PDF assignment asks for strings that START with 1, but its Python
 * code recognises strings that END with 1. They are separate machines here.
 * DFA-02: "110100" contains three 1s, not four, so the even-parity machine rejects it.
 */

export type Symbol01 = '0' | '1';
export type MachineId = 'endsWith1' | 'evenOnes' | 'startsWith1';

export type Dfa = {
  id: MachineId;
  states: string[];
  start: string;
  accepting: string[];
  delta: Record<string, Record<Symbol01, string>>;
};

export const machines: Record<MachineId, Dfa> = {
  // PDF example 1 (p. 33–34) and the PDF's Python code.
  endsWith1: {
    id: 'endsWith1',
    states: ['q0', 'q1'],
    start: 'q0',
    accepting: ['q1'],
    delta: { q0: { '0': 'q0', '1': 'q1' }, q1: { '0': 'q0', '1': 'q1' } },
  },
  // PDF example 2 (p. 34–35).
  evenOnes: {
    id: 'evenOnes',
    states: ['q0', 'q1'],
    start: 'q0',
    accepting: ['q0'],
    delta: { q0: { '0': 'q0', '1': 'q1' }, q1: { '0': 'q1', '1': 'q0' } },
  },
  // PDF practical assignment (p. 35): q2 is a "trap" state once the first symbol was 0.
  startsWith1: {
    id: 'startsWith1',
    states: ['q0', 'q1', 'q2'],
    start: 'q0',
    accepting: ['q1'],
    delta: {
      q0: { '0': 'q2', '1': 'q1' },
      q1: { '0': 'q1', '1': 'q1' },
      q2: { '0': 'q2', '1': 'q2' },
    },
  },
};

export const machineOrder: MachineId[] = ['endsWith1', 'evenOnes', 'startsWith1'];
export const maxInputLength = 32;

export class AutomatonError extends Error {
  constructor(readonly issue: 'alphabet' | 'length') {
    super(issue);
  }
}

export type Step = { index: number; from: string; symbol: Symbol01; to: string };
export type Run = { path: string[]; steps: Step[]; final: string; accepted: boolean };

export function run(dfa: Dfa, input: string): Run {
  if (!/^[01]*$/.test(input)) throw new AutomatonError('alphabet');
  if (input.length > maxInputLength) throw new AutomatonError('length');
  const path = [dfa.start];
  const steps: Step[] = [];
  for (let i = 0; i < input.length; i++) {
    const symbol = input[i] as Symbol01;
    const from = path[path.length - 1];
    const to = dfa.delta[from][symbol];
    steps.push({ index: i, from, symbol, to });
    path.push(to);
  }
  const final = path[path.length - 1];
  return { path, steps, final, accepted: dfa.accepting.includes(final) };
}

/** Plain-language reference predicates used to verify the machines exhaustively. */
export const predicates: Record<MachineId, (s: string) => boolean> = {
  endsWith1: (s) => s.endsWith('1'),
  evenOnes: (s) => [...s].filter((c) => c === '1').length % 2 === 0,
  startsWith1: (s) => s.startsWith('1'),
};

export const pdfStrings = ['101101', '101100', '110100', '1010110'] as const;
