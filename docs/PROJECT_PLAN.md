# InfoLab project plan

## Approved scope and decisions
Frontend-only React, TypeScript and Vite; hash routes; Uzbek Latin (default), English and Russian. No backend, accounts, grading or code execution. Publication was later authorized by the user: Netlify production site (2026-11-17) and automatic deploys from GitHub `master` (2026-11-30). Browser-local algorithms remain separate from state, diagrams and content. Basic Hamming only (SECDED explanation); exact Huffman teaching format using code-point identifiers; guided ungraded practice.

## Milestones and acceptance criteria
| Milestone | Deliverables | Acceptance and verification | Status |
|---|---|---|---|
| M0 Source baseline | Physical page map, discrepancies, corrected fixtures | All 39 PDF pages reviewed; important image formulas and diagrams inspected; corrected reference calculations recorded | Source review complete |
| M1 Foundation | Shell, home, seven routes, responsive tokens, localization, safe storage | All routes work on desktop/mobile; all three locales complete; interpolation checked; route/state preserved; typecheck and root/subpath builds pass | Implemented and redesigned (Phase A); automated checks passed; desktop/mobile headless-Chrome screenshots inspected; manual real-browser keyboard pass pending |
| M2 ADC and information | Pure calculations, traces, visualizations and translated teaching content | ADC rounding/clipping and entropy/MI fixtures, boundaries, invalid inputs, language changes mid-step pass | Implemented; ADC interior redesigned (Phase B); information interior redesign pending; automated checks passed |
| M3 Coding | Shannon–Fano and Huffman trees, decoding, comparison and serializer | Prefix-free round trips; deterministic ties; 2.75-bit and 140-bit fixtures; exact metadata/padding accounting; malformed streams rejected | Implemented; automated checks passed; interior redesign (Phase B) pending |
| M4 Hamming | Parity matrix, error injection, syndrome, corrected habr example | Exhaustive four-bit single-error recovery; 8/16-bit cases; padding; honest multiple-error limitations | Implemented 2026-12-01 on the new lesson layout; automated checks passed; desktop/mobile screenshots inspected |
| M5 Automata and Gray | Three DFAs, transitions, reflection and conversions | Exhaustive short-string predicates; corrected 110100 trace; Gray uniqueness/adjacency/inverse properties | Implemented 2026-12-01 on the new lesson layout; automated checks passed; desktop/mobile screenshots inspected |
| M6 Release readiness | Accessibility/content review and deployment instructions | Full tests, locale checks, root/subpath builds, keyboard/mobile/reduced-motion checks; no fake outputs or missing translations | In progress: CI tests + automatic Netlify deploy, docs updated. Remaining: manual keyboard/screen-reader and reduced-motion pass in a real browser; Phase B redesign of labs 2–4 |

## Current boundaries
All seven practical works have tested, interactive simulators in uz/en/ru. Labs 1 and 5–7 use the new guided lesson layout; labs 2–4 still use their first-generation interiors inside the new page shell (Phase B pending). The unverified legacy draft `src/algorithms/index.ts` was never imported and has been deleted (2026-12-01).

## Lab motivation and worked calculations — 2026-12-16
Feedback from the Lab 1 defense: students must be able to answer “why is it needed?”, “real-life example” and “how does it help us?”, and the calculations must be easier to follow.
- Every lab page now opens with a “Why this topic matters” section (three cards: why we need it, a real-life example, what it gives us), in uz/en/ru. The examples were chosen so they are factually safe: CD/phone audio rates, Morse code, DEFLATE/PNG/JPEG/MP3 Huffman stages, ECC (SECDED) memory, turnstile/regex, rotary encoders.
- New shared `WorkedCalc` panel (LabKit): numbered steps, each showing plain-language purpose → general formula → the same formula with the current numbers → result → short reason. All numbers come from the same pure algorithm results the tables use; nothing is recomputed differently.
  - Lab 1: selected sample: t = i/fs, x(t), N = 2ᵇ, Δ, clipping, k = ⌊(x′+5)/Δ+0.5⌋ (separate exact-halfway note), q, e with the Δ/2 bound, bit-weight expansion of the code, bits per second. PDF mode: ⌊x+0.5⌋ rounding.
  - Lab 2: Σp check, self-information per outcome, contributions, sum, H/Hmax; MI: n, p(x), p(y), each observed cell contribution (max 24 lines), sum, bound 0 ≤ I ≤ min(H(X),H(Y)).
  - Labs 3–4: counts → probabilities, splits (Δ of weights) or merges, code lengths, L, H, η = H/L, payload Σnᵢℓᵢ, comparison with ⌈log₂K⌉ fixed-length code; Lab 4 also storage arithmetic (15 + 8K, ⌈bits/8⌉, padding, total vs UTF-8).
  - Lab 5: redundancy r/n and why 2ʳ ≥ m+r+1; XOR line per parity bit; per-group re-check sₖ and syndrome as sum + binary.
  - Lab 6: δ applications so far and the final q ∈ F decision. Lab 7: binary/shift/bitwise XOR and the inverse running XOR, with bit-weight expansions.
