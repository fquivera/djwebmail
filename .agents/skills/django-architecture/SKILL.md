---
name: django-architecture
description: Django layering (models, services, selectors, views), app boundaries, caching and middleware rules, and settings/env anti-hardcoding for DjWebmail. Use when creating apps or modules, placing business logic, or adding settings, env vars, or constants.
---

# Django Architecture (DjWebmail)

Owns project layout, layering, and configuration. Model/service placement is
owned by `django-models-migrations`; views, forms, and HTMX responses by
`django-views-forms-security`. Do not restate those rules here.

## Layout

```text
config/settings/{base,development,test,staging,production}.py
config/{urls,asgi,wsgi}.py
apps/{accounts,mail,compose,contacts,preferences}/
common/        shared views, utilities, constants
templates/     base template, partials, per-app templates
theme/         Tailwind source (static_src) and committed CSS (static/css/dist)
static/        vendored assets and small overrides
tests/         project-level tests; tests/functional for real services
scripts/       check_hardcoding.py
```

Target per app: `models.py`, `services.py`, `selectors.py`, `views.py`,
`urls.py`, `tests/`. Create a module when the app needs it; no empty layers.

- One app per domain noun. `core`, `utils`, `helpers` are forbidden.
- Apps form a DAG. Cross-app reads go through selectors; cross-app writes go
  through services. Enforce with an import linter when the graph grows.

## Where code goes

| Need | Place |
|---|---|
| Row invariant, state transition | model or QuerySet method |
| Multi-aggregate workflow, IMAP/SMTP, Redis, files | `services.py` |
| Reusable optimized read | `selectors.py` |
| HTTP translation | `views.py` (thin) |
| Protocol string, MIME type, enum code | `common/constants.py` or `apps/<app>/constants.py` |
| Deployment value | `config/settings/`, read from env |
| Per-user choice | `apps/preferences` |

- `@transaction.atomic` belongs on service methods, never on views. Never wrap
  IMAP work in a transaction.
- Services return domain objects and raise domain exceptions. Views map them to
  status codes.
- External I/O sits behind an injectable interface (`ImapService`) so tests
  replace it with a fake client.
- DRF is out of scope. Responses are HTML. A JSON API needs a phase document
  that names a non-HTML client.

## Settings and environment

Values come from three layers: deployment (environment), user (`apps/preferences`),
and domain (constants). If two deployments can differ, it is deployment config;
if two users can differ, it is a preference; otherwise it is a constant.

- Read env only in `config/settings/`, with django-environ typed helpers
  (`env.str`, `env.bool`, `env.int`). `os.environ` and `os.getenv` are forbidden
  elsewhere. `manage.py`, `asgi.py`, `wsgi.py` only `setdefault`
  `DJANGO_SETTINGS_MODULE`.
- Secrets and production-required values have no default. Production refuses to
  start with an actionable message that names the variable and never prints its
  value.
- Do not mutate `django.conf.settings` at runtime. Tests use `override_settings`.
- Do not choose feature policy by environment name. `settings.DEBUG` is allowed
  only for debug-only behavior.
- Adding a variable is one change: `config/settings/base.py`, `.env.example`,
  `references/configuration.md`, and deployment docs.
- Full variable table and settings modules: `references/configuration.md`.

## No hardcoding

Scanner: `python3 scripts/check_hardcoding.py` (`hardcode-scan` job).

- Internal routes: `reverse()` and `{% url %}`. Never `"/mail/..."`.
- Hosts, IPs, ports, URLs, emails, filesystem paths: settings.
- Timeouts, limits, page sizes, TTLs, retry counts: settings or constants.
- External assets are served locally. An unavoidable exception uses a marker
  with a reason: `# hardcode-ok: <reason>` in Python, `{# hardcode-ok: <reason> #}`
  in templates. Markers without a reason are rejected.

```python
# bad
IMAP_HOST = "imap.example.com"
if len(data) > 26214400: ...
return redirect("/mail/inbox/")

# good
MAIL_IMAP_HOST = env.str("DJANGO_MAIL_IMAP_HOST", default="")  # config/settings/base.py
IMAP_INBOX = "INBOX"                                           # common/constants.py
return redirect("mail:inbox")                                  # apps/mail/views.py
```

## Middleware, caching, signals

- Middleware uses the `__call__` form, performs no database writes per request,
  and stays under about 10 ms. Heavy work belongs in a task.
- Cache only after measuring and fixing queries. Never use `cache_page` on
  per-user HTML. Namespace keys (`mail:{user_id}:folders`). Invalidate in the
  service that mutates the data. Redis is the cache backend.
- Signals are for reacting to changes you do not own (audit, third-party).
  If you own trigger and reaction, call the function directly. No workflow logic
  in signals.

## Anti-patterns

- One `settings.py` with environment branches for feature behavior
- `os.getenv` in views, services, or templates
- A second configuration system (YAML/JSON) beside env vars
- Secrets with defaults, committed `.env`, or settings mutated at runtime
- Magic numbers, hosts, paths, or protocol strings repeated in code
- Apps named `core`, `utils`, `helpers`
- Business logic in views; workflows in signals
- DRF added for internal HTML pages

## Integration

- `django-models-migrations`: model/service boundary (canonical)
- `django-views-forms-security`: thin views, forms, HTMX responses
- `django-testing-quality`: `override_settings`, configuration tests
- On demand: `django-infrastructure` (deployment), `i18n` (languages),
  `huey-patterns` (background jobs)
