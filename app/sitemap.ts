import { MetadataRoute } from 'next';
import tools from '@/data/tools.json';

export const dynamic = 'force-static';

const DOMAIN = 'https://fabricatetoolbox.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const toolEntries: MetadataRoute.Sitemap = tools.map((tool) => ({
    url: `${DOMAIN}/tools/${tool.slug}/`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [
    {
      url: `${DOMAIN}/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    ...toolEntries,
  ];
}
