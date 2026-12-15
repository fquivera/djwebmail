---
name: django-infrastructure
description: DjWebmail deployment plumbing, covering the Docker multi-stage production image, Compose stacks, Gunicorn, static assets with the Tailwind standalone build, and strict CSP headers. Load only when changing Dockerfiles, Compose files, production server settings, the static pipeline, or security headers.
---

# Django Infrastructure (on demand)

Load this skill only for deployment plumbing. Project layout and settings rules:
`django-architecture`. Production operations and reverse proxy: `docs/deployment.md`.
CSP details: `docs/security-csp.md`.

## Containers

```text
Dockerfile          production: multi-stage, non-root, Gunicorn
Dockerfile.dev      development: dev dependencies, bind-mounted source
compose.yml         Django + PostgreSQL + Redis + GreenMail (disposable mail)
compose.staging.yml production image + config.settings.staging + GreenMail
```

- The production image never contains pytest, Ruff, Pyright, or debug tooling.
  Dependencies are split through dependency groups in `pyproject.toml`; `uv`
  installs from `uv.lock`.
- Multi-stage build: build wheels in a builder stage, copy only runtime
  artifacts into the final stage, run as a non-root user, start with Gunicorn.
- Pass `--no-control-socket` to Gunicorn (25.1+) when running as a non-root
  system user without a writable `HOME` to avoid control-socket permission
  errors.
- Never `runserver` in production.
- Pin disposable service images (for example `greenmail/standalone:<tag>`) and add
  healthchecks so the application does not race its dependencies.
- Mail services in Compose are test fixtures, never production infrastructure.
  Never expose staging ports publicly and never use staging with real mail.

```dockerfile
FROM python:3.12-slim AS builder
# install build dependencies and build wheels

FROM python:3.12-slim AS production
# copy only runtime artifacts
RUN addgroup --system django && adduser --system --ingroup django django
USER django
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--no-control-socket"]
```

Check `Dockerfile` and `compose.yml` for the authoritative current values; this
example shows the shape, not the pinned versions.

## Static assets and Tailwind

- Compile CSS with `django-tailwind` in standalone mode. Node and npm are not
  runtime or build requirements.
- Source: `theme/static_src/`. Output: committed `theme/static/css/dist/styles.css`.
- `uv run python manage.py tailwind build` runs before `collectstatic` in the
  image. The standalone binary is downloaded to a temporary path and deleted after.
- CI rebuilds and runs `git diff --exit-code` on the compiled CSS, and enforces a
  gzip budget.
- Use explicit `@source` globs for project templates and Python. Never scan
  virtualenvs or generated output.
- Production uses `CompressedManifestStaticFilesStorage` with WhiteNoise.

## Strict CSP

Enforced with `django-csp`. Never relax the main policy to make a feature work.

- `csp.middleware.CSPMiddleware` sits right after `SecurityMiddleware`.
- Directives: `default-src 'self'`, `script-src 'self'`, `style-src 'self'`,
  `object-src 'none'`, `frame-ancestors 'none'`. No third-party origins.
- `unsafe-eval` and `unsafe-inline` are forbidden. A per-view exception needs a
  documented reason.
- Admin and the debug toolbar are excluded by prefix; the main policy stays strict.
- Pair `frame-ancestors 'none'` with `X-Frame-Options: DENY` and
  `X-Content-Type-Options: nosniff`.
- HTMX runs with `allowEval=false`, `allowScriptTags=false`,
  `includeIndicatorStyles=false`. Indicator styles live in the compiled stylesheet.
- A test asserts the header is present and contains no `unsafe-*`.

## Verification

| Area | Check |
|---|---|
| Container | multi-stage, non-root, Gunicorn in `CMD`, no dev packages |
| Compose | `docker compose config` validates; dependencies report healthy |
| Static | `tailwind build` is deterministic; committed CSS matches; gzip budget holds |
| CSP | test asserts header, no `unsafe-*`, no framing |
| Deploy | `DJANGO_SETTINGS_MODULE=config.settings.production ... manage.py check --deploy` clean |
| Secrets | only in `.env` (git-ignored); `.env.example` committed without real values |

## Anti-patterns

- `runserver` or `DEBUG=True` in production
- Dev, test, or lint tools in the production image
- Publishing a staging stack or using it with real mail
- Downloading build tools at runtime without pinning
- Relaxing CSP to fix a UI bug
- Committing real secrets or `.env`