- Verification: `npm test` 97 passed (new `tests/worked-calc.test.tsx`: motivation cards on all 7 labs × 3 languages, ADC midpoint sample k = 8 with halfway note, Shannon–Fano 48 − 44 = 4 bits saved and η = 100 %, Huffman 15 + 8·10 = 95-byte table, Hamming S = 1 + 2 + 8 = 11 = 1011₂ in en and ru); translation check passed; typecheck and root/subpath builds passed. Headless Chrome screenshots inspected for desktop (1440 px) and mobile (390 px): motivation cards, ADC/information/Shannon–Fano/Huffman storage/Hamming/automata/Gray panels, Russian MI panel.
- Known limit: displayed terms are rounded to 4 decimals, so a hand-added sum of the shown terms can differ from the exact result in the last digit.

## Algorithm conventions for later milestones
ADC: 1–12 bits, endpoint-inclusive voltage levels, explicit clipping, midpoint-up default and ties-to-even comparison. Entropy/MI: bits by default, nats conversion, zero contributions and strict validation. Shannon–Fano: sorted descending weights, code-point tie order, earliest balanced split, single symbol 0. Huffman: Unicode code points matching Shannon–Fano, deterministic min-weight queue, left 0/right 1; storage 15-byte header + 8 bytes per code-point/frequency entry + ceil(payload bits/8). UTF-8 byte length is a separate baseline. Hamming: even parity, 4/8/16 data bits, r derived from 2^r >= m+r+1, UTF-8 and original-length padding. DFA: starts-with-1, ends-with-1, even parity. Gray: reflected binary code, widths 1–10, XOR conversion/inverse.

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
Phase B: redesign the interiors of lab 2 (information), lab 3 (Shannon–Fano) and lab 4 (Huffman) with the shared LabKit. Then a manual real-browser keyboard, screen-reader and reduced-motion pass (M6).

## Practical work 1 — ADC implementation
- Added pure `src/algorithms/adc.ts`, controlled `src/labs/AdcLab.tsx`, and presentation-only `src/labs/AdcChart.tsx`. The legacy algorithm draft remains disconnected.
- Sources: physical PDF pp.1–6, especially p.5 figure and p.6 rounding code; source discrepancy ADC-01.
- Signals: sine, triangular, separate six-value PDF hand-rounding demonstration. Generated wave window is 0 <= t < 1 second, phase zero, no DC offset. Frequency .1–20 Hz, peak amplitude 0–10 V, integer sampling 1–512 Hz, bit depth 1–12. Input range fixed at -5…+5 V.
- Quantizer: 2^b endpoint-inclusive levels, step 10/(2^b-1); clamp input first, choose nearest level index with midpoint ties upward. Zero is not a representable level. Error is reconstructed minus ORIGINAL sample, including overload when clipped. Only nonclipped samples have the half-step error bound.
- PDF mode: nearest integer volt with halves upward, four-bit notation, no invented sample timestamps or curve. It does not use the bipolar configurable quantizer. Python ties-to-even discrepancy explained in all three languages.
- Four independently selectable stages; sample inspection slider; actual result table; stage-dependent curve, points, level lines and square quantized markers. At high bit depths at most 32 actual level lines are drawn and the limitation is labelled; all levels are used by calculations.
- State is held above route pages, preserving parameters/stage/selection across language and route changes. Invalid fields replace stale results with translated validation. Reset restores defaults.
- Theory: alias warning at/below twice sine frequency (nonzero amplitude), equality/phase caveat, band limitation and ideal reconstruction assumptions, triangular-wave harmonics and finite graph limitations. No reconstruction is claimed or simulated.

