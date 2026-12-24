// Ngôn ngữ đọc bài viết. Bản gốc (vi) nằm ở src/content/posts/<slug>.md,
// bản dịch tiếng Anh ở src/content/translations/en/<slug>.md (cùng slug).
export const LANGS = ['vi', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const TRANSLATED: Exclude<Lang, 'vi'>[] = ['en'];

export const LANG_LABEL: Record<Lang, string> = { vi: 'Tiếng Việt', en: 'English' };
export const LANG_SHORT: Record<Lang, string> = { vi: 'VI', en: 'EN' };
export const HTML_LANG: Record<Lang, string> = { vi: 'vi', en: 'en' };

export const UI: Record<Lang, { back: string; minRead: (n: number) => string; readIn: string; missing: string }> = {
  vi: { back: '← newsfeed', minRead: (n) => `${n} phút đọc`, readIn: 'Đọc bằng', missing: 'Chưa có bản dịch' },
  en: { back: '← newsfeed', minRead: (n) => `${n} min read`, readIn: 'Read in', missing: 'Translation not available yet' },
};

export function postUrl(lang: Lang, slug: string): string {
  return lang === 'vi' ? `/posts/${slug}/` : `/${lang}/posts/${slug}/`;
}
