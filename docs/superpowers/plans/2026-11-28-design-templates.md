# Design Board Templates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Design boards that use claude.ai's templates (`{{…}}`, `<sc-for>`, `<sc-if>`, `DCLogic`) render and run in the viewer as they do on claude.ai.

**Architecture:**
- Pure helpers in `viewer/viewer-logic.js`:
  - detect a Design-format board;
  - rewrite `<sc-for>`/`<sc-if>` to `<template data-sc>` so tables keep their rows;
  - look up holes.
- A self-contained runtime function, `dcRuntime`, is serialized into the board's sandboxed preview document. `tameMarkdown` is injected the same way.
- `boardDoc` in `viewer/artifacts-app.js` uses it for Design-format boards. Every other board's document stays byte-identical.

**Tech Stack:** plain browser JS; Node's `node:test`; Playwright-core e2e.

**Spec:** `docs/superpowers/specs/2026-11-28-design-templates-design.md`

## Global Constraints

- **Gate:** the runtime and rewrite apply only when the text has `<x-dc` AND `data-dc-script` AND `boardFlags(text).templated`. Every other board's preview document is byte-identical to today's.
- **Sandbox and policy:** the runtime runs inside the existing preview sandbox under the existing `PREVIEW_CSP`. No new viewer file, no new permission, no network.
- **No raw holes:** raw `{{…}}` must never be visible on a Design-format board, even when its code throws.
- **Missing values:**
  - a hole with no value renders `''`;
  - an `<sc-if>` with no value is false;
  - an `<sc-for>` with no list renders nothing;
  - `false`/`null` drops an attribute, except `aria-*`/`data-*`, which write `"true"`/`"false"`.
- **Events:**
  - React-style attributes are `onClick`, `onInput`, `onKeyDown`, `onKeyUp`, `onChange`, `onMouseEnter`, `onMouseLeave`, `onFocus`, `onBlur`, `onSubmit`, `onDoubleClick`, `onPointerDown`, `onPointerUp`, matched case-insensitively.
  - `onChange` on a text `input` or a `textarea` = the DOM `input` event; on a checkbox, radio or `select` = `change`.
  - Handlers are called as plain functions with the DOM event.
