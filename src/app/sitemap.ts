import type { MetadataRoute } from 'next';
import { PRODUCT_FAMILIES } from '@/data/products';

export default function Sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://dahlawi.sa';
  const lastModified = new Date('2026-12-03');

  const staticRoutes = [
    '',
    '/products',
    '/showroom',
    '/compare',
    '/services',
    '/manufacturing',
    '/about',
    '/film',
    '/quote',
    '/contact',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : route === '/showroom' || route === '/products' ? 0.9 : 0.8,
  }));

  const productRoutes = PRODUCT_FAMILIES.map((family) => ({
    url: `${baseUrl}/products/${family.slug}`,
    lastModified,
    changeFrequency: 'monthly' as const,
    priority: 0.85,
  }));

  return [...staticRoutes, ...productRoutes];
}
