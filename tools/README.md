# tools/

Planning helpers. Nothing here ships in the entry.

| File | What it does |
|---|---|
| `COMMIT-PLAN.md` | What to commit and when: setup before kickoff, the build per issue, the freeze. |
| `preflight.sh` | Checks node, wrangler, gh, jq, git identity and signing. Run on every laptop before kickoff. |
| `create-issues.sh` | Creates labels (P0/P1/P2, owner:A/B) and one GitHub issue per task from `issues/index.json`. Safe to re-run (skips titles that exist). |
| `issues/T*.md` | Issue bodies, generated from `docs/07-TASKS.md` (refs, acceptance, owner, priority, estimate, definition of done). |
| `issues/index.json` | Issue titles, labels, and body file paths. |

Run once after creating the repo (before kickoff is fine, since issues are plans):

```bash
gh auth status
bash tools/create-issues.sh <owner>/bureau-of-lost-pages
```

If the kickoff brief changes the plan, edit the issues on GitHub directly; don't re-generate.

This folder is planning tooling. You may keep it in the repo under `tools/` or leave it out; it isn't part of the entry's code.