- **Boolean attributes** follow truth: `checked`, `disabled`, `selected`, `hidden`, `readonly`/`readOnly`, `required`, `multiple`, `open`, `autofocus`.
- **Form values:** `value` on `input`, `textarea` and `select` sets the live value only when it differs, so the caret is kept.
- **Props:** from `data-props` defaults; `$`-prefixed keys are ignored.
- **Badges:**
  - Board badge for `<dc-import` or `<x-import`: `Uses design components not in this export; shown without them`.
  - A templated board that isn't in the Design format keeps `Uses claude.ai's templates; shown as saved`.
  - The page badge `some boards need claude.ai` shows only when such a board exists.
- **`<x-dc>` hidden until first render.**
- **Fixtures and data:** synthetic only. Never commit or print anything from the owner's exports. Owner export folders are read-only.
- **Version:** v1.26.0, in the README changelog and `manifest.json`.
- **Checks:** `node --check` every edited JS file; `sh tests/run.sh` green before each commit.

## Review Focus

1. **A handler made fresh on every render** (renderVals returns new arrow functions): one click calls it once, never once per past render. Pinned in Task 2 (`click twice counts 2`).
2. **A list that grows, then shrinks:** no stale rows are left and rows aren't duplicated. Pinned in Task 2 (`list shrinks`).
3. **`data-props` with entity-encoded JSON** (`&quot;`), as real boards have: defaults still load. Pinned in Task 2.
4. **A template's inline `onClick="{{fn}}"` attributes are never compiled by the browser:** no page error after load or after clicking. Pinned in Task 2 (no page errors over the whole run).
5. **Text after `</x-dc>`** (the `data-dc-script` holding `'<sc-for>'` in a string) is untouched by the rewrite. Pinned in Task 1.

E2E env for all browser runs: `PW=/Users/mbehringer/.kage-studio/visual-check/node_modules/playwright-core CHROME_EXE=/Users/mbehringer/Library/Caches/ms-playwright/chromium-1194/chrome-mac/Chromium.app/Contents/MacOS/Chromium`.

---

### Task 1: Pure helpers (detect, rewrite, lookup, prelude slot)

**Files:**
- Modify: `viewer/viewer-logic.js`. Put the helpers beside `boardFlags` (~line 1660), add the parameter to `artifactPreviewDoc` (line 647), and update `module.exports`.
- Test: `tests/viewer.test.js`. Add the tests near the `boardFlags` tests (~line 2198).

**Interfaces:**
- Produces:
  - `isDcBoard(text: any) -> boolean`
  - `dcImports(text: any) -> boolean`: true when the text has `<dc-import` or `<x-import`
  - `dcRewrite(text: string) -> string`
  - `dcLookup(path: string, scope: object) -> any`
  - `artifactPreviewDoc(text, startPath, payload, prelude = '')`: `prelude` is inserted right after `RTC_SHIM`, before the page

- [ ] **Step 1: Write failing tests**

```js
test('isDcBoard needs <x-dc>, a data-dc-script and a template', () => {
  const ok = '<x-dc><p>{{a}}</p></x-dc><script type="text/x-dc" data-dc-script>class Component extends DCLogic{}</script>';
  assert.strictEqual(isDcBoard(ok), true);
  assert.strictEqual(isDcBoard('<x-dc><p>{{a}}</p></x-dc>'), false);
  assert.strictEqual(isDcBoard('<p>{{a}}</p><script data-dc-script></script>'), false);
  assert.strictEqual(isDcBoard('<x-dc><p>plain</p></x-dc><script data-dc-script></script>'), false);
  assert.strictEqual(isDcBoard(null), false);
});
test('dcImports finds dc-import and x-import', () => {
  assert.strictEqual(dcImports('<x-import component-from-global-scope="A.B">'), true);
  assert.strictEqual(dcImports('<dc-import src="a">'), true);
  assert.strictEqual(dcImports('<x-dc></x-dc>'), false);
});
test('dcRewrite turns sc-for and sc-if into templates inside x-dc only', () => {
  const src = '<head><sc-if></sc-if></head><x-dc><table><tbody><sc-for list="{{rows}}" as="r"><tr><td>{{r.n}}</td></tr></sc-for></tbody></table>'
    + '<sc-if value="{{a}}"><sc-for list="{{b}}" as="x">{{x}}</sc-for></sc-if></x-dc><script data-dc-script>const s = "<sc-for>";</script>';
  const out = dcRewrite(src);
  assert.ok(out.startsWith('<head><sc-if></sc-if></head><x-dc>'));
  assert.ok(out.includes('<tbody><template data-sc="for" list="{{rows}}" as="r"><tr>'));
  assert.ok(out.includes('<template data-sc="if" value="{{a}}"><template data-sc="for" list="{{b}}" as="x">{{x}}</template></template></x-dc>'));
  assert.ok(out.endsWith('<script data-dc-script>const s = "<sc-for>";</script>'));
  assert.ok(!/<\/?sc-(for|if)\b/.test(out.slice(out.indexOf('<x-dc>'), out.indexOf('</x-dc>'))));
  assert.strictEqual(dcRewrite('<p>no x-dc {{a}}</p>'), '<p>no x-dc {{a}}</p>');
});
test('dcLookup reads dotted paths and literals', () => {
  const scope = { a: { b: { c: 3 } }, s: 'x', z: 0 };
  assert.strictEqual(dcLookup('a.b.c', scope), 3);
  assert.strictEqual(dcLookup('a.q.c', scope), undefined);
  assert.strictEqual(dcLookup('z', scope), 0);
  assert.strictEqual(dcLookup('true', scope), true);
  assert.strictEqual(dcLookup('false', scope), false);
  assert.strictEqual(dcLookup('null', scope), null);
  assert.strictEqual(dcLookup('-2.5', scope), -2.5);
  assert.strictEqual(dcLookup("'hi'", scope), 'hi');
  assert.strictEqual(dcLookup('"hi"', scope), 'hi');
  assert.strictEqual(dcLookup('constructor', Object.create(null)), undefined);
});
test('artifactPreviewDoc without a prelude is unchanged, with one puts it after the shims', () => {
  const plain = artifactPreviewDoc('<p>x</p>', 'index.html', {}).srcdoc;
  assert.strictEqual(artifactPreviewDoc('<p>x</p>', 'index.html', {}, '').srcdoc, plain);
  const withP = artifactPreviewDoc('<p>x</p>', 'index.html', {}, '<script>P</script>').srcdoc;
  assert.ok(withP.includes(`${RTC_SHIM}<script>P</script><p>x</p>`));
});
```

- [ ] **Step 2: Run, expect FAIL**

Run: `node --test tests/viewer.test.js 2>&1 | tail -20`
Expected: the new tests fail with `isDcBoard is not a function`, or something similar.

- [ ] **Step 3: Implement the four helpers and the `prelude` parameter in `viewer/viewer-logic.js`; export them**
  - **dcRewrite:** operates on the slice from the first `<x-dc` to the last `</x-dc>`. Replace `/<sc-(for|if)(?=[\s>])/g` with `<template data-sc="$1"` and `/<\/sc-(for|if)\s*>/g` with `</template>`.
  - **dcLookup:** walks own properties only (`Object.prototype.hasOwnProperty.call`, or an `in` check on objects whose prototype isn't `Object.prototype`). The `constructor` case must return `undefined`.
  - **Self-contained:** `dcLookup` must reference nothing outside itself, because Task 2 serializes it.

- [ ] **Step 4: Run, expect PASS**

Run: `node --check viewer/viewer-logic.js && sh tests/run.sh 2>&1 | tail -5`
Expected: all pass.

- [ ] **Step 5: Commit**

`git add viewer/viewer-logic.js tests/viewer.test.js && git commit -m "Viewer: helpers for Design board templates"` (with the trailer).

---

### Task 2: The runtime (`dcRuntime`, `dcBoardDoc`) and its browser test

**Files:**
- Modify: `viewer/viewer-logic.js` (beside the Task 1 helpers; exports).
- Create: `tests/e2e/dc-runtime.e2e.js`.

**Interfaces:**
- Consumes: `dcRewrite`, `dcLookup`, `artifactPreviewDoc(…, prelude)` from Task 1.
- Produces:
  - `dcRuntime(lookup: Function) -> void`. It is self-contained and runs only in the board's frame, serialized as `<script>(${dcRuntime})(${dcLookup})</script>`.
  - `DC_PRELUDE: string`: the `<style>x-dc{visibility:hidden}</style>` plus that script.
  - `dcBoardDoc(text: string, startPath: string, payload: object) -> string` (a srcdoc) = `artifactPreviewDoc(dcRewrite(text), startPath, payload, DC_PRELUDE).srcdoc`.

**Runtime behavior.** The spike is `/private/tmp/claude-501/-Users-mbehringer-Downloads-claude-takeout/6422b81e-cafb-4efe-bae0-40de0502bcc8/scratchpad/dcspike/dc-shim.js`. It is a reference only: rewrite it cleanly to the Global Constraints. Its positional patch, microtask batching and one-listener-per-type-calling-the-current-handler design may be kept. Required behavior:
- **Start-up:**
  - On `DOMContentLoaded`, move `<x-dc>`'s content into an inert template first. The browser must never compile the template's `on…` attributes.
  - Move `<helmet>` children to `<head>`.
  - `<template data-sc>` nodes are read through `.content`.
  - Build the props from `data-props` via `getAttribute`, then compile `Component` with `new Function('DCLogic', script + ';return typeof Component==="function"?Component:DCLogic')`. On failure use `DCLogic`; on a constructor throw use `new DCLogic(props)`.
- **Rendering:**
  - Render, show `<x-dc>` (display contents, visible), then call `componentDidMount`.
  - setState takes an object or a function, plus a callback. Updates are batched, then `componentDidUpdate(prevProps, prevState)` runs, then the callbacks.
  - `forceUpdate()` re-renders.
  - `componentWillUnmount` runs on `pagehide`.
- **Errors:** `renderVals` throwing renders with `{}`. Every caught error goes to `console.error`.

- [ ] **Step 1: Write the failing e2e test `tests/e2e/dc-runtime.e2e.js`**

It loads `viewer/viewer-logic.js` in Node (`require`), builds `dcBoardDoc(BOARD, 'project/T.dc.html', {})` for each synthetic board below and runs it with `page.setContent(srcdoc)`. It also routes every request to abort and counts them: expect 0. Errors from `pageerror` are collected and must be empty, except where a check says otherwise. `console.error` messages are collected separately. It prints `ok`/`FAIL` lines in the style of the other e2e files and exits 1 on any failure.

Synthetic `BOARD` (one file covers most checks):
- `<helmet><style>.mark{color:rgb(1,2,3)}</style></helmet>`
- `<p id="t" class="mark" title="{{ title }}">{{ title }} / {{ nested.deep }}</p>`
- `<table><tbody><sc-for list="{{rows}}" as="r"><tr><td>{{r.n}}</td><sc-for list="{{r.tags}}" as="g"><td class="tag">{{g}}</td></sc-for></tr></sc-for></tbody></table>`
- `<sc-if value="{{show}}"><b id="shown">yes</b></sc-if><sc-if value="{{hide}}"><b id="hidden">no</b></sc-if>`
- `<button id="inc" onClick="{{inc}}">{{count}}</button>`, `<button id="pop" onClick="{{pop}}">pop</button>`
- `<button id="tog" aria-pressed="{{on}}" onClick="{{toggle}}">t</button>`
- `<input id="cb" type="checkbox" checked="{{on}}" onChange="{{toggle}}">`
- `<textarea id="ta" value="{{text}}" onChange="{{typed}}"></textarea><span id="echo">{{text}}</span>`
- `<input id="ro" readOnly="{{on}}">`
- `<span id="timer">{{tick}}</span>`, `<span id="theme">{{theme}}</span>`

Its `data-props` is `'{"theme":{"editor":"enum","options":["dark","light"],"default":"dark"},"$preview":{"width":300,"height":200}}'`, written once plainly and once entity-encoded in a second board variant that only checks `#theme`.

