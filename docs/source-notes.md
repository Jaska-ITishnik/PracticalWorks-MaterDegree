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
- Future regression tests must cite these discrepancy IDs and source presets. No simulation results are rendered in the foundation.
