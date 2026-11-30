import type { Lang } from './i18n';

const LOCALE: Record<Lang, string> = { vi: 'vi-VN', en: 'en-GB', zh: 'zh-CN' };

export function formatDate(d: Date, lang: Lang = 'vi'): string {
  return d.toLocaleDateString(LOCALE[lang], { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
}

/** Phút đọc ước tính. Tiếng Trung đếm theo ký tự (~400 chữ Hán/phút), còn lại đếm theo từ. */
export function readingTime(text: string, lang: Lang = 'vi'): number {
  const prose = text.replace(/```[\s\S]*?```/g, ' ');
  if (lang === 'zh') {
    const han = (prose.match(/[一-鿿]/g) ?? []).length;
    const words = (prose.replace(/[一-鿿]/g, ' ').match(/[A-Za-z0-9]+/g) ?? []).length;
    return Math.max(1, Math.round(han / 400 + words / 220));
  }
  const words = prose.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}