### ADC verification — 2026-11-17
- `npm test`: 21 passed across 4 files (7 ADC algorithm tests, 3 ADC integration tests, 4 foundation tests, 7 locale tests).
- Boundaries: all bit-depth endpoints/clipping, midpoint neighbors, fixed-width codes, half-step error bound, sample timing/caps, triangle quarter-cycle values, invalid/nonfinite inputs, source code fixture.
- DOM integration: active configuration and selected stage/sample preserved through uz/ru/en, translated warning and validation, reset, route navigation, PDF separation/codes/unknown timestamps. Existing navigation tests updated for the real ADC and second select control.
- `npm run typecheck`, `npm run check:translations`, `npm run build`, `npm run build:subpath`: passed.
- React quality review: pure calculations isolated; memoized curve/results; controlled inputs; no translated text in state; accessible labels/pressed stage buttons/live explanations; scrollable table and chart; no animation dependency.
- Chrome inventory available, but tab creation again failed before navigation with the browser tool's timeoutMs configuration error. Desktop/mobile screenshots, actual keyboard interaction and visual layout remain UNVERIFIED. DOM checks are not a substitute for those checks.
- Nothing deployed or pushed. M2 remains partially complete because lab 2 is not implemented.

## Practical work 2 — Statistical measurement of information
- Pure `src/algorithms/information.ts` is separate from controlled `src/labs/InformationLab.tsx` and presentation-only `src/labs/InformationChart.tsx`. The old unverified index.ts is not imported.
- A: editable outcome names/probabilities; PDF [.2,.3,.1,.4], exam distributions [.5,.3,.1,.1] and [.1,.2,.4,.3]; equal and certain examples. Add/remove outcomes (1–32), unique nonempty names <=60 characters, finite probabilities in [0,1]. Sum tolerance is 1e-9; no silent normalization. Empty probability fields are invalid rather than zero. Names/categories are user data, not translated.
- Entropy formula H=-sum(p log2 p), zero-probability contribution defined as zero. Probability bars have labels and a complete HTML contribution table. Invalid edits hide stale calculations while retaining the independent MI section.
- B: editable paired category sequences with PDF preset, independent and identical-variable examples. Comma/semicolon/whitespace separators; optional outer brackets; no executable input. Equal nonzero length, max512 pairs and max16 categories per variable; reject empty fields and oversized categories.
- MI: complete joint count matrix including zero cells and row/column totals; X/Y marginal counts/probabilities; expandable joint probability/contribution table; I=sum(pxy log2(pxy/(px py))). Zero cells contribute zero; individual negative contributions are explained; only tiny negative floating residue is clamped. Results in bits with nats conversion for PDF comparison.
- Educational text: certainty/equiprobability, base-2 vs natural logarithm, empirical estimates, finite-sample limits and explicit noncausation statement. No runtime translation or network calculation dependencies.
- Both sections retain raw edits across route and uz/en/ru changes; all formulas, controls, errors, chart/table labels and dynamic result units are localized.

### Information verification — 2026-11-17
- `npm test`: 34 tests passed across 6 files (9 information algorithm tests, 4 information UI tests, 21 existing tests).
- Tests cover PDF entropy/grades/MI values, joint/marginal counts, known uniform/certain distributions, zero contributions, tolerance acceptance/rejection, independence, identity, symmetry/relabeling, invalid/nonfinite/oversized inputs, parser rules, live invalidation, outcome editing/add/remove, active uz/ru/en switching and route-state preservation.
- `npm run typecheck`, `npm run check:translations` (7 tests), `npm run build`, `npm run build:subpath`: passed.
- React review: controlled inputs; calculations independent of locale; state lifted above route pages; no effects needed for derived results; semantic labels, headings, tables, live outputs, scrollable regions; mobile single-column rules and no color-only chart interpretation.
- Production build served locally at 127.0.0.1:4174. Chrome inventory was available but tab creation failed before navigation with `Cannot read properties of undefined (reading 'timeoutMs')`. Neither section could be visually verified in the browser; desktop/mobile layout and browser keyboard QA remain pending. DOM checks passed and are not claimed as browser verification.
- No new packages installed. No deployment, push or remote changes. Directory remains outside Git.

