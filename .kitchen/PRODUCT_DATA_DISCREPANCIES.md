# Product Data Discrepancy Register — `anas-al-dahlawi-factory`

Audit reconciling `ملف تعريفي انس الدهلوي.pdf1.pdf` (pages 10–20), live `dahlawi.sa` CSV (`البلوكات.csv`, 27 rows), high-resolution photography (`drive-download-20261128T175732Z-1-001/`), and factory film script (`C01`).

## 1. Count Reconciliation (`34` Preliminary PDF Entries vs `37` Verified Catalog Variants / `15` Families)

- **Pages 10–13 (Cement)**: `14` table blocks across p.10–13 (`A01` 10/15/20 on p.10 + `25/30` on p.12, `A02` 10/15/20 on p.11, `A03` 20/25 on p.12 + 30 on p.13, `A04` 25/30 on p.13, `A05` 20 on p.13) **`+ 1`** authorized cement plumbing U-block `A06-20` present on `dahlawi.sa` live CSV #11 = **`15` Cement SKUs across `6` families (`A01–A06`)**.
- **Pages 15–20 (Volcanic)**: `19` table blocks across p.15–20 (`B01` 10/15/20 on p.15 + `20` duplicate + `25` on p.17 — note 20 cm appears twice so 20 entries in PDF yield `19` unique variants across `B01` 10/15/20/25, `B02` 10/15, `B08` 20, `B03` 20/25/30, `B04` 20/25/30, `B07` 20/25/30, `B06` 20/25/30) **`+ 3`** verified non-PDF SKUs (`B01-30` in live CSV #16, `B05-20` in studio photo `2A6A9978.JPG` + CSV #17, and new launch `C01-15` in official film brief + WhatsApp studio photos) **`= 22` Volcanic SKUs across `9` families (`B01–B08`, `C01`)**.
- **Combined Total**: `15 + 22 = 37` unique SKUs across `15` families (`100%` traced and backed by unique `.glb` geometry).

## 2. Specific PDF & Source Discrepancies Preserved Without Fabrication

| ID / Page | Source Field | Raw Printed / Source Discrepancy | V2 Resolution & Verification Flag |
| --- | --- | --- | --- |
| `A01-25`, `A01-30` (p.12) | English vs Arabic Heading | Arabic heading & photo clearly show **3-hole hollow** (`ذو الثلاث فتحات`, `Quality: Hollow`), while English caption printed `"Solid Cement block"`. | Classified under `A01` 3-hole family (`VERIFIED_WITH_NOTES` disclosing caption error). |
| `A02-10` (p.11) | `Dry Density` | Table printed typo **`IDKg/m3`**; sibling `A02-15` & `A02-20` on same page print `1000 Kg/m3`. Wait: also `Quality: Hollow` printed in error below solid photos! | Preserved `1000 kg/m³` with `VERIFIED_WITH_NOTES`; geometry strictly solid per photo & heading (`المصمت`). |
| `A03-20` (p.12) | `U-Value` | Printed **`085 w/mk`** missing decimal point (between `1.38` and `0.73`/`0.65`). | Normalized display `0.85 W/m·K` with explicit note citing original p.12 string (`VERIFIED_WITH_NOTES`). |
| `A04-25` (p.13) | `Face Size` | Printed **`225*200*400 mm`** in table while Arabic heading & `SizB` specify `25*20*40 cm`. | Geometry uses canonical `250×200×400 mm` with `VERIFIED_WITH_NOTES` noting table typo. |
| `A04-30` (p.13) | Entire left margin clipped | Printed `00*200*400`, `200 Kg/m`, `.5 Mpa`, `.45 m2.K/W`, `.55 W/m·K`, `Hours`, `5.5 Kg`, `.65 W/m·K` (left digit clipped by layout border). | Marked `CLIENT_CONFIRMATION_REQUIRED`; do not fabricate uncertain clipped digits cleanly beyond heading `30×20×40`. |
| `A03`, `A04`, `B03`, `B04`, `B07` | Missing `Dry Density` | Tables literally print placeholder text `"Dry Density"` instead of numeric value. | Displayed `null` / `"قيد التأكيد من المصنع"` (`Pending factory confirmation`). |
| `B01-20` (p.15 vs p.17) | Duplicate card | p.15 lists `8 Kg / 8%` absorption; p.17 lists `9 Kg / 9%` absorption (`6Map` typo). | Single canonical `B01-20` entry disclosing `p.15` vs `p.17` variance (`VERIFIED_WITH_NOTES`). |
| `B08-20` (p.16) | `Size` heading vs table | Red heading reads `20*20*20 cm`, while spec table prints `200*200*400 mm` matching studio photo proportions (`2A6A9953.JPG`). | Uses `20×20×40 cm` with `VERIFIED_WITH_NOTES`. |
| `p.10–20` | Thermal Unit Naming | Most sheets label row `U-Value` while printing `w/mk` (thermal conductivity unit `λ`), whereas p.12/p.13 distinguish `Thermal Resistance (R)`, `Thermal Conductivity (λ)`, and `U-Value`. | Disclosed transparently on product spec tables & documented in `THERMAL_FEATURE_DECISION.md`. |
| `A06-20`, `B01-30`, `B05-20`, `C01-15` | Not in PDF spec tables | Authorized via live CSV / studio photos / official launch film script (`C01`), lacking lab tables in p.10–20. | Marked `CLIENT_CONFIRMATION_REQUIRED` with `null` lab metrics (dimensions & visual geometry verified). |
| `p.1` vs `p.30` & `dahlawi.sa` | Address & Email | Cover p.1 English reads `STREETNO 87` (`Arabic شارع رقم 87` on p.1, `F005` notes historical `78` vs `87` variance); Emails: `anasfactory.d@gmail.com` (p.1), `Dahlawianas@gmail.com` (p.30), `Info@Dahlawi.sa` (live website). | Primary website email `Info@Dahlawi.sa` + documented profile emails (`anasfactory.d@gmail.com`, `Dahlawianas@gmail.com`) listed transparently on `/contact`. |

