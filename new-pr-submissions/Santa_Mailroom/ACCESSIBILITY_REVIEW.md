# Targeted accessibility verification (V5)

## Automated evidence

- `python scripts/test-accessible-names.py`: Chromium accessibility tree; standard exposed buttons, textboxes, comboboxes, checkboxes, links, spinbuttons and sliders across 45 chapter/stage views. No unnamed controls in that sample.
- `python scripts/test-text-contrast.py`: samples visible HTML text with opaque solid backgrounds on welcome and 45 chapter/stage views. Uses WCAG contrast thresholds of 4.5:1 for ordinary text and 3:1 for large text. Found two failing color combinations before revision (4.01:1 and 4.27:1); updated colors and reran successfully.
- `python scripts/test-keyboard.py`: targeted keyboard walkthrough passed, including editor entry/exit, letter search and final review.
- `python scripts/test-host-preview.py`: nine coding missions, search and progress fixture passed.

For all four scripts, install Playwright and Chromium or set `PYBE_BROWSER_PATH` to your local Chromium binary. The embedded fixture uses trusted sample data, a local Python subprocess and fallback fonts; it is not the real PyBe host.

## Changes

Per-letter search feedback now includes match/non-match and correct/revisit prediction as visible text and accessible button content, not just an outline. Mailbag progress and observation feedback are live status text, and focus returns to an opened mailbag control when the list is rebuilt. Animation pause uses a stable accessible name and pressed state. Corrected two sampled colors. No lesson data or execution architecture changed.

## Manual audit still required — not performed

The name check only covers exposed roles, so it cannot prove that all intended controls are exposed. Contrast testing skips SVG, gradients, opacity, images, hover/focus states and partially transparent text. Neither script establishes WCAG conformance. Browser fixtures are not a screen-reader test.

Suggested reviewer checks on the actual native player:

| Area | Procedure | Result / observation |
|---|---|---|
| Screen reader | With NVDA + Firefox or VoiceOver + Safari, navigate landmarks, headings and each chapter; verify names, state, announcements and reading order. | Not tested |
| Keyboard | Complete every station, including sorting without dragging, and inspect focus order after updates. | Partial fixture only |
| Contrast | Inspect illustrations, gradients, focus indicators, controls and hover/selected states. | Partial automated sample only |
| Zoom and reflow | Test 200% text resize and 400% zoom; ensure controls and code remain reachable. | Not tested |
| Motion | Check pause, reduced motion, snow and flight feedback. | Manual audit pending |
| Errors | Check invalid pattern, code failure, cancellation, draft restore and result announcements. | Manual audit pending |

Record actual outcomes, browser/AT versions and remaining issues. Do not mark items passed unless observed. Repeat checks after native integration.
