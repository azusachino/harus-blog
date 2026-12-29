import { getCollection, type CollectionEntry } from 'astro:content';

type Entry = CollectionEntry<'currently'>;

// Currently entries, most recently updated first.
export async function currentlyEntries(): Promise<Entry[]> {
  const entries: Entry[] = await getCollection('currently');
  return entries.sort((a, b) => b.data.updated.getTime() - a.data.updated.getTime());
}