## Practical work 3 — Shannon–Fano implementation
- New pure src/algorithms/shannonFano.ts counts literal Unicode code points with Array.from. Limit 2048 code points and 32 distinct symbols. No case conversion, whitespace trimming or Unicode normalization; combining marks and multi-code-point emoji are separate symbols.
- Sort descending integer frequency, then ascending numeric Unicode code point. Evaluate all nonempty contiguous splits, minimizing absolute count-total difference; strict improvement only means equal minima choose the earliest boundary. Left/0 recursion precedes right/1 recursion.
- Trace stores each split, group symbols and weights. Controlled UI state holds text, current split and optional edited decoder bits above route pages. Editing text restarts the trace and restores generated bits. Language/route changes preserve state.
- Presentation-only FanoTree reveals nodes/edges by creation step. Previous/next/show-all/restart controls, translated split explanation, scrollable tree and current-prefix table show the process before final encoding. Completed construction reveals entropy, weighted average length, payload count, bitstream, editable decoder and recovered message.
- Prefix property explained via root-to-leaf decoding. Single-symbol convention uses 0 with H=0 and L=1. Empty input has a real empty state and zero-bit payload; malformed/nonbinary/incomplete bitstreams terminate with translated validation rather than looping. Decoder limit 65536 bits.
- PDF p.15 example represented by A…H counts 4,4,2,2,1,1,1,1: codes 00,01,100,101,1100,1101,1110,1111; H=L=2.75; 16-symbol teaching message payload=44 bits. Ordering of the source teaching message is explicitly an addition, not quoted from the PDF.
- Accuracy note: Shannon–Fano can be optimal but is not universally optimal. Count distribution 35,17,17,16,15 gives L=2.31 under this rule versus Huffman L=2.30. Payload is explicitly distinct from complete storage.

### Shannon–Fano verification — 2026-11-17
- npm test: 44 tests passed across 8 files (7 new algorithm and 3 new interface tests, 34 previous tests).
- Tests cover source codewords/metrics, nonempty minimum-difference splits and earliest ties, numeric code-point tie order, prefix-free codes, deterministic codebooks, Unicode/combining-mark and generated-message round trips, empty/singleton cases, limits, invalid/incomplete decoder input, progressive UI, edited decoder errors/recovery, locale changes and route-state preservation.
- npm run typecheck, npm run check:translations (7 tests), npm run build, npm run build:subpath: passed.
- React review: memoized pure construction, presentation-only SVG, controlled inputs and state above routes, no translated sentences in algorithm/state, semantic table/labels/live steps, disabled boundary controls, scrollable keyboard-focusable diagram and table. No animation requirement or new dependency.
- Production served at 127.0.0.1:4175; Chrome tab creation again failed before navigation with the tool timeoutMs configuration error. Desktop/mobile visual verification and real-browser keyboard QA remain pending; passing DOM tests are not claimed as browser verification.
- Git is now present; existing modified/untracked work preserved. No commits, remote changes or deployment.
- M3 remains partial: Huffman, cross-algorithm interactive comparison and serialized storage are not implemented in this task.

## Practical work 4 — Huffman implementation
- Pure src/algorithms/huffman.ts; controlled src/labs/HuffmanLab.tsx; presentation-only src/labs/HuffmanForest.tsx. Legacy index.ts remains disconnected.
- Literal Unicode code points, matching Shannon–Fano as requested: <=2048 total and <=32 distinct. Preserve case, whitespace and combining marks; no grapheme merging or normalization. This supersedes the initial byte-symbol default for this teaching view.
- Immutable queue snapshots with next/previous/restart/show-all. Queue order: ascending weight, smallest descendant numeric code point, creation ID. First minimum is left/0; second right/1. Next two candidates have numbered labels and dashed borders; latest parent is emphasized. Other valid tie choices may yield different codewords. Autoplay was optional and is not included.
- Final tree, table, entropy, weighted average length, encoded payload and editable decoder; translated validation, empty/singleton cases (code 0, H=0, L=1). State survives route and locale changes.
- PDF frequency preset A20 B17 C6 D3 E2 F2 G2 H1 I1 J1, hello huffman, and counterexample 35,17,17,16,15. The same-text Shannon–Fano comparison uses identical code-point frequencies.
- Explain frequent-symbol shorter-code tendency, optimal average length among binary prefix codes for specified frequencies, and distinction between payload and complete storage.

