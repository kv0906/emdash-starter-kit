#!/bin/bash
# Proves each rule in check-rules.mjs fails on the mistake it guards, then restores every file byte for byte.
set -u
cd "$(dirname "$0")/.."
ok=0
# Mutations follow the client's configuration, so they still apply after routes and locale are translated.
blog=$(node -e 'import("./site.config.mjs").then((m) => console.log(m.default.routes.blog))')
mutate() { # <name> <file> <sed expression>
	local bak; bak=$(mktemp); cp "$2" "$bak"; sed -i "$3" "$2"
	if cmp -s "$2" "$bak"; then echo "STALE  $1"; ok=1
	elif node scripts/check-rules.mjs >/dev/null 2>&1; then echo "MISSED $1"; ok=1
	else echo "caught $1"; fi
	cp "$bak" "$2"; rm -f "$bak"
}
mutate "static output"            astro.config.mjs                 's/output: "server"/output: "static"/'
mutate "getStaticPaths in a page" 'src/pages/[slug].astro'         '1a export function getStaticPaths() { return []; }'
mutate "getStaticPaths in a route" src/routes/contact.astro        '1a export function getStaticPaths() { return []; }'
mutate "live.config.ts edited"    src/live.config.ts               '$a // edit'
mutate "bare getSiteSettings"     'src/routes/blog/[slug].astro'   's/getSiteSettingsWithCacheHint()/getSiteSettings()/'
mutate "query without cache hint" src/routes/contact.astro         's/Astro.cache.set(cacheHint)/void cacheHint/'
mutate "plural taxonomy name"     'src/routes/blog/[slug].astro'   's/data.terms?.category/data.terms?.categories/'
mutate "CMS image as <img>"       src/pages/404.astro              '$a <img src={page.data.cover.src} />'
mutate "banned phrase in copy"    site.config.mjs                  's/@type {string\[\]} \*\/ (\[\])/@type {string[]} *\/ (["placeholder tagline"])/'
mutate "hard-coded page copy"     src/pages/404.astro              '$a <p>Our latest posts</p>'
mutate "hard-coded copy in a conditional" src/pages/404.astro      '$a {page \&\& <p>Our latest posts</p>}'
mutate "hard-coded aria-label"    src/pages/404.astro              '$a <nav aria-label="Main navigation"></nav>'
mutate "hard-coded route link"    src/components/LatestPosts.astro "s|paths.blog|\"/$blog\"|"
mutate "domain outside site.config" astro.config.mjs               's|site: site.url|site: "https://mutant.example"|'
mutate "seed locale differs"      seed/seed.json                   's/"defaultLocale": "[^"]*"/"defaultLocale": "zz"/'
mutate "fixed page missing from seed" site.config.mjs              's/privacy: "[^"]*"/privacy: "mutant-missing-page"/'
mutate "reduced motion removed"   src/styles/global.css            's/prefers-reduced-motion: reduce/prefers-reduced-motion: no-preference/'
mutate "seed links to a renamed route" site.config.mjs              's/blog: "[^"]*"/blog: "mutant-route"/'
exit $ok
