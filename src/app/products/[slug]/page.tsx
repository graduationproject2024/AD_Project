import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PRODUCT_FAMILIES, getProductBySlug } from '@/data/products';
import { ProductDetailClient } from '@/components/ProductDetailClient';

export function generateStaticParams() {
  return PRODUCT_FAMILIES.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const family = getProductBySlug(slug);
  if (!family) return { title: 'Product Not Found' };
  return {
    title: `${family.nameAr} | ${family.nameEn}`,
    description: family.descriptionAr,
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const family = getProductBySlug(slug);
  if (!family) notFound();
  return <ProductDetailClient family={family} />;
}