The Component:
- `state = { count: 0, rows: [{n:1,tags:['a','b']},{n:2,tags:[]},{n:3,tags:['c']}], on: false, text: '', tick: 0, mounted: 0, updated: 0 }`.
- `componentDidMount(){ this.setState({ mounted: 1 }); setTimeout(() => this.setState({ tick: 1 }), 50); }`
- `componentDidUpdate(){ window.__updated = (window.__updated||0)+1; }`
- `renderVals` returns fresh arrow functions each time: `inc`, `pop` (drops the last row), `toggle`, and `typed: e => this.setState({ text: e.target.value })`. It also returns `title: 'Hello'`, `nested: { deep: 'D' }`, `show: true`, `hide: false`, the state fields and `theme: this.props.theme`.

Checks (names verbatim):
1. `no raw holes`: `document.body.innerText` has no `{{`.
2. `holes in text and attributes`: `#t` text is `Hello / D` and its title is `Hello`.
3. `helmet style applies`: the computed color of `#t` is `rgb(1, 2, 3)`.
4. `table keeps its rows`: 3 `tbody tr`, first row cells `1,a,b`, 3 `.tag` cells in total.
5. `sc-if`: `#shown` exists, `#hidden` doesn't.
6. `click twice counts 2`: after two clicks `#inc` reads `2`.
7. `list shrinks`: after clicking `#pop`, 2 `tbody tr` and 2 `.tag`.
8. `aria writes false then true`: `aria-pressed` is `"false"`, and `"true"` after clicking `#tog`.
9. `checkbox follows state`: `#cb.checked` is true after that toggle, and false after a click on `#cb`.
10. `readOnly follows state`: `#ro.readOnly` equals the current `on`.
11. `typing keeps focus and caret`:
    - type `abc` into `#ta`; `#echo` reads `abc` after each key (onChange per keystroke);
    - `document.activeElement.id === 'ta'`;
    - move the caret to 1 (`setSelectionRange(1,1)`), type `X`; value is `aXbc` and `selectionStart === 2`.
