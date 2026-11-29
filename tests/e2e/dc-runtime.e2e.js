// The Design template runtime (v1.26.0) in Chromium: a synthetic board in claude.ai's Design format, built with
// dcBoardDoc as the canvas builds it, renders its holes, lists (in a table too), conditions and <helmet> styles,
// and runs: clicks, a checkbox, a textarea that keeps focus and caret, a timer, mount and update hooks, props from
// data-props (plain and entity-encoded). A board whose code throws, or can't compile, shows no {{ }}; a board with a
// design-system import still renders the rest. No request, no page error.
// Run: PW=<playwright-core> CHROME_EXE=<chrome> node tests/e2e/dc-runtime.e2e.js
const { chromium } = require(process.env.PW);
const { dcBoardDoc } = require('../../viewer/viewer-logic.js');

const PROPS = '{"theme":{"editor":"enum","options":["dark","light"],"default":"dark"},"$preview":{"width":300,"height":200}}';
const enc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const page = (markup, script, props = "'{}'") => '<!doctype html><html><head><meta charset="utf-8"><script src="./support.js"></script></head><body>'
  + `<x-dc>${markup}</x-dc><script type="text/x-dc" data-dc-script data-props=${props}>${script}</script></body></html>`;

const MARKUP = '<helmet><style>.mark{color:rgb(1,2,3)}</style></helmet>'
  + '<p id="t" class="mark" title="{{ title }}">{{ title }} / {{ nested.deep }}</p>'
  + '<table><tbody><sc-for list="{{rows}}" as="r"><tr><td>{{r.n}}</td><sc-for list="{{r.tags}}" as="g"><td class="tag">{{g}}</td></sc-for></tr></sc-for></tbody></table>'
  + '<sc-if value="{{show}}"><b id="shown">yes</b></sc-if><sc-if value="{{hide}}"><b id="hidden">no</b></sc-if>'
  + '<button id="inc" onClick="{{inc}}">{{count}}</button><button id="pop" onClick="{{pop}}">pop</button>'
  + '<button id="tog" aria-pressed="{{on}}" onClick="{{toggle}}">t</button>'
  + '<input id="cb" type="checkbox" checked="{{on}}" onChange="{{toggle}}">'
  + '<textarea id="ta" value="{{text}}" onChange="{{typed}}"></textarea><span id="echo">{{text}}</span>'
  + '<input id="ro" readOnly="{{on}}">'
  + '<span id="timer">{{tick}}</span><span id="theme">{{theme}}</span>';
const SCRIPT = `class Component extends DCLogic {
  constructor(p) { super(p); this.state = { count: 0, rows: [{ n: 1, tags: ['a', 'b'] }, { n: 2, tags: [] }, { n: 3, tags: ['c'] }], on: false, text: '', tick: 0, mounted: 0 }; }
  componentDidMount() { this.setState({ mounted: 1 }); setTimeout(() => this.setState({ tick: 1 }), 50); }
  componentDidUpdate() { window.__updated = (window.__updated || 0) + 1; }
  renderVals() {
    const s = this.state;
    return { title: 'Hello', nested: { deep: 'D' }, show: true, hide: false, rows: s.rows, count: s.count, on: s.on, text: s.text, tick: s.tick, theme: this.props.theme,
      inc: () => this.setState({ count: this.state.count + 1 }),
      pop: () => this.setState({ rows: this.state.rows.slice(0, -1) }),
      toggle: () => this.setState({ on: !this.state.on }),
      typed: e => this.setState({ text: e.target.value }) };
  }
}`;
const BOARD = page(MARKUP, SCRIPT, `'${PROPS}'`);
const BOARD_ENC = page('<span id="theme">{{theme}}</span>', 'class Component extends DCLogic { renderVals() { return { theme: this.props.theme }; } }', `"${enc(PROPS)}"`);
const THROWS = page('<p id="p">{{a}} and <sc-for list="{{l}}" as="i">{{i}}</sc-for></p>', "class Component extends DCLogic { renderVals() { throw new Error('x'); } }");
const BAD_SCRIPT = page('<p id="p">[{{a}}]</p>', 'class Component extends {');
// claude.ai's runtime has React's createElement: a hole may hold an element (8 real boards make a spinner this way).
const ELEMENT = page('<p id="p">a {{ spin }} b</p><div id="list">{{ many }}</div>', `class Component extends DCLogic { renderVals() { return {
  spin: React.createElement('div', { id: 'sp', className: 'k', style: { width: 28, flex: 'none', borderTopColor: '#79c0ff' } }, 'in', React.createElement('b', null, 'x')),
  many: [React.createElement('i', { key: 1 }, '1'), React.createElement(React.Fragment, null, React.createElement('i', null, '2'), '3')] }; } }`);
