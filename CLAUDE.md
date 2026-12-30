# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal blog of Ha Trung Kien (embedded software engineer), built with Astro 7 as a fully static site and served at https://hatrungkien.github.io. There is no UI framework: pages are `.astro` files with scoped `<style>` and vanilla TypeScript in `<script>` tags. Site content is written in Vietnamese; the CV text in About me is in English.

## Commands

```bash
npm install
npm run dev       # dev server at http://localhost:4321
npm run build     # static build to dist/
npm run preview   # serve dist/
```

There is no test suite and no linter. `npm run build` is the check: it validates post frontmatter against the content schema and validates the mind map data (see below). `npx astro check` needs `@astrojs/check` and `typescript`, which are not installed.

Deploy: every push to `main` runs `.github/workflows/deploy.yml` (npm ci → build → GitHub Pages). The repo must stay public for Pages to work on a free plan.

## Architecture

The site has four tabs, all rendered through `src/layouts/Base.astro`. The `active` prop highlights the current tab. The header and footer always use `.container.wide` (1280px) so they don't shift when switching tabs; `html { scrollbar-gutter: stable }` in `global.css` serves the same purpose. Keep both when editing the layout.

| Tab | Page | Data source |
|---|---|---|
| Newsfeed | `src/pages/index.astro` (list + client-side tag filter), `src/pages/posts/[...slug].astro` | `src/content/posts/*.md` via the content collection in `src/content.config.ts` |
| About me | `src/pages/about.astro` | `src/config.ts` (`PROFILE`, `LINKS`; an empty link is hidden; `PROFILE.avatar` points into `public/`, and if the file is missing the page falls back to the "HK" initials) and `src/data/resume.ts` (experience, skills, education) |
| My brain | `src/pages/brain.astro` + `src/components/MindMap.astro` | `src/data/brain/*.ts` |
| Ideas | `src/pages/ideas.astro` (app-style icon grid linking to projects in progress: games, tools, demos; an empty list shows a placeholder) | `src/data/projects.ts` (`PROJECT_GROUPS`: titled groups in display order, each with `projects`: name, href, optional `icon` image in `public/`, else `emoji` on a `color` gradient) |

Projects hosted on this site are standalone static apps copied into `public/<slug>/` (for example `public/thap-990/`, a TOEIC vocabulary game exported from a claude.ai artifact; it loads `words.json` and `pics.json` with `fetch`, so it must be served over HTTP, not opened as a file). Its shared leaderboard (`#xep-hang`) needs a claude.ai account, so the hosted copy hides that nav link with CSS in `index.html`. To update the game, copy the artifact's files over `public/thap-990/` and reapply the small `index.html` edits: `claude:search` meta → `description`, drop `<claude-share>`, add the ← link to `/ideas/`, the favicon and the leaderboard-hiding rule. They don't use `Base.astro`; Astro copies them to `dist/` as-is. The game saves progress in `localStorage('thap990')` and reads aloud with the browser's `speechSynthesis`; its `window.claude` calls are optional and do nothing outside claude.ai. `public/merry-christmas/` is a three.js particle Christmas card; its optional hand gestures run MediaPipe Hand Landmarker locally from `vendor/` (`@mediapipe/tasks-vision` 0.10.14 files and the float16 `hand_landmarker.task` model, about 17 MB). `public/hoc-thuat-toan/` is a single-file algorithms course (step-by-step animations, Python code, LeetCode exercises) that saves finished lessons in `localStorage('algo-done')`; the hosted copy only swaps the `claude:search` meta for `description` and adds the ← link and favicon. `public/tiem-banh-may/` is a demo bakery website (menu, cart in `localStorage('may-cart')`, placeholder phone/Zalo) with a recipes page `cook-banh-may.html`; `index.html` is a copy of `tiem-banh-may.html` (the recipes page links to that filename), and only the shop page gets the ← link to `/ideas/`.

Ten more pages (`hoc-lam-game`, `co-vua`, `tieng-han`, `kien-truc-phan-mem`, `design-pattern`, `hoc-rattle`, `hoc-hr`, `so-tinh-lai`, `vo-tu-hoc-ai`, `luyen-tap-agent`) are generated: `python3 scripts/host-ideas.py <project-files-dir> [slug ...]` copies them from the owner's "Ideas" project files (artifact sources) and applies every hosting edit (← link, tab icon, no links to private artifacts, no controls that need claude.ai). Never edit those `public/<slug>/` folders by hand: change the source or the script. Progress is stored per page in `localStorage`; all pages share one origin, so a new page's keys must not clash with existing ones. `hoc-lam-game` carries two Godot engine builds (about 64 MB). `vo-tu-hoc-ai` loads Skulpt from jsDelivr to grade Python. The property-price page (scraped listings whose sites forbid redistribution) and the Zephyr page (work-related) are deliberately not hosted; ask the owner before adding them.

### Posts

- Each post's frontmatter needs `title`, `description` and `date`; `tags` and `draft` are optional.
- The slug is the filename, and posts are served at `/posts/<slug>/`.
- Posts link to each other with absolute paths like `/posts/<slug>/`.
- `draft: true` hides a post everywhere.

### Languages

