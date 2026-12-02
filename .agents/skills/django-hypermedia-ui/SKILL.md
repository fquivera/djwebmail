---
name: django-hypermedia-ui
description: DjWebmail templates and partials, HTMX client interaction, Alpine.js local state under strict CSP, and Tailwind CSS 4 + DaisyUI 5 styling with inline SVG icons. Use only when editing HTML templates, HTMX attributes, Alpine components, or CSS classes.
---

# Django Hypermedia UI

Client-side rules for server-rendered Django. The server returns HTML; HTMX
performs every server call; Alpine holds only UI state. Server response contract
(status codes, `HX-Request`, headers): `django-views-forms-security`. Detailed
HTMX/Alpine rules and the anti-rationalization table: `references/htmx-alpine-rules.md`.

## Division of labor

| Need | Use | Never |
|---|---|---|
| Server round trip (forms, search, pagination, mutations) | HTMX `hx-get`, `hx-post`, `hx-target`, `hx-swap` | `fetch()`, JSON endpoints for UI |
| Client-only state (dropdowns, modals, tabs, focus, optimistic toggles) | Alpine `x-data`, `x-show`, `x-model`, `x-cloak` | server data stored in Alpine, DOM manipulation with JS |
| Real-time updates | HTMX SSE or WebSocket extension returning HTML fragments | JSON over WebSocket that the client renders |
| Styling and components | Tailwind CSS 4 + DaisyUI 5 semantic classes | hex colors, palette grays (`bg-white`, `text-gray-*`), custom CSS for what a class does |
| Icons | inline Heroicons SVG | icon fonts, npm icon packages |

## Templates

- `templates/base.html` is the shell: CSRF `hx-headers` on `<body>`, navigation,
  toast container, modal shell. Per-app folders hold full pages and partials.
- Full pages extend `base.html`. Partials are `_name.html`, have no
  `{% extends %}`, and render one component.
- Isolate included context with `{% include "x.html" with a=b only %}`.
- No logic in templates beyond simple conditionals; compute in views, model
  properties, or selectors.
- Routes use `{% url %}`. User-facing text uses `{% translate %}` or
  `{% blocktranslate %}`. Loops have `{% empty %}`.
- Use CSS classes, not inline `style=`.

## HTMX rules

- CSRF is set once on `<body>` with `hx-headers='{"X-CSRFToken": "{{ csrf_token }}"}'`.
  Individual forms do not need hidden CSRF inputs for HTMX. Never cache HTML that
  contains the token.
- Every submit has `hx-indicator` and `hx-disabled-elt="this"`.
- Feedback uses OOB toasts or `HX-Trigger`, never Django messages.
- Dynamic containers have `aria-live="polite"`. Modals and swapped regions move
  focus deliberately.
- Config in `static/js/htmx-config.js`: `allowEval=false`, `allowScriptTags=false`,
  `includeIndicatorStyles=false`. Do not re-enable any of them.

## Alpine rules (strict CSP)

- Use the vendored CSP build, `static/vendor/alpine-csp.min.js`. Load
  `static/js/app.js` before it. Alpine starts in a microtask and emits
  `alpine:init` immediately, so components must be registered first.
- Components hold local state only. Server mutations are HTMX forms that return
  HTML. Never call `fetch` from Alpine.
- Optimistic read and star controls change local state, post a hidden `action`,
  and expect only the out-of-band row back. A non-2xx response reverts the state
  and shows an alert. Full contract and keyboard map: `docs/ui-interaction.md`.
- Add `[x-cloak] { display: none !important; }` for elements toggled by Alpine.
- No `unsafe-eval` and no inline scripts. Expressions must work under the CSP build.

## Tailwind CSS 4 and DaisyUI 5

- Source is `theme/static_src/`. Compiled CSS is committed. After any class
  change run `uv run python manage.py tailwind build` and commit the output.
- CI fails when templates and compiled CSS drift (`github-actions`).
- Use DaisyUI semantic tokens: `bg-base-100`, `bg-base-200`, `text-base-content/70`,
  `btn-primary`, `alert-soft`. Use no hex colors and no palette grays.
- Look up a component's markup in the DaisyUI 5 docs before writing it. Do not
  invent class names.
- Heroicons inline SVG: `aria-hidden="true"` on the `<svg>`; icon-only buttons get
  `aria-label`; `currentColor`; sizes `size-4` (buttons, tables), `size-5` (nav),
  `size-6` to `size-8` (empty states, modals).

## Accessibility

- Skip link and focusable `<main>` landmark stay in `base.html`.
- Labelled fieldsets for grouped inputs; visible focus styles.
- `aria-pressed` on toggle buttons (message flags).
- Hidden text for unread status; never color alone.
- Keyboard: every action reachable without a pointer; modal escape closes and
  restores focus.

## Anti-patterns

- `fetch()` or `innerHTML` from JavaScript for UI updates
- Server data kept in Alpine state
- Full pages returned into HTMX targets
- `hx-vals="js:"` expressions (use hidden inputs)
- Hardcoded routes, hex colors, or untranslated strings in templates
- Remote images or third-party scripts loaded directly (CSP forbids them)

## Integration

- `django-views-forms-security`: HTMX response contract and partial rules
- `django-architecture`: static files, settings, no hardcoding
- `i18n` (on demand): translatable UI text
- `django-testing-quality`: partial rendering and built CSS checks
