# Final Release Readiness & Sign-Off Dossier — V2 Corrective Redesign

- **Project**: **Anas Al-Dahlawi Cement and Volcanic Products Factory** (`مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية`)
- **Active Release Branch**: `v2-corrective-redesign` (`acec0a1` + final QA sign-off artifacts)
- **Preserved Baseline**: `v1-baseline` (`fdd8a67`) untouched on `main`
- **Reference Materials**: `C:\Users\sam20\OneDrive\سطح المكتب\AD Project` strictly unmodified
- **Database Preservation**: Pre-existing `.data/quotes.sqlite` (`1` row `ADQ-20261205-11CCCE9785`) strictly untouched (`0` test pollution)

---

## 1. Independent Department Sign-Off Scores (`>= 95.0 / 100` Required)

| Department Gate | Auditor Role | Report | Score | Disposition |
| --- | --- | --- | :---: | :---: |
| **Visual & Architectural QA** | `kitchen-visual-qa` (`a0af091f`) | [VISUAL_QA_REPORT.md](./VISUAL_QA_REPORT.md) | **`97.5 / 100`** | **`pass`** |
| **5-Axis Independent Code Review** | `kitchen-independent-reviewer` (`f5aa9470`) | [CODE_REVIEW_REPORT_V2.md](./CODE_REVIEW_REPORT_V2.md) | **`98.5 / 100`** | **`pass` (`APPROVE`)** |
| **OWASP ASVS Security & Privacy Audit** | `kitchen-security-engineer` (`17a51972`) | [SECURITY_AUDIT_REPORT_V2.md](./SECURITY_AUDIT_REPORT_V2.md) | **`97.0 / 100`** | **`pass`** |

---

## 2. Final Build, Unit, 3D & Cross-Browser Evidence Ledger

- **TypeScript Strict Check (`pnpm typecheck`)**: Exit `0` (`0` errors).
- **Unit & SQLite Lifecycle (`pnpm test:unit`)**: `6 / 6` passed, `0` skipped (`node --test tests/unit/catalog-and-quotes.test.mjs`, isolated temporary SQLite DB).
- **Production Next.js Build (`pnpm build`)**: Next.js `15.5.29` compiled & pre-rendered `35 / 35` routes (`/` First Load JS `133 kB`, `/showroom` `121 kB`, `/compare` `116 kB`, `/quote` `135 kB`, shared JS `102 kB`).
- **3D Pipeline & Texture Footprint**:
  - `37 / 37` Blender 4.3 Draco-compressed GLBs totaling **`800,152 B` (`781.40 KB`)** (`-83.6%` vs V1 `~4.77 MB`), validated `0` non-manifold edges, `0` zero-area triangles, `min_y = 0.0`.
  - `15` calibrated WebP ORM PBR maps totaling **`675,858 B` (`660.02 KB`)** (`0` leftover `.png` maps) + `3` self-hosted `/draco/` decoder assets (`763,341 B`).
- **Playwright Cross-Browser, 3D WebGL & A11y (`tests/e2e/verify-site.mjs` -> `.kitchen/evidence/v2-e2e-verification-report.json`)**:
  - **`26 / 26`** routes HTTP `200`, `0` broken images, `0` console errors, `0` HTTP errors.
  - **`100 / 100`** Chromium viewport checks (`320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920` × `ar`/`en` × `5` routes) at `0px` overflow.
  - **`16 / 16`** WebKit (`1440` + `375`) and Microsoft Edge (`1440` + `375`) cross-browser checks (`0px` overflow). *(Disclosed constraint: `firefox-1543` skipped cleanly due to Playwright `1.65.2` protocol requirement for `firefox-1578`.)*
  - **`0`** `axe-core` WCAG 2.2 AA serious/critical violations across `13` AR & EN routes.
  - **Quotation & Security Flows Verified**: Legacy admin token `401`, fake SKU `400`, bilingual AR/EN errors, `0148401234` landline + HTTP `idempotencyKey` deduplication (`201 -> 200`), cross-tab `storage` locale sync, `QuoteBasketDrawer` Backspace + `/quote` prefill (`3200`), empty-basket Arabic-Indic submission (`ADQ-20261207-B3027799FA`), tracking lookup + fail-closed tails, and admin persistence across reload.

---

## 3. Production Host Prerequisites (Owner Deployment Checklist)

Before switching public DNS or hosting:
1. Configure a cryptographically strong **`ADMIN_ACCESS_TOKEN`** (`>= 32` characters) and **`PUBLIC_SITE_HOST=dahlawi.sa`** in production environment variables.
2. Ensure edge proxy / CDN (Cloudflare, Nginx, Vercel, or load balancer) strips/overwrites client-supplied **`CF-Connecting-IP`**, **`X-Real-IP`**, **`X-Vercel-Forwarded-For`**, and **`X-Forwarded-Host`** headers (`SEC-V2-01` / `SEC-V2-03`).
3. Mount persistent writable storage for **`DATABASE_PATH`** (`./.data/quotes.sqlite`) and optionally configure **`RESEND_API_KEY`** / **`QUOTE_WEBHOOK_URL`**.
4. Run **`pnpm install --frozen-lockfile`** and online **`pnpm audit --prod`** inside CI/CD before cutover (`SEC-V2-04`).
5. **Git History Privacy Hygiene (`SEC-V2-05`)**: Commit `acec0a1` deleted the 3 unredacted V1 ISO files from `public/media/certs/`, while commit `fdd8a67` (`v1-baseline`) still holds them in git object history. Squash history if making the git repository public.
