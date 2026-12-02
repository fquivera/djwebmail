---
name: huey-patterns
description: Huey background and periodic tasks with Redis for DjWebmail, replacing Celery. Load only when a feature needs async work, retries, task locks, or scheduled jobs; for one-off maintenance use a management command.
---

# Huey Task Patterns (on demand)

Not installed today. Load this skill only when a feature needs background work.
Prefer Huey with Redis over Celery: minimal configuration and low memory use.
Management commands cover one-off maintenance.

Owners: task placement follows `django-architecture` (`apps/<app>/tasks.py`
delegating to `services.py`); tests follow `django-testing-quality`.

## Rules

- Tasks accept primitive IDs (`int`, `str`, `UUID`), never model instances.
- Tasks are idempotent and handle missing rows by logging and returning.
- Enqueue after database writes with `transaction.on_commit()` so workers never
  read uncommitted rows.
- Wrap task mutations in `transaction.atomic()`; never run IMAP inside it.
- Log failures with context; never swallow exceptions.

## Setup

```python
# config/huey.py
from huey import RedisHuey

huey = RedisHuey("djwebmail", url=settings.REDIS_URL)
```

```python
# config/settings/base.py
HUEY = {
    "huey_class": "huey.RedisHuey",
    "name": env.str("HUEY_NAME", default="djwebmail"),
    "immediate": env.bool("HUEY_IMMEDIATE", default=False),
    "connection": {"url": REDIS_URL},  # REDIS_URL has no default in production
}
```

Set `HUEY_IMMEDIATE=True` in `config/settings/test.py` so tests run synchronously
without Redis. Add any new variable to `.env.example` and the configuration
reference in the same change.

Run the consumer:

```bash
uv run huey_consumer.py config.huey.huey
```

## Patterns

```python
# Basic task with safe missing-row handling
@huey.task()
def sync_profile_task(user_id: int) -> None:
    try:
        user = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        logger.warning("User %s no longer exists; skipping.", user_id)
        return
    SyncService.sync_profile(user)
```

```python
# Retries with delay
@huey.task(retries=3, retry_delay=60)
def send_notification_task(user_id: int, template_name: str) -> None: ...
```

```python
# Enqueue after commit
transaction.on_commit(lambda: process_order_task(order_id))
```

```python
# Prevent overlapping runs
@huey.task()
@huey.lock_task("daily-reconciliation-lock")
def reconcile_records_task() -> None: ...
```

```python
# Periodic task
@huey.periodic_task(crontab(hour="2", minute="0"))
def cleanup_expired_drafts_task() -> None: ...
```

## Checklist for new tasks

- [ ] Accepts primitive IDs only
- [ ] Idempotent; missing rows handled
- [ ] Enqueued inside `transaction.on_commit()` after ORM writes
- [ ] Tested synchronously with `HUEY_IMMEDIATE=True` and mocked I/O
- [ ] Production consumer documented in `docs/deployment.md`
