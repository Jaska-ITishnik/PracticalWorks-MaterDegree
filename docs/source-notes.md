# Source notes

Source: practical_tasks.pdf, 39 physical pages; printed numbering restarts per lab. All pages read in the planning pass; rendered important diagrams/formulas on physical pp. 2–5, 9–10, 15–16, 19, 23–26, 33–35, 37–39. Reuse physical numbers in app content.

| Lab | Pages | Examples and assignments |
|---|---|---|
| ADC | 1–6 | Pipeline; sampling/Fourier context; N=2^n; voltages .4,1.2,2.8,3.1,2.5,1.4 |
| Information | 7–10 | Grade distributions; entropy [.2,.3,.1,.4]; nine paired observations for MI |
| Shannon–Fano | 11–15 | A–G fixed mapping; abc→13452999; dyadic distribution 1/4,1/4,1/8,1/8,1/16×4 |
| Huffman | 16–22 | Tree and frequency table A20 B17 C6 D3 E2 F2 G2 H1 I1 J1; hello huffman |
| Hamming | 23–32 | habr, 16-data-bit narrative and 8-bit code; parity matrix; bit-11 error |
| Automata | 33–36 | Ends-with-1; even parity; starts-with-1 assignment with 1010110 |
| Gray | 37–39 | Reflection; order 2 and 3; G(4)=6; construct order 3 |

## Corrections for future simulations
- ADC-01 pp.5–6: Python round(2.5)=2 (ties to even), not 3. Label midpoint-up explicitly and provide comparison. Define range, endpoints and clipping; do not blindly copy incomplete Fourier formulas.
- INFO-01 p.10: base-2 entropy is in bits; sklearn mutual_info_score uses natural logs/nats. Source fixtures: H=1.8464393446710154 bits; MI=.005000792454427444 nats = .007214618474517421 bits. Introductory static/statistical terminology is mixed.
- SF-01 pp.11–15: illustrated dyadic code is optimal (H=L=2.75), but Shannon–Fano is not universally optimal. Weights .35,.17,.17,.16,.15 yield L=2.31 under earliest balanced splitting vs Huffman 2.30. Reject unmatched input instead of reproducing infinite loops in custom decoders.
- HUF-01 pp.16–22: distinguish payload and complete storage. Frequency table totals 55 bytes and 140 payload bits. Planned format: 15-byte header + 5K-byte byte/frequency table + ceil(B/8) payload; source example total 83 bytes, not compression of the complete file. Ordinary tree building is not canonical code assignment. Fix empty/single-symbol/mutable-default/tie behavior.
- HAM-01 pp.23–26: incorrect habr binary images must be recomputed: h=104/01101000, a=97/01100001, b=98/01100010, r=114/01110010. Hex-like labels 68/61/62/72 were treated as decimal in binary images.
- HAM-02 pp.23–32: basic Hamming correction assumes at most one error; multiple errors may cause miscorrection or go undetected. Zero syndrome means no error detected. Derive parity count using 2^r >= m+r+1; use UTF-8 rather than ord().zfill(8) for multilingual text.
- DFA-01 pp.35–36: assignment starts with 1 but Python ends with 1. Provide separate machines. 1010110 accepts for starts and rejects for ends.
- DFA-02 p.35: 110100 has THREE ones. Correct even-parity trace q0→q1→q0→q0→q1→q1→q1, rejected.
- GRAY-01 pp.37–39: mathematical order zero is the singleton empty word, Python returns []; document convention. Fix indentation. Adjacent-bit behavior is not general error correction.

## Verification references
- Python round: https://docs.python.org/3/library/functions.html#round
- sklearn units: https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mutual_info_score.html
- Regression tests cite these discrepancy IDs and source presets. All seven practical works render real, tested calculations.

## ADC implementation traceability
`src/algorithms/adc.ts` and `tests/adc.test.ts` implement and verify ADC-01. `pdfExample()` reproduces 0,1,3,3,3,1 with 4-bit codes and null times. `quantize()` independently uses fixed -5…+5 V endpoint-inclusive levels; it does not pretend the PDF integers are its output. The source quantization diagram informed the staged SVG, not its numeric parameters. Generated sine/triangle presets, bipolar range, one-second window and parameter limits are explicitly defined teaching additions. The triangle is not band-limited; no finite sample rate preserves its entire harmonic spectrum. `tests/adc-ui.test.tsx` verifies active locale switching, validation and PDF separation. `docs/PROJECT_PLAN.md` records browser verification limits.

## Information implementation traceability
- Physical p.9: grade labels 5,4,3,2 with probabilities [.5,.3,.1,.1] and [.1,.2,.4,.3] are preserved as editable presets.
- Physical p.10: [.2,.3,.1,.4] gives H=1.8464393446710154 bits; PDF paired observations give I=.007214618474517421 bits = .005000792454427444 nats. The scikit-learn default uses natural logarithms; InfoLab explicitly uses log2 and explains the unit conversion (INFO-01).
- `measureEntropy()`/`measureMutualInformation()` in src/algorithms/information.ts and tests/information.test.ts supply source regression fixtures. Tests also verify independent and certain distributions, zero cells and marginal counts.
- Equal/certain and independent/identical-variable presets are labelled teaching additions. Empirical MI is not a causation claim or proof of population independence. Probabilities are not silently normalized, unlike library APIs that may normalize weights; the 1e-9 tolerance is explicit.
- All three languages and editable-state behavior are covered by tests/information-ui.test.tsx; real-browser acceptance remains pending as recorded in the plan.

