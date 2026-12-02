---
name: django-models-migrations
description: Django ORM modeling, custom QuerySets, N+1-free reads, DB constraints, and reversible PostgreSQL migrations for DjWebmail. Use when designing or changing models, optimizing queries, writing data migrations, or adding indexes.
---

# Django Models and Migrations

Owns the model/service boundary (canonical), model design, QuerySets, and
migrations. Architecture and layout: `django-architecture`. Forms and views:
`django-views-forms-security`.

## Boundary: models vs services (canonical)

| Put it in | When the logic | Example |
|---|---|---|
| Model / QuerySet | affects one row or aggregate and must always hold | `MailPreference.clean()`, `for_account()` filters |
| Service (`services.py`) | orchestrates several aggregates, IMAP/SMTP, Redis, files | `ImapService`, `SmtpService` |
| Selector (`selectors.py`) | read reused by several entry points | optimized preference or folder reads |
| View | translates HTTP into service/selector calls | parse, call, choose template and status |

- Model methods may raise `ValidationError`. They never send mail, call HTTP,
  open IMAP connections, or enqueue tasks.
- A model method longer than about 10 lines or branching on workflow state moves
  to a service.
- Views contain no business rules. Services contain no HTTP concerns.
- In this project, IMAP and SMTP work always lives in services (`ImapService`,
  `SmtpService`), never in models. Mail, flags, and folders are not modeled in
  the database; IMAP is the source of truth.

## Model design

- `TextChoices` or `IntegerChoices` for status and enums.
- Text fields: `blank=True, default=""`. Optional foreign keys: `null=True,
  blank=True`. Avoid `null` on text fields.
- `JSONField` only for flexible metadata. Do not add many optional columns.
- Explicit `Meta.ordering`, indexes for filtered or sorted fields, `__str__`,
  and `get_absolute_url()` when the object has a page.
- Abstract base models for shared fields such as timestamps.
- `update_fields` on partial saves.

## QuerySets

- Put reusable domain filters on a QuerySet subclass and attach it with
  `objects = XQuerySet.as_manager()`. Chain filters; do not build query logic in
  views.
- Use a custom Manager only for factory-style operations that return objects.

## Read performance

- `select_related` for ForeignKey and OneToOne. `prefetch_related` for ManyToMany
  and reverse ForeignKey. Use `Prefetch(...)` to filter prefetched rows.
- `.exists()` and `.count()`, never `if qs:` or `len(qs)`.
- `only()` and `defer()` for wide tables; `values()` for read-only projections.
- `annotate()` for per-row aggregates; `aggregate()` for whole-set values; `F()`
  for database-side updates.
- `bulk_create` and `bulk_update` instead of loops.
- Put shared reads in selectors so every caller gets the same optimized query.
- Lock query counts in tests with `CaptureQueriesContext`.
- Verify index decisions with `EXPLAIN ANALYZE` on PostgreSQL.

## Migrations

- Never edit an applied migration. Create a new one with a descriptive name:
  `uv run python manage.py makemigrations --name add_status_index_to_orders`.
- Review SQL with `uv run python manage.py sqlmigrate <app> <number>`.
- Keep schema and data migrations separate. Data migrations use
  `apps.get_model()` and always define a reverse function.
- CI runs `uv run python manage.py makemigrations --check --dry-run`; a model
  change without a migration fails.
- PostgreSQL zero-downtime rules and index recipes: `references/orm-and-migrations.md`.

## Anti-patterns

- Iterating objects and touching relations without `select_related` or
  `prefetch_related`
- `if queryset:` or `len(queryset)` where `.exists()` or `.count()` belongs
- Business logic in views or templates
- Cross-aggregate orchestration inside a model method
- Model methods with network, email, or task side effects
- Signals for synchronous workflows
- New models where a `JSONField` would suffice
- Mail, folders, or flags stored in the database

## Integration

- `django-architecture`: layout, selectors/services placement
- `django-views-forms-security`: ModelForm validation and saving
- `django-testing-quality`: factories, QuerySet tests, query-count tests
- `huey-patterns` (on demand): pass primary keys to tasks, never instances
