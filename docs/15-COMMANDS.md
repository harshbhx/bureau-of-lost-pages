# 15-COMMANDS.md — command cheat sheet

Exact commands, so nobody has to look them up mid-build. `<db>` = `bolp-shelf`, `<repo>` = `<owner>/bureau-of-lost-pages`, `<url>` = the live URL.

---

## 1. Preflight (before kickoff)

```bash
bash tools/preflight.sh          # checks node, npm, wrangler, gh, jq, git identity, signing
npx wrangler whoami
gh auth status
```

## 2. Git identity and signing (once per laptop)

```bash
git config --global user.name  "Harsh Bhanushali"
git config --global user.email "bhanushaliharsh434@gmail.com"
# SSH signing (key must be added on GitHub as a *Signing key*)
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
git log --show-signature -1      # check
```

## 3. Issue → branch → PR → merge (every change)

```bash
gh issue list --repo <repo> --label P0
gh issue develop <n> --repo <repo> --name T20-guesser --checkout   # linked branch
# … work, then commit logically:
git add -p && git commit -m "feat(guesser): score candidates with Damerau-Levenshtein"
git push -u origin HEAD
gh pr create --fill --body "Closes #<n>"
gh pr merge --squash --delete-branch          # GitHub signs the squash commit → Verified
git switch main && git pull --ff-only
gh pr list --state open                        # must be empty before you sleep and at the end
```

Never use `--rebase` merges (they drop signatures).

## 4. Local dev

```bash
npm run build-pages      # ledger → public/*.html, sitemap, inline ledger in 404.html
npx wrangler dev         # http://localhost:8787
npx wrangler dev --remote   # only if you need the real D1; uses real data
```

## 5. Deploy and verify

```bash
npx wrangler deploy
npm run check-404 -- <url>
curl -s -o /dev/null -w "%{http_code}\n" <url>/nope                                  # expect 404
curl -s -o /dev/null -w "%{http_code}\n" -H "Sec-Fetch-Mode: navigate" <url>/nope    # expect 404
curl -s -o /dev/null -w "%{http_code}\n" <url>/404                                   # expect 404 (see 14 §B.8)
curl -s <url>/nope | grep -c "Bureau of Lost Pages"                                  # expect ≥ 1 (body is the office)
npx wrangler deployments list
npx wrangler rollback            # emergency: back to the previous deployment
```

## 6. D1

```bash
npx wrangler d1 create bolp-shelf                       # before kickoff (infrastructure)
npx wrangler d1 info bolp-shelf
npx wrangler d1 migrations create bolp-shelf init       # → migrations/0001_init.sql
npx wrangler d1 migrations apply bolp-shelf --local
npx wrangler d1 migrations apply bolp-shelf --remote
npx wrangler d1 execute bolp-shelf --remote --command "SELECT path, count FROM parcels ORDER BY last_seen DESC LIMIT 10"
npx wrangler d1 execute bolp-shelf --remote --command "UPDATE notes SET hidden=1 WHERE id=<id>"   # moderation
```

Always type `--local` or `--remote` explicitly (the default is local).

## 7. Kill switches

```bash
# Make the jar and noticeboard read-only (abuse): set the var and redeploy
# wrangler.toml → [vars] SHELF_READONLY = "true"
npx wrangler deploy
```

## 8. Tests and quality

```bash
npm test                                         # node --test test/
npx lighthouse <url>/nope --preset=desktop --only-categories=performance,accessibility,best-practices --view
npx lighthouse <url>/nope --form-factor=mobile --screenEmulation.mobile --view
```

(Or use Chrome DevTools → Lighthouse.)

## 9. Tail logs while judges test

```bash
npx wrangler tail --format pretty
```

## 10. Submission-day freeze

```bash
git tag submission-final && git push origin submission-final     # at 16:30, before submitting
gh pr list --state open                                           # must be empty
gh issue list --state open                                        # label leftovers post-hackathon
```

After 17:17 IST Monday: **no commits, pushes, merges or tag changes.**
