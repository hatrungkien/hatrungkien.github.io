// Ngôn ngữ đọc bài viết. Bản gốc (vi) nằm ở src/content/posts/<slug>.md,
// bản dịch ở src/content/translations/<lang>/<slug>.md (cùng slug).
export const LANGS = ['vi', 'en', 'zh'] as const;
export type Lang = (typeof LANGS)[number];
export const TRANSLATED: Exclude<Lang, 'vi'>[] = ['en', 'zh'];

export const LANG_LABEL: Record<Lang, string> = { vi: 'Tiếng Việt', en: 'English', zh: '中文' };
export const LANG_SHORT: Record<Lang, string> = { vi: 'VI', en: 'EN', zh: '中文' };
export const HTML_LANG: Record<Lang, string> = { vi: 'vi', en: 'en', zh: 'zh-CN' };

export const UI: Record<Lang, { back: string; minRead: (n: number) => string; readIn: string; missing: string }> = {
  vi: { back: '← newfeed', minRead: (n) => `${n} phút đọc`, readIn: 'Đọc bằng', missing: 'Chưa có bản dịch' },
  en: { back: '← newfeed', minRead: (n) => `${n} min read`, readIn: 'Read in', missing: 'Translation not available yet' },
  zh: { back: '← 文章列表', minRead: (n) => `阅读约 ${n} 分钟`, readIn: '阅读语言', missing: '暂无译文' },
};

export function postUrl(lang: Lang, slug: string): string {
  return lang === 'vi' ? `/posts/${slug}/` : `/${lang}/posts/${slug}/`;
}