12. `timer and mount`: after 150 ms `#timer` reads `1`, and `window.__updated >= 1`.
13. `props default`: `#theme` reads `dark` in both the plain and the entity-encoded variants.
14. `no page errors`: none collected over the whole run, which includes the clicks above.
15. `no network`: 0 requests.

Extra boards:
- `THROWS`: `renderVals(){ throw new Error('x') }` with `<p id="p">{{a}} and <sc-for list="{{l}}" as="i">{{i}}</sc-for></p>`. Check `script error shows no holes`: `#p` text is ` and `. `console.error` was called.
- `BAD_SCRIPT`: script text `class Component extends {` (a syntax error) with `<p id="p">[{{a}}]</p>`. Check `uncompilable script shows no holes`: `#p` reads `[]`.
- `IMPORT`: `<x-dc><x-import component-from-global-scope="A.B" label="L"></x-import><p id="p">{{a}}</p></x-dc>` with a `renderVals` returning `{a:'ok'}`. Check `x-import board still renders the rest`: `#p` reads `ok`, no page error.

- [ ] **Step 2: Run, expect FAIL**

Run: `$E2E node tests/e2e/dc-runtime.e2e.js` (with the PW and CHROME_EXE env above).
Expected: it fails with `dcBoardDoc is not a function`.

