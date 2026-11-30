// Bản tiếng Anh của mind map, theo id node. Mỗi nhánh chính một file, giống thư mục cha.
import type { BrainText } from '../types';

const modules = import.meta.glob<{ default: Record<string, BrainText> }>('./*.ts', { eager: true });

export const BRAIN_EN: Record<string, BrainText> = Object.assign(
  {},
  ...Object.entries(modules)
    .filter(([path]) => !path.endsWith('/index.ts'))
    .map(([, m]) => m.default),
);
