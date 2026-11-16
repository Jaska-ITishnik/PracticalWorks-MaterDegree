# InfoLab project plan

## Approved scope and decisions
Frontend-only React, TypeScript and Vite; hash routes; Uzbek Latin (default), English and Russian. No backend, accounts, grading, code execution, publication or remote repository creation. Browser-local algorithms remain separate from state, diagrams and content. Basic Hamming only (SECDED explanation); exact byte-based Huffman teaching format; guided ungraded practice.

## Milestones and acceptance criteria
| Milestone | Deliverables | Acceptance and verification | Status |
|---|---|---|---|
| M0 Source baseline | Physical page map, discrepancies, corrected fixtures | All 39 PDF pages reviewed; important image formulas and diagrams inspected; corrected reference calculations recorded | Source review complete |
| M1 Foundation | Shell, home, seven routes, responsive tokens, localization, safe storage | All routes work on desktop/mobile; all three locales complete; interpolation checked; route/state preserved; typecheck and root/subpath builds pass | Implemented; automated checks passed; visual browser verification pending |
| M2 ADC and information | Pure calculations, traces, visualizations and translated teaching content | ADC rounding/clipping and entropy/MI fixtures, boundaries, invalid inputs, language changes mid-step pass | Pending |
| M3 Coding | Shannon–Fano and Huffman trees, decoding, comparison and serializer | Prefix-free round trips; deterministic ties; 2.75-bit and 140-bit fixtures; exact metadata/padding accounting; malformed streams rejected | Pending |
| M4 Hamming | Parity matrix, error injection, syndrome, corrected habr example | Exhaustive four-bit single-error recovery; 8/16-bit cases; padding; honest multiple-error limitations | Pending |
| M5 Automata and Gray | Three DFAs, transitions, reflection and conversions | Exhaustive short-string predicates; corrected 110100 trace; Gray uniqueness/adjacency/inverse properties | Pending |
| M6 Release readiness | Accessibility/content review and deployment instructions | Full tests, locale checks, root/subpath builds, keyboard/mobile/reduced-motion checks; no fake outputs or missing translations | Pending |

## Foundation boundaries
Lab simulators are explicitly under development. Existing src/algorithms/index.ts is an unverified draft from the interrupted implementation, is not imported by the UI, and must be audited against the approved plan before M2–M5. No simulation milestone is complete.

## Algorithm conventions for later milestones
ADC: 1–12 bits, endpoint-inclusive voltage levels, explicit clipping, midpoint-up default and ties-to-even comparison. Entropy/MI: bits by default, nats conversion, zero contributions and strict validation. Shannon–Fano: sorted descending weights, code-point tie order, earliest balanced split, single symbol 0. Huffman: UTF-8 bytes, deterministic min-weight queue, left 0/right 1; storage 15-byte header + 5 bytes per alphabet entry + ceil(payload bits/8). Hamming: even parity, 4/8/16 data bits, r derived from 2^r >= m+r+1, UTF-8 and original-length padding. DFA: starts-with-1, ends-with-1, even parity. Gray: reflected binary code, widths 1–10, XOR conversion/inverse.

## Verification record
Foundation checks are recorded after execution below. Installation, tests and builds do not establish completion of future simulations.

### Foundation verification — 2026-11-17
- `npm run typecheck`: passed.
- `npm run check:translations`: 7 localization tests passed; tests include missing keys, mismatched variables, interpolation, unsupported locale values, unavailable/blocked storage and valid persistence.
- `npm test`: 11 tests passed across 2 files. Interaction checks cover all seven routes, under-development notices, uz/en/ru switching, unchanged hash, preserved notes across languages/navigation, document lang, mobile-menu toggle/Escape, stored locale and unknown routes.
- `npm run build`: passed; dist uses relative ./assets references.
- `npm run build:subpath`: passed; dist-subpath uses /PracticalWorks/assets references.
- `npm audit`: zero vulnerabilities after updating the inherited vulnerable Vitest 3 dependency to Vitest 5.1.0. New dependencies are React Router (hash routing), React Testing Library and jsdom (interaction verification). Existing Node 24 runtime was used; no new runtime installed.
- Browser: attempted local production preview on 127.0.0.1:4173. Chrome connection discovered but tab creation failed twice with a tooling timeout-configuration error before navigation. Desktop/mobile visual inspection, real-browser keyboard behavior and rendered subpath loading remain unverified. DOM tests do not replace visual checks.
- React review: checked stable route keys, controlled notes/select, effect cleanup, no language-key remounting, semantic headings, labelled controls, active-link indication, focus handling, keyboard dismissal, reduced-motion rules and no external runtime assets.
- Git: directory is not a Git repository; no commits, remotes, push or deployment performed.

### Next work
First perform desktop/mobile browser QA when the connection is available. Then begin M2 only when requested. Do not import the legacy algorithm draft without audit and algorithm regression tests. M2–M6 remain pending.