- [ ] **Step 3: Implement `dcRuntime`, `DC_PRELUDE`, `dcBoardDoc` in `viewer/viewer-logic.js`; export them**

`dcRuntime` uses only browser globals and its `lookup` parameter. Check it by serializing: the e2e test already exercises the serialized form.

- [ ] **Step 4: Run, expect PASS**

Run: `node --check viewer/viewer-logic.js && $E2E node tests/e2e/dc-runtime.e2e.js && sh tests/run.sh 2>&1 | tail -5`
Expected: every check `ok`; the unit suite passes.

- [ ] **Step 5: Commit**

`git add viewer/viewer-logic.js tests/e2e/dc-runtime.e2e.js && git commit -m "Viewer: run Design board templates in the preview frame"`

---

### Task 3: Wire into the canvas, and update badges and the design e2e

**Files:**
- Modify: `viewer/artifacts-app.js`: `canvasBadges` (~line 943), `boardDoc` (~line 950), the board badge block (~line 1012).
- Modify: `tests/e2e/design.e2e.js`: the fixture `Tpl.dc.html` (line 46) and the badge checks (lines 130, 143, 238), plus new checks.

**Interfaces:**
- Consumes: `isDcBoard`, `dcImports`, `dcBoardDoc` (Tasks 1–2), `boardFlags` (existing).

- [ ] **Step 1: Update the e2e test first**

Fixture changes:
- **`Tpl.dc.html`** becomes a Design-format board via a new helper `dcBoard(name, markup, component)`. It has the same head and `support.js` script as `board`, `<x-dc>` markup, and a `<script type="text/x-dc" data-dc-script data-props='{}'>`. Content: `<p id="n">{{count}} items</p><button id="add" onClick="{{add}}">add</button><table><tbody><sc-for list="{{rows}}" as="r"><tr><td>{{r}}</td></tr></sc-for></tbody></table>`. `state = { count: 2, rows: ['x','y'] }`; `add` increments `count`.
- **Add `Raw.dc.html`** at `{ x: 1200, y: 0, w: 300, h: 200, title: 'Raw template' }`: `board('Raw', '<p>{{count}} items</p>')`, which has no `data-dc-script`.
- **Add `Imp.dc.html`** at `{ x: 1600, y: 0, w: 300, h: 200, title: 'With imports' }`: a `dcBoard` containing `<x-import component-from-global-scope="A.B"></x-import><p>{{a}}</p>`.
- Move any boards and notes whose new positions would overlap so existing position checks still hold.

