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
let validationMod;
let quotesDbMod;
let securityMod;

function compileModulesToTemp(targetDir) {
  const sourceFiles = [
    path.join(projectRoot, 'src', 'data', 'products-types.ts'),
    path.join(projectRoot, 'src', 'data', 'products-cement.ts'),
    path.join(projectRoot, 'src', 'data', 'products-volcanic.ts'),
    path.join(projectRoot, 'src', 'data', 'products.ts'),
    path.join(projectRoot, 'src', 'data', 'company.ts'),
    path.join(projectRoot, 'src', 'lib', 'quote-validation.ts'),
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
  process.env.DATABASE_PATH = path.join(dbWorkspace, 'unit-quotes.sqlite');

  const req = createRequire(import.meta.url);
  productsMod = req(path.join(compiledDir, 'data', 'products.js'));
  companyMod = req(path.join(compiledDir, 'data', 'company.js'));
  validationMod = req(path.join(compiledDir, 'lib', 'quote-validation.js'));
  quotesDbMod = req(path.join(compiledDir, 'lib', 'quotes-db.js'));
  securityMod = req(path.join(compiledDir, 'lib', 'security.js'));
});

after(() => {
  try {
    quotesDbMod?.closeQuotesDb?.();
  } catch {
    // ignore
  }
  delete process.env.DATABASE_PATH;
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
  assert.equal(c01.concreteMaterial, 'volcanic-ash');
  assert.equal(c01.variants[0].widthCm, 15);
  assert.equal(c01.variants[0].heightCm, 20);
  assert.equal(c01.variants[0].lengthCm, 40);
});

