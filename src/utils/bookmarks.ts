import { getCollection } from 'astro:content';
import slugify from 'slugify';

export interface Tag {
  label: string;
  slug: string;
}

const toSlug = (value: string) => slugify(value, { lower: true, strict: true });

/**
 * Tags that differ only in case or punctuation (`React`, `react`) share a slug, so they share a page.
 */
const uniqueTags = (tags: Tag[]) => [...new Map(tags.map((tag) => [tag.slug, tag])).values()];

export const getBookmarks = async () => {
  const entries = await getCollection('bookmarks');

  return (
    entries
      // Unread first, then newest first: file names start with the date.
      .sort((a, b) => Number(a.data.read) - Number(b.data.read) || b.id.localeCompare(a.id))
      .map(({ slug, data }) => ({
        ...data,
        hostname: new URL(data.url).hostname,
        tags: uniqueTags(data.tags.map((label) => ({ label, slug: toSlug(label) })).filter((tag) => tag.slug)),
        transitionName: `bookmark-${toSlug(slug)}`,
      }))
  );
};

export type Bookmark = Awaited<ReturnType<typeof getBookmarks>>[number];

export const getTags = (bookmarks: Bookmark[]) =>
  uniqueTags(bookmarks.flatMap(({ tags }) => tags)).sort((a, b) => a.slug.localeCompare(b.slug));
