# Commit examples reference

Loaded on demand. Format and rules: `git-workflow` SKILL.md.

## Good headers

```text
feat(mail): add HTMX pagination to message list
fix(compose): keep attachments after validation error
perf(mail): prefetch thread messages in one query
docs(readme): document uv setup
build(deps): bump django to 5.2.6
ci: add branch-policy check
test(accounts): cover expired IMAP session
refactor(common): extract toast partial
chore(skills): align Django skills with service boundary
```

## Bad headers

```text
fixed stuff
Update views.py
feat: Added pagination.
feat(mail): pagination + search + folder tree
FEAT(MAIL): PAGINATION
```

## Full message with body and footer

```text
fix(compose): keep attachments after validation error

The form re-instantiated on POST and dropped the uploaded files,
forcing users to attach them twice. Pass files through the session
until the message is sent.

Refs: #128
```

## Breaking change

```text
feat(api)!: require authenticated IMAP sessions

BREAKING CHANGE: anonymous folder listing was removed; clients must
authenticate before calling /folders/.
```

## Revert

```text
revert: feat(mail): add HTMX pagination

This reverts commit 1a2b3c4d5e6f.

Reason: pagination dropped the `q` parameter and broke search.
```

## Footers

```text
Refs: #42
Closes: #42           # or Fixes: - closes the issue on merge
Co-authored-by: Name <email>
Reviewed-by: Name <email>
```