test('every declared photo, 3D GLB binary, company asset, all 13 partners, and certs exist on disk', () => {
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

  // Verify V2 Company Profile recovered fields & images
  assert.equal(COMPANY_INFO.sloganAr, 'نصنع مستقبلاً أفضل');
  assert.equal(COMPANY_INFO.values.length, 6);
  assert.equal(COMPANY_INFO.manufacturingStages.length, 6);
  assert.equal(COMPANY_INFO.targetSectors.length, 7);
  assert.equal(COMPANY_INFO.competitiveAdvantages.length, 8);
  assert.equal(COMPANY_INFO.qcProcedures.length, 5);

  for (const mediaPath of [
    COMPANY_INFO.chairmanPortrait,
    COMPANY_INFO.teamPhoto,
    COMPANY_INFO.silosPhoto,
    COMPANY_INFO.volcanicScoriaPhoto,
    ...COMPANY_INFO.manufacturingStages.map((s) => s.image),
  ]) {
    assert.ok(fs.existsSync(path.join(pubDir, mediaPath.replace(/^\//, ''))), `Missing company asset: ${mediaPath}`);
  }

  // Verify all 13 Partner Logos (CF-007)
  assert.equal(COMPANY_INFO.partners.length, 13);
  for (const partner of COMPANY_INFO.partners) {
    assert.equal(partner.darkBg, false, `Partner logo ${partner.id} should render borderless without dark card box`);
    assert.ok(fs.existsSync(path.join(pubDir, partner.logo.replace(/^\//, ''))), `Missing partner logo: ${partner.logo}`);
  }

  const certsDirFiles = fs.readdirSync(path.join(pubDir, 'media', 'certs'));
  for (const certFile of certsDirFiles) {
    assert.ok(certFile.endsWith('-extract.webp'), `Unredacted certificate binary found in public/media/certs/: ${certFile}`);
  }
  for (const cert of COMPANY_INFO.certificates) {
    assert.ok(cert.image.includes('-extract.webp'), `Expected redacted extract cert crop for ${cert.id}`);
    assert.ok(fs.existsSync(path.join(pubDir, cert.image.replace(/^\//, ''))));
  }

  assert.ok(fs.existsSync(path.join(pubDir, 'media', 'video', 'hero-aerial-720p.mp4')));
  assert.ok(fs.existsSync(path.join(pubDir, 'media', 'video', 'factory-film-720p.mp4')));
  assert.ok(fs.existsSync(path.join(pubDir, 'media', 'logos', 'dahlawi-logo.png')));

  // Verify V2 5x3 calibrated WebP PBR ORM textures (zero legacy heavy PNGs) and Draco decoders
  const texDir = path.join(pubDir, 'models', 'textures');
  for (const matKey of ['cement', 'volcanic', 'volcanic-ash', 'eps-white', 'xps-blue']) {
    for (const mapKind of ['albedo.webp', 'normal.webp', 'orm.webp']) {
      assert.ok(
        fs.existsSync(path.join(texDir, `${matKey}-${mapKind}`)),
        `Missing V2 WebP texture: ${matKey}-${mapKind}`
      );
    }
  }
  const leftoverPngs = fs.readdirSync(texDir).filter((f) => f.endsWith('.png'));
  assert.equal(leftoverPngs.length, 0, `Obsolete PNG maps still present in textures/: ${leftoverPngs.join(', ')}`);

  for (const dracoFile of ['draco_decoder.js', 'draco_decoder.wasm', 'draco_wasm_wrapper.js']) {
    assert.ok(fs.existsSync(path.join(pubDir, 'draco', dracoFile)), `Missing Draco decoder asset: ${dracoFile}`);
  }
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

test('digit normalization, Saudi phones/landlines, delivery dates, and bilingual API errors behave accurately', () => {
  const {
    normalizeDigits,
    parseNormalizedInt,
    normalizeAndValidatePhone,
    validateDeliveryDate,
    getTodayRiyadhIso,
    resolveApiError,
  } = validationMod;
  const { validateSaudiOrIntlPhone } = quotesDbMod;

  assert.equal(normalizeDigits('٠٥١٠٥١٥٤٧٧'), '0510515477');
  assert.equal(normalizeDigits('۱۲۳۴۵'), '12345');
  assert.equal(parseNormalizedInt('٢٬٥٠٠'), 2500);
  assert.equal(parseNormalizedInt('1 000'), 1000);
  assert.equal(parseNormalizedInt('0'), 0);
  assert.ok(Number.isNaN(parseNormalizedInt('abc')));

  // Saudi mobiles (including Arabic-Indic and accidental trunk 0 after 966)
  for (const validPhone of [
    '0510515477',
    '٠٥١٠٥١٥٤٧٧',
    '+966 51 051 5477',
    '+9660510515477',
    '009660548388688',
    '00966548388688',
    '0148401234', // Madinah landline
    '0112345678', // Riyadh landline
    '0126543210', // Jeddah landline
    '+966148401234',
    '920012345',
    '8001234567',
    '+971501234567',
  ]) {
    assert.equal(validateSaudiOrIntlPhone(validPhone), true, `Expected valid phone: ${validPhone}`);
    assert.equal(normalizeAndValidatePhone(validPhone).tail.length, 4);
  }

  for (const invalidPhone of ['', '12345', 'abc-def', '0412345678', '966512345', '051234']) {
    assert.equal(validateSaudiOrIntlPhone(invalidPhone), false, `Expected invalid phone: ${invalidPhone}`);
  }

  const todayRiyadh = getTodayRiyadhIso();
  assert.equal(validateDeliveryDate('', 'urgent_48h'), true);
  assert.equal(validateDeliveryDate(todayRiyadh, 'scheduled_date'), true);
  assert.equal(validateDeliveryDate('', 'scheduled_date'), false);
  assert.equal(validateDeliveryDate('2020-01-01', 'scheduled_date'), false);
  assert.equal(validateDeliveryDate('', 'bogus_window'), false);

  const errAr = resolveApiError('INVALID_PHONE', 'ar');
  const errEn = resolveApiError('INVALID_PHONE', 'en');
  assert.ok(/[\u0600-\u06FF]/.test(errAr.error), 'Arabic API error must contain Arabic text');
  assert.ok(!/[\u0600-\u06FF]/.test(errEn.error), 'English API error must be English');
});

test('security helpers neutralize CSV formula injection, timing attacks, and reverse-proxy origins', () => {
  const {
    sanitizeCsvCell,
    constantTimeEqual,
    checkRateLimit,
    isRateLimited,
    verifySameOriginRequest,
  } = securityMod;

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

  // Reverse proxy origin verification
  const makeMockReq = (headersObj) => ({
    headers: {
      get: (name) => headersObj[name.toLowerCase()] ?? null,
    },
  });

  assert.equal(
    verifySameOriginRequest(
      makeMockReq({
        origin: 'https://dahlawi.sa',
        host: '127.0.0.1:3090',
        'x-forwarded-host': 'dahlawi.sa',
        'x-forwarded-proto': 'https',
        'sec-fetch-site': 'same-origin',
      })
    ),
    true
  );

  assert.equal(
    verifySameOriginRequest(
      makeMockReq({
        origin: 'https://evil.example',
        host: '127.0.0.1:3090',
        'x-forwarded-host': 'dahlawi.sa',
        'sec-fetch-site': 'cross-site',
      })
    ),
    false
  );
});

test('SQLite quote request lifecycle supports Arabic-Indic phones, idempotency, filtering, and non-destructive migration', () => {
  const {
    createQuoteRequest,
    createQuoteRequestIdempotent,
    getQuoteByRef,
    listQuoteRequests,
    updateQuoteStatus,
    pingQuotesDb,
  } = quotesDbMod;

  assert.equal(pingQuotesDb(), true);

  const idemKey = 'idem-unit-test-key-0001';
  const first = createQuoteRequestIdempotent({
    customerName: 'م. خالد الحربي',
    companyName: 'شركة المدينة للمقاولات',
    customerType: 'contractor',
    phone: '٠٥١٠٥١٥٤٧٧',
    email: 'khalid@example.com',
    projectName: 'مجمع العوالي السكني',
    projectLocation: 'المدينة المنورة',
    deliveryCity: 'المدينة المنورة',
    expectedDate: '2026-12-20',
    deliveryWindow: 'scheduled_date',
    notes: 'التوريد عبر رافعات المصنع',
    idempotencyKey: idemKey,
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

  assert.equal(first.deduplicated, false);
  assert.match(first.record.id, /^ADQ-\d{8}-[0-9A-F]{10}$/);
  assert.equal(first.record.status, 'New');
  assert.equal(first.record.phone_normalized, '+966510515477');
  assert.equal(JSON.parse(first.record.items_json)[0].quantity, 2500);

  // Replay with identical idempotency key must return the exact same row without duplication
  const replay = createQuoteRequestIdempotent({
    customerName: 'م. خالد الحربي',
    phone: '٠٥١٠٥١٥٤٧٧',
    deliveryCity: 'المدينة المنورة',
    idempotencyKey: idemKey,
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
  assert.equal(replay.deduplicated, true);
  assert.equal(replay.record.id, first.record.id);

  // Backward-compatible wrapper still works
  const second = createQuoteRequest({
    customerName: 'شركة النخبة',
    phone: '0148401234',
    deliveryCity: 'ينبع',
    items: [
      {
        sku: 'AD-A01-20',
        nameAr: 'البلك الإسمنتي ذو الثلاث فتحات',
        nameEn: 'Three-Hole Hollow Cement Block',
        sizeLabel: '20×20×40',
        quantity: 1200,
      },
    ],
  });
  assert.equal(second.phone_normalized, '+966148401234');

  const fetched = getQuoteByRef(first.record.id.toLowerCase());
  assert.equal(fetched?.customer_name, 'م. خالد الحربي');

  const updated = updateQuoteStatus(first.record.id, 'Under Review', 'Verified quantity with plant line #2');
  assert.equal(updated?.status, 'Under Review');
  assert.equal(updated?.admin_notes, 'Verified quantity with plant line #2');

  const filtered = listQuoteRequests({ status: 'Under Review', search: '٠٥١٠٥١٥٤٧٧' });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, first.record.id);

  assert.equal(listQuoteRequests({ status: 'Closed', search: first.record.id }).length, 0);
  assert.equal(getQuoteByRef('ADQ-DOES-NOT-EXIST'), null);
});