- Posts are written in Vietnamese in `src/content/posts/<slug>.md`. English translations live in `src/content/translations/en/<slug>.md` (the owner decided against Chinese) with the same slug and only `title` and `description` in frontmatter; date, tags and draft come from the Vietnamese original. `src/posts.ts` (`loadPosts`) pairs them and throws if a translation has no original.
- URLs: `/posts/<slug>/` (vi) and `/en/posts/<slug>/`. Both routes render `src/components/PostView.astro`, which shows a VI/EN switcher (a missing translation is greyed out). Every post gets an `/en/` URL; an untranslated one is a redirect to the Vietnamese page, so links between English posts never 404. UI strings and helpers are in `src/i18n.ts`.
- Newsfeed has its own language picker; it swaps card text and links client-side from each card's `data-i18n` JSON and remembers the choice in `localStorage('postLang')`.
- My brain has a VI/EN toggle (`localStorage('brainLang')`). English text lives in `src/data/brain/en/<branch>.ts` as `Record<id, { label, summary, details }>`; `en/index.ts` merges every file with `import.meta.glob`. A node without an entry falls back to Vietnamese. The build throws on an English entry whose id is not in the tree and warns about nodes still missing English.

### Diagrams in posts

- Write diagrams and charts as fenced ```` ```mermaid ```` blocks (flowchart, sequenceDiagram, stateDiagram-v2, xychart-beta, pie, …). Shiki skips them (`excludeLangs` in `astro.config.mjs`), and `src/components/Mermaid.astro` lazy-loads the `mermaid` package and renders them client-side with colors from the current design tokens, re-rendering when theme or style changes. Translate the labels inside diagrams in each translation.
- Inside mermaid labels, quote text containing parentheses, slashes or other punctuation: `A["read() / write()"]`. Avoid `<` and `>` in labels (they are parsed as HTML and vanish) and `;` in sequence-diagram text (it ends the statement). `pie` titles take no quotes (they would be shown literally), and `xychart-beta` x-axis categories must be unique.
- No test suite covers diagrams; after adding some, build, run `npm run preview`, and open the pages to confirm each renders (a failed block shows its source in a monospace box and logs `[mermaid]` to the console).

### Mind map ("My brain")

- `src/data/brain/index.ts` builds the root node from one file per top-level branch (`hardware.ts`, `rtos.ts`, …). The `BrainNode` type lives in `types.ts`.
- `id` must be unique across the whole tree, because it is the deep link `/brain/#<id>`.
- `related` holds other node ids. `posts` holds post slugs; their titles are passed to the component as `postTitles`.
- `details` is a raw HTML string. Inside template literals, escape `<`/`>`/`&` in code samples (`&lt;`, `&amp;`).
- At build time, `brain.astro` walks the tree and **throws** on a duplicate id, an unknown `related` id or an unknown post slug. After renaming or deleting a post, update the `posts:` references.
- `MindMap.astro` serializes the tree to JSON in a `<script type="application/json">` and runs everything on the client:
  - **Layout:** a custom two-sided tidy tree. Top-level branches alternate right/left by index. Node sizes are measured from the DOM, and the edges are an SVG overlay.
  - **Interaction:** pan, zoom and pinch; clicking a node label both selects it and toggles its children (the count button only toggles), then pans so the opened children stay in view; accent-insensitive search; a detail panel; deep links via hash.
  - **Defaults:** only the root is expanded on first load.
- Branch colors come from CSS variables `--b0`…`--b11`, defined for light and dark themes and keyed by the top-level branch index (`data-branch`). Adding a 13th top-level branch requires adding `--b12` in all three theme blocks plus the `[data-branch]` and `.mm-edges .bN` rules.

### Styling and theming

- Design tokens live in `src/styles/global.css`.
- The site defaults to dark + space (owner's choice): `Base.astro` renders `<html data-theme="dark" data-style="space">`, and an inline head script overrides it with the visitor's saved choice. The toggle in `Base.astro` saves the choice in `localStorage`. The `prefers-color-scheme` rules only apply if `data-theme` is removed.
- Every token is defined three times: in `:root`, in the dark media query guarded by `:root:not([data-theme='light'])`, and in `:root[data-theme='dark']`. Keep all three in sync.
- Shiki renders code blocks with a dual theme, switched by the same CSS.
- **Visual style** (`html[data-style]`): basic (no attribute), `vintage` or `space`. It is independent of light/dark, so each style defines a light and a dark token set, using the same three selectors (`:root[data-style='x']`, the dark media query with `:not([data-theme='light'])`, and `[data-theme='dark']`). These blocks sit at the end of `global.css`; their order and specificity depend on coming after the basic blocks.
  - All three styles share one font set, defined once in the base `:root` (`--sans` Lora, `--display` Playfair Display for headings, `--mono` Courier New) and loaded by a Google Fonts `<link>` in `Base.astro`. Styles must not override these. Each style changes the colors and `--bg-image`, which is the body background. Vintage uses an SVG noise paper texture with a vignette. Space uses nebula gradients, and the starfield is drawn in `body::before`/`::after`.
  - The picker in `Base.astro` stores the choice in `localStorage('style')`. An inline head script applies it before paint.

## Content guidelines from the owner

- The owner does not specialize in AI/computer vision. Don't feature AI detection prominently: no headline stats, no AI-focused posts or branches.
- Personal claims must come from the CV data in `src/data/resume.ts` and `src/config.ts`. Don't invent achievements or numbers.
