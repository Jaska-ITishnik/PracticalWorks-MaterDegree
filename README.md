# InfoLab

Frontend-only educational laboratory in Uzbek Latin, English and Russian. React + TypeScript + Vite with hash routing. Home, seven introductions, responsive navigation, safe language persistence and in-memory per-lab notes. Practical work 1 includes sine/triangle ADC simulations and the separate PDF example. Lab 2 includes entropy and mutual information; lab 3 includes stepwise Shannon–Fano coding; lab 4 includes Huffman merging and storage accounting; labs 5–7 remain under development; the old algorithm draft is not integrated or verified.

## Local development
Use a current supported Node.js LTS release and npm.

```sh
npm ci
npm run dev
```

## Verification
```sh
npm run typecheck
npm run check:translations
npm test
npm run build
npm run build:subpath
```

Translations are bundled in src/locales.ts; src/i18n.ts provides typed keys, interpolation validation and safe storage. Add every key to all three dictionaries. The language switch does not remount the app. Notes survive route and language changes in memory; reload clears notes. Only the locale is stored, under infolab.locale. Unsupported or blocked storage falls back to uz. No runtime translation/font API or backend.

## Static hosting
Vite uses relative base `./`, so the built assets work at root and repository paths. Hash routes stay after # and do not require server rewrites. Import assets through Vite; any future public assets must use import.meta.env.BASE_URL. Never hardcode root /assets paths.

Netlify: npm run build; publish dist (netlify.toml included).
GitHub Pages: build static output and upload dist through a manually configured workflow when publication is authorized. For an explicit repository build use `npm run build -- --base=/repository/` or `npx vite build --base=/repository/`; the verification script uses /PracticalWorks/ and dist-subpath. Repository prefixes must not be repeated inside hash routes. This milestone does not publish or create remotes.

See docs/PROJECT_PLAN.md for agreed milestones/status and docs/source-notes.md for PDF traceability and corrections. Existing algorithm code requires audit and tests before any simulation milestone can be accepted.

## Verified foundation status
Typecheck, 57 tests, translation checks and root/subpath builds pass. npm audit reports zero vulnerabilities. Browser tab creation failed in the available Chrome automation connection, so desktop/mobile visual verification remains pending. Responsive CSS and mobile-navigation DOM behavior are implemented but visual rendering is not claimed verified.

## ADC laboratory
Open `#/labs/adc`. Choose a generated sine/triangular wave or the separate PDF hand-rounded example. Use the four stage buttons to inspect the analog signal, sampling, quantization and fixed-width encoding. Choose a sample using the slider; inspect its values in the table. Generated signals use a fixed -5…+5 V ADC range and a one-second window. Parameters, stage and selection remain in memory across route/language changes; reload clears them. The PDF example has no specified timestamps and is not the configurable quantizer. Warnings explain clipping and sine aliasing; the theory disclosure explains band-limited reconstruction assumptions and triangle harmonics.

## Information laboratory
Open `#/labs/information`. Section A edits 1–32 named outcomes, with the PDF entropy/grade distributions plus equal/certain presets. Probabilities must be finite, in [0,1], and sum to 1 within 1e-9; no silent normalization. Decimal entry uses a point. Section B accepts paired categories separated by commas, semicolons or whitespace (optional outer brackets), with equal nonzero lengths up to 512 pairs and 16 categories per axis. Joint counts, marginals and cell contributions use base-2 calculations in bits; the PDF scikit-learn nats unit is explained. Input edits and results survive route/language changes until reload. Browser automation still fails before tab creation; both sections have passing DOM tests but pending desktop/mobile visual checks.

## Shannon–Fano laboratory
Open `#/labs/shannon-fano`. Enter up to 2048 Unicode code points (32 distinct symbols), preserving case and whitespace. Follow each recursive split with Next/Previous, or show all splits. The tree and current-prefix table reveal construction; final results include entropy, weighted average code length, payload bits, encoded stream and an editable decoder. Ties use numeric code-point order and the earliest equally balanced split. Single symbols use code 0; invalid or incomplete decoder input is reported. Text, step and decoder edits survive route/language changes until reload. The PDF dyadic preset and nonoptimality caveat are included. Automated checks pass; Chrome automation still blocks visual browser verification.

## Huffman laboratory
Open `#/labs/huffman`. The Unicode code-point policy matches Shannon–Fano. Next/Previous/Restart reveal least-weight merges, numbered candidates and current subtrees. Show all merges reveals the tree, code table, encoded payload, editable decoder, entropy, weighted length and same-text Shannon–Fano comparison. PDF counts and hello huffman presets are included. Exact IHLB teaching storage uses a 15-byte header, 8 bytes per code-point/frequency entry and packed payload; padding is reported separately. The PDF example has 140 payload bits but 113 total IHLB bytes. Serializer and malformed-data tests pass. Browser visual verification remains blocked by Chrome tab creation.

## Presentation layout
The interface uses an 18px reading scale, larger controls/tables and higher-contrast secondary text. The language selector stays in the sticky header; desktop lab navigation stays in a scrollable sidebar. Below 1024px the menu button opens the lab list beneath the header. Phone layouts stack cards/controls; wide tables and diagrams scroll within their panels.

## Live site
https://infolab-practical-labs.netlify.app

Published on Netlify under the owner account. The live HTML, JavaScript and CSS were verified against the tested dist artifacts. For future authorized production updates, build and run `npx netlify-cli deploy --prod --no-build --dir dist --site b037d7b0-3073-401b-b17b-912635f4fe76` after authenticating locally. This is a manual deployment; Git pushes do not automatically publish changes. Local Netlify link state is ignored by Git.
