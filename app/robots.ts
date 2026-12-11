import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
    ],
    sitemap: 'https://fons.zedf.co.uk/sitemap.xml',
    host: 'https://fons.zedf.co.uk',
  };
}
