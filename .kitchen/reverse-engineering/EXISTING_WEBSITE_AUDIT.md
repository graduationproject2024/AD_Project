# Existing Website Audit, Sitemap, Features, Tech Stack & Component Map

## 1. Website Sitemap (`VERIFIED`)
- `/` (`https://dahlawi.sa/`): Single-page layout with sections `#header`, `#topBar`, `.main-slider`, `#productsSection`, `.contact-section`, `.social-section`, `footer.footer`, plus modals `#filterModal` and `#socialModal`.
- External Data Asset: `/البلوكات.csv` (`27` product rows across `بلوك أسمنتي` and `بلوك بركاني`).

## 2. Tech Stack Analysis (`VERIFIED`)
- **Markup/Style**: Inline CSS + `font.ttf` (`CustomFont`), RTL Arabic.
- **Vendor Scripts (REA Analyzed)**:
  - `three.min.js` `r128` (`603,445 B`) — blocking `#loader` `#brickCanvas`
  - `swiper-bundle.min.js` `8.4.5` (`143,707 B`) — hero slider
  - `aos.js` `2.3.4` (`14,690 B`) — scroll animations
  - `all.min.js` FontAwesome `5.15.4` (`1,196,706 B`) — icons

## 3. Existing Features Inventory (`VERIFIED`)
1. **Hero Carousel**: Auto-advancing 6 slides (`slide/5..10.jpg`), fade effect, navigation arrows & pagination dots.
2. **Product Catalog Grid**: Fetches `البلوكات.csv`, shows `6` items initially, `"عرض المزيد"` expands to all `27`.
3. **Filter Modal**: Filter by `التصنيف` (`الكل`, `بلوك أسمنتي`, `بلوك بركاني`) and `المقاس` (`10x20x40 cm` .. `25x30x40 cm`), apply resets displayed count to `min(4, filtered.length)` and `"عرض المزيد"` expands remainder.
4. **Contact & Social**: Displays `Info@Dahlawi.sa` and `المدينة الصناعية بالمدينة المنورة` plus modal/grid links.

## 4. Component Map
- `Loader3D` (`#loader` / `#brickCanvas`) -> Replace with non-blocking instant hero render.
- `StickyHeader` + `TopBar` + `SocialModal` -> Replace with clean responsive RTL/LTR navbar + language switch + quotation basket counter.
- `MainSlider` -> Upgrade to Cinematic Factory Film Hero (`AD_FACTORY_FILM_V3.1_PREVIEW_1080p.mp4` muted aerial segment + poster fallback).
- `ProductsSection` + `FilterModal` -> Upgrade to multi-filter catalog (`/products`) + individual SEO pages (`/products/[slug]`) + interactive 3D Showroom (`/showroom`) + Product Comparison (`/compare`).
- `ContactSection` + `Footer` -> Upgrade with verified phones, emails, MODON St 87 address, Google Maps link, WhatsApp quote handoff, and Quotation Request System (`/quote`).
