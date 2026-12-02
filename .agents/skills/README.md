# Project Skills

Agent skills for DjWebmail (Django + HTMX + Alpine.js + Tailwind CSS 4 + DaisyUI 5).
Each directory contains one `SKILL.md`; optional `references/` files hold detail
that loads only when needed.

Two locations:

- `.agents/skills/` — auto-discovered. Their descriptions are listed every turn, so
  keep them short. Six skills: five core and one UI.
- `.agents/skills-ondemand/` — not auto-discovered, zero token cost until read.
  Open the `SKILL.md` by path only when the task needs it.

## Conventions

1. **Directory name = `name` in frontmatter.** No version suffixes; put version data
   under `metadata:`.
2. **Frontmatter** is valid YAML between `---` lines with `name` and `description`.
   The description says *what* and *when*, in at most two lines (about 300 characters).
3. **SKILL.md stays lean** (target under 200 lines). Move examples, tables, and long
   checklists to `references/` and link them from the body.
4. **No placeholders.** Every file a skill references must exist.
5. **Write in English**, imperative voice, project commands (`uv run ...`).
6. **One owner per topic.** Other skills link to the owner instead of restating it.
   `AGENTS.md` states non-negotiable rules once and links here for detail.
7. **No unrelated stacks.** No DRF, Celery, React, npm build pipeline, or other
   frameworks. Other stacks are disabled for this project in `opencode.json`.
8. **Every convention change updates the owning skill in the same PR.**

## Active skills (`.agents/skills/`)

### Core

| Skill | Owns |
|---|---|
| `django-architecture` | layout, layering, where code goes, settings and env, anti-hardcoding, caching and middleware rules |
| `django-models-migrations` | model/service boundary (canonical), models, QuerySets, query performance, migrations |
| `django-views-forms-security` | thin views, forms and formsets, HTMX status and response contract, RBAC/IDOR, security checklist |
| `django-testing-quality` | pytest-django TDD, factories, what to test, functional tests, quality gate |
| `git-workflow` | GitFlow branches and releases, Conventional Commits, PR titles |

### Frontend (UI)

| Skill | Owns |
|---|---|
| `django-hypermedia-ui` | templates and partials, HTMX client rules, Alpine under strict CSP, Tailwind 4 and DaisyUI 5, icons, accessibility |

References: `django-architecture/references/configuration.md` (environment
variables table), `django-views-forms-security/references/htmx-responses.md`,
`django-hypermedia-ui/references/htmx-alpine-rules.md`,
`django-models-migrations/references/orm-and-migrations.md`,
`git-workflow/references/{release-flow,commit-examples}.md`.

## On-demand skills (`.agents/skills-ondemand/`)

Read the `SKILL.md` by path only when the task matches.

| Path | Load when |
|---|---|
| `django-infrastructure/SKILL.md` | Dockerfiles, Compose, Gunicorn, Tailwind standalone build, CSP headers |
| `github-actions/SKILL.md` | editing workflows, debugging a failed required check, release workflow |
| `i18n/SKILL.md` | new translatable text, catalogs (`.po`/`.mo`), locale formatting |
| `huey-patterns/SKILL.md` | background or periodic work (Huey is not installed yet) |
| `systematic-debugging/SKILL.md` | unclear root cause, intermittent or performance bugs |
| `django-extensions/SKILL.md` | introspection with `show_urls`, `shell_plus`, `list_model_info` |

## Feature load order

1. `django-architecture` (where the code goes; settings if a value is new)
2. `django-models-migrations` and `django-views-forms-security`
3. `django-hypermedia-ui` (only when editing templates, partials, Alpine, or styles)
4. `django-testing-quality` (tests first, then the quality gate)
5. `i18n` (on demand) when adding user-facing text
6. `git-workflow` before committing or opening the PR
