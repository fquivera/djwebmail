# Configuration reference

Canonical names. `.env.example` is the source of truth; keep this table in sync
with it. Owner rules: `django-architecture` SKILL.md.

## Environment variables

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `DJANGO_SETTINGS_MODULE` | yes | `config.settings.development` in `manage.py` | settings module |
| `DJANGO_SECRET_KEY` | yes | none | Django signing key |
| `DJANGO_DEBUG` | no | `False` | debug mode; never true in production |
| `DJANGO_ALLOWED_HOSTS` | production | empty | comma-separated hostnames |
| `DJANGO_LANGUAGE_CODE` | no | `en-us` | fallback language |
| `DJANGO_LOG_LEVEL` | no | `INFO` | root log level |
| `DATABASE_URL` | no | SQLite in `BASE_DIR` | database DSN |
| `CSRF_TRUSTED_ORIGINS` | production | empty | comma-separated HTTPS origins |
| `DJANGO_MAIL_DOMAIN` | production | empty | mail domain for this deployment |
| `DJANGO_MAIL_IMAP_HOST` | production | empty | IMAP host |
| `DJANGO_MAIL_IMAP_PORT` | no | `993` | IMAP port |
| `DJANGO_MAIL_IMAP_SECURITY` | no | `ssl` | `ssl`, `starttls`, or `none` |
| `DJANGO_MAIL_SMTP_HOST` | production | empty | SMTP host |
| `DJANGO_MAIL_SMTP_PORT` | no | `587` | SMTP port |
| `DJANGO_MAIL_SMTP_SECURITY` | no | `starttls` | `ssl`, `starttls`, or `none` |
| `DJANGO_MAIL_VERIFY_TLS` | no | `True` | verify IMAP/SMTP certificates |
| `DJANGO_MAIL_TIMEOUT_SECONDS` | no | `30` | IMAP/SMTP socket timeout |
| `DJANGO_MAIL_DEFAULT_PAGE_SIZE` | no | `50` | default messages per page |
| `DJANGO_MAIL_MAX_PAGE_SIZE` | no | `200` | maximum accepted page size |
| `DJANGO_MAIL_LOGIN_MAX_ATTEMPTS` | no | `5` | failed logins before throttling |
| `DJANGO_MAIL_LOGIN_WINDOW_SECONDS` | no | `300` | login throttle window |
| `DJANGO_MAIL_IMAGE_PROXY_MAX_BYTES` | no | `5000000` | max remote image size the proxy forwards |
| `DJANGO_MAIL_IMAGE_PROXY_TIMEOUT_SECONDS` | no | `10` | remote image fetch timeout |
| `DJANGO_MAIL_MAX_ATTACHMENT_BYTES` | no | `25000000` | max size of one composed attachment |
| `DJANGO_MAIL_MAX_ATTACHMENTS_TOTAL_BYTES` | no | `25000000` | max combined composed attachment size |
| `DJANGO_MAIL_MAX_ATTACHMENTS` | no | `10` | max attachments per composed message |
| `DJANGO_MAIL_COMPOSE_TTL_SECONDS` | no | `3600` | lifetime of transient attachments and drafts |
| `DJANGO_MAIL_ACCOUNTS_FILE` | no | empty | optional path to mail accounts file (e.g. postfix-accounts.cf) |
| `DJANGO_MAIL_VIRTUAL_FILE` | no | empty | optional path to virtual aliases file (e.g. postfix-virtual.cf) |
| `DJANGO_MAIL_POPPASSD_HOST` | no | empty | poppassd daemon hostname for remote password changes |
| `DJANGO_MAIL_POPPASSD_PORT` | no | `106` | poppassd daemon port |
| `DJANGO_MAIL_CHANGE_PASSWORD_ENABLED` | no | `True` | enable or disable self-service password changing |
| `DJANGO_MAIL_ADMIN_ACCOUNTS` | no | empty | comma-separated admin email addresses allowed into mailadmin |
| `DJANGO_MAIL_ADMIN_DRIVER` | no | `auto` | mailadmin accounts driver: `auto`, `database`, or `file` |
| `DJANGO_MAIL_MANAGESIEVE_HOST` | no | empty | optional ManageSieve host (defaults to IMAP host) |
| `DJANGO_MAIL_MANAGESIEVE_PORT` | no | `4190` | ManageSieve port RFC 5804 |
| `DJANGO_MAIL_MANAGESIEVE_SECURITY` | no | `starttls` | ManageSieve TLS mode: `ssl`, `starttls`, or `none` |
| `DJANGO_MAIL_MANAGESIEVE_ENABLED` | no | `True` | enable or disable ManageSieve network client |
| `DJANGO_SESSION_COOKIE_AGE` | no | `28800` | absolute server-side session age |
| `REDIS_URL` | production | none | cache and encrypted credential storage |
| `FERNET_KEY` | production | none | encryption of transient IMAP credentials |
| `FUNCTIONAL_TESTS_ENABLED` | no | `False` | enable tests that use a real IMAP/SMTP server |
| `FUNCTIONAL_MAIL_USER` | no | `demo@example.test` | disposable functional-test mailbox |
| `FUNCTIONAL_MAIL_PASSWORD` | no | `demo` | disposable functional-test password |

