import { describe, expect, it } from 'vitest';
import {
  AutomatonError,
  machineOrder,
  machines,
  predicates,
  run,
  type Dfa,
} from '../src/algorithms/automata';

const allStrings = (maxLength: number) => {
  const out = [''];
  for (let len = 1; len <= maxLength; len++)
    for (let v = 0; v < 2 ** len; v++) out.push(v.toString(2).padStart(len, '0'));
  return out;
};

describe('finite automata', () => {
  it('are complete deterministic machines over {0,1}', () => {
    for (const id of machineOrder) {
      const dfa: Dfa = machines[id];
      expect(dfa.states).toContain(dfa.start);
      for (const s of dfa.states)
        for (const a of ['0', '1'] as const) expect(dfa.states).toContain(dfa.delta[s][a]);
    }
  });
  it('agree with their plain-language predicate for every string up to length 12', () => {
    for (const id of machineOrder)
      for (const s of allStrings(12)) expect(run(machines[id], s).accepted).toBe(predicates[id](s));
  });
  it('reproduce the PDF traces for example 1 (ends with 1)', () => {
    expect(run(machines.endsWith1, '101101').path).toEqual([
      'q0',
      'q1',
      'q0',
      'q1',
      'q1',
      'q0',
      'q1',
    ]);
    expect(run(machines.endsWith1, '101101').accepted).toBe(true);
    expect(run(machines.endsWith1, '101100').path).toEqual([
      'q0',
      'q1',
      'q0',
      'q1',
      'q1',
      'q0',
      'q0',
    ]);
    expect(run(machines.endsWith1, '101100').accepted).toBe(false);
  });
  it('corrects the PDF even-parity trace for 110100: three ones, rejected (DFA-02)', () => {
    const r = run(machines.evenOnes, '110100');
    expect([...'110100'].filter((c) => c === '1')).toHaveLength(3);
    expect(r.path).toEqual(['q0', 'q1', 'q0', 'q0', 'q1', 'q1', 'q1']);
    expect(r.accepted).toBe(false);
  });
  it('separates starts-with-1 from the PDF code that ends with 1 (DFA-01)', () => {
    const starts = run(machines.startsWith1, '1010110');
    expect(starts.path).toEqual(['q0', 'q1', 'q1', 'q1', 'q1', 'q1', 'q1', 'q1']);
    expect(starts.accepted).toBe(true);
    expect(run(machines.endsWith1, '1010110').accepted).toBe(false);
    expect(run(machines.startsWith1, '').accepted).toBe(false);
    expect(run(machines.startsWith1, '0111').final).toBe('q2');
  });
  it('treats the empty string by the start state', () => {
    expect(run(machines.evenOnes, '').accepted).toBe(true);
    expect(run(machines.endsWith1, '').accepted).toBe(false);
  });
  it('rejects invalid symbols and over-long input', () => {
    expect(() => run(machines.endsWith1, '1021')).toThrow(AutomatonError);
    expect(() => run(machines.endsWith1, '1'.repeat(33))).toThrow(AutomatonError);
  });
});