### Exact teaching storage decision
IHLB v1 uses code-point IDs for consistency with the requested Unicode policy. This replaces the originally proposed byte-symbol entry; it is explicitly a teaching format, not a universal compression standard.
- Header: ASCII IHLB (4 bytes), version=1 (1 byte), original code-point count (u32), alphabet count (u16), payload bit count (u32). Total 15 bytes; integers big-endian.
- Entries sorted by numeric code point: u32 code point + u32 positive frequency, 8 bytes per entry. Reconstruct the tree using the deterministic comparator.
- Payload packed MSB-first, zero padding in the final byte. Total = 15 + 8K + ceil(B/8). Pure serializer/deserializer validates bounds, lengths, sorted distinct identifiers, counts, padding and decoded frequencies.
- PDF fixture: 55 original UTF-8 bytes; 140 payload bits; 18 packed payload bytes; 4 padding bits; 95 metadata bytes; 113 total IHLB bytes. The earlier byte-entry format would cost 83 bytes and is a different model.

### Huffman verification — 2026-11-17
- npm test: 57 tests passed across 10 files (10 new algorithm/storage tests, 3 new interface tests, 44 previous tests).
- Coverage: source 140-bit fixture; queue minima/tree sums; deterministic leaf/internal ties; prefix-free codes; Unicode round trips; weighted lengths/merge cost; independently enumerated optimal merge cost on small distributions; Shannon–Fano comparison; empty/singleton/invalid cases; storage round trips, offset byte views, metadata/padding corruption and truncation.
- Interface: next/previous/restart, labelled candidates, final metrics/exact storage, comparison, translated errors and recovery, active uz/ru/en state and route persistence.
- npm run typecheck, npm run check:translations (7 tests), npm run build and npm run build:subpath passed.
- React review: calculations separated from rendering, memoized immutable results, controlled lifted state, semantic labels/tables/live status, non-color-only selection and scrollable keyboard-focusable diagrams. No new dependencies.
- Production served locally on port 4176. Chrome inventory accessible, but tab creation failed before navigation with the tool timeoutMs configuration error. Desktop/mobile visual and real-browser keyboard checks remain unverified. DOM tests are not browser verification.
- Existing Git work preserved. No commits, remote changes or deployment. M3 implementation complete; browser acceptance pending.

## Presentation readability and navigation — 2026-11-17
- Increased body text to 18px, descriptions to 18–20px, labels/buttons/tables to 16–18px, section headings to 25–28px and diagram text to 16px; stronger secondary-text contrast and more generous spacing.
- Sticky 96px header keeps the labelled language selector available. Desktop sidebar widened to 280px and independently scrolls within viewport; active links remain clearly marked.
- Below 1024px a compact accessible menu button opens navigation immediately below the header; two columns on tablets and one on phones. Escape and route-change closing remain supported. No language, route or simulator state is remounted.
- Cards use fewer columns at intermediate widths; narrow screens stack controls/cards while wide chart/table regions scroll internally. Touch controls remain at least 44–48px.
- npm test: 57 passed. Typecheck, translation checks and root/subpath production builds passed. No algorithm changes or new dependencies.
- Browser inventory found the user's running ADC page on localhost:5173; attachment failed with the existing timeoutMs tooling error. Actual desktop/mobile screenshots and rendered layout remain unverified.

## Netlify production deployment — 2026-11-17
- User authorized publication to their existing Netlify account and delegated selection of a suitable available name after infolab.netlify.app was found to belong to another site.
- Created infolab-practical-labs under the authorized jaska-itishnik team.
- Production URL: https://infolab-practical-labs.netlify.app
- Site ID: b037d7b0-3073-401b-b17b-912635f4fe76; deploy ID: 6afbe4e318d5eed4c2bcad73.
- Re-ran 57 tests, typecheck, 7 translation checks and production build successfully immediately before deployment. Uploaded dist only using the official Netlify CLI, with no backend or functions.
- Public HTML, JavaScript and CSS return HTTP200; downloaded bytes/hash match the tested local production artifacts exactly.
- Netlify browser automation remains unavailable due to the existing timeoutMs tab-creation failure; visual browser verification is not claimed. Labs 5–7 remain under development.
- .netlify/ is ignored to keep machine-local linking state out of Git. This deploy was a manual CLI upload of the local dist built from the working tree at that time (not tied to a commit); the user later pushed the source to GitHub themselves. CLI login authorized through Netlify's browser flow; no credentials stored in project files.

