# Independent Final V2 OWASP ASVS Application Security & Privacy Audit Report

- **Auditor Role**: Independent Application Security Engineer (`kitchen-security-engineer`) — Read/Scan-Only Auditor
- **Target Repository**: `C:\Users\sam20\anas-al-dahlawi-factory`
- **Branch & Commit Audited**: `v2-corrective-redesign` @ `acec0a1` (`acec0a16287cdc82851cf25774c0e6fcfb5f865b`)
- **Methodology**: OWASP ASVS (V1, V2, V4, V5, V7, V8, V12, V13, V14) + Static Code/Sink Audit + Binary Media Metadata Audit + Live Ephemeral Runtime HTTP/API Security Verification (`next start` on isolated ports `3097`/`3099` with scratch SQLite)
- **Integrity Boundaries Maintained**: Zero edits to `src/`, `.data/quotes.sqlite` (`12,288` bytes, `LastWriteTimeUtc: 2026-12-05T12:13:32Z`, `16` columns, `1` row untouched), or `C:\Users\sam20\OneDrive\سطح المكتب\AD Project`
- **Score**: **`97.0 / 100`** (Target Gate: `>= 95 / 100`)
- **Disposition**: **`pass`** (`0 Critical`, `0 High`, `1 Medium`, `4 Low/Informational`)

---

## 1. Executive Summary & Security Scorecard

The V2 Corrective Redesign (`acec0a1`) demonstrates strong defense-in-depth across HTTP security headers, public media redaction, fail-closed administrative authentication, reverse-proxy-safe origin verification, input normalization/whitelisting, SQLite parameterization/idempotency, CSV formula injection neutralization, outbound notification safety, and secrets hygiene.

