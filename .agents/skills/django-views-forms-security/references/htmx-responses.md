# HTMX response reference (server side)

Loaded on demand. Contract and rules: `django-views-forms-security` SKILL.md.

## Response headers

| Header | Use | Example |
|---|---|---|
| `HX-Trigger` | fire a client event after the swap | `response["HX-Trigger"] = "itemCreated"` |
| `HX-Trigger` with payload | toast or event data | `json.dumps({"showToast": {"level": "success", "message": str(_("Saved"))}})` |
| `HX-Redirect` | client-side navigation after success | `response["HX-Redirect"] = reverse("mail:inbox")` |
| `HX-Retarget` / `HX-Reswap` | send success and error to different targets | `response["HX-Retarget"] = "#main"` |
| `HX-Refresh` | full reload after a change that affects the whole page | `response["HX-Refresh"] = "true"` |

Listener in a template: `<div hx-get="{% url 'mail:count' %}" hx-trigger="itemCreated from:body">`.

Use `gettext` for toast messages in views. Never ship untranslated literals.

## Form submit with success and error

```python
def create_view(request):
    if request.method == "POST":
        form = MyForm(request.POST)
        if form.is_valid():
            obj = form.save()
            if request.headers.get("HX-Request"):
                return render(request, "app/_item.html", {"item": obj})
            return redirect("app:list")
        if request.headers.get("HX-Request"):
            return render(request, "app/_form.html", {"form": form})  # 200
    else:
        form = MyForm()
    return render(request, "app/create.html", {"form": form})
```

## Optimistic controls (DjWebmail)

The full contract is in `docs/ui-interaction.md`. Server side:

- Return only the affected out-of-band row from the mutation endpoint. Do not
  replace the viewer or the component that owns the optimistic state.
- Return a non-2xx status for a server failure that must revert the client state.
  A 200 error partial looks successful to HTMX.
- Keep the real route in `action` and `hx-post`; send the action value in a hidden
  input instead of `hx-vals="js:"`.
- Form validation feedback stays 200; only real failures are non-2xx.

## Common pitfalls

- Full pages returned to HTMX requests (`base.html` inside a partial)
- Missing `Vary: HX-Request` on a view that branches on it
- Validation errors answered with a non-2xx status that HTMX will not swap
- N+1 queries in partials; use `select_related` and `prefetch_related` as in full views
- Caching HTML that contains the CSRF token; the token is per session
