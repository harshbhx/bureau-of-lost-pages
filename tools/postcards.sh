#!/usr/bin/env bash
# Moderation for the postcards (guestbook). Postcards are public only after approval.
# Usage:
#   bash tools/postcards.sh pending            # list postcards waiting for review
#   bash tools/postcards.sh approve 12 15      # make these ids public
#   bash tools/postcards.sh hide 12            # take a postcard down
#   bash tools/postcards.sh public             # list what everyone can see
# Add --local as the last argument to work on the local dev database.
set -euo pipefail
cmd="${1:-pending}"; shift || true
where="--remote"; ids=()
for a in "$@"; do
  if [ "$a" = "--local" ]; then where="--local"
  elif [[ "$a" =~ ^[0-9]+$ ]]; then ids+=("$a")
  else echo "ignoring '$a' (ids must be numbers)"; fi
done
run() { npx wrangler d1 execute bolp-shelf "$where" --command "$1"; }
list="$(IFS=,; echo "${ids[*]:-}")"
case "$cmd" in
  pending) run "SELECT id, lang, text FROM notes WHERE hidden = 0 AND approved = 0 ORDER BY id DESC LIMIT 50" ;;
  public)  run "SELECT id, lang, text FROM notes WHERE hidden = 0 AND approved = 1 ORDER BY id DESC LIMIT 50" ;;
  approve) [ -n "$list" ] || { echo "give at least one id"; exit 2; }; run "UPDATE notes SET approved = 1 WHERE hidden = 0 AND id IN ($list)" ;;
  hide)    [ -n "$list" ] || { echo "give at least one id"; exit 2; }; run "UPDATE notes SET hidden = 1, approved = 0 WHERE id IN ($list)" ;;
  *) echo "usage: bash tools/postcards.sh pending|public|approve <ids>|hide <ids> [--local]"; exit 2 ;;
esac
