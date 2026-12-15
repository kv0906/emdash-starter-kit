# Design system

How the starter looks and moves, and what to change for a client. The source of truth is `src/styles/global.css` (one stylesheet, commented section by section) and the components in `src/components`. This file is the map.

## Principles

1. Content decides layout. Editors pick a layout by what they type (an image, a quote, an H3, a numbered list), not by choosing a component. Any text an editor can type must fit: check with the dev data toggle (`?data=worst|empty|one`).
2. Nothing typed is ever hidden. The content-conservation test (`verify/content-conservation`) fails when a template drops a word.
3. Motion is an enhancement. The page is complete without JavaScript and with reduced motion.
4. Nothing shifts after first paint: fallback fonts are metric-matched, images and widgets reserve their space.
5. Client-specific values live in tokens and `site.config.mjs`, never inside a component.

## Tokens

Declared on `:root` at the top of `src/styles/global.css`. Rebranding starts and mostly ends here.

| Token | Default | Use |
| --- | --- | --- |
| `--color-bg` | `#f7f5f0` | Page background. Keep `themeColor` in `site.config.mjs` equal to it |
| `--color-surface` | `#ffffff` | Cards, inputs |
| `--color-text` | `#1c2026` | Body text, ink borders |
| `--color-muted` | `#5a606b` | Secondary text |
| `--color-line` | `#e2dfd7` | Hairlines, card borders |
| `--color-accent` | `#2d4a7c` | Buttons, links, accent band, focus ring |
| `--color-accent-2` | `#a8502a` | Eyebrows, second tint |
| `--color-accent-3` | `#b08a3e` | Third profile tint |
| `--color-accent-contrast` | `#ffffff` | Text on accent buttons |
| `--color-on-accent` | `#f7f5f0` | Text on the accent band |
| `--color-highlight` | `#e6c27a` | Highlighter, hand-drawn underline |
| `--color-paper` | `#fffaf0` | Paper notes, the last timeline card |
| `--radius` | `10px` | Cards, inputs, images |
| `--measure` | `46em` | Maximum line length of body text |
| `--space-1` … `--space-5` | `0.5rem` … `4rem` | Spacing scale |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Every entrance and transition |

Rules:
- Derive tints with `color-mix()` from the tokens; do not add hex values in component rules.
- Text on `--color-bg`, `--color-surface` and `--color-accent` stays at WCAG AA (4.5:1). Recheck after changing a colour.
- The hero art, `og-default.jpg`, `promo.svg` and `favicon.svg` carry their own colours: redraw or recolour them with the tokens.

## Typography

- Two faces, set in `site.config.mjs › fonts` and loaded with Astro's font API: `--font-display` (H1, H2, weight 500) and `--font-body` (everything else, 400/500/600). Defaults are Newsreader and Be Vietnam Pro, which cover Latin and Vietnamese.
- H1 `clamp(1.9rem, 6vw, 3rem)`, H2 `clamp(1.4rem, 4vw, 1.9rem)`, body line-height 1.65. Headings wrap balanced; paragraphs avoid a lone last word.
- Line length is `--measure`, in `em` rather than `ch`, so the column does not change width when the web font arrives.
- Fallback faces: the `@font-face` blocks at the top of the stylesheet scale Arial, Times New Roman, Roboto and Noto Serif to the web fonts' width and line height (`size-adjust`, `ascent-override`, `descent-override`), measured on real page text. When you change a family or weight, either measure again (width of the same text in the web font ÷ in the system font) and rename the faces in the stylesheet and in `fonts.*.fallbacks`, or delete the blocks and set `optimizedFallbacks: true` in `astro.config.mjs`. Do not keep the old numbers under a new font.
- Add the client's script to `fonts.*.subsets`.

## Layout and breakpoints

Mobile first. `.container` centres content and respects notch safe areas.

| Width | Change |
| --- | --- |
| 640px | Card grids go to two columns |
| 700–720px | Text + image sections sit side by side |
| 900px | Desktop layouts: roots diagram fans out, large profile cards, timeline with a sticky chapter column |
| 1024px | Horizontal menu replaces the menu button |

Hover effects are wrapped in `@media (hover: hover) and (pointer: fine)` so a tap never leaves an element stuck in its hover state. Tap targets are at least 44px.

## Components

| File | Role |
| --- | --- |
| `src/layouts/Base.astro` | Document head, SEO, fonts, header and menu, footer, cookie banner, the reveal observer |
| `src/components/EditablePage.astro` | Renders one `pages` entry: hero or intro, body split into sections at each H2, then the page's ordered sections |
| `src/components/PageSection.astro` | The reorderable section blocks: `feature`, `quote`, `action`, `team`, `services`, `stories`, `pillars`, `promo`, `explore`, `latest` |
| `src/components/PageIntro.astro` | Page header for routes that are not a CMS page (blog listing, 404): eyebrow, title, lead |
| `src/components/Pillars.astro` | Icon columns with animated line icons (replace the SVGs per client, or upload images) |
| `src/components/RootsDiagram.astro` | A bulleted list on the accent band drawn as a sprout with labelled roots |
| `src/components/RootDivider.astro` | Self-drawing section divider |
| `src/components/LatestPosts.astro`, `PostCards.astro` | Post lists on the home page and the blog |
| `src/components/DataToggle.astro` | Dev-only stress-data switch |
| `src/routes/*` | Blog, post, contact (and quiz when enabled), mounted at the paths in `site.config.mjs › routes` |