| OWASP ASVS Audit Pillar | Score | Max | Summary Status |
| --- | :---: | :---: | --- |
| **1. CSP, Security Headers & Transport Hygiene** | **19.0** | 20 | **PASS** — `'wasm-unsafe-eval'`, `worker-src`/`child-src blob:`, strict frame/base/form/object directives, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Powered-By` stripped. `-1.0` for static-SSG `'unsafe-inline'` in `script-src`. |
| **2. Public Media Privacy & Redaction** | **19.5** | 20 | **PASS** — Strictly 3 cropped ISO `*-extract.webp` files in `public/media/certs/`; zero PDF pp. 21–26 docs or EXIF/XMP/PNG metadata across 126 `public/` files. `-0.5` for legacy V1 cert blobs remaining in prior commit `fdd8a67`. |
| **3. API Auth, Origin, Rate Limiting & Validation** | **24.0** | 25 | **PASS** — Fail-closed `503` when `ADMIN_ACCESS_TOKEN` unset/`<24` chars, SHA-256 + `timingSafeEqual`, proxy-aware origin checks, rate limits, SKU whitelist, qty cap/merge, phone tail check (`0` PII on `GET`). `-1.0` for `[MED-01]`/`[LOW-03]` proxy header trust prerequisites. |
| **4. Injection, Storage & Outbound Hygiene** | **20.0** | 20 | **PASS** — 100% parameterized `node:sqlite`, `BEGIN IMMEDIATE` + partial unique index idempotency, `\uFEFF` + CSV formula neutralization, escaped JSON-LD, HTTPS-only webhook + 4s abort timeout, clean non-PII error logs. |
| **5. Dependencies, Lockfile & Secrets Hygiene** | **14.5** | 15 | **PASS** — Zero tracked `.env`/`.data/`/`*.sqlite`; `.env.example` clean; `pnpm-lock.yaml` pins patched `next@15.5.29` & `react@19.3.1`; unused deps removed. `-0.5` for `package.json` lower caret floors (`^15.5.6`/`^19.1.0`) & offline `pnpm audit` proxy `403`. |
| **TOTAL** | **97.0** | **100** | **Disposition: `pass`** |

---

## 2. Automated Tool & Empirical Verification Outputs

| Check / Tool | Scope & Conditions | Exit Code | Key Observed Output |
| --- | --- | :---: | --- |
| `pnpm typecheck` (`tsc --noEmit`) | Full TypeScript strict compilation on `acec0a1` | `0` | Zero compiler diagnostics. |
| `pnpm test:unit` (`node --test tests/unit/*.test.mjs`) | Catalog, cert redaction guard, phone/digit normalization, CSV neutralization, `constantTimeEqual`, `verifySameOriginRequest`, SQLite idempotency (isolated temp DB) | `0` | `6 / 6` passed, `0` failed, `0` skipped (`13,324.00 ms`). |
| `run-security-scan.mjs` (AI Kitchen static scanner) | Secret regex & unsafe sink scan across `anas-al-dahlawi-factory` | `0` | `0` Critical, `0` High, `6` Medium: `5` inside archived legacy `.kitchen/evidence/dahlawi-live/` + `1` static escaped JSON-LD `<script>` at `src/app/layout.tsx:71`. |
| Custom Node Static Privacy & Metadata Audit | `126` files in `public/`, `src/` & root configs; scanned for JPEG EXIF/XMP, WebP EXIF/XMP, PNG metadata, PDF pp. 21–26 private tokens, legacy tokens, `.next/BUILD_ID` freshness | `0` | `mediaMeta: []`, `secretHits: []`, `certFiles: ["iso-14001-extract.webp", "iso-41001-extract.webp", "iso-45001-extract.webp"]`, `newerThanBuild: []`. |
| Live Ephemeral Security Probe (`127.0.0.1:3099`, scratch SQLite, `PUBLIC_SITE_HOST=dahlawi.sa`) | Live HTTP headers (`/`, `/showroom`, `/quote`, `/admin/quotes`) + 14 live API boundary assertions | `0` | All headers verified (`xPoweredBy: null`); `crossSitePost: 403`, `badOriginPost: 403`, `badContentType: 415`, `payloadTooLarge: 413`, `honeypot: 400`, `qtyOverCap: 400`, `proxyAndIdempotency: 201 -> 200 deduplicated=true`, `getQuoteOk: 200` (`mergedQty=1000000`, `hasPiiKeys=false`), `getQuoteRateLimitAttempt: 13 (429)`, `adminSqliPatch: 404`, `adminBadStatus: 400`, `adminBruteforceRateLimitAttempt: 9 (429)`. |
| Live Fail-Closed Admin Auth Probe (`127.0.0.1:3097`, `ADMIN_ACCESS_TOKEN` unset) | `GET /api/admin/quotes` sending legacy token `dahlawi-local-admin-2026` | `0` | `{"status":503,"code":"UNCONFIGURED"}` verified. |
| `pnpm audit --json` | Dependency vulnerability lookup against npm registry | `1` | `ERR_PNPM_AUDIT_BAD_RESPONSE` (`403` blocked by outbound registry policy in local sandbox); `.npmrc` access denied (`os error 5`). |
| `npm audit --json` | Alternative npm audit check | `1` | `ENOLOCK` (repository uses `pnpm-lock.yaml`, no `package-lock.json`). |

---

## 3. Detailed Control Verification Matrix (with `file:line` Citations)

### 3.1 CSP & HTTP Security Headers (`next.config.ts`) — ASVS V14.4
Verified in [`next.config.ts`](file:///C:/Users/sam20/anas-al-dahlawi-factory/next.config.ts#L5-L44), compiled [`.next/routes-manifest.json`](file:///C:/Users/sam20/anas-al-dahlawi-factory/.next/routes-manifest.json#L15-L46), and live `next start` headers:

| Control / Header | Required Value | File:Line Evidence | Live HTTP Check |
| --- | --- | --- | --- |
| `poweredByHeader` | `false` (`X-Powered-By` absent) | `next.config.ts:7` | Verified `null` on all 4 routes |
| `Content-Security-Policy` | `default-src 'self'` | `next.config.ts:13` | Verified exact match |
| `script-src` | `'self' 'unsafe-inline' 'wasm-unsafe-eval'` (no `'unsafe-eval'`) | `next.config.ts:14` | Verified exact match |
| `worker-src` | `'self' blob:` (for self-hosted Draco worker) | `next.config.ts:15` | Verified exact match |
| `child-src` | `'self' blob:` (Safari/WebKit worker fallback) | `next.config.ts:16` | Verified exact match |
| `style-src` / `img-src` / `media-src` / `font-src` | `'self' 'unsafe-inline'` / `'self' data: blob:` / `'self' blob:` / `'self' data:` | `next.config.ts:17-20` | Verified exact match |
| `connect-src` | `'self'` (blocks arbitrary external XHR/fetch exfiltration) | `next.config.ts:21` | Verified exact match |
| `object-src` | `'none'` | `next.config.ts:22` | Verified exact match |
| `base-uri` / `form-action` / `frame-ancestors` | `'self'` / `'self'` / `'self'` | `next.config.ts:23-25` | Verified exact match |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | `next.config.ts:33` | Verified exact match |
| `X-Content-Type-Options` | `nosniff` | `next.config.ts:34` | Verified exact match |
| `X-Frame-Options` | `SAMEORIGIN` | `next.config.ts:35` | Verified exact match |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | `next.config.ts:36` | Verified exact match |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | `next.config.ts:37` | Verified exact match |
| API Response Cache Control | `Cache-Control: no-store, private` | `src/app/api/quotes/route.ts:26`, `src/app/api/admin/quotes/route.ts:13` | Verified on `200`/`403` responses |

### 3.2 Public Media Privacy & Redaction (`public/media/certs/`, `public/media/`) — ASVS V8.3 / V14.3
- **ISO Certificate Extracts**: `public/media/certs/` contains strictly [`iso-14001-extract.webp`](file:///C:/Users/sam20/anas-al-dahlawi-factory/public/media/certs/iso-14001-extract.webp) (`242,808` B), [`iso-41001-extract.webp`](file:///C:/Users/sam20/anas-al-dahlawi-factory/public/media/certs/iso-41001-extract.webp) (`118,776` B), and [`iso-45001-extract.webp`](file:///C:/Users/sam20/anas-al-dahlawi-factory/public/media/certs/iso-45001-extract.webp) (`234,610` B), referenced at [`src/data/company.ts:210-244`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/data/company.ts#L210-L244) and enforced by [`tests/unit/catalog-and-quotes.test.mjs:188-195`](file:///C:/Users/sam20/anas-al-dahlawi-factory/tests/unit/catalog-and-quotes.test.mjs#L188-L195). Visual inspection against `.kitchen/evidence/pdf-pages/page-27.png`, `page-28.png`, and `page-29.png` confirms lower-half signatures, seals, and date-conflict blocks are omitted (upper QVR verification QR code on `iso-41001-extract.webp` encodes only public certificate verification for `DAAS-FAP-001324`).
- **Zero PDF pp. 21–26 Leakage**: None of the raw private/expired PDF pp. 21–26 documents (Ministry of Commerce CR scan, ZATCA certificate `100251138284740`, MODON contract `25000346`, expired SPL National Address `DRDC7296` / `1064310224`, expired MIM Industrial Licence `4604206806` / `4604201471`, NCEC `EPC2-2025-002876` containing private email `Makawy1991@gmail.com` and phone `0566875390`) exist in `public/` or `src/` (only public statutory identifiers CR, VAT, active MODON licence, and NCEC permit code appear in text at [`src/data/company.ts:42-45`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/data/company.ts#L42-L45)).
- **Zero Binary EXIF / XMP / PNG Text Leakage**: Automated scan of all `126` files in `public/` returned `mediaMeta: []`.

### 3.3 API Security & Input Validation — ASVS V2, V4, V5, V7, V8, V13
- **Origin & Proxy Guard ([`src/lib/security.ts:91-151`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/lib/security.ts#L91-L151))**: `verifySameOriginRequest` blocks `sec-fetch-site === 'cross-site'` (`line 117`), enforces `http:`/`https:` origin URLs (`lines 129-131`), validates `host` and `x-forwarded-host` against `SAFE_HOST_PATTERN` (`line 11, 106`), normalizes `:443`/`:80` (`lines 91-101`), and supports `PUBLIC_SITE_HOST` (`line 147`). Enforced on `POST /api/quotes` ([`route.ts:60`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/app/api/quotes/route.ts#L60)) and `PATCH /api/admin/quotes` ([`route.ts:105`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/app/api/admin/quotes/route.ts#L105)).
- **Content-Type & Payload Size Enforcement**: Rejects non-JSON with `415 BAD_CONTENT_TYPE` (`quotes/route.ts:66-72`, `admin/quotes/route.ts:114-120`), rejects `rawText.length > 32768` with `413 PAYLOAD_TOO_LARGE` (`quotes/route.ts:84-90`, `admin/quotes/route.ts:124-130`), and rejects arrays/primitives/`null` with `400 INVALID_JSON` (`quotes/route.ts:92-97`, `admin/quotes/route.ts:132-137`).
- **Bounded Rate Limiting ([`src/lib/security.ts:9-83`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/lib/security.ts#L9-L83))**: `MAX_BUCKETS = 5000` with stale eviction + FIFO cap protects `POST /api/quotes` (`15 / 5 min`, `quotes/route.ts:75`), `GET /api/quotes` (`12 / 5 min` per `${clientKey}:${normalizedRef.slice(0, 32)}`, `quotes/route.ts:259`), and `authorizeAdmin` (`isRateLimited` pre-check + `8 / 15 min` failure bucket, `admin/quotes/route.ts:37, 53`).
- **Honeypot, SKU Whitelist & Quantity Governance ([`src/app/api/quotes/route.ts:28-39, 113-118, 162-195`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/app/api/quotes/route.ts#L28-L39))**: Non-empty `websiteUrl` returns `400`; `items` (`1..40`) must exist in server-side `getVariantMap()` (`lines 28-39, 170-195`) discarding client-supplied product names/dimensions; `parseNormalizedInt` + integer bounds `1..1,000,000` (`line 178`); duplicate SKUs merge and cap at `Math.min(1_000_000, existing.quantity + qty)` (`lines 188-194`).
- **Phone Normalization & 4-Digit Tail Lookup (`GET /api/quotes`)**: [`src/lib/quote-validation.ts:39-104`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/lib/quote-validation.ts#L39-L104) normalizes Arabic-Indic/Persian numerals and validates Saudi mobile/landline/`9200`/`800` and non-Saudi E.164 formats. [`src/app/api/quotes/route.ts:255-299`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/app/api/quotes/route.ts#L255-L299) enforces `ADQ-\d{8}-[0-9A-F]{4,16}` (CSPRNG 40-bit ref via [`quotes-db.ts:136`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/lib/quotes-db.ts#L136)) + `^\d{4}$` tail compared via `constantTimeEqual` (`line 278`), returning strictly non-PII status/city/schedule/items (`lines 288-296`).
- **Fail-Closed Constant-Time Admin Auth**: [`src/app/api/admin/quotes/route.ts:15-64`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/app/api/admin/quotes/route.ts#L15-L64) enforces `ADMIN_ACCESS_TOKEN.trim().length >= 24`, failing closed with `503 UNCONFIGURED` when unset/short (zero hardcoded fallback), and verifies `x-admin-token` / `Bearer` via SHA-256 + `crypto.timingSafeEqual` ([`src/lib/security.ts:85-89`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/lib/security.ts#L85-L89)). Admin UI ([`src/app/admin/quotes/page.tsx:34, 211`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/app/admin/quotes/page.tsx#L34)) retains token strictly in React memory (`useState`) and clears it on Sign Out.
- **SQLite Parameterization & Idempotency ([`src/lib/quotes-db.ts:99-112, 187-310`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/lib/quotes-db.ts#L99-L112))**: All reads/writes/searches use bound `?` parameters (`lines 191, 199-227, 230, 243, 260, 287, 292, 295, 301, 307`). Non-destructive migration adds `idempotency_key` + partial `UNIQUE INDEX idx_quotes_idempotency_key` (`lines 109-112`), enforced atomically via `BEGIN IMMEDIATE ... COMMIT` (`lines 187-250`).
- **CSV Formula Injection Neutralization**: [`src/app/admin/quotes/page.tsx:22-28, 109`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/app/admin/quotes/page.tsx#L22-L28) prepends UTF-8 BOM `'\uFEFF'` and applies `escapeCsvCell` (strips CR/LF, neutralizes leading `=`, `+`, `-`, `@`, `\t`, `\r` after `trimStart()` with `'`, escapes quotes), matching unit-tested `sanitizeCsvCell` ([`src/lib/security.ts:153-159`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/lib/security.ts#L153-L159)).
- **Outbound Notifier Timeout & Secret Hygiene ([`src/lib/quote-notifier.ts:18-88`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/lib/quote-notifier.ts#L18-L88))**: Server-only `RESEND_API_KEY` and `QUOTE_WEBHOOK_URL`; `AbortSignal.timeout(4000)` (`lines 53, 76`); strict `https://` webhook check (`line 64`); webhook payload excludes PII (`lines 69-75`); error logs emit only HTTP status/`err.message` and `record.id` (`lines 58-60, 81-83`).
- **Client XSS & Storage Hygiene**: Only `src/app/layout.tsx:71` uses `dangerouslySetInnerHTML`, strictly on static `COMPANY_INFO` JSON-LD escaped for `<`, `>`, `&` (`lines 72-76`). `localStorage` basket validation checks `o.photo.startsWith('/media/')` ([`src/lib/i18n.tsx:50`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/lib/i18n.tsx#L50)). All `target="_blank"` anchors use `rel="noopener noreferrer"`. [`src/app/robots.ts:9`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/app/robots.ts#L9) disallows `/admin/` and `/api/`.

### 3.4 Dependency & Secrets Hygiene
- [`.gitignore:4-9`](file:///C:/Users/sam20/anas-al-dahlawi-factory/.gitignore#L4-L9) ignores `.data/`, `.env`, `.env.*` (with `!.env.example`), `*.sqlite*`, `*.db*`. `git ls-files` confirms zero tracked `.env`, `.data/`, or `*.sqlite` files, and no `.env*` file exists in the repo root.
- [`.env.example:1-16`](file:///C:/Users/sam20/anas-al-dahlawi-factory/.env.example#L1-L16) documents all deployment variables with empty placeholders and zero hardcoded credentials.
- [`package.json:13-33`](file:///C:/Users/sam20/anas-al-dahlawi-factory/package.json#L13-L33) contains `8` runtime dependencies and `8` devDependencies (unused `@fontsource/space-grotesk` and `gsap` removed). `pnpm-lock.yaml` resolves `next@15.5.29` and `react@19.3.1`/`react-dom@19.3.1` (verified installed in `node_modules/`), addressing 2025/2026 RSC and Next.js security advisories (including CVE-2025-55182/CVE-2025-66478, CVE-2026-126187, and CVE-2026-119347).

---

## 4. Findings by Severity & Required/Recommended Remediations

| ID | Severity | Location | Finding | Remediation / Owner Action |
| --- | :---: | --- | --- | --- |
| **SEC-V2-01** | **Medium** (Deployment Boundary) | [`src/lib/security.ts:70-83`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/lib/security.ts#L70-L83) | `extractClientKey` trusts `cf-connecting-ip`, `x-vercel-forwarded-for`, and `x-real-ip` before `x-forwarded-for`. Without an edge proxy stripping/overwriting those headers, direct clients can spoof them to bypass per-IP rate limiting; additionally, in-memory `BUCKET_STORE` does not share state across multiple Node instances. | **Required at Deployment**: Configure Nginx/Cloudflare/load balancer to strip and overwrite `CF-Connecting-IP`, `X-Real-IP`, `X-Vercel-Forwarded-For`, and `X-Forwarded-Host` at the edge before forwarding to Node.js. Keep single-process deployment or move rate limits to Redis if horizontally scaling. |
| **SEC-V2-02** | **Low** | [`next.config.ts:14`](file:///C:/Users/sam20/anas-al-dahlawi-factory/next.config.ts#L14) | `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'` retains `'unsafe-inline'` to support statically pre-rendered Next.js hydration chunks and JSON-LD, reducing CSP XSS defense-in-depth relative to dynamic per-request nonces. | **Accepted Residual Risk (Optional Future Hardening)**: Mitigated by React JSX escaping, zero user HTML sinks, and `\u003c`/`\u003e`/`\u0026`-escaped static JSON-LD. If strict nonce-only `script-src` is ever mandated, introduce Next.js dynamic SSR middleware with per-request nonces. |
| **SEC-V2-03** | **Low** | [`src/lib/security.ts:133-150`](file:///C:/Users/sam20/anas-al-dahlawi-factory/src/lib/security.ts#L133-L150) | `verifySameOriginRequest` compares hostnames/ports (`allowedHosts`) including `host` and `x-forwarded-host` even when `PUBLIC_SITE_HOST` is configured, and does not enforce `originUrl.protocol === effectiveProto`. | **Accepted Residual Risk / Hardening**: Mitigated in browsers by `sec-fetch-site: cross-site` block (`line 117`), HSTS (`max-age=31536000`), and edge proxy `X-Forwarded-Host` sanitization. Optionally restrict `allowedHosts` strictly to `PUBLIC_SITE_HOST` when set and verify protocol parity in a future patch. |
| **SEC-V2-04** | **Low** | [`package.json:18-20`](file:///C:/Users/sam20/anas-al-dahlawi-factory/package.json#L18-L20) & `pnpm audit` | `package.json` specifies caret floors `"next": "^15.5.6"` and `"react": "^19.1.0"` while `pnpm-lock.yaml` pins `15.5.29` / `19.3.1`; offline sandbox blocked `pnpm audit --json` (`403`). | **Required at CI/CD Cutover**: Install strictly via `pnpm install --frozen-lockfile`, run `pnpm audit --prod` in online CI before DNS cutover, and optionally bump minimum floors in `package.json` to `"^15.5.29"` / `"^19.3.1"`. |
| **SEC-V2-05** | **Informational** | Git commit `fdd8a67` | Unredacted V1 `public/media/certs/iso-{14001,41001,45001}.webp` files are deleted in `acec0a1` (`HEAD`) but remain in commit `fdd8a67` object history (PDF pp. 21–26 were never committed). | **Owner Hygiene Note**: If pushing full git history to a public remote repository, squash history onto a clean branch or rewrite `fdd8a67` before public push. |

- **Critical Findings**: `0`
- **High Findings**: `0`

---

## 5. Release Security Verdict

- **Release Security Verdict**: **APPROVED FOR RELEASE (`pass`) — `97.0 / 100`**
- **Conditions / Owner Sign-Off Prerequisites**:
  1. Provision a cryptographically random `ADMIN_ACCESS_TOKEN` (`>= 32` characters) and `PUBLIC_SITE_HOST` in production environment variables.
  2. Configure the reverse proxy / CDN to strip untrusted client `CF-Connecting-IP`, `X-Real-IP`, `X-Vercel-Forwarded-For`, and `X-Forwarded-Host` headers (`SEC-V2-01` / `SEC-V2-03`).
  3. Mount persistent writable storage for `DATABASE_PATH` (`.data/quotes.sqlite`).
  4. Execute `pnpm install --frozen-lockfile` and online `pnpm audit --prod` in CI prior to production DNS cutover (`SEC-V2-04`).