## UI overhaul — Phase A (shell and lesson layout) — 2026-11-30
Goal: each lab reads as a short lesson: big idea → experiment → result → why. Labs 1–4 interiors are restyled one by one in Phase B; labs 5–7 are built on the new layout in Phase C.
- Runtime: Node 24.22.3 via nvm (system apt Node 18 is too old for Vitest 5/jsdom 31).
- Code reformatted once with Prettier 3 (print width 100, single quotes); no behaviour change (57/57 tests passed before and after).
- Shell split into `src/components/` (Home, LabPage, LanguageSwitch, LabArt). Styles split into `src/styles/base.css` (tokens, shell, home, lesson layout) and `src/styles/labs.css` (existing lab styles, pending Phase B).
- Language selector is now a UZ/EN/RU segmented button group (`aria-pressed`), still preserving route and simulator state.
- Each lab page: header with PDF page badge and honest status (Ready / In progress), "big idea" text, three translated learning goals, a decorative SVG and a key formula (math notation, untranslated), then the simulator or an explicit "in development" panel, then previous/next lab cards.
- Removed: personal notes panel and the stale sidebar footer. Their translation keys and the `objective` keys were deleted from all locales; new keys added in uz/en/ru.
- Per-lab accent colours; status is shown by text and symbol, not colour alone. Reduced-motion disables transitions and smooth scrolling.

### Verification
- `npm test`: 58 passed (foundation tests rewritten for the course map, lesson intro, segmented language switch and state preservation; other UI tests now use `tests/helpers.ts`). `npm run check:translations`: 7 passed. Typecheck, `npm run build` and `npm run build:subpath` (/PracticalWorks/assets) passed. Prettier check clean.
- Browser: headless Chrome 1440px and 390px screenshots of home, ADC, Huffman and Hamming inspected. Fixed simulator horizontal overflow and formula typography found during inspection. Interactive keyboard testing in a real browser not yet performed.

## UI overhaul — Phase B, Lab 1 ADC — 2026-11-30
No change to `src/algorithms/adc.ts`; all numbers come from `simulateAdc`, `quantize` and `pdfExample`.
- New shared simulator kit `src/components/lab/LabKit.tsx` (Stepper with ←/→ keys, StageNote, Metrics, Callout, Details) and `src/styles/labkit.css`; reused by labs 2–4 next.
- Layout: settings card (slider + number input per parameter; the slider is a mouse shortcut, aria-hidden, the number input is the labelled control) → four-stage stepper with "what happens" note → chart → sample inspector → stage-dependent metric tiles → results table → bit-depth comparison → collapsible exact rules.
- Chart: fixed ±5 V converter range (extended with a hatched "outside ADC range" band only when amplitude > 5 V); each stage adds one layer (curve, sample stems, level grid + snap to level + Δ bracket, codes under samples and on the level axis when ≤ 16 levels). Clicking a sample or a table row selects it.
- Inspector chain: original value → quantized value and level number → binary code (shown as index = code₂) → error; values not reached yet are shown as "?".
- Table shows only the columns already explained (no dash-filled columns); before sampling an explicit hint is shown instead.
- Bit-depth comparison: the same signal is re-quantized with 1–12 bits via `simulateAdc`; shows the Δ/2 limit and the largest error among non-clipped samples, on a labelled log scale.
- Stage titles lost their "1 ·" prefixes (numbers are in the stepper). New/changed keys added in uz/en/ru via `scripts/locale-keys.py`; unused `adc.reading` removed.

### Verification
- `npm test` 59 passed (new ADC test: stage-by-stage columns, arrow keys, real 4-bit Δ/2 = 0.3333 V in comparison; validation test now checks the pre-sampling hint). Translations 7 passed; typecheck, root and subpath builds passed.
- Headless Chrome via DevTools protocol (clicks stages before capture): desktop 1440px uz stage 1 and en stage 4; mobile 390px ru stage 3. Fixed during inspection: false out-of-range band at 4 V, metrics shown before their stage, highlight band covering axis labels, mobile stepper overflow.

