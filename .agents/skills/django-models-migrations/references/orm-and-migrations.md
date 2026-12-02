# ORM and migrations reference

Loaded on demand. Rules live in `django-models-migrations` SKILL.md. Examples
use `apps/preferences` as the reference app. Mail, folders, and drafts are never
modeled in the database.

## Reusable QuerySet

```python
from django.db import models
from django.utils.translation import gettext_lazy as _


class MailPreferenceQuerySet(models.QuerySet):
    def for_account(self, account_email: str):
        return self.filter(account__email=account_email)

    def with_theme(self, theme: str):
        return self.filter(theme=theme)


class MailPreference(models.Model):
    class Density(models.TextChoices):
        COMPACT = "compact", _("Compact")
        COMFORTABLE = "comfortable", _("Comfortable")

    account = models.ForeignKey("accounts.Account", on_delete=models.CASCADE)
    density = models.CharField(max_length=16, choices=Density.choices, default=Density.COMFORTABLE)
    theme = models.CharField(max_length=32, blank=True, default="")
    updated_at = models.DateTimeField(auto_now=True)

    objects = MailPreferenceQuerySet.as_manager()

    class Meta:
        ordering = ["-updated_at"]
        indexes = [models.Index(fields=["account", "theme"])]
```

## Prefetch with a filter

```python
from django.db.models import Prefetch

Account.objects.prefetch_related(
    Prefetch("mailpreference_set", queryset=MailPreference.objects.with_theme("dark"))
)
```

## Lock the query count

```python
from django.db import connection
from django.test.utils import CaptureQueriesContext


def test_preference_lookup_is_one_query(db):
    with CaptureQueriesContext(connection) as ctx:
        list(MailPreference.objects.select_related("account"))
    assert len(ctx) == 1
```

## Data migration with reverse

```python
from django.db import migrations


def forwards(apps, schema_editor):
    MailPreference = apps.get_model("preferences", "MailPreference")
    MailPreference.objects.filter(density="").update(density="comfortable")


def backwards(apps, schema_editor):
    pass  # data-only change; the default value stays valid


class Migration(migrations.Migration):
    dependencies = [("preferences", "0003_previous")]
    operations = [migrations.RunPython(forwards, backwards)]
```

## PostgreSQL zero-downtime rules

- `CREATE INDEX CONCURRENTLY` cannot run inside a transaction. Use a migration
  with `atomic = False` and `AddIndexConcurrently` from
  `django.contrib.postgres.operations`.
- Add a nullable column first, backfill in batches, then add `NOT NULL` in a
  later migration.
- Rename or drop a column in two deploys: stop reading it, then remove it.
- Keep long backfills out of schema migrations; run them as a batched command or
  a separate data migration.
- Add constraints `NOT VALID` first, then `VALIDATE CONSTRAINT` in a separate step.

```python
from django.contrib.postgres.operations import AddIndexConcurrently
from django.db import migrations, models


class Migration(migrations.Migration):
    atomic = False
    dependencies = [("preferences", "0004_previous")]
    operations = [
        AddIndexConcurrently(
            model_name="mailpreference",
            index=models.Index(fields=["account"], name="pref_account_idx"),
        ),
    ]
```
