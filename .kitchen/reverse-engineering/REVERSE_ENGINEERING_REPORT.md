# Reverse Engineering Report — https://dahlawi.sa/

- **Target**: `https://dahlawi.sa/#` (authorized by factory owner)
- **Method**: Live Playwright Chromium (`1440x900` desktop + `375x812` mobile), network response capture, DOM/script extraction, live CSV catalog retrieval (`البلوكات.csv`), and REA static JavaScript analysis (`dahlawi-rea-evidence.json`).
- **Capture Timestamp**: `2026-12-03T15:53+03:00`

## Executive Summary (`VERIFIED`)
`dahlawi.sa` is a static single-page Arabic website (`lang="ar" dir="rtl"`) built with vanilla HTML/CSS/JS plus CDN libraries (Three.js `r128`, Swiper `8.4.5`, AOS `2.3.4`, FontAwesome `5.15.4`). It renders a 3-second WebGL gray-cube splash loader, a fixed logo/social header, a 6-slide hero image carousel (`slide/5.jpg`–`slide/10.jpg`), a CSV-driven product grid (`البلوكات.csv`, `27` rows) with modal category/size filtering and "Load More", a contact section, a social links section, and a footer.

## Key Defects & Modernization Gaps (`VERIFIED`)
1. **14 HTTP 404 Console Errors on Initial Load**: `loadSlideImages()` probes `slide/1.jpg` through `slide/20.jpg`; `1..4` and `11..20` return `404 Not Found`.
2. **Broken Phone & WhatsApp Contact Controls**: `.contact-item` renders a phone icon with empty text (no phone number visible), and the WhatsApp top-bar icon maps to `undefined` (`originalLinks` has 5 entries for 6 icons); `.whatsapp-float` CSS exists with no DOM element.
3. **Scroll-Reveal Visibility Gaps & Mobile Header Overlap**: `AOS.init({ mirror: true })` leaves sections invisible (`opacity: 0`) when out of scroll window; at `375px` mobile width, `.header` + `.top-bar` overlap product cards in full-page screenshots.
4. **Catalog & Product Depth Limitations**: Cards display only 4 fields (`image`, `category`, `description`, `size`) without technical specs (MPa, density, U-value, absorption, fire rating), individual product routes, comparison, 3D inspection, English localization, company profile details, partner logos, factory film, or quotation basket.
5. **WebGL Misuse**: Three.js `r128` (`603 KB`) is loaded only to spin generic `BoxGeometry` cubes in a blocking 3-second loader instead of showcasing real concrete/volcanic block models.

## Scope & Source Boundary (`NOT ACCESSIBLE`)
No server-side backend repository, database, or hosting control panel was exposed by `https://dahlawi.sa/`; private server config (if any) is `NOT ACCESSIBLE` from public URL analysis and is cleanly replaced by our new Next.js + SQLite backend.
