# Product Coverage Matrix — Anas Al-Dahlawi Cement & Volcanic Products Factory

Authoritative catalog reconciliation across the 30-page Official Company Profile PDF, live `dahlawi.sa` catalog snapshot, studio product photography (`39` assets in `public/media/products/`), and the Official Factory Launch Film brief (`C01`), alongside parametric glTF 2.0 3D coverage (**15 families / 37 variants**).

> **Data Integrity Policy**: Only directly verified values are published. Discrepancies printed in the original PDF or missing laboratory metrics are preserved transparently without fabrication and flagged as `VERIFIED_WITH_NOTES` or `CLIENT_CONFIRMATION_REQUIRED`.

---

## Summary Totals

- **Product Families**: `15` (`6` Cement `A01–A06`, `8` Volcanic `B01–B08`, `1` Volcanic New Launch `C01`)
- **SKU Variants**: `37` (`15` Cement, `21` Volcanic `B01–B08`, `1` New Launch `C01`)
- **3D `.glb` Coverage**: `37 / 37` (`100%`)
- **Verification Breakdown**: `25` `VERIFIED_PDF` · `7` `VERIFIED_WITH_NOTES` · `5` `CLIENT_CONFIRMATION_REQUIRED`

---

## Complete 37-Variant Verification Matrix

