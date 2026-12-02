# Release and hotfix reference

Loaded on demand. Rules and branch model: `git-workflow` SKILL.md.

## Release

Versioning is Semantic Versioning, driven by Commitizen (`cz bump`) from
Conventional Commits.

```bash
# 1. Cut the release branch from develop (it holds the released content)
git switch develop && git pull --ff-only origin develop
git switch -c release/0.2.0

# 2. Pick the bump from Conventional Commits since the last tag, then apply files only
uv run cz bump --dry-run --changelog --yes   # shows increment and changelog
uv run cz bump --changelog --yes --files-only
uv lock                                      # cz does not update the root version in uv.lock
git add CHANGELOG.md pyproject.toml uv.lock
git commit -m "chore(release): prepare v0.2.0"
git push -u origin release/0.2.0

# 3. PR release/0.2.0 -> main; wait for CI; merge with a merge commit
gh pr create --base main --fill
gh pr merge <number> --merge --delete-branch

# 4. Tag the merge commit on main (triggers .github/workflows/release.yml)
git switch main && git pull --ff-only origin main
git tag -a v0.2.0 -m "v0.2.0"
git push origin v0.2.0

# 5. Back-merge main into develop through a PR (develop is protected)
git switch develop && git pull --ff-only origin develop
git switch -c chore/back-merge-v0.2.0
git merge --no-ff origin/main -m "chore(release): back-merge v0.2.0 into develop"
git push -u origin chore/back-merge-v0.2.0
gh pr create --base develop --fill
gh pr merge <number> --merge --delete-branch
```

A pushed tag `v*.*.*` runs `release.yml`: tests, Docker image to GHCR, and a
GitHub Release with generated notes.

## Hotfix

```bash
git switch main && git pull --ff-only origin main
git switch -c hotfix/0.2.1
git commit -m "fix(mail): avoid crash on empty subject"   # minimal fix plus a test
uv run cz bump --patch
git push -u origin hotfix/0.2.1
gh pr create --base main --fill
# After merge: tag, release workflow, back-merge into develop
```

If `develop` holds unrelated changes that a back-merge would drag into `main`,
cherry-pick the hotfix commit into `develop` instead of merging `main`.

## Protected branch settings (GitHub)

Apply to `main` and `develop`:

- Require a pull request (0 approvals while solo, but PRs stay mandatory).
- Require status checks: `lint`, `test`, `branch-policy`, `commit-messages`.
- Require branches to be up to date before merging.
- Require conversation resolution.
- Block force pushes and deletions.
- Restrict pushes: nobody for `main`; admins may bypass for emergencies only.
