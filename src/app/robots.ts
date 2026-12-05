import type { MetadataRoute } from 'next';

export default function Robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
    ],
    sitemap: 'https://dahlawi.sa/sitemap.xml',
  };
}
