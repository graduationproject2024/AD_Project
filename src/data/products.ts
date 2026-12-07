import { CEMENT_FAMILIES } from './products-cement';
import { VOLCANIC_FAMILIES } from './products-volcanic';

export type { MaterialCategory, BlockStructureType, ProductVariant, ProductFamily } from './products-types';

export const PRODUCT_FAMILIES = [...CEMENT_FAMILIES, ...VOLCANIC_FAMILIES];

export function getAllVariants() {
  return PRODUCT_FAMILIES.flatMap((fam) =>
    fam.variants.map((v) => ({ family: fam, variant: v }))
  );
}

export function getProductBySlug(slug: string) {
  return PRODUCT_FAMILIES.find((f) => f.slug === slug);
}

export function getProductById(id: string) {
  return PRODUCT_FAMILIES.find((f) => f.id === id);
}

export function getVariantBySku(sku: string) {
  const normalized = sku.trim().toUpperCase();
  for (const fam of PRODUCT_FAMILIES) {
    const variant = fam.variants.find((item) => item.sku.toUpperCase() === normalized);
    if (variant) return { family: fam, variant };
  }
  return undefined;
}