// Inside <svg> the parser makes <template data-sc> an SVG element with no .content (a chart's bars).
const SVGB = page('<svg width="100" height="20"><sc-for list="{{bars}}" as="b"><rect class="bar" x="{{b.x}}" width="5" height="5"></rect></sc-for>'
  + '<sc-if value="{{show}}"><circle id="c" r="2"></circle></sc-if></svg><p id="p">{{label}}</p>',
  "class Component extends DCLogic { renderVals() { return { bars: [{ x: 1 }, { x: 9 }], show: true, label: 'chart' }; } }");
// A componentDidUpdate that always sets state again: stopped, as React stops it, instead of hanging the frame.
const LOOP = page('<p id="p">{{n}}</p>', 'class Component extends DCLogic { constructor(p) { super(p); this.state = { n: 0 }; } componentDidMount() { this.setState({ n: 1 }); } componentDidUpdate() { this.setState({ n: this.state.n + 1 }); } renderVals() { return { n: this.state.n }; } }');
// Before the runtime starts the markup is inert: no live <img src="{{x}}"> (a refused load in the console), no element
// a page script could see. Also: any React-style on… event, a createElement input's per-keystroke onChange, <helmet> holes.
const INERT = page('<img id="im" src="{{pic}}"><p id="p" onMouseDown="{{down}}" onWheel="{{wheel}}">{{n}}</p>',
  "class Component extends DCLogic { constructor(p) { super(p); this.state = { n: 0 }; } renderVals() { return { pic: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', n: this.state.n, down: () => this.setState({ n: this.state.n + 1 }), wheel: () => this.setState({ n: this.state.n + 10 }) }; } }")
  .replace('</x-dc>', '</x-dc><script>window.__liveImgs = document.querySelectorAll("x-dc img").length;</script>');
const RINPUT = page('<helmet><title>{{t}}</title></helmet><div id="h">{{ box }}</div><span id="echo">{{v}}</span>',
  "class Component extends DCLogic { constructor(p) { super(p); this.state = { v: '' }; } renderVals() { return { t: 'T:' + this.state.v, v: this.state.v, box: React.createElement('input', { id: 'ri', value: this.state.v, onChange: e => this.setState({ v: e.target.value }) }) }; } }");