New and changed checks, in both the standalone and the hosted run:
- `${label}: templated board renders`: inside the Templated board's frame (`frameLocator`, nested via the guard frame when hosted, as the existing frame checks reach it), `#n` reads `2 items`, there are 2 `tr`, and there is no `{{` in the text.
- `${label}: templated board is interactive`: in Interact mode, clicking `#add` makes `#n` read `3 items`.
- `${label}: template badge`: the Templated board has no badge. The Raw template board has `Uses claude.ai's templates; shown as saved`. The With imports board has `Uses design components not in this export; shown without them`.
- Line 130 and line 238 keep `some boards need claude.ai`, since Raw is present.
- `${label}: page badge only for boards shown as saved`: a second run of the canvas whose files lack `Raw.dc.html` has no `some boards need claude.ai`. Use the old-version canvas (`OLD`) if that's simpler: give its `Early.dc.html` a `dcBoard`, then open that version and check the badge is absent.

- [ ] **Step 2: Run, expect FAIL**

Run: `$E2E node tests/e2e/design.e2e.js`
Expected: the new checks FAIL (`templated board renders`, `template badge`).

- [ ] **Step 3: Implement in `viewer/artifacts-app.js`**
  - `boardDoc(b, payload, texts)`: when `isDcBoard(text)`, return `dcBoardDoc(text, b.path, payload)`; otherwise today's call, unchanged.
  - Board badges:
    - the templates badge only when `flags.templated && !isDcBoard(text)`;
    - add the imports badge when `dcImports(text)`;
    - the blobs badge unchanged.
  - `canvasBadges`: `some boards need claude.ai` only when some held board is `templated && !isDcBoard`.

- [ ] **Step 4: Run, expect PASS, plus the neighbor suites**

Run: `node --check viewer/artifacts-app.js && for t in design dc-runtime artifacts-viewer combined sessions archive; do $E2E node tests/e2e/$t.e2e.js 2>&1 | tail -2; done && sh tests/run.sh 2>&1 | tail -5`
Expected: all green. (design and combined launch Chromium with `--disable-features=IsolateSandboxedIframes` themselves, as today.)

- [ ] **Step 5: Commit**

`git add viewer/artifacts-app.js tests/e2e/design.e2e.js && git commit -m "Viewer: Design boards with templates render and run on the canvas"`

---

### Task 4: Docs, version, acceptance on real boards

**Files:**
- Modify:
  - `README.md`: a `### v1.26.0` changelog entry;
  - `manifest.json`: 1.26.0;
  - `USAGE.md`: the Design canvas section;
  - `TECHNICAL.md`: the viewer canvas section, naming `isDcBoard`, `dcRewrite`, `dcRuntime`, `dcBoardDoc`;
  - `CLAUDE.md`: a new `tests/e2e/dc-runtime.e2e.js` row in the file map; the `design.e2e.js` row text;
  - `tests/README.md`: the new e2e file and its command.
- Scratch only, not committed: an acceptance script in the scratchpad.

- [ ] **Step 1: Docs and version.**

USAGE says:
- templated boards now run offline and can be used in Interact mode and Open alone;
- their state starts fresh whenever a board is rebuilt;
- design-system components (`<x-import>`) and `<dc-import>` aren't drawn.

The changelog says the same in one or two bullets.

- [ ] **Step 2: Run `sh tests/run.sh`**

Expected: green. The manifest/changelog version test passes.

- [ ] **Step 3: Acceptance on the owner's boards (read-only, local, nothing written into the export folders or the repo).**

Write a scratchpad script. For every `project/*.dc.html` under `/Users/mbehringer/Documents/untitled folder/claude-takeout-*/artifacts/*/*/project/` where `isDcBoard(text)`:
- build `dcBoardDoc(text, 'project/<name>', payload)`, with `payload.texts` holding that version's sibling `.css`/`.js` files keyed by `project/…` path, as the viewer does;
- load it at the board's canvas size;
- wait 500 ms;
- record: leftover `{{` in `innerText`, page errors, request count.

Print only counts and board file names, never board content.

Expected:
- 132 boards;
- 0 with leftover `{{`;
- page errors only on the one `<x-import>` board (Triage-hybrid), if any;
- 0 requests.

Report any other failure to the owner before committing.

- [ ] **Step 4: Commit**

`git add README.md manifest.json USAGE.md TECHNICAL.md CLAUDE.md tests/README.md && git commit -m "v1.26.0: Design boards with templates render offline"`
