# Mobile, Responsive & Cross-Browser QA Report — V2 Corrective Redesign

**Status**: **PASSED across Chromium (`10` breakpoints), Microsoft Edge (`Desktop + 375px`), and Apple WebKit (`Desktop + 375px`)**  
**Honesty Disclosure (Emulation vs Physical Hardware)**: Verification executed on Windows host headless browser binaries (`chromium-1248`, `msedge`, and `webkit-2370`) — real mobile iOS/Android physical hardware was not attached. Firefox cached binary `firefox-1543` could not negotiate Playwright `1.65.2`'s `firefox-1578` protocol (`Browser.setDownloadOptions.legacyInterceptor`) and is recorded honestly in `.kitchen/evidence/v2-e2e-verification-report.json`.

---

## 1. Breakpoint & Engine Matrix (`0px` Overflow Enforced)

| Engine | Scope & Routes | Viewports Tested | Locales | Observed Horizontal Overflow |
| --- | --- | --- | --- | --- |
| **Chromium (`chrome.exe`)** | `/`, `/products`, `/showroom`, `/compare`, `/quote` | `320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920` (`100` checks) | `ar` (RTL) & `en` (LTR) | **`0px`** (`max <= 1px`) |
| **Chromium (`chrome.exe`)** | All `26` catalog & informational routes (`desktop 1440`) | `1440 × 900` | `ar` (RTL) | **`0px`**, `0` broken images |
| **WebKit (`webkit-2370`)** | `/`, `/showroom`, `/quote` | `1440 × 900`, `375 × 812` (`8` checks) | `ar` (RTL) & `en` (LTR) | **`0px`** (caught & fixed initial `6px` `<select>` grid track expansion via `min-w-0` + `max-w-full` in `src/app/quote/page.tsx`) |
| **Microsoft Edge (`msedge`)** | `/`, `/showroom`, `/quote` | `1440 × 900`, `375 × 812` (`8` checks) | `ar` (RTL) & `en` (LTR) | **`0px`** |
| **Firefox (`firefox-1543`)** | Deferred | — | — | Skipped cleanly due to host `firefox-1543` vs `playwright-core@1.65.2` (`firefox-1578`) protocol version mismatch |

---

## 2. Mobile Touch, 3D Scroll Safety & Accessibility (`WCAG 2.2 AA`)

- **`axe-core` WCAG 2.2 AA Sweep (`13` routes, AR + EN)**: **`0` serious/critical violations**.
  - Resolved during QA:
    1. Moved `role="img"` inside `Product3DViewer.tsx` strictly onto `canvasHostRef` (fixing `nested-interactive` on `/showroom` and `/products/[slug]`).
    2. Darkened `/compare` badge ink from `#C84A17` to `#A8360E` against `#F6F4EF` (raising ratio above `>= 4.5:1`).
    3. Added `min-h-[28px]` flex spacing on `/quote` `tel:` / `mailto:` links (`WCAG 2.5.8` Target Size `>= 24×24px`).
- **Mobile 3D Scroll Lock Guard**: `Product3DViewer` mounts `touch-pan-y lg:touch-none` by default with an explicit `Unlock 3D Touch` / `تفعيل تحريك 3D` toggle (`min-h-[44px]`), preventing vertical scroll trapping on phones while keeping desktop drag-to-orbit active.
- **RTL Compare Layout (`375px`)**: Verified `.kitchen/screenshots/v2/compare-mobile-375.png` stacked specification sheet cards replace wide comparison tables under `md`.
- **Mobile Hero & Partner Marquee (`375px`)**: Verified `.kitchen/screenshots/v2/home-mobile-375.png` displays crisp Arabic slogan contrast over stabilized aerial scrim, `44×44px` corner Play/Pause control, and clean wrapping.
