# Source map

The original 62 KB app and 63 KB stylesheet are now split into ordered feature files. Classic scripts still share lexical state; this is a low-risk separation, not an ES-module or React migration. No chapter text or Python Regex rules were changed. The safety revision removes the unrestricted browser execution mode and uses a shared guided request router.

| File | Responsibility |
| --- | --- |
| `src/lesson-content.js` | Chapter stories, sample letters, rules and teaching examples |
| `src/play-renderer.js` | Base scene, experiment rendering, Python transport and original lesson renderer |
| `src/navigation.js` | Welcome screen, chapter/stage navigation and reflection text |
| `src/mission-content.js` | Coding tasks, inputs, reference solutions and expected output |
| `src/code-workshop.js` | Editor, hints, result rendering and assessment |
| `src/accessibility.js` | Skip link, focus management, status and gate labels |
| `styles/base.css`, `styles/storybook.css` | Base layout and storybook design |
| `styles/motion.css` | Motion, reduced motion and snowfall |
| `styles/stations.css`, `styles/workshop-and-sorting.css`, `styles/classroom.css` | Station, workshop, sorting and classroom refinements |
| `styles/accessibility.css` | Keyboard focus and skip-link styling |
| `studio.js` | Existing station activities and progress orchestration; further component separation belongs in native migration |

Load order is intentionally preserved in `index.html`; do not alphabetize the scripts or styles. Authored export is deterministic; `npm run test:integration` checks it for changes. Native UI migration remains pending.

`request_router.py` dispatches guided exercises and Regex activities for both standalone and hosted adapter paths. `final.js` presents the guided-mode note and conveyor controls.
