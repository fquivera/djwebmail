---
name: django-testing-quality
description: pytest-django TDD for DjWebmail, covering factories, fixtures, HTMX, permission, query-count and translation tests, the functional-marker suite, and the uv/Ruff/pyright quality gate. Use when writing or fixing tests, creating factories, or auditing a path before commit.
---

# Django Testing and Quality

Canonical testing and quality guide: pytest + pytest-django + Factory Boy. The
Definition of Done lives in `AGENTS.md` §10; this skill explains how to meet it.

## TDD cycle

1. RED: write a failing test that describes the behavior or reproduces the bug.
2. GREEN: write the minimum code that passes.
3. REFACTOR: clean up with tests green.

Never change production code without a failing test first. For bugs, the
reproduction test comes before the fix (see `systematic-debugging` on demand).

## Setup

```toml
# pyproject.toml
[tool.pytest.ini_options]
DJANGO_SETTINGS_MODULE = "config.settings.test"
python_files = ["test_*.py"]
addopts = ["--reuse-db", "-ra"]
markers = ["functional: exercises a real IMAP/SMTP server"]
```

- Use `@pytest.mark.django_db` on tests that touch the database, or
  `pytestmark = pytest.mark.django_db` at module level.
- Tests live next to each app: `apps/<app>/tests/test_*.py`. Project-level tests
  live in `tests/`; real-service tests in `tests/functional/`.
- `factory-boy` is a dev dependency, but the project has no factory module yet.
  Build test data with small helpers (for example `make_detail(**overrides)` in
  `apps/compose/tests/test_services.py`) and plain fixtures. When a model needs
  many variants, add `tests/factories.py` with `factory.Sequence` for unique
  fields, `factory.Faker` for realistic data, and `factory.SubFactory` for foreign
  keys. Do not create a factory file just to hold one helper.
- Shared fixtures go in the app's `conftest.py` when several test modules need
  them. Typical fixtures: the Django `client`, an authenticated client
  (`client.force_login(user)`), and an anonymous client.
- Name classes `TestComponentName` and methods `test_<action>_<outcome>`. Use
  `pytest.mark.parametrize` for input matrices.

## What to test

| Layer | Assert |
|---|---|
| Views | status codes, login and permission behavior, context, side effects |
| HTMX | partial template when `HTTP_HX_REQUEST="true"`; 200 on invalid form submit; `Vary` contains `HX-Request` |
| Permissions | foreign object returns 404; anonymous redirects or 403 |
| Forms | valid passes, invalid fails with the right errors, `instance=` updates instead of creating |
| Models and QuerySets | methods, custom filters, constraints |
| Services | behavior with a fake external client (`ImapService` fake), transaction boundaries |
| Queries | `CaptureQueriesContext` locks the count on list views |
| Translations | `translation.override("es")` and the English fallback |
| Configuration | `override_settings`; production validation rejects missing variables |

Test behavior and outcomes, not implementation. Mock external services, not your
own code. Do not test Django's ORM or form machinery; test your rules.

## Mocks and external services

- Patch network, mail, and IMAP at the service boundary with `mocker.patch` or a
  fake client. Never open a real socket in the default suite.
- Check side effects: `Model.objects.filter(...).exists()`, `refresh_from_db()`,
  mock call assertions.

## Functional tests

Real IMAP/SMTP/Redis tests live in `tests/functional/` with the marker and a skip
guard:

```python
pytestmark = [pytest.mark.functional, pytest.mark.django_db]


@pytest.fixture(autouse=True)
def require_service(settings):
    if not settings.FUNCTIONAL_TESTS_ENABLED:
        pytest.skip("functional tests are disabled")
```

- The environment (Compose or CI) provides endpoints and credentials. Tests do
  not read `os.environ`.
- A plain `uv run pytest` never contacts a mailbox.

## Background jobs

If Huey is in use (`huey-patterns`), test task logic with `HUEY_IMMEDIATE=True`
and mocked I/O. Assert idempotency by running the task twice.

## Commands

```bash
uv run pytest                      # all tests
uv run pytest -x --lf              # stop on first failure, rerun last failures
uv run pytest -k "test_name"       # by name
uv run pytest apps/mail/tests/    # by path
uv run pytest --cov=apps --cov=common --cov=config
uv run pytest -m functional        # real IMAP/SMTP stack only
```

## Quality gate

Run on a path (default: repository root) before commit or PR:

```bash
uv run ruff check <path>
uv run ruff format --check <path>
uv run pyright <path>
uv run pytest <path> -v
uv run python manage.py check
uv run python manage.py makemigrations --check --dry-run
python3 scripts/check_hardcoding.py
```

If a check is slow or unavailable, run the others and say so in the report.

Report findings by severity (Critical: must fix; Warning: should fix;
Suggestion: could improve), with `file:line` for each. Do not paste whole files.

Manual checklist:

- [ ] No `Any` without justification
- [ ] No silent exception handling
- [ ] No N+1 (`select_related` / `prefetch_related`)
- [ ] No business logic in views; model/service boundary respected
- [ ] Forms validate; invalid HTMX submits return 200 with the form partial
- [ ] HTMX partials check `HX-Request` and set `Vary`
- [ ] CSRF header present on HTMX POSTs
- [ ] Tests use factories, not raw object creation
- [ ] No secrets, `print()`, or message bodies in code or logs
- [ ] Huey tasks idempotent (if used)

## Pitfalls

- Missing `@pytest.mark.django_db` ("Database access not allowed")
- Manual object creation instead of factories
- Writing tests after the implementation; they follow it and miss edge cases
- Over-mocking your own code
- Asserting on private implementation details

## Integration

- `django-models-migrations`: QuerySet and query-count tests
- `django-views-forms-security`: view, form, and HTMX contract tests
- `django-hypermedia-ui`: partial rendering and built CSS checks
- `systematic-debugging` (on demand): failing-test-first debugging