| Family | SKU | Dimensions (`cm`) | Density (`kg/m³`) | Compressive Strength (`MPa`) | Thermal `U-Value` (`W/m·K`) | PDF Source | 3D GLB | Status | Discrepancy / Action Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `A01` | `AD-A01-10` | `10×20×40` | `500` | `7` | `1.38` | p. 10 | `cement-hollow-10x20x40.glb` | `VERIFIED_PDF` | — |
| `A01` | `AD-A01-15` | `15×20×40` | `500` | `6` | `1.38` | p. 10 | `cement-hollow-15x20x40.glb` | `VERIFIED_PDF` | — |
| `A01` | `AD-A01-20` | `20×20×40` | `500` | `5.5` | `1.38` | p. 10 | `cement-hollow-20x20x40.glb` | `VERIFIED_PDF` | — |
| `A01` | `AD-A01-25` | `25×20×40` | `1850` | `5.0` | `1.15` | p. 12 | `cement-hollow-25x20x40.glb` | `VERIFIED_WITH_NOTES` | PDF p.12 English label printed "Solid" while Arabic heading & photo show 3-hole |
| `A01` | `AD-A01-30` | `30×20×40` | `1600` | `5.0` | `1.15` | p. 12 | `cement-hollow-30x20x40.glb` | `VERIFIED_WITH_NOTES` | PDF p.12 English label printed "Solid" while Arabic heading & photo show 3-hole |
| `A02` | `AD-A02-10` | `10×20×40` | `1000` | `12` | `1.20` | p. 11 | `cement-solid-10x20x40.glb` | `VERIFIED_WITH_NOTES` | PDF printed `IDKg/m3` typo; aligned with `1000 kg/m³` solid series |
| `A02` | `AD-A02-15` | `15×20×40` | `1000` | `11` | `1.20` | p. 11 | `cement-solid-15x20x40.glb` | `VERIFIED_PDF` | — |
| `A02` | `AD-A02-20` | `20×20×40` | `1000` | `10` | `1.20` | p. 11 | `cement-solid-20x20x40.glb` | `VERIFIED_PDF` | — |
| `A03` | `AD-A03-20` | `20×20×40` | `500` | `6` | `0.85` | p. 12 | `cement-insulated-white-20x20x40.glb` | `VERIFIED_WITH_NOTES` | PDF printed `085 w/mk` missing decimal point (`0.85 W/m·K`) |
| `A03` | `AD-A03-25` | `25×20×40` | — | `5.0` | `0.73` | p. 12 | `cement-insulated-white-25x20x40.glb` | `VERIFIED_PDF` | Density omitted in PDF table |
| `A03` | `AD-A03-30` | `30×20×40` | — | `5.5` | `0.65` | p. 13 | `cement-insulated-white-30x20x40.glb` | `VERIFIED_PDF` | Density omitted in PDF table |
| `A04` | `AD-A04-25` | `25×20×40` | — | `5.0` | `0.78` | p. 13 | `cement-insulated-jafali-25x20x40.glb` | `VERIFIED_WITH_NOTES` | PDF table printed `225*200*400` while heading specifies `25x20x40` |
| `A04` | `AD-A04-30` | `30×20×40` | `1200` | `5.5` | `0.65` | p. 13 | `cement-insulated-jafali-30x20x40.glb` | `CLIENT_CONFIRMATION_REQUIRED` | Leftmost digits clipped in original PDF p.13 table; confirm lab card |
| `A05` | `AD-A05-20` | `20×20×40` | `1100` | `5.0` | `0.78` | p. 13 | `cement-eight-hole-20x20x40.glb` | `VERIFIED_PDF` | — |
| `A06` | `AD-A06-20` | `20×20×40` | — | — | — | CSV #11 | `cement-u-plumbing-20x20x40.glb` | `CLIENT_CONFIRMATION_REQUIRED` | Present in live `dahlawi.sa` CSV #11; studio cutout generated from cement PBR + lab sheet pending |
| `B01` | `AD-B01-10` | `10×20×40` | `500` | `6.2` | `1.38` | p. 15 | `volcanic-hollow-10x20x40.glb` | `VERIFIED_PDF` | — |
| `B01` | `AD-B01-15` | `15×20×40` | `500` | `6` | `1.38` | p. 15 | `volcanic-hollow-15x20x40.glb` | `VERIFIED_PDF` | — |
| `B01` | `AD-B01-20` | `20×20×40` | `500` | `6` | `1.38` | p. 15/17 | `volcanic-hollow-20x20x40.glb` | `VERIFIED_WITH_NOTES` | PDF p.15 lists `8 kg / 8%` while p.17 lists `9 kg / 9%` |
| `B01` | `AD-B01-25` | `25×20×40` | `500` | `5.8` | `1.38` | p. 17 | `volcanic-hollow-25x20x40.glb` | `VERIFIED_PDF` | — |
| `B01` | `AD-B01-30` | `30×20×40` | — | — | — | CSV #16 | `volcanic-hollow-30x20x40.glb` | `CLIENT_CONFIRMATION_REQUIRED` | Listed in `dahlawi.sa` CSV #16; table metrics absent from PDF |
| `B02` | `AD-B02-10` | `10×20×40` | `1200` | `13` | `1.38` | p. 16 | `volcanic-solid-10x20x40.glb` | `VERIFIED_PDF` | — |
| `B02` | `AD-B02-15` | `15×20×40` | `1200` | `14` | `1.38` | p. 16 | `volcanic-solid-15x20x40.glb` | `VERIFIED_PDF` | — |
| `B03` | `AD-B03-20` | `20×20×40` | — | `4.2` | `0.71` | p. 17 | `volcanic-insulated-white-20x20x40.glb` | `VERIFIED_PDF` | — |
| `B03` | `AD-B03-25` | `25×20×40` | — | `4.6` | `0.76` | p. 18 | `volcanic-insulated-white-25x20x40.glb` | `VERIFIED_PDF` | — |
| `B03` | `AD-B03-30` | `30×20×40` | — | `4.3` | `0.66` | p. 18 | `volcanic-insulated-white-30x20x40.glb` | `VERIFIED_PDF` | — |
| `B04` | `AD-B04-20` | `20×20×40` | — | `4.20` | `0.70` | p. 17 | `volcanic-insulated-jafali-20x20x40.glb` | `VERIFIED_PDF` | — |
| `B04` | `AD-B04-25` | `25×20×40` | — | `4.6` | `0.75` | p. 18 | `volcanic-insulated-jafali-25x20x40.glb` | `VERIFIED_PDF` | — |
| `B04` | `AD-B04-30` | `30×20×40` | — | `5.5` | `0.65` | p. 18 | `volcanic-insulated-jafali-30x20x40.glb` | `VERIFIED_PDF` | — |
| `B05` | `AD-B05-20` | `20×20×40` | — | — | — | Photo + CSV #17 | `volcanic-eight-hole-20x20x40.glb` | `CLIENT_CONFIRMATION_REQUIRED` | Verified via studio photo & live CSV #17; PDF lab table pending |
| `B06` | `AD-B06-20` | `20×20×40` | `500` | `4` | `0.60` | p. 20 | `volcanic-ribbed-blue-20x20x40.glb` | `VERIFIED_PDF` | — |
| `B06` | `AD-B06-25` | `25×20×40` | `500` | `4.2` | `0.57` | p. 20 | `volcanic-ribbed-blue-25x20x40.glb` | `VERIFIED_PDF` | — |
| `B06` | `AD-B06-30` | `30×20×40` | `500` | `4.3` | `0.54` | p. 20 | `volcanic-ribbed-blue-30x20x40.glb` | `VERIFIED_PDF` | — |
| `B07` | `AD-B07-20` | `20×20×40` | `500` | `5.2` | `0.61` | p. 19 | `volcanic-ribbed-white-20x20x40.glb` | `VERIFIED_PDF` | — |
| `B07` | `AD-B07-25` | `25×20×40` | — | `4.6` | `0.58` | p. 19 | `volcanic-ribbed-white-25x20x40.glb` | `VERIFIED_PDF` | — |
| `B07` | `AD-B07-30` | `30×20×40` | — | `4.3` | `0.55` | p. 19 | `volcanic-ribbed-white-30x20x40.glb` | `VERIFIED_PDF` | — |
| `B08` | `AD-B08-20` | `20×20×40` | `500` | `6` | `1.38` | p. 16 | `volcanic-u-plumbing-20x20x40.glb` | `VERIFIED_WITH_NOTES` | PDF heading reads `20*20*20` while spec table specifies `200*200*400 mm` |
| `C01` | `AD-C01-15` | `15×20×40` | — | — | — | Factory Film + Photo | `volcanic-six-hole-15x20x40.glb` | `CLIENT_CONFIRMATION_REQUIRED` | New 6-hole (`3×2`) release verified in factory film brief & factory photo; full lab table pending |
