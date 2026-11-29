# Design boards with templates: rendered offline

Date: 2026-11-28. Status: draft for the owner's approval.

## Intent

A claude.ai Design board (`project/*.dc.html`) that uses the Design type's templates shows its raw placeholders in the viewer today: `{{ composer }}`, empty `<sc-for>` lists, every `<sc-if>` branch at once. The board needs claude.ai's `support.js`, which is never in an export (0 found in the owner's two exports). The 2026-11-22 canvas spec made running the templates a non-goal and labelled such boards "Uses claude.ai's templates; shown as saved".

The owner wants **the board looking like it does on claude.ai**. Templated boards are common: 52 of 197 board files in the main account's export, 80 of 279 in the second account's.

## What the spike showed

A throwaway stand-in for `support.js` (about 200 lines) was tried on copies of real boards:

- **Takeout panel redesign (main account):** all 8 boards render, with no `{{` left and no page errors. On Main, Count, Changes only, the checkboxes and JSON respond as the board's code says.
- **Kage Desktop (second account), 1440×900:** renders fully. Typing a reply and pressing Enter posts it, the question card turns to "You answered", a timer-driven reply arrives, and status badges update. Clicking every button leaves no `{{` and no errors.
- **Owner's comparison:** next to the same boards on claude.ai, they "look the same".
- **One parser trap found and fixed:** `<sc-for>` inside `<tbody>` is moved out of the table by the browser's HTML parser before any script sees it, so a 3-row table rendered as one empty row. Rewriting `<sc-for>`/`<sc-if>` to `<template data-sc="for|if">` in the board's text before it is parsed fixes it, because the parser keeps `<template>` in place inside tables.

## The board format (as observed; claude.ai's own format.md is not saved)

Surveyed over every board file in the owner's two exports (476 files, 132 templated), not only the spiked ones. Every templated board has both `<x-dc>` and a `data-dc-script`. Every hole is a plain lookup or literal (no expressions anywhere); the 40 holes inside `<code>`/`<pre>` are real lookups (`{{ m.code }}`), not template syntax shown as text.

- **Structure:**
  - Markup sits in `<x-dc>`. Head styles sit in `<helmet>`, whose children belong in `<head>`.
  - The logic is `<script type="text/x-dc" data-dc-script data-props='{...}'>` holding `class Component extends DCLogic { constructor(p){ super(p); this.state = ... } renderVals(){ return {...} } }`.
  - `data-props` maps prop names to `{ editor, default, options? }`. `$preview` holds `{ width, height }` and is not a prop.
- **Holes:**
  - `{{ path }}` is a dotted lookup into `renderVals()`'s result over the props, never an expression. Spaces inside the braces are allowed.
  - Literals `true`, `false`, `null`, numbers and quoted strings occur.
  - Holes appear in text and in attribute values. An attribute that is a single hole takes the value itself; a mixed attribute takes the value's string.
- **Repeats and conditions:**
  - `<sc-for list="{{x}}" as="b">` repeats its children once per item, with `b` in scope. These nest.
  - `<sc-if value="{{x}}">` shows its children when the value is truthy.
  - `hint-placeholder-*` attributes are hints for claude.ai's editor and are ignored.
- **Events:**
  - React-style attributes holding a single hole that names a function, such as `onClick="{{fn}}"`. Observed over all boards: onClick (603), onChange (73: 70 on `input`, mostly checkboxes, 2 on `textarea`, 1 on `select`), onInput (40), onKeyDown (22), onMouseEnter, onMouseLeave.
  - The handler gets the DOM event and is called as a plain function, as React does.
  - `onChange` follows React: on a text `input` and a `textarea` it fires on every edit (the DOM's `input` event); on a checkbox, radio or `select` it is the DOM's `change`. *My call* (boards are written React-style; a textarea's reason field would otherwise lag until blur).
- **Form state and attributes:**
  - Boolean attributes (`checked`, `disabled`, `selected`, `readOnly`, …; camelCase names map to the DOM's) follow the value's truth.
  - `aria-*` and `data-*` attributes write `true`/`false` as text, as React does (aria-pressed 88, aria-expanded 28, aria-checked 10 uses). *My call.*
  - Holes also fill `style` (399, strings), `class` (36), SVG `d` and `stroke`, `href`, `title`, `placeholder`.
  - `value` on `input`, `textarea` and `select` sets the control's live value.
  - A `false` or `null` value drops the attribute.
- **Lifecycle:**
  - `this.state`, `this.setState(objectOrFunction, callback)`, `this.props` and `forceUpdate()`.
  - `componentDidMount`, `componentDidUpdate(prevProps, prevState)` and `componentWillUnmount`, each used at least once.
  - Boards also call `setTimeout` (44 uses).
- **Not used anywhere in either export:** `<dc-import>`, custom events, `className`, `htmlFor`, `key`, `ref`, `$index`, any `<sc-if>` else or negation form (only `value`), `setInterval`, `requestAnimationFrame`.
- **Elements in holes (8 boards, found by the acceptance run):** `renderVals` may return `React.createElement('div', { style: {...} })` and a text hole shows it; claude.ai's runtime provides `window.React`. The viewer gives `window.React` a stand-in with only `createElement` and `Fragment`, building plain elements (style objects, `className`, `htmlFor`, `on…` handlers, children, lists, fragments, function types called once). Not React. *My call*, made during the build: without it those boards rendered with every hole blank.
- **Design-system components (one board):** `Tinder for Triage`'s `Triage-hybrid` uses `<x-import component-from-global-scope="CommandZero.Button" label=… on-click="{{…}}">` (26 uses), drawn by the saved design system's `ds/c0/components/bundle.js`, which needs `window.React` (provided on claude.ai by the type's runtime, not saved).

## Goals

- **Templated boards render as on claude.ai:** holes filled, lists repeated (in tables too), conditions applied, `<helmet>` styles in effect.
- **Templated boards are interactive** wherever the viewer already lets a board be used: Interact mode on the canvas, and Open alone. Clicks, typing, keys, hover, timers and state changes behave as the board's code says. Typing keeps focus and caret across re-renders.
- **It works everywhere the canvas appears:**
  - Export Artifacts' `viewer.html`;
  - the Artifacts screen of an Export All `viewer.html`;
  - the session side panel's canvas;
  - archives given a viewer by `tools/build_viewer.js` or `tools/merge_archives.js`.

  Standalone and hosted (guard frame) alike.
- **Older archives benefit with no new export:** the data is unchanged. Only the viewer changes, so re-running `build_viewer.js --force` is enough.

## Non-goals

- `<dc-import>` (none seen) and `<x-import>` design-system components (one board; drawing them would mean shipping React in the viewer). A board using either renders without those parts. See Fallback.
- A props editor. Props take their `data-props` defaults, so for example Kage's `theme` starts `dark`; the board's own controls can still change state.
- Keeping a board's state when its frame is rebuilt: on zoom-out past the frameless level, when far from view, or on Open alone and back. State starts fresh, as on a reload.
- Saving or fetching claude.ai's `support.js`, editor or `artifact-type/` files; Google Fonts; `/_blob/` images. All unchanged.
- Pixel-matching claude.ai's base styles beyond what the boards themselves set. The owner's comparison found no difference.

## Anti-goals (a failure even if the rest works)

- Raw `{{…}}` visible on any templated board, even one whose code throws.
- A board reaching anything a preview can't reach today: the viewer, other artifacts, the network, files.
- Any change to non-templated boards. Their preview documents must stay byte-identical to today's.

## Decided

- **Our own renderer (owner, after the spike).** It runs inside the board's existing sandboxed preview frame, under the existing `PREVIEW_CSP`, which already allows `'unsafe-eval'`, so it adds no new permission. The board's code is untrusted, exactly as an artifact page's code is today.
- **Text rewrite before parsing.** Inside `<x-dc>…</x-dc>` only, `<sc-for …>` and `<sc-if …>` become `<template data-sc="for" …>` and `<template data-sc="if" …>`, and their end tags become `</template>`. Attributes are kept. This is how tables keep their rows.
- **Only boards in the Design format change.** The runtime and the rewrite are added only when the board's text has `<x-dc` and a `data-dc-script` script and `boardFlags(text).templated` is true (all 132 templated boards observed qualify). Every other board's document is built exactly as today, and a board with `{{` but not in that format keeps today's badge "Uses claude.ai's templates; shown as saved".
- **Every hole inside `<x-dc>` is a hole.** No escape for literal `{{` (none observed).
- **Badges:**
  - The board badge "Uses claude.ai's templates; shown as saved" and the page badge "some boards need claude.ai" go away for boards the renderer handles.
  - A board using `<dc-import>` or `<x-import>` gets a badge: "Uses design components not in this export; shown without them". *My call* on the wording.
- **Fallback (never raw holes):**
  - If the Component class can't be compiled or constructed, the board renders with props only.
  - If `renderVals()` throws, that render uses empty values.
  - A hole with no value renders empty; an `<sc-if>` with no value is false; an `<sc-for>` with no list renders nothing.
  - Errors go to the frame's console. No badge for them. *My call* (the frame can't tell the canvas without new messaging, and an empty spot reads better than code).
- **No flash of raw markup:** `<x-dc>` stays hidden until the first render. *My call.*

## Left to the builder

- **Where the runtime's code lives.** Suggested: a function in `viewer/viewer-logic.js` injected as source, the way `tameMarkdown` is (`<script>(${fn})()</script>`). That needs no new viewer file in `VIEWER_ASSETS`, `ARTIFACTS_VIEWER_ASSETS` or the package list, and lets its pure parts (path lookup, the text rewrite) be unit-tested in Node and exported like the other helpers.
- **Where the rewrite and runtime are applied.** Suggested: `boardDoc` in `viewer/artifacts-app.js`, the one place every canvas board, Open alone and the session panel's canvas get their documents.
- **Re-render strategy.** The spike's positional patch keeps nodes whose tag matches, syncs attributes, events and live props, and replaces the rest. setState is batched in a microtask. A keyed approach is fine if wanted. Known limit of positional patching: an item removed from the middle of a list shifts focus onto its neighbor.
- **When `componentWillUnmount` runs** (e.g. on `pagehide`), and whether `$index` is put in scope inside `<sc-for>` (harmless; not seen used).
- **How to stop the template's inline `on…="{{fn}}"` attributes from ever being compiled by the browser.** For example, move `<x-dc>`'s content into an inert template before anything can fire.
- **Exact test layout,** within the Tests section below.

## Tests

Synthetic fixtures only; never a real board from the owner's exports.

- **Unit (`tests/viewer.test.js`):**
  - The text rewrite: plain, nested, inside `<table>`/`<tbody>`, attributes kept, nothing outside `<x-dc>` touched (the `data-dc-script` text included).
  - Path lookup and literals.
  - Non-templated board documents unchanged, compared to the current `artifactPreviewDoc` output.
- **Browser (`tests/e2e/design.e2e.js`, standalone and hosted)**, using a synthetic templated board that has a hole in text and attributes, a nested `<sc-for>`, a table with repeated rows, an `<sc-if>`, a click that changes state, a text box, a timer and a `<helmet>` style. Checks:
  - no `{{` in the rendered text;
  - the table has its rows;
  - a click changes the shown state;
  - typing keeps focus and caret;
  - the timer's change appears;
  - a board whose script throws shows no `{{`;
  - the old badges are gone;
  - no network requests (as the existing no-network checks do).
- **Acceptance on real boards (local only, nothing committed):** before release, a scan with the built viewer over the owner's two exports (read-only, output in a scratch folder) renders every templated board and reports leftover `{{` in visible text and page errors. Expected: none, apart from the one `<x-import>` board's missing components.
- **Existing suites stay green:** `sh tests/run.sh`, plus `design.e2e`, `artifacts-viewer.e2e`, `combined.e2e` and `sessions.e2e`.

## Docs and release

- **Version:** v1.26.0. Viewer-only, but a user-visible feature. Update the README changelog and bump `manifest.json`.
- **USAGE:** the Design canvas section. Templated boards now run; state isn't kept; `<dc-import>` isn't supported.
- **TECHNICAL:** the viewer's canvas section.
- **CLAUDE.md:** the `design.e2e.js` row.
- **Superseded:** this spec supersedes the 2026-11-22 canvas spec's non-goal "Running the Design type's templates", which stays in that file as history.
