// usage: node lovable-check.mjs shots <basesJson> <outDir>   |   node lovable-check.mjs form <base>
import { chromium } from 'file:///C:/Users/DELL/.claude/skills/dna-website/node_modules/playwright/index.mjs';
import { mkdirSync } from 'node:fs';
const [mode, a1, a2] = process.argv.slice(2);
const b = await chromium.launch();
const routes = { home: '/', solutions: '/solutions', 'how-it-works': '/how-it-works', pricing: '/pricing', about: '/about', faq: '/faq', 'get-started': '/get-started' };
async function settle(p) {
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(120); }
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1500);
}
if (mode === 'shots') {
  const bases = JSON.parse(a1); const out = [];
  for (const [label, base] of Object.entries(bases)) {
    mkdirSync(a2 + '/' + label, { recursive: true });
    for (const w of [1440, 390]) for (const [n, r] of Object.entries(routes)) {
      const p = await b.newPage({ viewport: { width: w, height: w === 390 ? 844 : 900 } });
      const errs = []; p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); }); p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message.slice(0, 160)));
      await p.goto(base + r, { waitUntil: 'networkidle' }); await settle(p);
      await p.screenshot({ path: a2 + '/' + label + '/' + n + '-' + w + '.png', fullPage: true, animations: 'disabled', caret: 'hide' });
      out.push({ label, n, w, errs });
      await p.close();
    }
  }
  console.log(JSON.stringify(out.filter((o) => o.errs.length)), 'pages:', out.length);
} else if (mode === 'form') {
  const base = a1; const res = [];
  const check = (name, ok, info = '') => res.push((ok ? 'PASS ' : 'FAIL ') + name + (info ? ' :: ' + info : ''));
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); }); p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message.slice(0, 200)));
  const sent = []; p.on('request', (q) => { if (q.method() !== 'GET') sent.push(q.method() + ' ' + q.url()); });
  // 1. opened straight from a link with ?interest=cold-calling
  await p.goto(base + '/get-started?interest=cold-calling', { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  const states = await p.evaluate(() => [...document.querySelectorAll('.service-checkbox-label')].map((l) => l.textContent.trim() + '=' + l.querySelector('[role=checkbox]')?.getAttribute('aria-checked')));
  check('direct ?interest=cold-calling ticks only "cold calling", with no page error', errs.length === 0 && states.filter((s) => s.endsWith('=true')).length === 1 && /cold/i.test(states.find((s) => s.endsWith('=true')) || ''), states.join(' | ') + (errs.length ? ' ERRORS ' + errs.join(' ; ') : ''));
  // 2. empty submit is blocked by required fields; then the service rule
  await p.getByRole('checkbox', { checked: true }).first().click();
  await p.fill('input[name=name]', 'Test Person'); await p.fill('input[name=email]', 'test@example.com'); await p.fill('input[name=company]', 'Test Team');
  await p.selectOption('select[name=businessType]', 'team'); await p.fill('input[name=markets]', 'Texas');
  await p.getByRole('button', { name: /Request My Team Plan/ }).click(); await p.waitForTimeout(400);
  check('no service ticked -> "Choose at least one support area."', await p.getByText('Choose at least one support area.').isVisible());
  await p.locator('.service-checkbox-label', { hasText: /Production Team/i }).locator('[role=checkbox]').click();
  await p.getByRole('button', { name: /Request My Team Plan/ }).click(); await p.waitForTimeout(600);
  check('submit shows "Preview complete. No request was sent or saved."', await p.getByText('Preview complete. No request was sent or saved.').isVisible());
  check('the form sent nothing over the network (demo, as it says)', sent.length === 0, sent.join(', '));
  await p.evaluate(() => fetch('/api/public/site-helper', { method: 'POST', body: '{}', signal: AbortSignal.timeout(10000) }).catch(() => {}));
  await p.waitForTimeout(500);
  check('self-test: the network watcher does see a deliberate POST', sent.length === 1, sent.join(', '));
  // 3. Advisor on the home page
  const p2 = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p2.on('console', (m) => { if (m.type() === 'error') errs.push('home: ' + m.text().slice(0, 200)); });
  await p2.goto(base + '/', { waitUntil: 'networkidle' }); await p2.waitForTimeout(800);
  await p2.getByRole('button', { name: 'Build my team' }).first().click(); await p2.waitForTimeout(600);
  check('Advisor "Build my team" starts the scripted enquiry', await p2.getByText(/This is a scripted demo/).first().isVisible());
  await p2.getByLabel('Message Omnikom').first().fill('Do you work in Florida?'); await p2.keyboard.press('Enter'); await p2.waitForTimeout(2500);
  const alertTxt = await p2.locator('[role=alert]').allTextContents();
  check('Advisor AI question shows the no-key message', alertTxt.some((t) => /not available yet/i.test(t)), alertTxt.join(' | '));
  res.push('console errors: ' + JSON.stringify(errs));
  console.log(res.join('\n'));
}
await b.close();