## Automatic deployment — 2026-11-30
User requested that pushes to GitHub update the live site. Previously the site was a manual CLI upload, so pushes (e.g. commits edfe22e, 766c68e) did not change it; live assets were confirmed stale by comparing asset hashes.
- Added `.github/workflows/deploy.yml`: on push to master (or manual run): Node 24, `npm ci`, typecheck, tests, translation check, build, then `netlify-cli@27.20.1 deploy --prod --no-build --dir dist` to site b037d7b0-…. Nothing deploys if a check fails; concurrent runs are cancelled in favour of the newest push. Commit message is passed via env var (no script injection). Each Netlify deploy message records the commit SHA, which ties the live site to a source revision.
- Requires repository secret NETLIFY_AUTH_TOKEN, created by the user (never stored in the repository).
- README deployment section rewritten; stale notes/publication/browser-status lines removed.

## Phase C — labs 5–7 implemented — 2026-12-01
- Lab 5 Hamming (`src/algorithms/hamming.ts`, `src/labs/HammingLab.tsx`): block mode with four guided stages (r from 2^r ≥ m + r + 1 with the passing and failing inequality; parity positions; coverage matrix with clickable rows; click-to-flip error injection, received vs recomputed checks, syndrome sum, verdict that compares the decoder's single-error assumption with the real flipped positions); m = 4/8/16; presets corrected “ha”, 1011, “h”; PDF bit-11 button. Text mode: UTF-8 ≤ 64 bytes, padding shown, deterministic error position per block, decoded text with and without correction.
- Lab 6 Finite automata (`automata.ts`, `AutomataLab.tsx`): three machines (ends with 1 = PDF example 1 and PDF Python, even number of 1s = example 2, starts with 1 = assignment with trap state). SVG state diagram with active state and last edge, input tape with read head, back/next/read-all and ←/→ keys, path, transition table with "what the state remembers", accept/reject verdict, starts-vs-ends comparison, DFA-01/02 corrections.
- Lab 7 Gray code (`gray.ts`, `GrayLab.tsx`): reflection stepper for n = 1–6 (copy with 0, mirror with 1), binary vs Gray table with changed bits highlighted, converter 1–10 bits with XOR ladders both ways, PDF G(4) = 6 preset, GRAY-01 note.
- All three use the LabKit layout; 165 new keys per locale (uz/en/ru); Russian number phrases written as "кодов: N" to avoid wrong plural agreement.
- Since every lab now has a simulator, the "Ready / In progress" badges, progress counter and "in development" panel were removed with their keys. Legacy `src/algorithms/index.ts` deleted (never imported).

## Phase D — documentation and final checks — 2026-12-01
- README rewritten (lesson structure, table of all seven labs, project layout); source notes extended with traceability for labs 5–7 and the HAM-01 finding that the PDF algorithm is right but its character bits are wrong; milestone table and boundaries updated; GitHub Actions bumped to checkout@v5 / setup-node@v5 (Node 20 deprecation warning).

### Verification
- `npm test`: 92 passed in 14 files (new: 25 algorithm tests for Hamming/automata/Gray incl. exhaustive single-error recovery for all 4- and 8-bit words, all strings ≤ 12 symbols for each DFA, orders 1–10 for Gray; 8 UI tests incl. language switching of dynamic verdicts and validation). `npm run check:translations` 7 passed. Typecheck, Prettier check, `npm run build`, `npm run build:subpath` passed; `npm audit --omit=dev` 0 vulnerabilities.
- Headless Chrome (DevTools protocol, clicking through stages): Hamming desktop en and mobile uz, automata desktop en/uz/ru, Gray desktop ru and mobile uz, home mobile en. Fixed during inspection: clipped self-loops in the 3-state diagram, lowercase sentence join in the step note, Russian plural agreement, stretched segmented controls.
- Not yet done: manual keyboard / screen-reader pass and reduced-motion check in a real browser; on phones wide tables (e.g. Gray, syndrome) scroll horizontally inside their panel.
