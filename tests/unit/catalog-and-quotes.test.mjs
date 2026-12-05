import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..', '..');

let tmpRoot;
let originalCwd;
let productsMod;
let companyMod;
let quotesDbMod;
let securityMod;

function compileModulesToTemp(targetDir) {
  const sourceFiles = [
    path.join(projectRoot, 'src', 'data', 'products-types.ts'),
    path.join(projectRoot, 'src', 'data', 'products-cement.ts'),
    path.join(projectRoot, 'src', 'data', 'products-volcanic.ts'),
    path.join(projectRoot, 'src', 'data', 'products.ts'),
    path.join(projectRoot, 'src', 'data', 'company.ts'),
    path.join(projectRoot, 'src', 'lib', 'quotes-db.ts'),
    path.join(projectRoot, 'src', 'lib', 'security.ts'),
  ];

  const program = ts.createProgram(sourceFiles, {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.CommonJS,
    moduleResolution: ts.ModuleResolutionKind.Node10,
    esModuleInterop: true,
    strict: true,
    skipLibCheck: true,
    rootDir: path.join(projectRoot, 'src'),
    outDir: targetDir,
  });

  const emitResult = program.emit();
  const diagnostics = ts.getPreEmitDiagnostics(program).concat(emitResult.diagnostics);
  if (diagnostics.length > 0) {
    const formatted = diagnostics.map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n')).join('\n');
    throw new Error(`TypeScript compile error in unit test harness:\n${formatted}`);
  }
}

before(() => {
  originalCwd = process.cwd();
  tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dahlawi-unit-'));
  const compiledDir = path.join(tmpRoot, 'compiled');
  const dbWorkspace = path.join(tmpRoot, 'db-workspace');
  fs.mkdirSync(compiledDir, { recursive: true });
  fs.mkdirSync(dbWorkspace, { recursive: true });

  compileModulesToTemp(compiledDir);
  process.chdir(dbWorkspace);

  const req = createRequire(import.meta.url);
  productsMod = req(path.join(compiledDir, 'data', 'products.js'));
  companyMod = req(path.join(compiledDir, 'data', 'company.js'));
  quotesDbMod = req(path.join(compiledDir, 'lib', 'quotes-db.js'));
  securityMod = req(path.join(compiledDir, 'lib', 'security.js'));
});

after(() => {
  process.chdir(originalCwd);
  if (tmpRoot && fs.existsSync(tmpRoot)) {
    try {
      fs.rmSync(tmpRoot, { recursive: true, force: true, maxRetries: 3, retryDelay: 50 });
    } catch {
      // Windows may hold SQLite WAL handle briefly
    }
  }
});

test('catalog exposes all 15 verified product families and 37 variants', () => {
  const { PRODUCT_FAMILIES, getAllVariants, getProductById, getProductBySlug } = productsMod;
  assert.equal(PRODUCT_FAMILIES.length, 15);
  assert.equal(getAllVariants().length, 37);

  const seenIds = new Set();
  const seenSlugs = new Set();
  const seenSkus = new Set();

  for (const fam of PRODUCT_FAMILIES) {
    assert.ok(fam.id && !seenIds.has(fam.id), `Duplicate or missing id: ${fam.id}`);
    seenIds.add(fam.id);
    assert.ok(fam.slug && !seenSlugs.has(fam.slug), `Duplicate or missing slug: ${fam.slug}`);
    seenSlugs.add(fam.slug);

    assert.ok(fam.nameAr.length > 3, `Missing Arabic name for ${fam.id}`);
    assert.ok(fam.nameEn.length > 3, `Missing English name for ${fam.id}`);
    assert.ok(fam.featuresAr.length >= 2 && fam.featuresEn.length >= 2);
    assert.ok(fam.applicationsAr.length >= 1 && fam.applicationsEn.length >= 1);
    assert.ok(fam.variants.length >= 1, `${fam.id} has no variants`);
    assert.equal(getProductById(fam.id)?.slug, fam.slug);
    assert.equal(getProductBySlug(fam.slug)?.id, fam.id);

    for (const v of fam.variants) {
      assert.ok(v.sku && !seenSkus.has(v.sku), `Duplicate or missing sku: ${v.sku}`);
      seenSkus.add(v.sku);
      assert.ok(v.widthCm > 0 && v.heightCm > 0 && v.lengthCm > 0);
      assert.ok(v.glbModel.endsWith('.glb'));
    }
  }

  const c01 = getProductById('C01');
  assert.ok(c01, 'Missing C01 six-hole volcanic block');
  assert.equal(c01.variants[0].widthCm, 15);
  assert.equal(c01.variants[0].heightCm, 20);
  assert.equal(c01.variants[0].lengthCm, 40);
});

