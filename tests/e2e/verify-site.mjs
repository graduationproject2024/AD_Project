import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { AxeBuilder } from '@axe-core/playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..', '..');
const screenshotsDir = path.join(projectRoot, '.kitchen', 'screenshots');
const evidencePath = path.join(projectRoot, '.kitchen', 'evidence', 'e2e-verification-report.json');

const pwPath = 'C:\\Users\\sam20\\FULLSTACK_AI_KITCHEN\\mcp-tools\\node_modules\\playwright-core\\index.mjs';
const { chromium } = await import(pathToFileURL(pwPath).href);

const PORT = 3098;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const EPHEMERAL_ADMIN_TOKEN = crypto.randomBytes(24).toString('hex');

function findBrowserExecutable() {
  const candidates = [
    path.join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe'),
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ];
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return c;
  }
  throw new Error(`No Chromium/Chrome executable found in: ${candidates.join(', ')}`);
}

async function waitForServer(url, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return;
    } catch {
      // retry until ready
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Next.js server did not become ready on ${url} within ${timeoutMs}ms`);
}

function killProcessTree(proc) {
  if (!proc || !proc.pid) return;
  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      proc.kill('SIGTERM');
    }
  } catch {
    // ignore if already exited
  }
}

async function run() {
  fs.mkdirSync(screenshotsDir, { recursive: true });
  fs.mkdirSync(path.dirname(evidencePath), { recursive: true });

  const nextBin = path.join(projectRoot, 'node_modules', 'next', 'dist', 'bin', 'next');
  const serverProc = spawn(process.execPath, [nextBin, 'start', '-p', String(PORT), '-H', '127.0.0.1'], {
    cwd: projectRoot,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      ADMIN_ACCESS_TOKEN: EPHEMERAL_ADMIN_TOKEN,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let serverLogs = '';
  serverProc.stdout.on('data', (d) => {
    serverLogs += d.toString();
  });
  serverProc.stderr.on('data', (d) => {
    serverLogs += d.toString();
  });

  let browser;
  let createdQuoteRef = null;
  const report = {
    timestamp: new Date().toISOString(),
    routes: [],
    viewports: [],
    showroom3d: [],
    axeViolations: [],
    securityChecks: {},
    quoteE2E: null,
    consoleErrors: [],
    httpErrors: [],
  };

  try {
    await waitForServer(BASE_URL);

    browser = await chromium.launch({
      executablePath: findBrowserExecutable(),
      headless: true,
      args: [
        '--enable-webgl',
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist',
      ],
    });

    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ar-SA' });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        report.consoleErrors.push({ url: page.url(), text: msg.text() });
      }
    });
    page.on('pageerror', (err) => {
      report.consoleErrors.push({ url: page.url(), text: err.message });
    });
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().includes('/api/admin/quotes') && !res.url().includes('/api/quotes')) {
        report.httpErrors.push({ status: res.status(), url: res.url() });
      }
    });

    // 1. All 26 routes HTTP 200, image completeness, and layout fit
    const routesToCheck = [
      '/',
      '/products',
      '/products/cement-hollow-three-hole',
      '/products/cement-solid',
      '/products/cement-insulated-white-strip',
      '/products/cement-insulated-jafali-strip',
      '/products/cement-eight-hole',
      '/products/cement-plumbing-u-block',
      '/products/volcanic-hollow-three-hole',
      '/products/volcanic-solid',
      '/products/volcanic-insulated-white-strip',
      '/products/volcanic-insulated-jafali-strip',
      '/products/volcanic-eight-hole',
      '/products/volcanic-ribbed-blue-sandwich',
      '/products/volcanic-ribbed-white-sandwich',
      '/products/volcanic-u-block-plumbing',
      '/products/volcanic-six-hole-new',
      '/showroom',
      '/compare',
      '/services',
      '/manufacturing',
      '/about',
      '/film',
      '/quote',
      '/contact',
      '/admin/quotes',
    ];

    for (const route of routesToCheck) {
      const res = await page.goto(`${BASE_URL}${route}`, { waitUntil: 'load', timeout: 45000 });
      assert.ok(res && res.status() === 200, `Route ${route} returned status ${res?.status()}`);
      await page.waitForTimeout(150);

      const metrics = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth - window.innerWidth;
        const brokenImgs = Array.from(document.querySelectorAll('img'))
          .filter((img) => img.complete && img.naturalWidth === 0)
          .map((img) => img.getAttribute('src'));
        const textLen = (document.body.innerText || '').trim().length;
        return { overflow, brokenImgs, textLen };
      });
      assert.ok(metrics.overflow <= 1, `Horizontal overflow on ${route}: ${metrics.overflow}px`);
      assert.equal(metrics.brokenImgs.length, 0, `Broken images on ${route}: ${metrics.brokenImgs.join(', ')}`);
      assert.ok(metrics.textLen > 120, `Empty page body on ${route}`);
      report.routes.push({ route, status: 200, overflow: metrics.overflow, brokenImgs: 0 });
    }

    // Verify /compare?a=volcanic-ribbed-blue-sandwich deep-link pre-selection
    await page.goto(`${BASE_URL}/compare?a=volcanic-ribbed-blue-sandwich`, { waitUntil: 'load' });
    await page.waitForTimeout(200);
    const compareSelectA = await page.locator('select').first().inputValue();
    assert.equal(compareSelectA, 'AD-B06-20', `/compare?a= deep-link failed (got ${compareSelectA})`);

    // 2. Home video metadata & screenshots + language toggle
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/`, { waitUntil: 'load' });
    await page.waitForTimeout(650);
    const videoOk = await page.evaluate(async () => {
      const v = document.querySelector('video');
      if (!v) return false;
      if (v.readyState >= 1) return true;
      await new Promise((r) => {
        v.addEventListener('loadedmetadata', r, { once: true });
        setTimeout(r, 2500);
      });
      return v.readyState >= 1;
    });
    assert.ok(videoOk, 'Hero aerial video metadata did not load');
    await page.screenshot({ path: path.join(screenshotsDir, 'home-1440.png'), fullPage: false });

    // Mobile screenshot
    await page.setViewportSize({ width: 375, height: 812 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(screenshotsDir, 'home-mobile-375.png'), fullPage: false });

    // Multi-viewport responsive check in AR (RTL) and EN (LTR) across key pages
    const widths = [320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
    for (const langMode of ['ar', 'en']) {
      for (const route of ['/', '/products', '/showroom', '/compare']) {
        await page.goto(`${BASE_URL}${route}?lang=${langMode}`, { waitUntil: 'load' });
        await page.waitForFunction(
          (expectedDir) => document.documentElement.dir === expectedDir,
          langMode === 'ar' ? 'rtl' : 'ltr'
        );
        for (const w of widths) {
          await page.setViewportSize({ width: w, height: 860 });
          await page.waitForTimeout(35);
          const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          assert.ok(ov <= 1, `Overflow ${ov}px at ${w}px (${langMode}) on ${route}`);
          report.viewports.push({ lang: langMode, route, width: w, overflow: ov });
        }
      }
    }

    // Switch back to Arabic RTL cleanly for interactive 3D showroom & visual captures
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/showroom?lang=ar`, { waitUntil: 'load' });
    await page.evaluate(() => window.localStorage.setItem('ad-locale', 'ar'));
    await page.waitForFunction(() => document.documentElement.dir === 'rtl');

    // 3. 3D Showroom WebGL inspection across key models (B06, C01, A01, A05, B08)
    const inspectModels = [
      { id: 'B06', shot: 'render-b06.png', explodeTest: true },
      { id: 'C01', shot: 'render-c01.png' },
      { id: 'A01', shot: 'render-a01.png' },
      { id: 'A05', shot: null },
      { id: 'B08', shot: null },
    ];

    for (const spec of inspectModels) {
      await page.locator(`aside button:has-text("${spec.id}")`).first().click();
      await page.waitForSelector('canvas', { timeout: 15000 });
      await page.waitForFunction(
        () => !document.body.innerText.includes('Loading 3D Specimen') && !document.body.innerText.includes('جارٍ تحميل المجسم'),
        null,
        { timeout: 20000 }
      );
      await page.waitForTimeout(550);

      const canvasBox = await page.locator('canvas').first().boundingBox();
      assert.ok(canvasBox && canvasBox.width > 300 && canvasBox.height > 250, `Invalid 3D canvas box for ${spec.id}`);
      const hasWebglError = await page.locator('text=WebGL غير متاح').count();
      assert.equal(hasWebglError, 0, `WebGL fallback triggered unexpectedly on ${spec.id}`);

      if (spec.shot) {
        await page.locator('canvas').first().screenshot({ path: path.join(screenshotsDir, spec.shot) });
      }

      if (spec.explodeTest) {
        const explodeBtn = page.locator('button:has-text("تفكيك العازل"), button:has-text("Explode Core")').first();
        await explodeBtn.click();
        await page.waitForTimeout(550);
        await page.screenshot({ path: path.join(screenshotsDir, 'showroom-3d.png') });
        await explodeBtn.click();
        await page.waitForTimeout(450);

        const thermalBtn = page.locator('button:has-text("التدرج الحراري"), button:has-text("Thermal Gradient")').first();
        await thermalBtn.click();
        await page.waitForTimeout(250);
        await thermalBtn.click();
        await page.waitForTimeout(150);

        const macroBtn = page.locator('button:has-text("فحص الخامة"), button:has-text("Macro Texture")').first();
        await macroBtn.click();
        await page.waitForTimeout(450);

        const photoBtn = page.locator('button:has-text("مقارنة بالصورة"), button:has-text("Photo Compare")').first();
        await photoBtn.click();
        await page.waitForTimeout(250);
        await photoBtn.click();
        await page.waitForTimeout(200);
      }

      report.showroom3d.push({ id: spec.id, width: Math.round(canvasBox.width), height: Math.round(canvasBox.height) });
    }

    // Product detail page B06 capture
    await page.goto(`${BASE_URL}/products/volcanic-ribbed-blue-sandwich`, { waitUntil: 'load' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForFunction(
      () => !document.body.innerText.includes('جارٍ تحميل المجسم'),
      null,
      { timeout: 20000 }
    );
    await page.waitForTimeout(550);
    await page.screenshot({ path: path.join(screenshotsDir, 'product-detail-b06.png') });

    // Compare mobile 375px capture (Verify stacked spec cards + 3-block 1:1 framing)
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${BASE_URL}/compare?a=volcanic-six-hole-new`, { waitUntil: 'load' });
    await page.waitForTimeout(750);
    await page.screenshot({ path: path.join(screenshotsDir, 'compare-mobile-375.png'), fullPage: false });

    // 4. Accessibility Audit (axe-core WCAG 2.2 AA) in both AR and EN
    await page.setViewportSize({ width: 1440, height: 900 });
    const axeRoutes = ['/', '/?lang=en', '/products', '/products/volcanic-ribbed-blue-sandwich', '/showroom', '/compare', '/services', '/manufacturing', '/about', '/film', '/quote', '/contact', '/admin/quotes'];
    for (const arRoute of axeRoutes) {
      await page.goto(`${BASE_URL}${arRoute}`, { waitUntil: 'load' });
      await page.waitForTimeout(200);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      const seriousOrCritical = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      if (seriousOrCritical.length > 0) {
        report.axeViolations.push({
          route: arRoute,
          violations: seriousOrCritical.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help })),
        });
      }
    }
    assert.equal(
      report.axeViolations.length,
      0,
      `axe-core WCAG 2.2 AA serious/critical violations: ${JSON.stringify(report.axeViolations)}`
    );

    // 5. Security Regression Probes + Quotation Request -> Tracking -> Admin Portal E2E
    const badAdminRes = await fetch(`${BASE_URL}/api/admin/quotes`, {
      headers: { 'x-admin-token': 'dahlawi-local-admin-2026' }, // previous default MUST reject!
    });
    assert.equal(badAdminRes.status, 401, 'Legacy fallback token MUST be rejected with 401');

    const badSkuRes = await fetch(`${BASE_URL}/api/quotes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Security Test',
        phone: '0510515477',
        deliveryCity: 'المدينة المنورة',
        items: [{ sku: 'FAKE-SKU-INJECT', quantity: 10 }],
      }),
    });
    assert.equal(badSkuRes.status, 400, 'Fake SKU submission MUST be rejected with 400');

    await page.goto(`${BASE_URL}/quote`, { waitUntil: 'load' });
    await page.locator('button:has-text("إضافة الصنف للقائمة"), button:has-text("Add Item to Quotation List")').click();
    await page.waitForTimeout(150);

    await page.locator('label:has-text("الاسم الكامل") input').fill('م. فهد السهلي (اختبار آلي)');
    await page.locator('label:has-text("رقم الجوال") input').fill('0510515477');
    await page.locator('label:has-text("البريد الإلكتروني") input').fill('fahd@example.com');
    await page.locator('label:has-text("مدينة التوريد") input').fill('المدينة المنورة');
    await page.locator('button[type="submit"]:has-text("إرسال طلب عرض السعر")').click();

    await page.waitForSelector('text=/ADQ-\\d{8}-[0-9A-F]{4,}/', { timeout: 10000 });
    const refText = await page.locator('text=/ADQ-\\d{8}-[0-9A-F]{4,}/').first().innerText();
    const match = refText.match(/ADQ-\d{8}-[0-9A-F]{4,}/);
    assert.ok(match, `Unexpected Reference ID text: ${refText}`);
    createdQuoteRef = match[0];
    await page.screenshot({ path: path.join(screenshotsDir, 'quote-success.png') });

    // Verify phone-tail bypass (`tail=aaaa`) is blocked cleanly
    const bypassRes = await fetch(`${BASE_URL}/api/quotes?ref=${encodeURIComponent(createdQuoteRef)}&tail=aaaa`);
    assert.equal(bypassRes.status, 400, 'Non-digit phone tail bypass MUST return 400');

    const wrongTailRes = await fetch(`${BASE_URL}/api/quotes?ref=${encodeURIComponent(createdQuoteRef)}&tail=0000`);
    assert.equal(wrongTailRes.status, 404, 'Wrong phone tail MUST return 404');

    const trackRes = await fetch(`${BASE_URL}/api/quotes?ref=${encodeURIComponent(createdQuoteRef)}&tail=5477`);
    assert.equal(trackRes.status, 200);
    const trackJson = await trackRes.json();
    assert.equal(trackJson.quote.status, 'New');
    report.securityChecks = {
      legacyFallbackRejected401: true,
      fakeSkuRejected400: true,
      nonDigitTailBypassRejected400: true,
      wrongTailRejected404: true,
    };

    await page.goto(`${BASE_URL}/admin/quotes`, { waitUntil: 'load' });
    await page.locator('input[type="password"]').fill(EPHEMERAL_ADMIN_TOKEN);
    await page.locator('button[type="submit"]:has-text("دخول"), button[type="submit"]:has-text("Sign In")').click();
    await page.waitForSelector(`text=${createdQuoteRef}`, { timeout: 10000 });

    const rowSelect = page.locator('div.space-y-3 > div').filter({ hasText: createdQuoteRef }).locator('select').first();
    await rowSelect.selectOption('Under Review');
    await page.waitForTimeout(400);

    await page.reload({ waitUntil: 'load' });
    await page.locator('input[type="password"]').fill(EPHEMERAL_ADMIN_TOKEN);
    await page.locator('button[type="submit"]:has-text("دخول"), button[type="submit"]:has-text("Sign In")').click();
    await page.waitForSelector(`text=${createdQuoteRef}`, { timeout: 10000 });
    const persistedVal = await page.locator('div.space-y-3 > div').filter({ hasText: createdQuoteRef }).locator('select').first().inputValue();
    assert.equal(persistedVal, 'Under Review', 'Admin quote status update did not persist across reload');

    report.quoteE2E = { referenceId: createdQuoteRef, initialStatus: 'New', updatedStatus: persistedVal };

    assert.equal(report.consoleErrors.length, 0, `Console errors observed: ${JSON.stringify(report.consoleErrors)}`);
    assert.equal(report.httpErrors.length, 0, `HTTP >=400 errors observed: ${JSON.stringify(report.httpErrors)}`);

    fs.writeFileSync(evidencePath, JSON.stringify(report, null, 2), 'utf8');
    console.log('E2E VERIFICATION PASSED:', JSON.stringify({
      routesChecked: report.routes.length,
      viewportChecks: report.viewports.length,
      models3DChecked: report.showroom3d.length,
      axeViolations: report.axeViolations.length,
      securityChecks: report.securityChecks,
      quoteRef: createdQuoteRef,
    }));
  } catch (err) {
    console.error('E2E VERIFICATION FAILED:', err);
    if (serverLogs) console.error('SERVER LOGS:\n', serverLogs.slice(-2000));
    fs.writeFileSync(evidencePath, JSON.stringify({ ...report, error: String(err) }, null, 2), 'utf8');
    process.exitCode = 1;
  } finally {
    try {
      if (browser) await browser.close();
    } catch {
      // ignore close errors
    }
    try {
      serverProc.stdout?.destroy();
      serverProc.stderr?.destroy();
    } catch {
      // ignore stream cleanup
    }
    killProcessTree(serverProc);
    await new Promise((r) => setTimeout(r, 250));

    if (createdQuoteRef) {
      const dbFile = path.join(projectRoot, '.data', 'quotes.sqlite');
      if (fs.existsSync(dbFile)) {
        const db = new DatabaseSync(dbFile);
        db.prepare('DELETE FROM quotation_requests WHERE id = ?').run(createdQuoteRef);
        db.close();
      }
    }
  }
}

await run();
process.exit(process.exitCode ?? 0);