Content-driven variants inside a page body (`EditablePage.astro`):

| The editor types | It renders as |
| --- | --- |
| H2 | A new section |
| An image in a section | Text and image side by side, alternating sides |
| A Quote | Full-width accent band; bold words get a hand-drawn underline |
| A bulleted list on the accent band | Roots diagram (first item above ground) |
| A bulleted list beside an image, home page | Paper notes the visitor can tick |
| A bulleted list where every line has `→` | "old → new" rows |
| H3 | A card (services, FAQ) |
| A numbered list | Numbered steps joined by a line |
| Template Team: H3 `Name · Role` | Profile card; the image under the H3 is the portrait, initials show when it is missing |
| Template Timeline: H3 | A milestone on the scroll-filled track |
| Template Layered hero | The parallax hero |

Conventions:
- Templates hold no visible text. Copy comes from EmDash; interface text from `site.config.mjs › ui`. `pnpm check` enforces it.
- CMS images render through EmDash's `<Image>`, never a bare `<img>`.
- Internal links come from `src/utils/links.ts`; editor-typed URLs pass through `sanitizeHref`.
- Every query sets its cache hint so the CDN purges when the entry changes.

## Hero

The Layered hero stacks, back to front: scene → headline and lead → subject → button → foreground. Scene and subject share one size and one parallax speed, so the subject always stands on the ground line while the copy slides behind it.

Default art is in `src/assets/hero/`; editors can override each layer per page (fields `scene`, `subject`, `foreground`). To draw a client's set, keep these coordinates:

| Layer | Files | Size | Constraint |
| --- | --- | --- | --- |
| Scene | `scene.webp`, `scene-1200.webp` | 2400×1351, 1200×675 | Ground line at 66.6% of the height; the top edge fades to `--color-bg` |
| Subject | `subject.webp`, `subject-400.webp` | 820×1093, 400×533 | Transparent; 21% of the scene width; ground at 53% of its height |
| Foreground | `foreground.webp`, `foreground-720.webp` | 1600×529, 720×238 | Transparent; sits along the bottom edge |

## Motion

All motion uses `--ease-out`. Reveals take 0.6s, drawn strokes 1.4s; hover and press feedback is shorter.

| Effect | How to use it | Where it lives |
| --- | --- | --- |
| Scroll reveal | Add class `reveal` (or `data-reveal`): fades up 16px once, when 10% inside the viewport | Observer in `Base.astro`; `.js .reveal` in the stylesheet |
| Self-drawing strokes | Add class `draw` to an element containing SVG `path`/`circle`/`ellipse` with `pathLength="1"`, plus `data-reveal` | `.draw` rules; `RootDivider`, `Pillars` |
| Icon loops | `.is-playing` on a pillar icon replays its keyframes; hover replays | `Pillars.astro` |
| Hero entrance | Copy, subject and button enter in sequence on load | "Hero entrance" in the stylesheet |
| Parallax | Inside `[data-hero]`, `data-depth="0.3"` moves slower than the page, negative values faster; `data-fade` fades the element out by 55% of the hero | Script in `EditablePage.astro` |
| Ambient | Backdrop drift, rising motes, the drifting line pattern on the accent band | Stylesheet keyframes |
| Timeline | `[data-timeline]`: the track fills with scroll (`--fill`); a milestone turns on when its top reaches 62% of the viewport | Script in `EditablePage.astro` |
| Quote | Words on the accent band darken one by one with scroll (`--p`), the underline follows | Script in `EditablePage.astro` |
| Paper notes | Notes drop, tilt and settle; ticking one sweeps a highlighter over the follow-up link | Stylesheet |
| Header | Transparent over the hero, solid after 8px of scroll (`.is-scrolled`) | `Base.astro` |
| Press and hover | Buttons lift on hover and sink on press; links dim on tap | "Hover and press feedback" |

Rules for adding or changing motion:
- Animate `transform` and `opacity` only. Scroll handlers are passive and write CSS variables inside `requestAnimationFrame`.
- Hidden-until-revealed states are scoped to `.js` (set in `<head>`). If the motion script has not finished within 3 seconds the class is removed, so content never stays hidden.
- `prefers-reduced-motion: reduce`: reveals and strokes show at once, parallax and ambient loops stop, the timeline shows all content and only the dots follow scroll. A new effect needs the same path; `pnpm check` fails if the reduced-motion queries are removed.
- An animation must not move layout: reserve the final size.

## Accessibility

- One H1 per page; sections are H2, cards H3.
- Visible focus ring in the accent colour on every interactive element.
- The menu button exposes `aria-expanded` and a label that changes with state; Esc closes the menu and returns focus.
- Decorative art is `aria-hidden` with empty `alt`; content images take their alt text from the media library.
- An invalid form field is outlined once the visitor leaves it (`:user-invalid`); the browser shows its message and focuses the field on submit. Sending, success and server errors are announced in the form's status region.
- Colour is never the only signal.

## Checking a design change

```sh
pnpm dev      # look at 375px and 1280px, each data-toggle mode, and with reduced motion
pnpm check
```
