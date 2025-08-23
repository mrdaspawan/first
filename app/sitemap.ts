import { getArticles } from '@/lib/data';
import { MetadataRoute } from 'next';

// Replace with your actual domain
const URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticles();

  const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

  const articleEntries: MetadataRoute.Sitemap = articles.map(({ guid, isoDate, gemini }) => ({
    url: `${URL}/article/${guid || slugify(gemini.headline)}`,
    lastModified: isoDate ? new Date(isoDate) : new Date(),
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  return [
    {
      url: URL,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 1,
    },
    {
      url: `${URL}/saved`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.5,
    },
    ...articleEntries,
  ];
}