test('every declared photo, 3D GLB binary, PBR texture, video, and certificate exists on disk', () => {
  const { PRODUCT_FAMILIES, getAllVariants } = productsMod;
  const { COMPANY_INFO } = companyMod;
  const pubDir = path.join(projectRoot, 'public');

  const referencedPhotos = new Set();
  for (const fam of PRODUCT_FAMILIES) {
    const mainFile = path.join(pubDir, fam.mainPhoto.replace(/^\//, ''));
    assert.ok(fs.existsSync(mainFile), `Missing mainPhoto: ${fam.mainPhoto}`);
    referencedPhotos.add(path.basename(mainFile));
    for (const gp of fam.galleryPhotos) {
      const gf = path.join(pubDir, gp.replace(/^\//, ''));
      assert.ok(fs.existsSync(gf), `Missing galleryPhoto: ${gp}`);
      referencedPhotos.add(path.basename(gf));
    }
  }

  const allProductFiles = fs.readdirSync(path.join(pubDir, 'media', 'products'));
  for (const fname of allProductFiles) {
    assert.ok(referencedPhotos.has(fname), `Unreferenced orphaned product photo on disk: ${fname}`);
  }

  for (const { variant } of getAllVariants()) {
    const glbFile = path.join(pubDir, variant.glbModel.replace(/^\//, ''));
    assert.ok(fs.existsSync(glbFile), `Missing GLB file: ${variant.glbModel}`);
    const stat = fs.statSync(glbFile);
    assert.ok(stat.size > 1024, `GLB suspiciously small (${stat.size}B): ${variant.glbModel}`);
    const fd = fs.openSync(glbFile, 'r');
    const header = Buffer.alloc(4);
    fs.readSync(fd, header, 0, 4, 0);
    fs.closeSync(fd);
    assert.equal(header.toString('ascii'), 'glTF', `Invalid GLB magic header for ${variant.glbModel}`);
  }

  for (const mat of ['cement', 'volcanic', 'eps-white', 'xps-blue']) {
    for (const suffix of ['albedo.webp', 'normal.png', 'roughness.png', 'ao.png']) {
      const p = path.join(pubDir, 'models', 'textures', `${mat}-${suffix}`);
      assert.ok(fs.existsSync(p), `Missing PBR map: ${p}`);
    }
  }

  assert.equal(COMPANY_INFO.partners.length, 6);
  for (const partner of COMPANY_INFO.partners) {
    assert.ok(!partner.logo.includes('mahmal'), 'Unconfirmed mahmal logo must stay excluded');
    assert.ok(fs.existsSync(path.join(pubDir, partner.logo.replace(/^\//, ''))));
  }

  for (const cert of COMPANY_INFO.certificates) {
    assert.ok(fs.existsSync(path.join(pubDir, cert.image.replace(/^\//, ''))));
  }

  assert.ok(fs.existsSync(path.join(pubDir, 'media', 'video', 'hero-aerial-720p.mp4')));
  assert.ok(fs.existsSync(path.join(pubDir, 'media', 'video', 'factory-film-720p.mp4')));
  assert.ok(fs.existsSync(path.join(pubDir, 'media', 'logos', 'dahlawi-logo.png')));
});

test('verified company identity matches authoritative records', () => {
  const { COMPANY_INFO } = companyMod;
  assert.equal(COMPANY_INFO.commercialRegistration, '7042209705');
  assert.equal(COMPANY_INFO.vatNumber, '312610688700003');
  assert.equal(COMPANY_INFO.emailPrimary, 'Info@Dahlawi.sa');
  assert.ok(COMPANY_INFO.addressAr.includes('87'));
  assert.ok(COMPANY_INFO.addressEn.includes('Street No. 87'));
  assert.deepEqual(COMPANY_INFO.phones, ['0510515477', '0548388688']);
});

test('phone validator and security helpers neutralize threats', () => {
  const { validateSaudiOrIntlPhone } = quotesDbMod;
  const { sanitizeCsvCell, constantTimeEqual, checkRateLimit, isRateLimited } = securityMod;

  assert.equal(validateSaudiOrIntlPhone('0510515477'), true);
  assert.equal(validateSaudiOrIntlPhone('+966 51 051 5477'), true);
  assert.equal(validateSaudiOrIntlPhone('00966548388688'), true);
  assert.equal(validateSaudiOrIntlPhone('+971501234567'), true);
  assert.equal(validateSaudiOrIntlPhone(''), false);
  assert.equal(validateSaudiOrIntlPhone('12345'), false);
  assert.equal(validateSaudiOrIntlPhone('abc-def'), false);
  assert.equal(validateSaudiOrIntlPhone('0412345678'), false);

  assert.equal(sanitizeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(sanitizeCsvCell('+1+1'), `"'+1+1"`);
  assert.equal(sanitizeCsvCell('-2+3'), `"'-2+3"`);
  assert.equal(sanitizeCsvCell('@SUM(1,2)'), `"'@SUM(1,2)"`);
  assert.equal(sanitizeCsvCell('  =1'), `"'  =1"`);
  assert.equal(sanitizeCsvCell('Normal Name'), `"Normal Name"`);

  assert.equal(constantTimeEqual('secret-token-123', 'secret-token-123'), true);
  assert.equal(constantTimeEqual('secret-token-123', 'secret-token-124'), false);
  assert.equal(constantTimeEqual('short', 'much-longer-token'), false);

  assert.equal(isRateLimited('test:rl', 'ip1', 2, 10000), false);
  assert.equal(checkRateLimit('test:rl', 'ip1', 2, 10000), true);
  assert.equal(isRateLimited('test:rl', 'ip1', 2, 10000), false);
  assert.equal(checkRateLimit('test:rl', 'ip1', 2, 10000), true);
  assert.equal(isRateLimited('test:rl', 'ip1', 2, 10000), true);
  assert.equal(checkRateLimit('test:rl', 'ip1', 2, 10000), false);
});

test('SQLite quote request lifecycle persists, filters, and updates cleanly', () => {
  const { createQuoteRequest, getQuoteByRef, listQuoteRequests, updateQuoteStatus, pingQuotesDb } = quotesDbMod;
  assert.equal(pingQuotesDb(), true);

  const created = createQuoteRequest({
    customerName: 'م. خالد الحربي',
    companyName: 'شركة المدينة للمقاولات',
    customerType: 'contractor',
    phone: '0510515477',
    email: 'khalid@example.com',
    projectName: 'مجمع العوالي السكني',
    projectLocation: 'المدينة المنورة',
    deliveryCity: 'المدينة المنورة',
    expectedDate: '2026-12-20',
    notes: 'التوريد عبر رافعات المصنع',
    items: [
      {
        sku: 'AD-C01-15',
        nameAr: 'البلك البركاني ذو الست فتحات (الإصدار الجديد)',
        nameEn: 'Six-Hole Volcanic Block — New Launch (15×20×40)',
        sizeLabel: '15×20×40',
        quantity: 2500,
      },
    ],
  });

  assert.match(created.id, /^ADQ-\d{8}-[0-9A-F]{10}$/);
  assert.equal(created.status, 'New');
  assert.equal(JSON.parse(created.items_json)[0].quantity, 2500);

  const fetched = getQuoteByRef(created.id);
  assert.equal(fetched?.customer_name, 'م. خالد الحربي');

  const updated = updateQuoteStatus(created.id, 'Under Review', 'Verified quantity with plant line #2');
  assert.equal(updated?.status, 'Under Review');
  assert.equal(updated?.admin_notes, 'Verified quantity with plant line #2');

  const filtered = listQuoteRequests({ status: 'Under Review', search: created.id });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, created.id);

  assert.equal(listQuoteRequests({ status: 'Closed', search: created.id }).length, 0);
  assert.equal(getQuoteByRef('ADQ-DOES-NOT-EXIST'), null);
});
