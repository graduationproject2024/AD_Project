import { chromium } from 'file:///C:/Users/sam20/FULLSTACK_AI_KITCHEN/mcp-tools/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import path from 'node:path';

const outDir = 'C:/Users/sam20/anas-al-dahlawi-factory/.kitchen/evidence/dahlawi-live';
fs.mkdirSync(path.join(outDir, 'scripts'), { recursive: true });

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const networkLog = [];
  const consoleLog = [];
  const savedScripts = [];

  page.on('console', (msg) => consoleLog.push({ type: msg.type(), text: msg.text() }));
  page.on('response', async (res) => {
    const url = res.url();
    const ct = res.headers()['content-type'] || '';
    networkLog.push({ url, status: res.status(), type: res.request().resourceType(), contentType: ct });
    if (res.status() === 200 && (ct.includes('javascript') || ct.includes('css') || ct.includes('json') || url.endsWith('.js') || url.endsWith('.css'))) {
      try {
        const body = await res.text();
        const safeName = url.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
        fs.writeFileSync(path.join(outDir, 'scripts', safeName), body, 'utf8');
        savedScripts.push({ url, file: safeName, bytes: body.length });
      } catch {}
    }
  });

  await page.goto('https://dahlawi.sa/', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2000);

  await page.screenshot({ path: path.join(outDir, 'desktop-1440.png'), fullPage: true });

  const domSnapshot = await page.evaluate(() => {
    const getAttr = (el, a) => el.getAttribute(a);
    return {
      url: location.href,
      title: document.title,
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      meta: Array.from(document.querySelectorAll('meta')).map(m => ({ name: m.name || m.getAttribute('property'), content: m.content })),
      links: Array.from(document.querySelectorAll('a')).map(a => ({ text: a.innerText.trim(), href: a.href, rawHref: getAttr(a, 'href') })),
      buttons: Array.from(document.querySelectorAll('button')).map(b => ({ text: b.innerText.trim(), className: b.className, dataset: { ...b.dataset } })),
      images: Array.from(document.querySelectorAll('img')).map(img => ({ src: img.src, alt: img.alt, width: img.naturalWidth, height: img.naturalHeight })),
      headings: Array.from(document.querySelectorAll('h1,h2,h3,h4')).map(h => ({ tag: h.tagName, text: h.innerText.trim() })),
      sections: Array.from(document.querySelectorAll('section,header,footer,nav,main')).map(s => ({ tag: s.tagName, id: s.id, className: s.className, textPreview: s.innerText.trim().slice(0, 400) })),
      scripts: Array.from(document.querySelectorAll('script')).map(s => ({ src: s.src, inlineLen: s.textContent?.length || 0 })),
      stylesheets: Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(l => l.href),
      iframes: Array.from(document.querySelectorAll('iframe')).map(f => ({ src: f.src, title: f.title })),
      bodyText: document.body.innerText
    };
  });

  const fullHtml = await page.content();
  fs.writeFileSync(path.join(outDir, 'rendered.html'), fullHtml, 'utf8');

  // Test interactive filters / load-more / language toggles if present
  const interactions = [];
  const clickableSelectors = ['[data-filter]', '.filter-btn', 'button', '[role="tab"]'];
  const btns = await page.locator('button, [role="tab"], .filter-btn, [data-category], [data-filter]').all();
  for (let i = 0; i < Math.min(btns.length, 20); i++) {
    try {
      const txt = (await btns[i].innerText()).trim();
      const vis = await btns[i].isVisible();
      if (vis && txt) {
        await btns[i].click({ timeout: 2000 });
        await page.waitForTimeout(300);
        const visibleCards = await page.locator('article, .product-card, .card, [class*="product"]').count();
        interactions.push({ buttonText: txt, afterClickProductLikeCount: visibleCards });
      }
    } catch (e) {
      interactions.push({ index: i, error: e.message.slice(0, 120) });
    }
  }

  // Mobile 375x812 capture
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(500);
  const mobileMetrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth
  }));
  await page.screenshot({ path: path.join(outDir, 'mobile-375.png'), fullPage: true });

  fs.writeFileSync(path.join(outDir, 'capture.json'), JSON.stringify({
    domSnapshot,
    interactions,
    mobileMetrics,
    networkLog,
    consoleLog,
    savedScripts
  }, null, 2), 'utf8');

  console.log('CAPTURED OK:', {
    title: domSnapshot.title,
    links: domSnapshot.links.length,
    images: domSnapshot.images.length,
    scripts: savedScripts.length,
    mobileOverflow: mobileMetrics.overflowX
  });
} finally {
  await browser.close();
}
