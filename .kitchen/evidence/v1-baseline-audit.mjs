import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const projectRoot = 'C:/Users/sam20/anas-al-dahlawi-factory';
const outDir = path.join(projectRoot, '.kitchen', 'screenshots', 'v1-baseline');
fs.mkdirSync(outDir, { recursive: true });

const pwPath = 'C:\\Users\\sam20\\FULLSTACK_AI_KITCHEN\\mcp-tools\\node_modules\\playwright-core\\index.mjs';
const { chromium } = await import(pathToFileURL(pwPath).href);

function findBrowserExecutable() {
  const candidates = [
    path.join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe'),
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ];
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return c;
  }
  throw new Error('No browser executable');
}

const browser = await chromium.launch({
  executablePath: findBrowserExecutable(),
  headless: true,
  args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ar-SA' });
const page = await ctx.newPage();

const log = { routes: {}, quoteTests: {} };
for (const [name, route] of [
  ['home-1440', '/'],
  ['products-1440', '/products'],
  ['showroom-1440', '/showroom'],
  ['about-1440', '/about'],
  ['manufacturing-1440', '/manufacturing'],
  ['quote-1440', '/quote'],
]) {
  await page.goto(`http://localhost:3090${route}`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: false });
  log.routes[name] = { url: page.url(), h1: await page.locator('h1').first().textContent() };
}

// Reproduce Quote UX & validation defects on live V1
await page.goto('http://localhost:3090/quote', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.fill('input[minLength="2"]', 'اختبار');
await page.fill('input[placeholder="05XXXXXXXX"]', '٠٥١٠٥١٥٤٧٧'); // Arabic numerals
await page.click('button[type="submit"]:has-text("إرسال طلب عرض السعر الرسمي")');
await page.waitForTimeout(400);
log.quoteTests.emptyBasketError = await page.locator('[role="alert"]').textContent().catch(() => null);

// Click Quick Add then test Arabic numerals phone
await page.click('button:has-text("إضافة الصنف للقائمة")');
await page.waitForTimeout(300);
await page.click('button[type="submit"]:has-text("إرسال طلب عرض السعر الرسمي")');
await page.waitForTimeout(500);
log.quoteTests.arabicPhoneError = await page.locator('[role="alert"]').textContent().catch(() => null);

// Test cross-origin proxy mismatch simulation
const crossOriginResp = await page.evaluate(async () => {
  const r = await fetch('/api/quotes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customerName: 'Test User', phone: '0510515477', deliveryCity: 'المدينة المنورة', items: [{ sku: 'AD-A01-10', quantity: 100 }] }),
  });
  return { status: r.status, body: await r.json() };
});
log.quoteTests.directLocalPost = crossOriginResp;

// Mobile 375 baseline capture
await page.setViewportSize({ width: 375, height: 812 });
await page.goto('http://localhost:3090/', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(outDir, 'home-375.png'), fullPage: false });

fs.writeFileSync(path.join(projectRoot, '.kitchen', 'evidence', 'v1-baseline-audit.json'), JSON.stringify(log, null, 2));
await browser.close();
console.log('V1_BASELINE_LOG:', JSON.stringify(log));