Rules:

- Adding a variable touches `config/settings/base.py`, `.env.example`, this table,
  and the deployment docs in the same change.
- Secrets never get a real default. Development placeholders are clearly named
  and rejected by `config.settings.production`.
- Read with typed helpers. Parse comma-separated lists explicitly and strip
  whitespace.
- `FUNCTIONAL_*` variables belong to the disposable test stack. Production code
  never reads them and the browser never receives them.
- Environment variables win over `.env`. `.env` is a developer convenience and is
  never shipped in the image.

## Settings modules

```text
config/settings/
├── base.py          shared defaults, reads env
├── development.py   DEBUG=True, debug toolbar, permissive hosts
├── test.py          fast hashers, test hosts, no external services
├── staging.py       local HTTP staging; imports production, relaxes HTTPS for loopback
└── production.py    fail-fast validation, HTTPS, WhiteNoise, HSTS
```

- `manage.py` defaults to `development`; `wsgi.py` and `asgi.py` default to
  `production`. `DJANGO_SETTINGS_MODULE` overrides both.
- `base.py` holds shared behavior; environment modules override only what differs.
- `compose.yml` runs development with PostgreSQL, Redis, and GreenMail and enables
  `FUNCTIONAL_TESTS_ENABLED`. `compose.staging.yml` runs the production image with
  `config.settings.staging`. Staging is for local verification only, never for an
  internet-facing deployment.
- The functional suite is skipped unless `FUNCTIONAL_TESTS_ENABLED` is true, so a
  plain `uv run pytest` never contacts a mailbox.

## Fail fast

```python
if not ALLOWED_HOSTS:
    raise ImproperlyConfigured("DJANGO_ALLOWED_HOSTS must be set in production")
```

- Validate required groups (mail, Redis, encryption) at startup with
  `ImproperlyConfigured` or `django.core.checks`.
- `manage.py check --deploy` runs in CI against production settings.

## Templates

```django
{# bad #}
<a href="/mail/inbox/">Inbox</a>
<img src="https://cdn.example.com/logo.svg" alt="">

{# good #}
<a href="{% url 'mail:inbox' %}">{% translate "Inbox" %}</a>
<img src="{% static 'img/logo.svg' %}" alt="{% translate 'DjWebmail' %}">
```

## User preferences

- Store choices in `apps/preferences`, never in settings or `.env`.
- Defaults are constants, validated by forms and choices. Unknown values are
  rejected.
- Changing a preference writes only that row.

## Feature flags

```python
FEATURE_NEW_COMPOSER = env.bool("DJANGO_FEATURE_NEW_COMPOSER", default=False)
```

- Flags are deployment configuration unless explicitly modeled per user.
- Default off, document the removal condition, delete the flag and dead branch
  after rollout.

## CI enforcement

`scripts/check_hardcoding.py` flags:

- `os.environ` and `os.getenv` outside `config/settings/`
- absolute URLs, loopback hosts, well-known ports, absolute paths in code
- `print()` calls
- absolute `href`, `src`, `action`, `hx-*` paths and external URLs in templates

## Testing configuration

- `override_settings` for behavior that depends on a setting.
- Test that production validation rejects missing required variables.
- Test preference defaults, validation, and per-user isolation.
- Test that routes resolve through names, not literals.
- `manage.py check --deploy` stays clean.
