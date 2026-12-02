# HTMX and Alpine.js rules reference

Loaded on demand. Summary rules: `django-hypermedia-ui` SKILL.md.

## When to use each tool

| Need | Use | Not |
|---|---|---|
| Submit a form to the server | HTMX `hx-post` | JavaScript `fetch()` |
| Update a page section | HTMX `hx-target` and `hx-swap` | DOM manipulation |
| Show or hide an element | Alpine `x-show` | `classList` toggles |
| Track form state | Alpine `x-data` and `x-model` | loose JavaScript variables |
| Loading indicator | HTMX `hx-indicator` or Alpine `:disabled` | event handlers |
| Multi-step flow | server state per step (HTMX), local UI state (Alpine) | client-only state machine |
| Real-time updates | HTMX SSE or WebSocket extension | raw WebSocket API |

## Anti-rationalization table

Before writing code that matches these patterns, stop and check this table.

| You're about to | Common rationalization | Do instead |
|---|---|---|
| Use `fetch()` for a form submission | "More control" | `hx-post`; HTMX covers the edge cases |
| Store server data in Alpine `x-data` | "Just caching" | keep server data on the server |
| Skip focus management after a swap | "Users can click" | keyboard and screen-reader users need focus |
| Build a wizard with Alpine-only state | "Steps are just UI" | each step is a server request |
| Ignore loading indicators | "It's fast enough" | add `hx-indicator` |
| Use `innerHTML` in JavaScript | "Just this once" | `hx-swap`; Alpine `x-html` only with sanitized content |
| Send JSON over WebSocket and build DOM client-side | "More flexible" | send HTML fragments with OOB swaps |

## Common mistakes

| Mistake | Fix |
|---|---|
| `fetch()` for form submissions | `hx-post` |
| DOM manipulation for updates | `hx-swap` |
| JavaScript variables for UI state | Alpine `x-data` |
| Missing `x-cloak` | `[x-cloak] { display: none !important; }` |
| No live region for dynamic content | `aria-live="polite"` on the container |
| Modal without a focus trap | trap focus and restore it on close |

## Accessibility details

- Move focus to the first meaningful element after a swap that replaces a form or
  dialog.
- Announce results of asynchronous updates in a polite live region; announce
  errors in an assertive one only when the user must act.
- Modals: `role="dialog"`, `aria-modal="true"`, labelled title, Escape closes,
  focus returns to the trigger.

## Authoritative resources

- HTMX documentation: https://htmx.org/docs/
- Alpine.js documentation: https://alpinejs.dev/
- Hypermedia Systems book: https://hypermedia.systems/
