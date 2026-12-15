#!/bin/bash
# Proves the content-conservation check can fail: applies each known break to EditablePage.astro,
# expects the check to fail, then restores the file byte for byte. Usage: verify/content-conservation/mutants.sh
set -u
cd "$(dirname "$0")/../.."
F=src/components/EditablePage.astro
BAK=$(mktemp); cp "$F" "$BAK"; trap 'cp "$BAK" "$F"; rm -f "$BAK"' EXIT
ok=0
mutate() { # <name> <sed expression>
	cp "$BAK" "$F"; sed -i "$2" "$F"
	if cmp -s "$F" "$BAK"; then echo "STALE  $1 (sed matched nothing; update mutants.sh)"; ok=1; return; fi
	if pnpm exec vitest run --config verify/content-conservation/vitest.config.ts -t "structure|paper notes" >/dev/null 2>&1; then
		echo "MISSED $1"; ok=1
	else echo "caught $1"; fi
}
mutate "profile bio drops its first paragraph" 's/bio: card.slice(1)/bio: card.slice(2)/'
mutate "section image also stays in the text column" 's/\t\tif (b === image) continue;/\t\t\/\/ removed/'
mutate "\"old →\" line with empty new side hides the old text" 's|<s class="shift-old">{from}</s>|<s class="shift-old">{to \&\& from}</s>|'
mutate "section intro text not rendered" '0,/<PortableText value={s.intro} \/>/{//!b};0,/<PortableText value={s.intro} \/>/s//<!-- removed -->/'
mutate "text after the paper notes not rendered" 's|<PortableText value={s.after} />|<!-- removed -->|'
mutate "roots diagram drops the above-ground item" 's|{s.roots \&\& <RootsDiagram items={s.roots} />}|{s.roots \&\& <RootsDiagram items={["", ...s.roots.slice(1)]} />}|'
cp "$BAK" "$F"; cmp -s "$F" "$BAK" && echo "restored $F"
exit $ok