const IMPORT = page('<x-import component-from-global-scope="A.B" label="L"></x-import><p id="p">{{a}}</p>', "class Component extends DCLogic { renderVals() { return { a: 'ok' }; } }");

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_EXE });
  let failed = 0, requests = 0;
  const check = (n, ok, x = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n} ${ok ? '' : x}`); };
  async function open(html) {
    const p = await browser.newPage({ viewport: { width: 600, height: 500 } });
    const errors = [], consoleErrors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    await p.route('**/*', r => { requests++; r.abort(); });
    await p.setContent(dcBoardDoc(html, 'project/T.dc.html', {}));
    await p.waitForTimeout(100);
    return { p, errors, consoleErrors };
  }
  const text = (p, sel) => p.$eval(sel, e => e.textContent);

  const { p, errors } = await open(BOARD);
  check('no raw holes', !(await p.evaluate(() => document.body.innerText)).includes('{{'));
  check('holes in text and attributes', await text(p, '#t') === 'Hello / D' && await p.getAttribute('#t', 'title') === 'Hello', await text(p, '#t'));
  check('helmet style applies', await p.$eval('#t', e => getComputedStyle(e).color) === 'rgb(1, 2, 3)');
  const rows = await p.$$eval('tbody tr', trs => trs.map(tr => [...tr.cells].map(c => c.textContent).join(',')));
  check('table keeps its rows', rows.length === 3 && rows[0] === '1,a,b' && (await p.$$('.tag')).length === 3, JSON.stringify(rows));
  check('sc-if', !!(await p.$('#shown')) && !(await p.$('#hidden')));
  await p.click('#inc'); await p.click('#inc');
  check('click twice counts 2', await text(p, '#inc') === '2', await text(p, '#inc'));
  await p.click('#pop');
  check('list shrinks', (await p.$$('tbody tr')).length === 2 && (await p.$$('.tag')).length === 2);
  const before = await p.getAttribute('#tog', 'aria-pressed');
  await p.click('#tog');
  check('aria writes false then true', before === 'false' && await p.getAttribute('#tog', 'aria-pressed') === 'true', `${before}`);
  const cbOn = await p.$eval('#cb', e => e.checked);
  check('readOnly follows state', await p.$eval('#ro', e => e.readOnly) === true);
  await p.click('#cb');
  check('checkbox follows state', cbOn === true && await p.$eval('#cb', e => e.checked) === false);
  check('readOnly follows state after change', await p.$eval('#ro', e => e.readOnly) === false);
  await p.click('#ta');
  const echoes = [];
  for (const k of 'abc') { await p.keyboard.type(k); echoes.push(await text(p, '#echo')); }
  check('onChange on a textarea fires per keystroke', echoes.join('|') === 'a|ab|abc', echoes.join('|'));
  await p.$eval('#ta', e => e.setSelectionRange(1, 1));
  await p.keyboard.type('X');
  const ta = await p.$eval('#ta', e => [e.value, e.selectionStart, document.activeElement && document.activeElement.id]);
  check('typing keeps focus and caret', ta[0] === 'aXbc' && ta[1] === 2 && ta[2] === 'ta', JSON.stringify(ta));
  await p.waitForTimeout(150);
  check('timer and mount', await text(p, '#timer') === '1' && await p.evaluate(() => window.__updated >= 1));
  check('props default', await text(p, '#theme') === 'dark');
  check('no page errors', errors.length === 0, errors.join(' | '));

  const e = await open(BOARD_ENC);
  check('props default from entity-encoded data-props', await text(e.p, '#theme') === 'dark');

  const t = await open(THROWS);
  check('script error shows no holes', await text(t.p, '#p') === ' and ', JSON.stringify(await text(t.p, '#p')));
  check('script error goes to the console', t.consoleErrors.length > 0);

  const b = await open(BAD_SCRIPT);
  check('uncompilable script shows no holes', await text(b.p, '#p') === '[]', await text(b.p, '#p'));

  const el = await open(ELEMENT);
  const sp = await el.p.$eval('#sp', d => [d.className, d.style.width, d.style.flex, d.style.borderTopColor, d.textContent, d.parentElement.id]).catch(() => null);
  check('a hole can hold a React element', !!sp && sp.join('|') === 'k|28px|0 0 auto|rgb(121, 192, 255)|inx|p' && await text(el.p, '#p') === 'a inx b', JSON.stringify(sp));
  check('a hole can hold a list and a fragment', await text(el.p, '#list') === '123' && el.errors.length === 0, await text(el.p, '#list'));

  const sv = await open(SVGB);
  const svg = await sv.p.evaluate(() => [document.querySelectorAll('rect.bar').length, [...document.querySelectorAll('rect.bar')].map(r => r.getAttribute('x')).join(), !!document.getElementById('c'), document.getElementById('c') && document.getElementById('c').namespaceURI, (document.getElementById('p') || {}).textContent]).catch(e => String(e));
  check('sc-for and sc-if inside svg', JSON.stringify(svg) === JSON.stringify([2, '1,9', true, 'http://www.w3.org/2000/svg', 'chart']) && sv.errors.length === 0, JSON.stringify(svg));

  const lp = await Promise.race([open(LOOP), new Promise(r => setTimeout(() => r(null), 5000))]);
  const n = lp ? await Promise.race([lp.p.evaluate(() => Number(document.getElementById('p').textContent)), new Promise(r => setTimeout(() => r(-1), 2000))]) : -1;
  check('an endless update loop is stopped, the frame stays alive', n > 0 && n < 200 && lp.consoleErrors.some(m => /too many updates/.test(m)), String(n));

  const iv = await open(INERT);
  check('markup inert before the runtime', await iv.p.evaluate(() => window.__liveImgs) === 0 && !iv.consoleErrors.some(m => /Refused|Failed to load/.test(m)), JSON.stringify([await iv.p.evaluate(() => window.__liveImgs), iv.consoleErrors]));
  await iv.p.dispatchEvent('#p', 'mousedown'); await iv.p.dispatchEvent('#p', 'wheel');
  await iv.p.waitForTimeout(50);
  check('any React-style event (onMouseDown, onWheel)', await text(iv.p, '#p') === '11', await text(iv.p, '#p'));

  const ri = await open(RINPUT);
  await ri.p.click('#ri');
  const rEcho = [];
  for (const k of 'ab') { await ri.p.keyboard.type(k); rEcho.push(await text(ri.p, '#echo')); }
  check('createElement input onChange per keystroke', rEcho.join('|') === 'a|ab', rEcho.join('|'));
  check('helmet holes filled', await ri.p.title() === 'T:ab', await ri.p.title());

  const i = await open(IMPORT);
  check('x-import board still renders the rest', await text(i.p, '#p') === 'ok' && i.errors.length === 0, i.errors.join(' | '));

  check('no network', requests === 0, String(requests));
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
