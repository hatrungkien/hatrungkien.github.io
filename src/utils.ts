import type { Lang } from './i18n';

const LOCALE: Record<Lang, string> = { vi: 'vi-VN', en: 'en-GB' };

export function formatDate(d: Date, lang: Lang = 'vi'): string {
  return d.toLocaleDateString(LOCALE[lang], { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
}

/** Phút đọc ước tính (~220 từ/phút, không tính khối code). */
export function readingTime(text: string, _lang: Lang = 'vi'): number {
  const prose = text.replace(/```[\s\S]*?```/g, ' ');
  const words = prose.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}
