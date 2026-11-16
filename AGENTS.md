# InfoLab — Project Instructions

## Project purpose

Build an interactive educational website based on `practical_tasks.pdf`.

The website contains seven separate practical-work pages:

1. Analog-to-digital conversion.
2. Statistical measurement of information.
3. Shannon–Fano coding.
4. Huffman coding.
5. Hamming code.
6. Finite automata.
7. Gray code.

Students should understand each topic through interactive simulations,
short explanations, visual steps, and correct calculations.

## Non-negotiable constraints

- The project must be frontend-only.
- Do not introduce a backend, database, authentication service,
  serverless functions, or an API for the core features.
- Algorithms and simulations must run locally in the browser.
- The built site must be deployable as static files to GitHub Pages
  and Netlify.
- Use React, TypeScript, and Vite unless the user changes this decision.
- Use hash-based routing for reliable static-hosting navigation.
- Ensure asset paths work both at the domain root and under a GitHub
  Pages repository subpath.
- Do not publish, deploy, push, or create a remote repository unless
  the user explicitly requests it.

## Required languages

The entire application must support:

- Uzbek Latin: `uz`
- English: `en`
- Russian: `ru`

No page or feature is complete until its user-facing text exists and
works in all three languages.

Translate all user-facing material, including:

- Navigation and page titles.
- Theory and explanations.
- Form labels and placeholders.
- Buttons and tooltips.
- Simulator steps and dynamically generated explanations.
- Validation messages and empty states.
- Results, chart labels, table headings, and accessibility labels.
- Source discrepancy notes and limitations.

Keep technical meaning consistent across languages. Use natural,
understandable terminology rather than word-for-word translations.

The language switcher must:

- Be available on every page.
- Change language without a page reload.
- Preserve the current page and simulation state.
- Save the selected language locally when storage is available.
- Continue working if storage is blocked or unavailable.
- Update the HTML document's `lang` attribute.
- Use an appropriate fallback for unsupported locale values.

Choose Uzbek Latin as the default language unless the user changes it.
Support `uz`, `en`, and `ru` locale codes consistently.

Do not use a runtime translation API. Translation content must be bundled
with the application so the simulations work without a network connection.

Avoid silent missing translations. Add a development-time or test-time
check to detect missing keys and interpolation mismatches between locales.

## Source material

- Treat `practical_tasks.pdf` as the main source.
- Examine diagrams, formulas, code, tasks, and examples; extracted text
  alone may omit important PDF content.
- Keep a traceability document in `docs/source-notes.md` identifying
  source examples and relevant pages or sections.
- Where the PDF contains a technical error or inconsistency, implement
  the correct behavior and document the difference.
- Do not invent a claim that is not supported by the source or by a
  clearly explained mathematical derivation.

## Educational and visual principles

- Prioritize understanding: input → visual process → result → explanation.
- Use concise but meaningful text.
- Explain what happens and why, not only the final result.
- Give each practical work a separate route.
- Use a clean, modern, light design with strong typography.
- Use interactive diagrams, charts, trees, state machines, and tables
  where they improve understanding.
- Make the layout responsive and keyboard accessible.
- Do not rely on color alone.
- Respect reduced-motion preferences.
- Avoid fake calculations, placeholder controls, and misleading animations.
- Keep the implementation appropriate for a student learning the topic.

## Architecture

- Keep algorithm calculations in pure TypeScript modules.
- Separate simulation state, visual rendering, and educational content.
- Keep shared UI components reusable, but avoid premature abstraction.
- Use SVG where it fits diagrams and small visualizations.
- Keep dependencies appropriate to the task.
- Do not execute arbitrary code supplied by users.
- Validate user inputs and set reasonable limits for expensive operations.

## Mathematical and technical accuracy

- Explicitly define formulas, assumptions, units, and boundary behavior.
- Check examples against the underlying algorithm.
- Never claim that Shannon–Fano is optimal in every case.
- Label entropy and mutual information units correctly.
- Explain the single-error limitation of basic Hamming correction.
- Distinguish starting with 1 from ending with 1 in finite automata.
- Separate Huffman payload size from total storage including metadata.
- Make deterministic tie-breaking rules clear where applicable.

## Planning and project continuity

For this multi-stage project, maintain:

- `docs/PROJECT_PLAN.md`: milestones, acceptance criteria, decisions,
  and current status.
- `docs/source-notes.md`: PDF traceability and known discrepancies.
- `README.md`: setup, testing, build, and deployment instructions.

After each milestone, update the plan with actual status and verification.
Do not mark work complete if it contains placeholders or failed checks.

When starting a new session, inspect the current repository, these
documents, and Git status before deciding what to do next.

## Verification

For each meaningful change:

- Run relevant algorithm tests and translation completeness checks.
- Run type checking and a production build.
- Verify the actual interface in a browser when browser tooling is
  available, including at least desktop and mobile layouts.
- Verify language switching and localized dynamic simulation output.
- Test invalid input and relevant boundary cases.
- Report any checks that could not be performed.

Do not claim that a feature, test, browser check, or deployment succeeded
unless it was actually verified.

## Skills and tools

- Inspect available skills and use a relevant one when it materially
  improves the work, such as UI design, browser verification, PDF
  inspection, or frontend quality review.
- Do not assume a particular skill is installed.
- Do not install third-party skills or tools without reviewing their
  source and obtaining permission when required.
- Do not create a custom skill unless it solves a reusable workflow and
  the user asks for it or agrees to it.

## Communication

- Report what was changed, how it was verified, and any limitations.
- Explain significant design or mathematical decisions in plain English.
- Ask only when a missing decision materially blocks progress.