## Shannon–Fano implementation traceability
- Physical pp.11–14 introduce custom mappings and naive decoders. These are contextual examples, not Shannon–Fano construction; they are not executed or presented as generated prefix codes. Their unmatched-input infinite loops are not reproduced.
- Physical p.15 image inspected: probabilities 1/4,1/4,1/8,1/8,1/16×4; codes 00,01,100,101,1100,1101,1110,1111; H=L=2.75. The preset uses A…H with counts 4,4,2,2,1,1,1,1 and a labelled constructed message, producing 44 payload bits. The source gives the distribution, not this message ordering.
- SF-01: nonoptimal counterexample weights 35,17,17,16,15 gives L=2.31 vs Huffman 2.30. The app explicitly limits optimality claims and distinguishes payload from total storage.
- Pure buildShannonFano/decodeShannonFano and tests/shannon-fano.test.ts trace this fixture. Integer-count splits avoid probability rounding during partition choice. Equal splits choose the earliest boundary; equal symbol counts use numeric code points.
- Unicode code points, not graphemes/bytes; literal case/space/newline preservation and no normalization. Decoder rejects invalid/truncated bits with localized errors. tests/shannon-fano-ui.test.tsx verifies progressive construction and persisted locale/route state.

## Huffman implementation traceability
- Physical p.16 tree and pp.19–20 table: A20 B17 C6 D3 E2 F2 G2 H1 I1 J1; total55, weighted payload140 bits. Preset message ordering is a labelled teaching addition. The hello huffman preset comes from pp.20–22.
- Ordinary tree construction, not canonical code assignment. Left0/right1 is allowed by p.18. Codewords may differ from the figure because of deterministic tie choices while optimal weighted cost agrees.
- HUF-01: 140 payload bits become 18 packed bytes. Implemented code-point IHLB format adds 95 metadata bytes and includes 4 padding bits, total113 bytes. The earlier83-byte estimate refers to the separate byte-symbol format and is not the implemented total.
- Consistent Unicode policy requested by user: code points like Shannon–Fano rather than the source byte assumption. Table entries therefore use u32 code point/u32 frequency. Original UTF-8 size shown separately.
- src/algorithms/huffman.ts and tests/huffman.test.ts verify source totals, tree/prefix/weight invariants, ties, Unicode/edge cases and exact serialized storage. tests/huffman-ui.test.tsx verifies steps, decoding, localized active-state persistence and comparison.

## Hamming implementation traceability
- Physical p.23–24: “habr”, 16-bit information words, parity bits at 1, 2, 4, 8, 16 (r = 5, n = 21). Physical p.25: coverage table (bit 12 checked by 4 and 8) and even-parity rule. Physical p.26: error in bit 11, mismatching checks 1 + 2 + 8 = 11. Physical pp.26–32: Python with CHUNK_LENGTH = 8.
- HAM-01 verified in detail: the PDF images use 01000100 00111101 / 00111110 01001000 (hex 68 61 62 72 read as decimal). Running the PDF’s own algorithm on those wrong bits reproduces the printed codeword 100110000100 001011101, so the encoding procedure is right and only the character-to-binary step is wrong. With correct bytes the PDF algorithm gives ha → 010111011000011100001 and br → 000111010010011010010; `tests/hamming.test.ts` checks both values and the PDF’s printed word.
- `src/algorithms/hamming.ts`: r from 2^r ≥ m + r + 1 (m = 4/8/16 in the UI → n = 7/12/21); even parity; syndrome = sum of disagreeing check positions; status clean / corrected / outside (syndrome > n, possible for m = 8). Text mode uses UTF-8 (HAM-02), max 64 bytes, zero-pads the final block and removes padding by original bit length; invalid UTF-8 after uncorrected errors decodes to U+FFFD.
- HAM-02 behaviour is shown, not hidden: the UI compares the decoder’s single-error assumption with the actually flipped positions and reports miscorrection, out-of-range syndrome or cancelled errors. Tests: exhaustive single-error recovery for every 4- and 8-bit word, sampled 16-bit words, all double errors for (7,4).
- The PDF’s random error injection (set_errors) is replaced by a deterministic per-block error position so results are reproducible in class.

## Finite automata implementation traceability
- Physical p.33–34 example 1 (ends with 1): traces for 101101 (accepted) and 101100 (rejected) reproduced exactly. Physical p.34–35 example 2 (even number of 1s) with corrected 110100 trace (DFA-02). Physical p.35 assignment (starts with 1, string 1010110) implemented as a separate three-state machine with trap state q2; physical p.35–36 Python is the ends-with-1 machine (DFA-01). The UI compares both machines on the same input.
- `src/algorithms/automata.ts`; `tests/automata.test.ts` checks every machine against its plain-language predicate for all 8191 strings of length ≤ 12, completeness of δ, the PDF traces, the empty string and invalid input. Input limit 32 symbols.

## Gray code implementation traceability
- Physical p.37: definition and order-2 sequence; reflection proof (G(n) = 0·G(n−1), 1·reverse(G(n−1))). Physical p.38: order-3 sequence and G(4) = 6; XOR bit rule. Physical p.38–39: Python generator (GRAY-01 order-0 convention documented in the UI; construction uses orders 1–6, converter 1–10 bits).
- `src/algorithms/gray.ts`: reflection stages, g = b ⊕ (b ≫ 1), inverse by prefix XOR, XOR ladders for teaching. `tests/gray.test.ts` checks PDF sequences, uniqueness, one-bit (cyclic) adjacency, equality of reflection and XOR formula, inverse, G(4) = 6 and validation for n = 1…10.
- The comparison table with ordinary binary (bits changed per step) and the sensor explanation are teaching additions supported by the PDF’s application list (p.38, item 3).
