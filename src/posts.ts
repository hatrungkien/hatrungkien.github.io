import { getCollection, type CollectionEntry } from 'astro:content';
import { TRANSLATED, type Lang } from './i18n';

export type Post = CollectionEntry<'posts'>;
export type Translation = CollectionEntry<'translations'>;

/** Bài gốc (đã bỏ draft), mới nhất trước, kèm các bản dịch theo slug. */
export async function loadPosts() {
  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
  const slugs = new Set(posts.map((p) => p.id));
  const tr = new Map<string, Partial<Record<Lang, Translation>>>();
  for (const t of await getCollection('translations')) {
    const [lang, slug] = t.id.split('/') as [Lang, string];
    if (!TRANSLATED.includes(lang as never)) continue;
    if (!slugs.has(slug)) throw new Error(`[translations] ${t.id}: không có bài gốc "${slug}"`);
    tr.set(slug, { ...tr.get(slug), [lang]: t });
  }
  return { posts, translationsOf: (slug: string) => tr.get(slug) ?? {} };
}
