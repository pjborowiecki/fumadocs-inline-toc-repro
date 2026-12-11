import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium, devices } from 'playwright';

const port = process.env.PORT ?? '3457';
const url = `http://127.0.0.1:${port}/docs`;
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', port], { stdio: 'ignore' });
for (let i = 0; i < 50; i++) {
  if (await fetch(url).then((r) => r.ok, () => false)) break;
  await sleep(200);
}

const browser = await chromium.launch();
const trigger = (page) => page.getByText('Table of Contents', { exact: true });
const state = (page) =>
  trigger(page).evaluate((trigger) => {
    const root = trigger.closest('details') ?? trigger.parentElement;
    return JSON.stringify({
      trigger: trigger.tagName.toLowerCase(),
      open: trigger.getAttribute('aria-expanded') ?? String(root.open),
      links: root.querySelectorAll('a').length,
      'trigger data-*': [...trigger.attributes].map((a) => a.name).filter((n) => n.startsWith('data-')),
      'chevron rotate': getComputedStyle(trigger.querySelector('svg')).rotate,
    });
  });

{
  const page = await browser.newPage({ ...devices['Pixel 7'], javaScriptEnabled: false });
  await page.goto(url);
  console.log('JavaScript disabled\n  loaded:        ', await state(page));
  await trigger(page).tap();
  console.log('  after a tap:   ', await state(page));
  await page.close();
}

{
  const page = await browser.newPage({ ...devices['Pixel 7'] });
  let release;
  const scripts = new Promise((resolve) => (release = resolve));
  await page.route('**/_next/static/**/*.js', async (route) => {
    await scripts;
    await route.continue();
  });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await trigger(page).tap();
  console.log('Scripts held back\n  after a tap:   ', await state(page));
  release();
  await page.waitForTimeout(3000);
  console.log('  once hydrated:', await state(page));
  await page.close();
}

{
  const page = await browser.newPage({ ...devices['Pixel 7'] });
  await page.goto(url);
  await page.waitForTimeout(2000);
  await trigger(page).tap();
  await page.waitForTimeout(500);
  console.log('Hydrated\n  after a tap:   ', await state(page));
  await page.close();
}

await browser.close();
server.kill();
