#!/usr/bin/env bash
# Deployment checker: verifies HTTP status codes on the live site, as a judge would.
# Tooling only (not part of the entry). Spec: docs/08-TESTING.md §4.
# Usage: bash tools/check-404.sh https://<site>   (or set SITE_URL)
set -uo pipefail

BASE="${1:-${SITE_URL:-}}"
BASE="${BASE%/}"
if [ -z "$BASE" ]; then
  echo "usage: bash tools/check-404.sh https://<site>   (or export SITE_URL)"; exit 2
fi

# path|expected status
CASES=(
  "/|200"
  "/pricing|200"
  "/about/team|200"
  "/sitemap|200"
  "/this-does-not-exist|404"
  "/prcing|404"
  "/deep/nested/path/nope|404"
  "/404|404"
  "/404.html|404"
  "/assets/nope.png|404"
  "/api/nope|404"
  "/api/jar|200"
  "/%F0%9F%99%82|404"
)

fail=0
printf '%-30s %-9s %-6s %-6s %s\n' "PATH" "EXPECTED" "PLAIN" "NAV" "RESULT"
for c in "${CASES[@]}"; do
  path="${c%|*}"; want="${c##*|}"
  plain="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$BASE$path")"
  nav="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 -H 'Sec-Fetch-Mode: navigate' -H 'Accept: text/html' "$BASE$path")"
  if [ "$plain" = "$want" ] && [ "$nav" = "$want" ]; then res="ok"; else res="FAIL"; fail=1; fi
  printf '%-30s %-9s %-6s %-6s %s\n' "$path" "$want" "$plain" "$nav" "$res"
done

# The 404 body must be the office, not an empty response.
# Read the whole body first: with a streamed (chunked) body, "grep -q" closing the pipe early would
# make curl fail and pipefail report a false FAIL.
body="$(curl -s --max-time 15 "$BASE/this-does-not-exist")"
case "$body" in *"Bureau of Lost Pages"*) found=1 ;; *) found=0 ;; esac  # no pipe: grep -q + pipefail fails on large bodies (SIGPIPE)
if [ "$found" = 1 ]; then
  echo "404 body contains the office page: ok"
else
  echo "404 body is NOT the office page: FAIL"; fail=1
fi

[ "$fail" -eq 0 ] && echo "ALL CHECKS PASSED" || echo "SOME CHECKS FAILED"
exit "$fail"
