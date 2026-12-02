---
name: django-views-forms-security
description: Thin Django views, ModelForms and formsets, HTMX response contract (200 for form errors, non-2xx for server failures), and RBAC/IDOR scoping for DjWebmail endpoints. Use when building or securing endpoints, validating input, returning HTMX fragments, or enforcing object-level permissions.
---

# Django Views, Forms, and Security

Owns views, forms, the HTMX server response contract, and object-level security.
Model and service placement: `django-models-migrations`. Client-side HTMX and
Alpine: `django-hypermedia-ui`. Full header reference:
`references/htmx-responses.md`.

## Views

A view authenticates, authorizes, validates input, calls one service or
selector, and renders. Nothing else.

```python
@login_required
@vary_on_headers("HX-Request")
def preference_update(request):
    if request.method != "POST":
        return HttpResponseNotAllowed(["POST"])
    form = PreferenceForm(request.POST, instance=current_preference(request))
    if not form.is_valid():
        return render(request, "preferences/_form.html", {"form": form})
    PreferenceService.save(form)
    if request.headers.get("HX-Request"):
        return render(request, "preferences/_form.html", {"form": PreferenceForm(instance=form.instance)})
    return redirect("preferences:settings")
```

- Every object lookup is scoped to the authenticated session or account:
  `get_object_or_404(Model, pk=pk, owner=...)`. Never `Model.objects.get(pk=pk)`
  on user input (IDOR). A row outside the scope returns 404.
- Mutations use POST. Check the method explicitly.
- Views never hold business rules. Views contain no IMAP calls; the service
  does.

## HTTP status contract

| Situation | Status | Why |
|---|---|---|
| Valid HTMX request | 200 | normal swap |
| Form validation error on HTMX submit | **200**, re-render the form partial | HTMX swaps only 2xx by default; `responseHandling` is not configured |
| Malformed request | 400 | client bug |
| Not authenticated | redirect to login (or 401 for XHR) | session expired |
| Authenticated but not allowed, or object not owned | 403 for authz, 404 for foreign objects | no existence leak |
| Wrong method | 405 | |
| Server failure that must revert client state | non-2xx (5xx) | HTMX ignores non-2xx; optimistic controls revert on error |

- Policy: form validation errors on HTMX submits return 200. Do not add new 422
  responses.
- Migration debt: existing views still return 422 for form errors in `compose`,
  `mailadmin`, `mail`, `preferences`, and `contacts`, and their tests assert 422.
  Move them to 200 in dedicated PRs; the debt is tracked in
  `docs/project-status.md`.
- Server failures are never a silent 200. Show the failure through the response
  or an error partial.

## HTMX detection and partials

- Detect with `request.headers.get("HX-Request")`. Return `_partial.html` for
  HTMX and the full page otherwise.
- Add `@vary_on_headers("HX-Request")` on every view whose body depends on it.
  Without it a shared cache can serve a fragment as a page.
- Partials contain no `base.html`, no `{% extends %}`, and one logical component.
- Feedback uses an out-of-band toast partial triggered with `HX-Trigger`.
  Django `messages` render only on full page loads, so they are invisible after a
  swap.

## Forms

- `ModelForm` for model-backed input. Validation lives in the form, not the view.
- `clean_<field>` for single fields; `clean()` calls `super().clean()` first and
  uses `self.add_error(field, message)`.
- `form.save(commit=False)` when setting fields the user does not submit (owner,
  account). Call `.save()` afterwards.
- Formsets: validate form and formset together (`form.is_valid() and
  formset.is_valid()`), pass `instance` for existing parents.
- Render `form.non_field_errors` and each `field.errors`. Use `gettext_lazy` for
  labels and messages.
- Business rules belong in a model method or service, not `clean()`.
- Validate user-provided configuration through forms and choices; reject unknown
  values.

## Security checklist

- Session is server-side (Redis). The IMAP password is Fernet-encrypted in the
  server-side cache keyed by the session. It never reaches the browser, the
  database, or logs.
- Every POST carries CSRF (`hx-headers` on `<body>`, see `django-hypermedia-ui`).
- Message HTML is sanitized server-side. Remote content is blocked by default
  and loaded only through the image proxy.
- Links in message bodies are hardened. Attachments stream with limits from
  settings.
- Escape all output. Do not mark user content `|safe`.
- No `print()`, no message bodies, tokens, or passwords in logs. Log identifiers
  and status codes.
- Uploads and page sizes come from settings, never inline numbers.

## Anti-patterns

- Business logic or IMAP calls in views
- `get(pk=...)` on user input without an owner scope
- Re-rendering a full page for an HTMX request
- 422 responses for validation errors, or silent 200 for server failures
- Django `messages` in HTMX responses
- `|safe` on user content, or remote images loaded without the proxy

## Integration

- `django-models-migrations`: scoped QuerySets and model validation
- `django-hypermedia-ui`: templates, partial markup, Alpine state
- `django-testing-quality`: view, form, and permission tests
- `systematic-debugging` (on demand): HTMX request and response problems
