#!/usr/bin/env bash
# Preflight: checks that this laptop is ready for the 404 Hackathon build.
# Tool setup only; nothing here ships in the entry. Run: bash tools/preflight.sh
set -uo pipefail

ok=0; warn=0; fail=0
pass() { printf '  \033[32m✔\033[0m %s\n' "$1"; ok=$((ok+1)); }
note() { printf '  \033[33m!\033[0m %s\n' "$1"; warn=$((warn+1)); }
bad()  { printf '  \033[31m✘\033[0m %s\n' "$1"; fail=$((fail+1)); }

echo "Tools"
if command -v node >/dev/null; then
  major="$(node -p 'process.versions.node.split(".")[0]')"
  [ "$major" -ge 22 ] && pass "node $(node -v)" || bad "node $(node -v) (need ≥ 22.12: Wrangler 4 will not start on older versions)"
else bad "node missing"; fi
command -v npm  >/dev/null && pass "npm $(npm -v)" || bad "npm missing"
command -v git  >/dev/null && pass "$(git --version)" || bad "git missing"
command -v gh   >/dev/null && pass "gh $(gh --version | head -1 | awk '{print $3}')" || bad "gh missing"
command -v jq   >/dev/null && pass "jq $(jq --version)" || bad "jq missing (needed by create-issues.sh)"
command -v curl >/dev/null && pass "curl" || bad "curl missing"
if npx --no-install wrangler --version >/dev/null 2>&1 || command -v wrangler >/dev/null; then
  pass "wrangler $( (wrangler --version 2>/dev/null || npx --no-install wrangler --version) | tail -1)"
else bad "wrangler missing (npm i -g wrangler)"; fi

echo "Accounts"
gh auth status >/dev/null 2>&1 && pass "gh logged in" || bad "gh not logged in (gh auth login)"
if (wrangler whoami 2>/dev/null || npx --no-install wrangler whoami 2>/dev/null) | grep -qi "associated with"; then
  pass "wrangler logged in"
else note "wrangler login not confirmed (run: wrangler whoami)"; fi

echo "Git identity"
name="$(git config --global user.name || true)"; email="$(git config --global user.email || true)"
[ "$name" = "Harsh Bhanushali" ] && pass "user.name = $name" || bad "user.name is '$name' (want Harsh Bhanushali)"
[ "$email" = "bhanushaliharsh434@gmail.com" ] && pass "user.email = $email" || bad "user.email is '$email'"
[ "$(git config --global commit.gpgsign || true)" = "true" ] && pass "commit signing on" || note "commit.gpgsign not true (squash-merges on GitHub are still Verified)"
fmt="$(git config --global gpg.format || true)"; key="$(git config --global user.signingkey || true)"
[ -n "$key" ] && pass "signing key set (${fmt:-gpg})" || note "user.signingkey not set"

echo "Clock"
pass "IST now: $(TZ=Asia/Kolkata date '+%a %d %b %H:%M')  ·  kickoff Sun 29 Nov 17:17  ·  deadline Mon 30 Nov 17:17"

echo
echo "Result: $ok ok, $warn warnings, $fail failures"
[ "$fail" -eq 0 ]
