import { getCollection } from 'astro:content';
import { day, publishedListing, SECTIONS, seriesListing } from '../lib/posts';

export async function GET() {
  const items: Array<{
    title: string;
    url: string;
    section: string;
    date?: string;
    tags?: string[];
    desc?: string;
  }> = [];

  for (const section of SECTIONS) {
    for (const { post: p, href } of await publishedListing(section)) {
      items.push({
        title: p.data.title,
        url: href,
        section,
        date: day(p.data.created),
        tags: [...p.data.categories, ...(p.data.tags ?? [])],
        desc: p.data.description,
      });
    }
  }

  for (const album of await seriesListing()) {
    for (const { chapter, href } of album.localizedChapters) {
      items.push({
        title: chapter.data.title,
        url: href,
        section: 'series',
        date: chapter.data.created ? day(chapter.data.created) : undefined,
        tags: chapter.data.tags,
        desc: chapter.data.description,
      });
    }
  }

  const trips = await getCollection('trips');
  for (const t of trips) {
    items.push({
      title: t.data.properties.title,
      url: `/travel/${t.data.properties.slug}/`,
      section: 'travel',
      desc: t.data.properties.summary,
    });
  }

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
