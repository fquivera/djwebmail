---
name: git-workflow
description: GitFlow branches and merge strategy for DjWebmail, plus Conventional Commits for commit messages and PR titles, including releases and hotfixes. Use when creating a branch, writing a commit or PR title, opening a PR, or cutting a release or hotfix.
---

# Git Workflow

GitFlow adapted to protected branches and pull requests, with Conventional
Commits. Release and hotfix commands and GitHub protection settings:
`references/release-flow.md`. Commit examples and footers:
`references/commit-examples.md`. CI checks: `github-actions` (on demand).

## Branch model

| Branch | Purpose | Merges into |
|---|---|---|
| `main` | production; every commit is a release tag | — |
| `develop` | integration; always releasable | `main` via release |
| `feature/<slug>`, `fix/<slug>` | functionality and non-urgent fixes | `develop` |
| `chore/*`, `docs/*`, `refactor/*`, `test/*`, `perf/*`, `build/*`, `ci/*` | maintenance | `develop` |
| `release/<x.y.z>` | version bump, changelog, stabilization | `main` and `develop` |
| `hotfix/<x.y.z>` | production emergency | `main` and `develop` |

- `main` and `develop` are protected. No direct pushes.
- Feature and maintenance branches start from `develop` and PR into `develop`.
- `release/*` starts from `develop`, because the released content lives there,
  and PRs into `main`. `hotfix/*` starts from `main` and PRs into `main`.
  Both are back-merged into `develop` afterwards.
- Naming: lowercase kebab-case, ASCII, no spaces, issue number when one exists
  (`feature/42-imap-folder-tree`). Never reuse a branch name after merge. Delete
  the branch after merge.

## Merge strategy

| PR into | Strategy | Why |
|---|---|---|
| `develop` from feature, fix, maintenance | **squash** | one conventional commit per change; the PR title becomes the commit |
| `main` from release or hotfix | **merge commit** (`--no-ff`) | keeps the release boundary and tag ancestry |
| `develop` from `main` (back-merge) | **merge commit** | keeps both histories connected |

Never rebase `main` or `develop`. Never force-push a shared branch. Never squash
a release or hotfix into `main`.

## Daily flow

```bash
git switch develop && git pull --ff-only origin develop
git switch -c feature/42-imap-folder-tree
git add -p && git commit        # small commits, see below
git fetch origin && git rebase origin/develop   # only if the branch is not shared
git push -u origin feature/42-imap-folder-tree
gh pr create --base develop --fill
```

Keep branches short-lived: rebase weekly, merge small.

## Conventional Commits

```text
<type>(<scope>)!: <description>

[body: why, wrapped at 72]

[footers]
```

- Imperative, lowercase description, no trailing period, header <= 72 chars
  (hard limit 100).
- One logical change per commit. If the subject needs "and", split it.
- Explain **why** in the body. The diff shows what.
- Do not mix formatting, dependency bumps, and behavior changes.

| Type | Use for | Changelog |
|---|---|---|
| `feat` | new user-visible capability | minor |
| `fix` | bug fix | patch |
| `perf` | performance | patch |
| `refactor` | no behavior change | no |
| `docs` | documentation only | no |
| `test` | tests only | no |
| `build` | dependencies, packaging, Docker | no |
| `ci` | CI/CD configuration | no |
| `style` | formatting only | no |
| `chore` | other maintenance | no |
| `revert` | reverts a commit | optional |

Anything that changes public behavior is `feat` or `fix`, even if small. Do not
invent types; extend this table first.

Scopes: `accounts`, `mail`, `compose`, `preferences`, `common`, `config`, `deps`,
`ci`, `skills`, `release`. Omit the scope for repository-wide or tooling-only
changes with an obvious type (`ci:`, `docs:`).

Breaking change: `!` after the type or scope, plus a `BREAKING CHANGE:` footer
that states the migration. Never ship a breaking change without a migration note.

## Validation

- Local hook: `git config core.hooksPath .githooks` once per clone. The hook runs
  `cz check --commit-msg-file`.
- Guided commit: `uv run cz commit`. Range check: `uv run cz check --rev-range origin/develop..HEAD`.
- CI validates the **PR title**, because `develop` squashes. Write the title in
  Conventional Commits form. Merge commits (`Merge branch ...`) are exempt.
- A malformed message corrupts the version bump and changelog (`cz bump` reads
  history). Treat commit messages as release artifacts.

## Pre-PR checklist

- [ ] Branch name and base follow the table
- [ ] Commits and PR title follow Conventional Commits
- [ ] `uv run ruff check . && uv run ruff format --check .`
- [ ] `uv run pyright` and `uv run pytest` pass
- [ ] `uv run python manage.py makemigrations --check --dry-run` is clean
- [ ] No `.env`, secrets, or debug prints in the diff
- [ ] PR template completed; linked issue referenced; skills applied cited

## Anti-patterns

- Committing directly to `main` or `develop`
- Long-lived feature branches
- `release/*` containing features (only version bump, changelog, fixes)
- Merging a release into `main` without back-merging into `develop`
- Squashing `release/*` or `hotfix/*` into `main`
- Rewriting history on shared branches
- Tagging a commit that CI did not test

## Integration

- `github-actions` (on demand): required checks, branch-policy, release workflow
- `django-testing-quality`: pre-PR quality gate
- `systematic-debugging` (on demand): fix branches start with a failing test
