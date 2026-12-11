import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-11T00:00:00Z');
  return [
    {
      url: 'https://fons.zedf.co.uk/',
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: 'https://fons.zedf.co.uk/start',
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ];
}
