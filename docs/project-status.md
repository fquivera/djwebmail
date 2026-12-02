# Project status

Implementation history of DjWebmail, moved out of `AGENTS.md` so the operating
guide stays short. Current phase: Phase 6 complete. Next step: the next release.
Do not open new protocol areas without a new phase document.

## Open technical debt

- **HTMX form errors return 422 instead of 200.** Policy (see `AGENTS.md` §7):
  200 with the re-rendered partial. Views still using 422: `apps/compose/views.py`,
  `apps/mailadmin/views.py`, `apps/mail/views.py`, `apps/preferences/views.py`,
  `apps/contacts/views.py`. Their tests assert 422 in `apps/*/tests/`. Migrate
  each app in its own PR, updating the tests in the same PR.

## Foundations

- Django 5.2 scaffold with split settings and local SQLite.
- `accounts`, `mail`, `compose`, `contacts`, `preferences`, and `common` apps.
- `/health/`, base template, static assets, and smoke tests.
- CI/CD with GHCR, protection rulesets, and `hardcode-scan`.
- GitFlow, commit, CI, i18n, and configuration skills.

## Accounts and preferences

- `apps/accounts`: deployment account resolution, request-scoped `ImapService`
  with fake-client tests, IMAP login and logout, Fernet-encrypted credential cache,
  absolute session expiry, login throttling, and per-account language
  initialization.
- `apps/preferences`: `MailPreference` model, validation, admin, and migration.
- Preferences UI: `/settings/` edits language, time zone, theme, density, and
  message page size. PostgreSQL is the source of truth, login mirrors the values
  into the server-side session, and HTMX applies theme and density in place after
  a save. See `docs/preferences.md`.
- Account owner identity (`display_name` and `account_label`) in `/settings/`,
  reflected in the navbar and in outgoing `From:` headers.
- Self-service password management (`POST /settings/password/`) with OWASP/NIST
  minimum rules, live checklist, visibility toggles, and `docker-mailserver` or
  `poppassd` driver support.

## Infrastructure

- Development and staging Compose stacks with PostgreSQL, Redis, GreenMail,
  functional IMAP/SMTP tests, and a dedicated `functional` CI job.
- Production deployment guide (`docs/deployment.md`): reverse-proxy TLS
  termination, required environment variables, Compose production stack,
  healthcheck, and upgrade workflow.
- Tailwind 4.3.3 and daisyUI 5.7.48 compiled with the `django-tailwind`
  standalone CLI; committed CSS, build and drift check, and gzip budget in CI.
  See `docs/tailwind-pipeline.md`.
- Strict CSP via `django-csp`: no `unsafe-eval` or `unsafe-inline`, no third-party
  origins, no framing. HTMX runs with `allowEval=false`, `allowScriptTags=false`,
  and `includeIndicatorStyles=false`. Admin and the debug toolbar are excluded.
  See `docs/security-csp.md`.
- First `v0.1.0` release: `CHANGELOG.md`, tag `v0.1.0`, GHCR image, and GitHub
  Release.

## Mail viewer and actions

- `apps/mail` folder tree and paginated message list with HTMX partials,
  newest-first pagination, settings-driven page sizes, vendored HTMX 2.0.11.
- Message viewer: `BODY.PEEK[]` fetch, server-side HTML sanitization with `nh3`,
  remote content blocked, hardened links, plain-text fallback. Full page plus HTMX
  fragment. See `docs/message-viewer.md`.
- Remote-image proxy (`/mail/image-proxy/`) with anti-SSRF validation (scheme
  allowlist, public-IP DNS check, redirect refusal, raster content-type allowlist,
  byte and timeout limits). See `docs/message-viewer.md`.
- Attachments: MIME parts listed under the viewer and streamed via
  `/attachment/<part>/`; `cid:` inline images rewritten to `/inline/<part>/`.
- Flags: mark read on open and star or unstar via
  `POST /mail/message/<folder>/<uid>/flags/`, with out-of-band row refresh.
- Move: folder selector in the viewer, `POST /mail/message/<folder>/<uid>/move/`.
- Delete: native `<dialog>` confirmation, `POST /mail/message/<folder>/<uid>/delete/`.
- Batch selection: `POST /mail/folder/<folder>/batch/`.
- Archive (Phase 6): `POST /mail/message/<folder>/<uid>/archive/`, batch archive,
  RFC 6154 `\Archive` resolution, and `y` / `a` keyboard shortcuts.
- Custom top-level and nested IMAP folder creation (`POST /mail/folders/create/`).
- Search: `/mail/search/` with `folder`, `scope`, `q`, `from`, `to`, `subject`,
  `date_from`, `date_to`, and `unread`. ASCII retry with a visible notice when the
  server rejects UTF-8; `scope=all` merges folders by date and caps each folder at
  `GLOBAL_SEARCH_PER_FOLDER_LIMIT`. See `docs/mail-search.md`.

## Compose

- `/compose/`, `/compose/reply/...`, `/compose/forward/...`, `POST /compose/send/`,
  HTMX attachment upload and removal, and draft autosave. `SmtpService` reuses the
  encrypted session credential. Attachments and drafts live in the cache for
  `MAIL_COMPOSE_TTL_SECONDS`. See `docs/compose.md`.
- Rich-text compose, Reply all, hover quick actions, per-account `remote_images`
  and `signature_html` preferences, automatic copy to `Sent` on send
  (`append_to_sent()`), and localized standard folder labels.

## Interaction and accessibility

- Responsive `?view=list|message`, mobile folder drawer, native command palette,
  keyboard shortcuts, skeleton loading states, and optimistic read and star with
  revert. Alpine CSP 3.17.5 is vendored and holds local state only; HTMX performs
  every mutation. See `docs/ui-interaction.md`, `docs/security-csp.md`, and
  `docs/phase-4.md`.
- Command palette `/mail/palette/` with global search and folder matches.
- Visual shell refresh: full-viewport three-pane layout, top navigation with
  initials avatar, semantic IMAP folder icons, two-line message rows, polished
  empty states.
- Accessibility: skip link and focusable main landmark, live-region messages,
  labelled fieldsets, hidden unread text, `aria-pressed` on flags, and
  keyboard-readable focus styles.

## Phase 5 (contacts and identities)

- Contacts module (`apps/contacts/`) using jCard (RFC 7095) with HTMX search and
  CRUD, `.json` import and export, Compose `<datalist>` recipient suggestions,
  `?to=` prefill, and "+ Save contact" from the message viewer. See
  `docs/contacts.md` and `docs/phase-5.md`.

## Phase 6 (administration and security)

- Archive, strict blocking modal attachment viewer (`<dialog data-modal-strict>`,
  `GET /attachment/<part>/preview/` and `inline/`) for images, PDF, escaped
  text, CSV, JSON, audio, and video. See `docs/phase-6.md`.
- Self-service password change (see Accounts and preferences).
- Mail administration (`mailadmin`) and ManageSieve settings; see
  `docs/mailadmin.md`.
