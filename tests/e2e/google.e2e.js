// Real extension in Chromium against a mock claude.ai and a mock Google: a chat's Google Doc is downloaded from
// docs.google.com's export link with the browser's Google cookies into google/ of a single-chat ZIP; a doc Google
// answers with a sign-in page is tried with the other signed-in accounts, then is a warning with its link.
// Google's real export redirects to a one-time googleusercontent.com address; Playwright can't intercept the hop a
// mocked redirect makes from an extension page, so the mock serves the file directly. Following the real redirect
// was checked in Chrome against Google itself (fetch with redirect: 'follow' and the https permission).
// The optional https permission is granted by loading a copy of the extension that lists it as required.
const { chromium } = require(process.env.PW);
const fs = require('fs'), os = require('os'), path = require('path');
const SRC = process.env.EXT_DIR ? path.resolve(process.env.EXT_DIR) : path.resolve(__dirname, '..', '..');
const ORG = '11111111-1111-4111-8111-111111111111';
const CHAT = 'abababab-0000-4000-8000-000000000001';
const DOC = '1GoodDocAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const LOCKED = '1LockedDocBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB';
const DOCX = Buffer.concat([Buffer.from('PK\u0003\u0004'), Buffer.alloc(2048, 7)]);
const PDF = Buffer.concat([Buffer.from('%PDF-1.7\n'), Buffer.alloc(1024, 9)]);
const MD = Buffer.from('# Town Hall Notes\n\nNew location.\n');
const BODY = { docx: [DOCX, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'], pdf: [PDF, 'application/pdf'], md: [MD, 'text/markdown; charset=utf-8'] };
const { buildHtml } = require('./make-viewer.js');
const MINIMAL_PDF = '%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n';
const cleanup = [];
const reply = (id, body, isError = false) => ({ type: 'tool_result', tool_use_id: id, is_error: isError, content: [{ type: 'text', text: JSON.stringify(body) }] });
const chat = {
  uuid: CHAT, name: 'Town hall notes', model: 'claude-x', created_at: '2026-12-12T00:00:00Z', updated_at: '2026-12-12T00:00:00Z', settings: {}, current_leaf_message_uuid: 'm2',
  chat_messages: [
    { uuid: 'm1', parent_message_uuid: null, sender: 'human', created_at: '2026-12-12T00:00:00Z', content: [{ type: 'text', text: 'Put it in Google Docs' }], attachments: [], files: [], files_v2: [] },
    { uuid: 'm2', parent_message_uuid: 'm1', sender: 'assistant', created_at: '2026-12-12T00:00:01Z', attachments: [], files: [], files_v2: [], content: [
      { type: 'tool_use', id: 'c1', name: 'mcp__Google_Drive__create_file', input: { title: 'Town Hall Notes', base64Content: 'x', contentMimeType: 'text/html' } },
      reply('c1', { id: DOC, title: 'Town Hall Notes', mimeType: 'application/vnd.google-apps.document' }),
      { type: 'tool_use', id: 'u1', name: 'mcp__Google_Docs__update_doc', input: { documentId: DOC, requests: [] } }, reply('u1', { replies: [] }),
      { type: 'tool_use', id: 'u2', name: 'mcp__Google_Docs__update_doc', input: { documentId: LOCKED, requests: [] } }, reply('u2', { replies: [] }),
      { type: 'text', text: 'Done.' }] },
  ],
};

(async () => {
  // A copy of the extension with the optional https permission granted at install.
  const ext = fs.mkdtempSync(path.join(os.tmpdir(), 'takeout-google-ext-'));
  fs.cpSync(SRC, ext, { recursive: true, filter: (p) => !/(^|\/)(\.git|node_modules|tests|dist|\.claude|\.superpowers)(\/|$)/.test(path.relative(SRC, p)) });
  const manifest = JSON.parse(fs.readFileSync(path.join(ext, 'manifest.json'), 'utf8'));
  manifest.host_permissions = [...new Set([...(manifest.host_permissions || []), 'https://*/*'])];
  fs.writeFileSync(path.join(ext, 'manifest.json'), JSON.stringify(manifest, null, 2));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'takeout-google-e2e-'));
  const ctx = await chromium.launchPersistentContext(dir, { headless: false, executablePath: process.env.CHROME_EXE, acceptDownloads: true,
    args: ['--headless=new', `--disable-extensions-except=${ext}`, `--load-extension=${ext}`] });
  let failed = 0;
  const check = (n, ok, x = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n} ${ok ? '' : x}`); };
  const seen = [];
  try {
    await ctx.addCookies([{ name: 'lastActiveOrg', value: ORG, url: 'https://claude.ai' },
      { name: 'SID', value: 'signed-in', domain: '.google.com', path: '/', secure: true, sameSite: 'None' }]);
    // Nothing leaves the machine: anything not mocked below is refused.
    await ctx.route(/^https?:\/\//, (r) => { seen.push({ host: 'unmocked', url: new URL(r.request().url()).host }); return r.abort(); });
    await ctx.route('https://claude.ai/**', (r) => {
      const u = r.request().url();
      if (u.includes(`chat_conversations/${CHAT}`)) return r.fulfill({ json: chat });
      if (u.includes('/api/')) return r.fulfill({ status: 404, json: {} });
      return r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>m</title>mock' });
    });
    await ctx.route('https://docs.google.com/**', async (r) => {
      const u = r.request().url();
      const cookie = (await r.request().allHeaders()).cookie || '';
      seen.push({ host: 'docs', locked: u.includes(LOCKED), cookie: /SID=signed-in/.test(cookie), authuser: (/authuser=(\d)/.exec(u) || [, ''])[1] });
      if (!/SID=signed-in/.test(cookie) || u.includes(LOCKED)) return r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Sign in</title>accounts.google.com' });
      const format = (/[?&]format=(\w+)/.exec(u) || [])[1];
      seen.push({ host: 'docs', format });
      if (!BODY[format]) return r.fulfill({ status: 400, contentType: 'text/html', body: 'bad format' });
      return r.fulfill({ status: 200, contentType: BODY[format][1],
        headers: { 'content-disposition': `attachment; filename="x.${format}"; filename*=UTF-8''${encodeURIComponent(`Town Hall Notes – Dec 10.${format}`)}` }, body: BODY[format][0] });
    });
    const claude = await ctx.newPage();
    await claude.goto(`https://claude.ai/chat/${CHAT}`);
    await claude.waitForTimeout(800);
    const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
    const id = new URL(sw.url()).host;
    const pp = ctx.waitForEvent('page', (p) => p.url().includes('sidepanel.html'));
    await sw.evaluate((u) => chrome.windows.create({ url: u, focused: false }), `chrome-extension://${id}/sidepanel.html`);
    const panel = await pp;
    await panel.waitForLoadState('load');
    await panel.waitForTimeout(300);
    check('the permission is granted in this copy', await panel.evaluate(() => chrome.permissions.contains({ origins: ['https://*/*'] })));
    await panel.evaluate(() => { const real = chrome.tabs.query.bind(chrome.tabs); chrome.tabs.query = async () => (await real({ url: 'https://claude.ai/*' })).slice(0, 1); return requestData(); });
    await panel.waitForTimeout(600);
    const [dl] = await Promise.all([panel.waitForEvent('download', { timeout: 30000 }), panel.click('#exportZip')]);
    const files = await panel.evaluate(async (b64) => {
      const z = await JSZip.loadAsync(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
      const o = {};
      for (const n of Object.keys(z.files)) {
        if (z.files[n].dir) continue;
        const u = await z.files[n].async('uint8array');
        o[n] = { size: u.length, head: Array.from(u.slice(0, 4)), text: /\.(md|txt)$/.test(n) ? await z.files[n].async('string') : '' };
      }
      return o;
    }, fs.readFileSync(await dl.path()).toString('base64'));
    const saved = Object.keys(files).filter((k) => k.startsWith('google/'));
    check('the Google Doc is saved in google/ in the default formats, under the name Google gives it', saved.sort().join() === 'google/Town_Hall_Notes_Dec_10.docx,google/Town_Hall_Notes_Dec_10.md,google/Town_Hall_Notes_Dec_10.pdf', saved.join());
    const pdf = files['google/Town_Hall_Notes_Dec_10.pdf'];
    check('the PDF and Markdown are the bytes Google served', pdf && pdf.size === PDF.length && files['google/Town_Hall_Notes_Dec_10.md'].size === MD.length, JSON.stringify(pdf));
    const doc = files['google/Town_Hall_Notes_Dec_10.docx'];
    check('its bytes are the file Google served', doc && doc.size === DOCX.length && doc.head.join() === '80,75,3,4', JSON.stringify(doc));
    check('the request to docs.google.com carried the Google sign-in cookie', seen.some((s) => s.host === 'docs' && !s.locked && s.cookie), JSON.stringify(seen));
    check('a doc Google answers with a sign-in page is tried with the other signed-in accounts', seen.filter((s) => s.locked).map((s) => s.authuser || 'default').join() === 'default,1,2,3', JSON.stringify(seen));
    const errors = files['errors.txt'] ? files['errors.txt'].text : '';
    check('that doc is a warning with its link', /Google Doc edited in this chat not saved: Google sent a page instead of the file/.test(errors) && errors.includes(`https://docs.google.com/document/d/${LOCKED}/edit`), errors.slice(0, 400));
    const readme = Object.entries(files).find(([k]) => k.endsWith('README.md'));
    check('the README lists both Google files', readme && /## Google files \(2\)/.test(readme[1].text) && readme[1].text.includes('(google/Town_Hall_Notes_Dec_10.docx)'), readme ? '' : 'no README');
    // The viewer, built as an export builds it, opened from disk: the card, its links and the panel.
    const vdir = fs.mkdtempSync(path.join(os.tmpdir(), 'takeout-google-viewer-'));
    cleanup.push(vdir);
    fs.mkdirSync(path.join(vdir, 'google'));
    fs.writeFileSync(path.join(vdir, 'google', 'Town_Hall_Notes.pdf'), MINIMAL_PDF);
    fs.writeFileSync(path.join(vdir, 'google', 'Town_Hall_Notes.docx'), DOCX);
    fs.writeFileSync(path.join(vdir, 'google', 'Town_Hall_Notes.md'), MD);
    const gctx = { googleFiles: [
      { id: DOC, calls: ['c1', 'u1'], name: 'Town Hall Notes', label: 'Google Doc', how: 'made and edited', link: `https://docs.google.com/document/d/${DOC}/edit`,
        saved: [{ format: 'docx', path: 'google/Town_Hall_Notes.docx' }, { format: 'pdf', path: 'google/Town_Hall_Notes.pdf' }, { format: 'md', path: 'google/Town_Hall_Notes.md', text: MD.toString() }], failed: [] },
      { id: LOCKED, calls: ['u2'], name: 'Google Doc 1LockedD', label: 'Google Doc', how: 'edited', link: `https://docs.google.com/document/d/${LOCKED}/edit`, saved: [], failed: [] },
    ] };
    fs.writeFileSync(path.join(vdir, 'viewer.html'), buildHtml([chat], '2026-12-13T12:00:00Z', () => gctx));
    const vp = await ctx.newPage();
    const pageErrors = [];
    vp.on('pageerror', (e) => pageErrors.push(e.message));
    await vp.goto('file://' + path.join(vdir, 'viewer.html'));
    await vp.waitForSelector('.art');
    const cards = await vp.$$eval('.art', (a) => a.map((c) => [c.querySelector('b').textContent, c.querySelector('small').textContent]));
    check('viewer: a card per Google file, named and labelled', JSON.stringify(cards) === JSON.stringify([['Town Hall Notes.pdf', 'Google Doc · PDF'], ['Google Doc 1LockedD', 'Google Doc · Not in this export']]), JSON.stringify(cards));
    const links = await vp.$$eval('.google-link', (b) => b.map((x) => Array.from(x.querySelectorAll('a'), (a) => `${a.textContent}=${a.getAttribute('href')}`)));
    check('viewer: links to each saved format and to Google under the card', JSON.stringify(links[0]) === JSON.stringify(['DOCX=google/Town_Hall_Notes.docx', 'PDF=google/Town_Hall_Notes.pdf', 'MD=google/Town_Hall_Notes.md', `Open on Google=https://docs.google.com/document/d/${DOC}/edit`]), JSON.stringify(links));
    check('viewer: a file not saved still links to Google', JSON.stringify(links[1]) === JSON.stringify([`Open on Google=https://docs.google.com/document/d/${LOCKED}/edit`]), JSON.stringify(links[1]));
    await vp.click('.art >> nth=0');
    await vp.waitForSelector('#panel-body iframe.preview');
    check('viewer: the panel previews the PDF', (await vp.$eval('#panel-body iframe.preview', (f) => f.getAttribute('src'))) === 'google/Town_Hall_Notes.pdf');
    check('viewer: the panel says what it is and links the formats', /Google Doc made and edited in this chat, saved from Google as it was at the export/.test(await vp.textContent('#panel-body'))
      && (await vp.$$('#panel-body .google-link a')).length === 4);
    await vp.click('#files-button');
    const listed = await vp.textContent('#files-menu');
    check('viewer: the Files list has both', listed.includes('Town Hall Notes.pdf') && listed.includes('Google Doc 1LockedD'), listed.slice(0, 300));
    check('viewer: no page errors', pageErrors.length === 0, pageErrors.join(' | '));
    check('no request went anywhere unmocked', !seen.some((s) => s.host === 'unmocked'), JSON.stringify(seen.filter((s) => s.host === 'unmocked')));
    check('the result is amber for the one warning', (await panel.$eval('#chatCard', (e) => e.dataset.tone)) === 'warn', await panel.textContent('#status'));
  } catch (e) { failed++; console.log('HARNESS ERROR', e.message); }
  finally { await ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(ext, { recursive: true, force: true }); for (const d of cleanup) fs.rmSync(d, { recursive: true, force: true }); }
  console.log(failed ? `\n${failed} failed` : '\nall passed');
  process.exit(failed ? 1 : 0);
})();
