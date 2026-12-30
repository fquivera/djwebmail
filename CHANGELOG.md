## v1.1.0 (2026-12-30)

### Feat

- **common**: add accessible password visibility toggle to forms (#112)

### Build

- **deps**: bump sqlparse from 0.6.0 to 0.6.1 (#113)
- **deps**: bump django-debug-toolbar from 8.0.0 to 9.0.0 (#110)
- **deps**: bump redis, commitizen, and ruff (#111)

## v1.0.4 (2026-12-15)

### Fix

- **mail**: constrain search scope select width in list header (#106)
- disable gunicorn control socket in containers (#104)

### Build

- **deps**: bump uv docker image from 0.8 to 0.13 (#105)

## v1.0.3 (2026-12-15)

### Build

- **deps**: bump django from 5.2.19 to 5.2.20 (security release addressing 7 CVEs) and ruff from 0.17.6 to 0.17.7 (#101)
- **deps**: bump cryptography from 50.0.2 to 51.0.1 (OpenSSL 4.1.1 wheels, Fernet fixes) (#100)
- **deps**: bump gunicorn from 26.2.0 to 27.0.1 (strict HTTP/1.1 RFC 9110/9112 compliance, gthread graceful keep-alive drain) (#99)

### CI

- **ci**: bump astral-sh/setup-uv from 10.4.0 to 10.4.2 (#97)

## v1.0.2 (2026-12-02)

### Fix

- **mailadmin**: return 200 for invalid admin forms (#92)
- **mail**: return 200 for invalid filter and vacation forms (#91)
- **compose**: re-render invalid compose form with 200 (#90)
- **preferences**: re-render invalid settings forms with 200 (#89)
- **contacts**: re-render invalid contact form with 200 (#88)

### Refactor

- **skills**: consolidate project skills into core and UI layers (#87)

## v1.0.1 (2026-12-02)

### Build

- **deps**: bump the python-dependencies group with 6 updates (django 5.2.19, nh3 0.3.8, imapclient 4.3.0, redis 8.2.0, ruff 0.17.6, commitizen 4.20.1) (#81)
- **deps**: bump the python-dependencies group with 3 updates (#75)

### CI

- **ci**: bump astral-sh/setup-uv from 10.3.2 to 10.3.3 (#77)
- **ci**: configure dependabot to target develop branch (#76)

## v1.0.0 (2026-10-30)

### Feat

- **compose**: auto-save drafts to IMAP Drafts mailbox, live indicator and resume draft editing (#72)
- **brand**: standardize official dual-color wordmark (#0C4B33 / #1E88E5) across all templates (#70, #71)
- **docs**: add official launch documentation, sysadmin guide, contributing handbook, and deployment runbook

## v0.6.1 (2026-10-30)

### Fix

- **mail**: preserve authenticated socket in ManageSieve context manager and fix literal response parsing (#68)

## v0.6.0 (2026-10-30)

### Feat

- **mailadmin**: add distribution lists and virtual aliases with multi-driver support (#66)
- **preferences**: add trusted senders allowlist and blocked senders denylist (#65)
- **preferences**: add rich html and multi-signature management (#63)
- **mail**: add out-of-office vacation auto-responder via sieve (#62)
- **ui**: add compose image insert, fix batch select-all, back button and translations (#61)

### Fix

- **preferences**: refine signatures UI, compose dropdown, and media persistence (#64)

## v0.5.2 (2026-10-29)

### Fix

- **mailadmin**: serve media files in production

## v0.5.1 (2026-10-29)

### Fix

- **mail**: handle tuple id_data in detect_imap_engine

## v0.5.0 (2026-10-29)

### Feat

- **mail**: add Carbonio-style Sieve filters UI in settings and modal builder (#57)
- **mail**: add Sieve RFC 5228 engine, ManageSieve client and database fallback (#56)
- **mail**: add visual and audio notifications for new incoming emails (#55)
- **mailadmin**: add diagnostics dashboard and service health probes (#54)
- **mailadmin**: add mail accounts and storage quotas management (#53)
- **mailadmin**: add corporate identity branding and admin security (#52)
- **common**: make header and footer sticky with responsive mobile layout (#51)
- **common**: add global footer and about modal with imap engine detection (#49)

### Fix

- **i18n**: recompile spanish mo catalog without mojibake and add guard test (#50)

## v0.4.2 (2026-10-28)

### Feat

- **mail**: implement 2-stage message deletion with Trash folder lifecycle (#47)
- **compose**: optimize compose view and formatting toolbar for mobile viewports (#46)
- **mail**: improve responsive layout and navigation for mobile and tablet (#45)

## v0.4.1 (2026-10-27)

### Fix

- **mail**: preserve image dimensions and constrain message body images (#43)

## v0.4.0 (2026-10-27)

### Feat

- **accounts**: add password management and security recommendations (#41)
- **mail**: add blocking modal attachment viewer (#40)
- **mail**: add single, batch, and shortcut message archiving (#39)
- **contacts**: add RFC 7095 jCard contacts module and compose autocomplete (#38)
- **mail**: add user-created IMAP folders and nested subfolders (#37)
- **preferences**: add owner display name and account label identity (#36)

## v0.2.1 (2026-10-26)

### Fix

- **preferences**: use gettext_lazy for model Meta verbose names

## v0.2.0 (2026-10-26)

### Feat

- **mail**: add batch selection toolbar and auto-create Sent folder (#32)
- **mail**: add account signature, remote image policy, and Sent append (#31)
- **ui**: modernize home, login, and settings interfaces (#30)
- **mail**: add row hover quick actions and redesign message viewer (#29)
- **compose**: add rich text editor, plain text toggle, and bcc support (#28)
- **mail**: modernize visual layout with 3-pane app shell and icons (#27)
- **mail**: add global message search (#26)
- **mail**: add responsive shell, palette, and optimistic flags (#25)
- **mail**: add folder-scoped message search (#24)
- **preferences**: add settings UI and accessibility polish (#23)
- **compose**: add attachments and draft autosave (#22)
- **compose**: add compose, reply, forward, and SMTP send (#21)
- **mail**: add delete with confirmation dialog (#20)
- **mail**: add move-to-folder action (#19)
- **mail**: add message flags (mark read and star) (#18)
- **mail**: add message attachments and inline images (#17)

## v0.1.0 (2026-10-23)

### Feat

- **mail**: add anti-SSRF image proxy and load-images action (#15)
- **security**: enforce strict CSP and harden HTMX (#14)
- **mail**: add sanitized message viewer with remote-content blocking (#13)
- **mail**: add folder tree and HTMX message list (#11)
- **dev**: add local mail stack and functional tests (#9)
- **accounts**: add IMAP login and server-side session (#8)
- **preferences**: add per-account mail preferences (#7)
- **accounts**: add request-scoped IMAP service (#6)
- **config**: scaffold Django project with split settings (#4)

### Fix

- **security**: keep same-origin referrer for CSRF (#10)
