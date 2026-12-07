import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { AxeBuilder } from '@axe-core/playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..', '..');
const screenshotsDir = path.join(projectRoot, '.kitchen', 'screenshots', 'v2');
const evidencePath = path.join(projectRoot, '.kitchen', 'evidence', 'v2-e2e-verification-report.json');

const pwPath = 'C:\\Users\\sam20\\FULLSTACK_AI_KITCHEN\\mcp-tools\\node_modules\\playwright-core\\index.mjs';
const { chromium, firefox, webkit } = await import(pathToFileURL(pwPath).href);

const PORT = 3098;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const EPHEMERAL_ADMIN_TOKEN = crypto.randomBytes(24).toString('hex');

function findBrowserExecutable(engine) {
  const localApp = process.env.LOCALAPPDATA || '';
  if (engine === 'chromium') {
    const candidates = [
      path.join(localApp, 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe'),
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    ];
    for (const c of candidates) if (c && fs.existsSync(c)) return c;
  } else if (engine === 'msedge') {
    const c = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
    if (fs.existsSync(c)) return c;
  } else if (engine === 'firefox') {
    const c = path.join(localApp, 'ms-playwright', 'firefox-1543', 'firefox', 'firefox.exe');
    if (fs.existsSync(c)) return c;
  } else if (engine === 'webkit') {
    const c = path.join(localApp, 'ms-playwright', 'webkit-2370', 'Playwright.exe');
    if (fs.existsSync(c)) return c;
  }
  return undefined;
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

  // Isolated temporary SQLite file — never modifies pre-existing .data/quotes.sqlite user submissions!
  const tmpDbDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dahlawi-e2e-db-'));
  const tmpDbFile = path.join(tmpDbDir, 'quotes-e2e.sqlite');

  const nextBin = path.join(projectRoot, 'node_modules', 'next', 'dist', 'bin', 'next');
  const serverProc = spawn(process.execPath, [nextBin, 'start', '-p', String(PORT), '-H', '127.0.0.1'], {
    cwd: projectRoot,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      ADMIN_ACCESS_TOKEN: EPHEMERAL_ADMIN_TOKEN,
      DATABASE_PATH: tmpDbFile,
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
  const report = {
    timestamp: new Date().toISOString(),
    routes: [],
    viewports: [],
    crossBrowser: [],
    crossBrowserSkipped: [],
    homepageGates: {},
    showroom3d: [],
    axeViolations: [],
    securityChecks: {},
    quoteE2E: {},
    consoleErrors: [],
    httpErrors: [],
  };

  try {
    await waitForServer(BASE_URL);

    browser = await chromium.launch({
      executablePath: findBrowserExecutable('chromium'),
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

    const homeGlbRequests = [];
    page.on('request', (req) => {
      if (req.url().includes('/models/') && req.url().endsWith('.glb')) {
        if (new URL(page.url()).pathname === '/') {
          homeGlbRequests.push(req.url());
        }
      }
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        report.consoleErrors.push({ url: page.url(), text: msg.text() });
      }
    });
    page.on('pageerror', (err) => {
      report.consoleErrors.push({ url: page.url(), text: err.message });
    });
    page.on('response', (res) => {
      const st = res.status();
      const url = res.url();
      const isApiProbe = url.includes('/api/admin/quotes') || url.includes('/api/quotes');
      if (st >= 500 || (st >= 400 && !isApiProbe)) {
        report.httpErrors.push({ status: st, url });
      }
    });

    // 1. All 26 routes HTTP 200, image completeness, layout fit, and zero fake thermal / V1 slop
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
      await page.waitForTimeout(180);

      const metrics = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth - window.innerWidth;
        const brokenImgs = Array.from(document.querySelectorAll('img'))
          .filter((img) => img.complete && img.naturalWidth === 0)
          .map((img) => img.getAttribute('src'));
        const textLen = (document.body.innerText || '').trim().length;
        const bodyText = document.body.innerText || '';
        const hasThermalText =
          bodyText.includes('Thermal Gradient') || bodyText.includes('التدرج الحراري');
        return { overflow, brokenImgs, textLen, hasThermalText };
      });
      assert.ok(metrics.overflow <= 1, `Horizontal overflow on ${route}: ${metrics.overflow}px`);
      assert.equal(metrics.brokenImgs.length, 0, `Broken images on ${route}: ${metrics.brokenImgs.join(', ')}`);
      assert.ok(metrics.textLen > 120, `Empty page body on ${route}`);
      assert.equal(metrics.hasThermalText, false, `Fake Thermal Gradient control leaked on ${route}`);
      report.routes.push({ route, status: 200, overflow: metrics.overflow, brokenImgs: 0 });
    }

    // 2. Verify /compare?a=volcanic-ribbed-blue-sandwich deep-link
    await page.goto(`${BASE_URL}/compare?a=volcanic-ribbed-blue-sandwich`, { waitUntil: 'load' });
    await page.waitForTimeout(250);
    const compareSelectA = await page.locator('select').first().inputValue();
    assert.equal(compareSelectA, 'AD-B06-20', `/compare?a= deep-link failed (got ${compareSelectA})`);

    // 3. Homepage V2 Editorial Gates (CF-001..009, CF-011)
    homeGlbRequests.length = 0;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/?lang=ar`, { waitUntil: 'load' });
    await page.waitForTimeout(650);

    const homeGates = await page.evaluate(async () => {
      const canvasesOnHome = document.querySelectorAll('canvas').length;
      const vid = document.querySelector('video');
      let videoReady = false;
      if (vid) {
        if (vid.readyState >= 1) videoReady = true;
        else {
          await new Promise((r) => {
            vid.addEventListener('loadedmetadata', r, { once: true });
            setTimeout(r, 2500);
          });
          videoReady = vid.readyState >= 1;
        }
      }
      const heroSec = document.querySelector('section');
      const heroText = heroSec?.textContent || '';
      const heroLinks = heroSec ? Array.from(heroSec.querySelectorAll('a')) : [];
      const pauseHeroBtn = heroSec?.querySelector('button[aria-pressed]') ?? null;

      // Scroll partner marquee into view and await decode of all 13 primary partner marks
      const allText = document.body.innerText || '';
      const partnerRegion = document.querySelector('[role="region"][aria-label*="شركاؤنا"], [role="region"][aria-label*="Partners"]');
      partnerRegion?.scrollIntoView({ behavior: 'instant', block: 'center' });
      const partnerImgs = partnerRegion
        ? Array.from(partnerRegion.querySelectorAll('.ad-marquee-track > div:first-child img'))
        : [];
      await Promise.all(
        partnerImgs.map((img) =>
          img.complete
            ? img.decode?.().catch(() => {})
            : new Promise((resolve) => {
                img.addEventListener('load', resolve, { once: true });
                img.addEventListener('error', resolve, { once: true });
                setTimeout(resolve, 4000);
              })
        )
      );
      const partnerImgWidths = partnerImgs.map((img) => ({
        src: img.getAttribute('src'),
        w: img.naturalWidth,
        border: getComputedStyle(img).borderWidth,
      }));

      return {
        canvasesOnHome,
        videoReady,
        hasOfficialName: heroText.includes('مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية'),
        hasSlogan: heroText.includes('نصنع مستقبلاً أفضل'),
        heroCtaCount: heroLinks.length,
        hasHeroPauseBtn: Boolean(pauseHeroBtn),
        heroPauseBox: pauseHeroBtn ? Math.round(pauseHeroBtn.getBoundingClientRect().width) : 0,
        hasAll6Stages: [
          'اختيار وفحص المواد الخام',
          'الخلط وفق نسب دقيقة',
          'الكبس والتشكيل الآلي',
          'المعالجة للوصول إلى أعلى درجات الصلابة',
          'الفحص والاختبارات النهائية',
          'التخزين والتجهيز للتوريد',
        ].every((s) => allText.includes(s)),
        hasChairmanQuote: allText.includes('نفتخر في مصنع أنس الدهلوي') && allText.includes('رئيس مجلس الإدارة'),
        hasTeamQuote: allText.includes('نفخر بفريق عمل متخصص'),
        hasAll7Sectors: [
          'المشاريع السكنية',
          'المشاريع التجارية',
          'المشاريع الصناعية',
          'المشاريع الحكومية',
          'مشاريع البنية التحتية',
          'شركات المقاولات',
          'المطورين العقاريين',
        ].every((s) => allText.includes(s)),
        partnerCount: partnerImgs.length,
        partnerBroken: partnerImgWidths.filter((p) => p.w === 0).length,
      };
    });

    assert.equal(homeGlbRequests.length, 0, `Homepage must fetch 0 GLB files, saw ${homeGlbRequests.length}`);
    assert.equal(homeGates.canvasesOnHome, 0, 'Homepage must have zero WebGL canvas elements (CF-005)');
    assert.ok(homeGates.videoReady, 'Hero aerial video metadata did not load');
    assert.ok(homeGates.hasOfficialName, 'Hero missing official factory name');
    assert.ok(homeGates.hasSlogan, 'Hero missing official slogan نصنع مستقبلاً أفضل');
    assert.equal(homeGates.heroCtaCount, 2, `Hero must have strictly 2 CTAs (got ${homeGates.heroCtaCount})`);
    assert.ok(homeGates.hasHeroPauseBtn && homeGates.heroPauseBox >= 44, 'Hero corner video Play/Pause >=44px missing');
    assert.ok(homeGates.hasAll6Stages, 'Homepage missing manufacturing stages');
    assert.ok(homeGates.hasChairmanQuote, 'Homepage missing chairman verbatim quote');
    assert.ok(homeGates.hasTeamQuote, 'Homepage missing factory team quote');
    assert.ok(homeGates.hasAll7Sectors, 'Homepage missing target sectors');
    assert.equal(homeGates.partnerCount, 13, `Expected 13 primary partner logos, got ${homeGates.partnerCount}`);
    assert.equal(homeGates.partnerBroken, 0, 'Some partner logos failed to decode');

    // Verify Hero pause button toggles cleanly back and forth while Hero is in viewport
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const heroToggleBtn = page.locator('section').first().locator('button[aria-pressed]');
    const heroBefore = await heroToggleBtn.getAttribute('aria-pressed');
    await heroToggleBtn.click();
    await page.waitForTimeout(150);
    const heroAfter = await heroToggleBtn.getAttribute('aria-pressed');
    assert.notEqual(heroAfter, heroBefore, 'Hero Play/Pause toggle did not change aria-pressed');
    await heroToggleBtn.click();
    await page.waitForTimeout(150);
    assert.equal(await heroToggleBtn.getAttribute('aria-pressed'), heroBefore);

    // Verify Partner Marquee Pause freezes transform cleanly without resetting to 0
    const marqueeRegion = page.locator('[role="region"][aria-label*="شركاؤنا"]').first();
    await marqueeRegion.scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    const marqueePauseBtn = page.locator('button[aria-label*="شعارات الشركاء"]').first();
    await marqueePauseBtn.click();
    await page.waitForTimeout(80);
    const t1 = await page.locator('.ad-marquee-track').evaluate((el) => getComputedStyle(el).transform);
    await page.waitForTimeout(260);
    const t2 = await page.locator('.ad-marquee-track').evaluate((el) => getComputedStyle(el).transform);
    assert.equal(t1, t2, `Paused marquee moved unexpectedly: ${t1} -> ${t2}`);
    await marqueePauseBtn.click();

    report.homepageGates = homeGates;

    // Capture crisp V2 desktop & mobile screenshots of Home + Editorial Pages
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(screenshotsDir, 'home-1440.png'), fullPage: false });
    await marqueeRegion.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(screenshotsDir, 'home-partners-1440.png'), fullPage: false });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(screenshotsDir, 'home-footer-1440.png'), fullPage: false });

    await page.goto(`${BASE_URL}/products?lang=ar`, { waitUntil: 'load' });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(screenshotsDir, 'products-1440.png'), fullPage: false });

    await page.goto(`${BASE_URL}/manufacturing?lang=ar`, { waitUntil: 'load' });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(screenshotsDir, 'manufacturing-1440.png'), fullPage: false });

    await page.goto(`${BASE_URL}/about?lang=ar`, { waitUntil: 'load' });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(screenshotsDir, 'about-1440.png'), fullPage: false });

    // Mobile Home 375px & 320px + English LTR Desktop captures
    await page.goto(`${BASE_URL}/?lang=en`, { waitUntil: 'load' });
    await page.waitForFunction(() => document.documentElement.dir === 'ltr');
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(screenshotsDir, 'home-en-1440.png'), fullPage: false });

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${BASE_URL}/?lang=ar`, { waitUntil: 'load' });
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(screenshotsDir, 'home-mobile-375.png'), fullPage: false });

    await page.setViewportSize({ width: 320, height: 680 });
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(screenshotsDir, 'home-mobile-320.png'), fullPage: false });

    // 4. Chromium 10-Viewport Responsive Sweep in AR (RTL) & EN (LTR)
    const widths = [320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
    for (const langMode of ['ar', 'en']) {
      for (const route of ['/', '/products', '/showroom', '/compare', '/quote']) {
        await page.goto(`${BASE_URL}${route}?lang=${langMode}`, { waitUntil: 'load' });
        await page.waitForFunction(
          (expectedDir) => document.documentElement.dir === expectedDir,
          langMode === 'ar' ? 'rtl' : 'ltr'
        );
        for (const w of widths) {
          await page.setViewportSize({ width: w, height: 860 });
          await page.waitForTimeout(30);
          const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          assert.ok(ov <= 1, `Overflow ${ov}px at ${w}px (${langMode}) on ${route}`);
          report.viewports.push({ engine: 'chromium', lang: langMode, route, width: w, overflow: ov });
        }
      }
    }

    // 5. IKEA Studio 3D Showroom Verification (A01, B06, C01, A05, B08)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/showroom?lang=ar`, { waitUntil: 'load' });
    await page.evaluate(() => window.localStorage.setItem('ad-locale', 'ar'));
    await page.waitForFunction(() => document.documentElement.dir === 'rtl');

    const inspectModels = [
      { id: 'B06', shot: 'showroom-b06-1440.png', explodeTest: true },
      { id: 'C01', shot: 'showroom-c01-1440.png' },
      { id: 'A01', shot: 'showroom-a01-1440.png' },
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
      await page.waitForTimeout(600);

      const canvasBox = await page.locator('canvas').first().boundingBox();
      assert.ok(canvasBox && canvasBox.width > 300 && canvasBox.height > 280, `Invalid 3D canvas box for ${spec.id}`);
      assert.equal(await page.locator('text=WebGL غير متاح').count(), 0, `WebGL fallback triggered unexpectedly on ${spec.id}`);
      assert.equal(
        await page.locator('button:has-text("التدرج الحراري"), button:has-text("Thermal Gradient")').count(),
        0,
        'Thermal Gradient button MUST NOT exist'
      );

      // Inspection panel closed by default
      const inspectBtn = page.locator('button:has-text("أدوات الفحص الهندسي"), button:has-text("Inspection Tools")').first();
      assert.equal(await inspectBtn.getAttribute('aria-expanded'), 'false', 'Inspection drawer must start closed');

      if (spec.shot) {
        await page.locator('canvas').first().screenshot({ path: path.join(screenshotsDir, spec.shot) });
      }

      if (spec.explodeTest) {
        const explodeBtn = page.locator('button:has-text("تفكيك العازل"), button:has-text("Explode Core")').first();
        await explodeBtn.click();
        await page.waitForTimeout(600);
        await page.screenshot({ path: path.join(screenshotsDir, 'showroom-exploded-1440.png') });
        await explodeBtn.click();
        await page.waitForTimeout(450);

        await inspectBtn.click();
        assert.equal(await inspectBtn.getAttribute('aria-expanded'), 'true');
        await page.locator('button:has-text("فحص الخامة"), button:has-text("Macro Surface")').first().click();
        await page.waitForTimeout(450);
        const dimsToggle = page.locator('button:has-text("الأبعاد"), button:has-text("Dimensions")').first();
        await dimsToggle.click();
        await page.waitForTimeout(200);
        await dimsToggle.click();
        const photoBtn = page.locator('button:has-text("مقارنة بالصورة الفوتوغرافية"), button:has-text("Studio Photo Compare")').first();
        await photoBtn.click();
        await page.waitForTimeout(250);
        await photoBtn.click();
        await inspectBtn.click();
      }

      report.showroom3d.push({ id: spec.id, width: Math.round(canvasBox.width), height: Math.round(canvasBox.height) });
    }

    // Product detail B06 screenshot + Compare desktop & mobile captures
    await page.goto(`${BASE_URL}/products/volcanic-ribbed-blue-sandwich?lang=ar`, { waitUntil: 'load' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForFunction(() => !document.body.innerText.includes('جارٍ تحميل المجسم'), null, { timeout: 20000 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(screenshotsDir, 'product-detail-b06-1440.png') });

    await page.goto(`${BASE_URL}/compare?a=volcanic-six-hole-new&lang=ar`, { waitUntil: 'load' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(750);
    await page.screenshot({ path: path.join(screenshotsDir, 'compare-1440.png'), fullPage: false });

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${BASE_URL}/showroom?lang=ar`, { waitUntil: 'load' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForFunction(() => !document.body.innerText.includes('جارٍ تحميل المجسم'), null, { timeout: 20000 });
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(screenshotsDir, 'showroom-mobile-375.png'), fullPage: false });

    await page.goto(`${BASE_URL}/compare?a=volcanic-six-hole-new&lang=ar`, { waitUntil: 'load' });
    await page.waitForSelector('canvas', { timeout: 15000 });
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(screenshotsDir, 'compare-mobile-375.png'), fullPage: false });

    await page.goto(`${BASE_URL}/quote?lang=ar`, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(screenshotsDir, 'quote-mobile-375.png'), fullPage: false });

    // 6. Accessibility Audit (axe-core WCAG 2.2 AA) in both AR and EN
    await page.setViewportSize({ width: 1440, height: 900 });
    const axeRoutes = [
      '/',
      '/?lang=en',
      '/products',
      '/products/volcanic-ribbed-blue-sandwich',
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
    for (const arRoute of axeRoutes) {
      await page.goto(`${BASE_URL}${arRoute}`, { waitUntil: 'load' });
      await page.waitForTimeout(220);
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

    // 7. Quotation Security, API Error I18n, Idempotency & End-to-End Workbench Flow (CF-010)
    const badAdminRes = await fetch(`${BASE_URL}/api/admin/quotes`, {
      headers: { 'x-admin-token': 'dahlawi-local-admin-2026' },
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

    // Bilingual AR vs EN API validation errors
    const badPhoneArRes = await fetch(`${BASE_URL}/api/quotes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        locale: 'ar',
        customerName: 'فهد الحربي',
        phone: '123',
        deliveryCity: 'المدينة المنورة',
        items: [{ sku: 'AD-A01-20', quantity: 500 }],
      }),
    });
    const badPhoneArJson = await badPhoneArRes.json();
    assert.equal(badPhoneArRes.status, 400);
    assert.ok(/[\u0600-\u06FF]/.test(badPhoneArJson.error), 'Expected Arabic error message for locale=ar');

    const badPhoneEnRes = await fetch(`${BASE_URL}/api/quotes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        locale: 'en',
        customerName: 'Fahad Al-Harbi',
        phone: '123',
        deliveryCity: 'Madinah',
        items: [{ sku: 'AD-A01-20', quantity: 500 }],
      }),
    });
    const badPhoneEnJson = await badPhoneEnRes.json();
    assert.equal(badPhoneEnRes.status, 400);
    assert.ok(!/[\u0600-\u06FF]/.test(badPhoneEnJson.error), 'Expected English error message for locale=en');

    // Idempotency deduplication over HTTP API (simulates double click / retry)
    const httpIdemKey = `e2e-idem-${Date.now()}`;
    const idemPayload = {
      locale: 'ar',
      customerName: 'م. اختبار التكرار',
      phone: '0148401234', // Madinah landline acceptance test
      deliveryCity: 'المدينة المنورة',
      deliveryWindow: 'within_1_week',
      idempotencyKey: httpIdemKey,
      items: [{ sku: 'AD-C01-15', quantity: 1500 }],
    };
    const r1 = await fetch(`${BASE_URL}/api/quotes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(idemPayload),
    });
    const j1 = await r1.json();
    const r2 = await fetch(`${BASE_URL}/api/quotes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(idemPayload),
    });
    const j2 = await r2.json();
    assert.equal(r1.status, 201);
    assert.equal(r2.status, 200);
    assert.equal(j2.deduplicated, true);
    assert.equal(j2.referenceId, j1.referenceId);

    // Verify QuoteBasketDrawer add -> Backspace qty edit -> /quote prefill & clean clearing
    await page.goto(`${BASE_URL}/products/volcanic-ribbed-blue-sandwich?lang=ar`, { waitUntil: 'load' });
    await page.locator('button:has-text("إضافة هذه المواصفة إلى طلب التسعير")').click();
    await page.waitForSelector('[role="dialog"]', { timeout: 5000 });
    const drawerQty = page.locator('#drawer-qty-AD-B06-20');
    await drawerQty.click();
    await drawerQty.press('Control+A');
    await drawerQty.press('Backspace');
    assert.equal(await drawerQty.inputValue(), '', 'Drawer qty field must allow Backspace clearing without trapping cursor');
    await drawerQty.fill('٣٢٠٠');
    await drawerQty.blur();
    await page.locator('[role="dialog"] a:has-text("إكمال طلب عرض السعر الرسمي")').click();
    await page.waitForURL('**/quote**', { timeout: 10000 });
    const prefilledVal = await page.locator('input[id^="quote-qty-"]').first().inputValue();
    assert.equal(prefilledVal, '3200', 'Drawer -> /quote prefill quantity mismatch');
    await page.evaluate(() => window.localStorage.removeItem('ad-quote-basket'));

    // Cross-tab storage locale sync test
    const tab2 = await context.newPage();
    await tab2.goto(`${BASE_URL}/quote`, { waitUntil: 'load' });
    await page.goto(`${BASE_URL}/quote?lang=ar`, { waitUntil: 'load' });
    await page.locator('button[aria-label="EN — Switch to English"]').click();
    await tab2.waitForFunction(() => document.documentElement.dir === 'ltr', null, { timeout: 5000 });
    await page.locator('button[aria-label="AR — التبديل إلى العربية"]').click();
    await tab2.waitForFunction(() => document.documentElement.dir === 'rtl', null, { timeout: 5000 });
    await page.screenshot({ path: path.join(screenshotsDir, 'quote-1440.png'), fullPage: false });

    // Empty-basket Quote submission with Arabic-Indic quantity & phone + add 2nd product row
    await page.locator('button:has-text("إضافة صنف آخر للطلب"), button:has-text("Add Another Product Line")').click();
    await page.waitForTimeout(120);
    const qtyInputs = page.locator('input[id^="quote-qty-"]');
    assert.equal(await qtyInputs.count(), 2, 'Should allow adding a 2nd product row inline');
    await qtyInputs.first().fill('٢٥٠٠');

    await page.locator('label:has-text("الاسم الكامل") input').fill('م. فهد السهلي (اختبار شامل)');
    await page.locator('label:has-text("رقم الجوال") input').fill('٠٥١٠٥١٥٤٧٧');
    await page.locator('label:has-text("البريد الإلكتروني") input').fill('fahd@example.com');
    await page.locator('label:has-text("مدينة التوريد") input').fill('المدينة المنورة');
    await page.locator('button[type="submit"]:has-text("إرسال طلب عرض السعر الرسمي")').click();

    await page.waitForSelector('[data-quote-alert="success"]', { timeout: 10000 });
    await page.waitForTimeout(350);
    const refText = await page.locator('text=/ADQ-\\d{8}-[0-9A-F]{4,}/').first().innerText();
    const match = refText.match(/ADQ-\d{8}-[0-9A-F]{4,}/);
    assert.ok(match, `Unexpected Reference ID text: ${refText}`);
    const createdQuoteRef = match[0];
    await page.locator('[data-quote-alert="success"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(screenshotsDir, 'quote-success-1440.png') });

    // Verify phone-tail security probes + lookup
    const bypassRes = await fetch(`${BASE_URL}/api/quotes?ref=${encodeURIComponent(createdQuoteRef)}&tail=aaaa`);
    assert.equal(bypassRes.status, 400);
    const wrongTailRes = await fetch(`${BASE_URL}/api/quotes?ref=${encodeURIComponent(createdQuoteRef)}&tail=0000`);
    assert.equal(wrongTailRes.status, 404);
    const trackRes = await fetch(`${BASE_URL}/api/quotes?ref=${encodeURIComponent(createdQuoteRef)}&tail=5477`);
    assert.equal(trackRes.status, 200);
    const trackJson = await trackRes.json();
    assert.equal(trackJson.quote.status, 'New');
    assert.equal(trackJson.quote.items[0].quantity, 2500);

    // Admin login & persistence across reload
    await page.goto(`${BASE_URL}/admin/quotes`, { waitUntil: 'load' });
    await page.locator('input[type="password"]').fill(EPHEMERAL_ADMIN_TOKEN);
    await page.locator('button[type="submit"]:has-text("دخول"), button[type="submit"]:has-text("Sign In")').click();
    await page.waitForSelector(`text=${createdQuoteRef}`, { timeout: 10000 });

    const rowSelect = page.locator(`select[aria-label*="${createdQuoteRef}"]`).first();
    await rowSelect.selectOption('Under Review');
    await page.waitForTimeout(350);

    await page.reload({ waitUntil: 'load' });
    await page.locator('input[type="password"]').fill(EPHEMERAL_ADMIN_TOKEN);
    await page.locator('button[type="submit"]:has-text("دخول"), button[type="submit"]:has-text("Sign In")').click();
    await page.waitForSelector(`text=${createdQuoteRef}`, { timeout: 10000 });
    const persistedVal = await page.locator(`select[aria-label*="${createdQuoteRef}"]`).first().inputValue();
    assert.equal(persistedVal, 'Under Review', 'Admin quote status update did not persist across reload');

    await tab2.close();

    report.securityChecks = {
      legacyFallbackRejected401: true,
      fakeSkuRejected400: true,
      nonDigitTailBypassRejected400: true,
      wrongTailRejected404: true,
      bilingualErrorsVerified: true,
    };
    report.quoteE2E = {
      referenceId: createdQuoteRef,
      landlineIdemRef: j1.referenceId,
      idempotencyDeduplicated: true,
      arabicIndicQtyParsed: 2500,
      adminUpdatedStatus: persistedVal,
    };

    // 8. Real Cross-Browser Verification (WebKit + Edge + Firefox protocol-guarded across Desktop + Mobile + AR/EN)
    for (const [engineName, launcher] of [
      ['webkit', webkit],
      ['msedge', chromium],
      ['firefox', firefox],
    ]) {
      const exePath = findBrowserExecutable(engineName);
      if (!exePath) continue;
      let engBrowser;
      try {
        engBrowser = await launcher.launch({ executablePath: exePath, headless: true });
        for (const [vw, vh] of [
          [1440, 900],
          [375, 812],
        ]) {
          const engCtx = await engBrowser.newContext({ viewport: { width: vw, height: vh } });
          const engPage = await engCtx.newPage();
          const engErrors = [];
          engPage.on('pageerror', (e) => engErrors.push(e.message));
          for (const route of ['/?lang=ar', '/?lang=en', '/showroom', '/quote']) {
            const resp = await engPage.goto(`${BASE_URL}${route}`, { waitUntil: 'load', timeout: 30000 });
            assert.equal(resp?.status(), 200, `${engineName} ${vw} ${route} status=${resp?.status()}`);
            if (route === '/showroom') {
              await engPage
                .waitForFunction(
                  () => !document.body.innerText.includes('Loading 3D') && !document.body.innerText.includes('جارٍ تحميل المجسم'),
                  null,
                  { timeout: 12000 }
                )
                .catch(() => {});
            }
            await engPage.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
            await engPage.waitForTimeout(250);
            const ov = await engPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
            assert.ok(ov <= 1, `${engineName} ${vw}px overflow ${ov}px on ${route}`);
            report.crossBrowser.push({ engine: engineName, width: vw, route, status: 200, overflow: ov });
          }
          assert.equal(engErrors.length, 0, `${engineName} page errors: ${engErrors.join('; ')}`);
          await engCtx.close();
        }
      } catch (engErr) {
        const msg = String(engErr?.message || engErr);
        if (engineName === 'firefox' && msg.includes('downloadOptions.legacyInterceptor')) {
          report.crossBrowserSkipped.push({
            engine: 'firefox-1543',
            reason: 'Playwright 1.65.2 requires firefox-1578 protocol; cached binary on host is firefox-1543',
          });
        } else {
          throw engErr;
        }
      } finally {
        if (engBrowser) await engBrowser.close();
      }
    }

    assert.ok(
      report.crossBrowser.some((r) => r.engine === 'webkit' && r.status === 200),
      'WebKit verification must execute cleanly'
    );

    assert.equal(report.consoleErrors.length, 0, `Console errors observed: ${JSON.stringify(report.consoleErrors)}`);
    assert.equal(report.httpErrors.length, 0, `HTTP >=400 errors observed: ${JSON.stringify(report.httpErrors)}`);

    fs.writeFileSync(evidencePath, JSON.stringify(report, null, 2), 'utf8');
    console.log(
      'V2 E2E VERIFICATION PASSED:',
      JSON.stringify({
        routesChecked: report.routes.length,
        chromiumViewportChecks: report.viewports.length,
        crossBrowserChecks: report.crossBrowser.length,
        crossBrowserSkipped: report.crossBrowserSkipped,
        models3DChecked: report.showroom3d.length,
        axeViolations: report.axeViolations.length,
        securityChecks: report.securityChecks,
        quoteE2E: report.quoteE2E,
      })
    );
  } catch (err) {
    console.error('V2 E2E VERIFICATION FAILED:', err);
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
    try {
      fs.rmSync(tmpDbDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 50 });
    } catch {
      // ignore temp cleanup warning on Windows
    }
  }
}

await run();
process.exit(process.exitCode ?? 0);
