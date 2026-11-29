#!/usr/bin/env bash
# Creates labels and one GitHub issue per task in docs/07-TASKS.md.
# Planning only (issues are plans), so it is fine to run before kickoff.
# Usage: bash tools/create-issues.sh <owner/repo>
# Needs: gh (logged in), jq.
set -euo pipefail

REPO="${1:?usage: bash tools/create-issues.sh <owner/repo>}"
cd "$(dirname "$0")/.."

command -v gh >/dev/null || { echo "gh not found"; exit 1; }
command -v jq >/dev/null || { echo "jq not found"; exit 1; }

label() { gh label create "$1" --repo "$REPO" --color "$2" --description "$3" --force >/dev/null; }
label "P0"         "B8322A" "Must ship to be ranked and competitive"
label "P1"         "F2A93B" "Differentiator; ship if P0 gates are met"
label "P2"         "9C8B73" "Stretch"
label "owner:A"    "2F6B4F" "Art & Voice"
label "owner:B"    "3E6B57" "Logic & Infra"
label "owner:A-B"  "6B4A2F" "Both"
label "post-hackathon" "CDBFA8" "Not doing during the 24 hours"

existing="$(gh issue list --repo "$REPO" --state all --limit 200 --json title -q '.[].title')"

jq -c '.[]' tools/issues/index.json | while read -r row; do
  title="$(jq -r '.title' <<<"$row")"
  file="$(jq -r '.file' <<<"$row")"
  labels="$(jq -r '.labels | join(",")' <<<"$row")"
  if grep -Fxq "$title" <<<"$existing"; then
    echo "skip (exists): $title"
    continue
  fi
  gh issue create --repo "$REPO" --title "$title" --body-file "$file" --label "$labels" >/dev/null
  echo "created: $title"
done

echo "Done. Re-running is safe: existing titles are skipped."
