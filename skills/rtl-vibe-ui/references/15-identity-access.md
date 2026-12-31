# Identity and access UX for Persian products

[Offline synthetic lab](../examples/identity-lab.html). The simulator uses public
fixtures only. It never authenticates anyone. Never reuse its decisions, fake
codes, local clock, URL flags or role selector as a production control.

## Choose a surface

- A frequent internal task favors a compact centered form. For a branded
  desktop gateway, give one side to a distinctive visual and keep credentials
  together on the other. On mobile prioritize fields, recovery and submit.
  Preserve labels, focus, contrast and reduced motion across variants.
- Decide whether identifier-first discovery is needed for organization routing.
  Identify the organization before a redirect, show cancellation and provide a
  safe path back. Offer only configured providers. Never imitate a provider's
  credential dialog. Treat a canceled passkey prompt as recoverable.
- Prefer visible Persian labels, semantic forms, native submit, input purpose
  and autocomplete (username, current-password, new-password, one-time-code).
  Allow paste, autofill and password managers. Provide an accessible reveal
  button and announce errors without exposing account existence. Don't mutate
  secrets or silently normalize usernames. Isolate codes and mixed text.
- For OTP use one text control with numeric input mode, preserve leading zeros,
  convert only supported digit sets, and accept a pasted code. Do not force
  transcription, timed puzzles or remembering secrets. Provide an accessible
  alternate path. Announce expiry and resend availability once, not every tick.
  Bind the challenge to its purpose and destination. Invalidate replaced codes.
- Distinguish account creation, enrollment, step-up, recovery and factor
  replacement. Confirm possession before activating a factor. Use a protected
  channel and a project-approved recovery route for lost devices. Display
  recovery secrets only in the intended ceremony. Keep them out of telemetry,
  persistent browser state, previews and support logs.

## Session and lifecycle

Use server-issued deadlines and revocation. A countdown or cross-tab message
only updates presentation. On expiry, hide privileged views, cancel outstanding
work and recheck identity, tenant, record version and permission before resuming.
Resume only the same user's permitted draft. Never replay a financial write.
Offer separate current-device and all-device logout with clear consequences.

For invites and provisioning, show owner, source of truth, scope, status,
expiry, resend and revocation. Mark directory-owned fields. On transfer or
offboarding review sessions, groups, delegations, pending approvals and ownership.
Require a scoped selection count for bulk actions. Detect stale revisions,
protect the last administrator and preview changes before committing.

## Decisions and review

Use stable operation and resource IDs. Ask the host for precedence across
direct grants, group roles, explicit restrictions, delegated authority and
resource context. Deny unknown decisions. Separate visibility, availability,
and permission to execute. Scope by organization, branch, period, owner,
document state and amount where required. Restrict fields before delivery,
including search, totals, files, cached responses and accessible names.

Use real table headers, labeled checkboxes and mixed parent states. Show the
source of each effective decision only to authorized reviewers. Compare roles,
highlight changed permissions with text and color, and preview affected users.
Role preview uses synthetic records and never switches real identity. Check
self-approval, conflicts, delegation expiry and a grantor losing authority.
Provide request, approval, rejection, expiry and appeal paths where configured.
Audit actor, target, reason, time and version separately from UI history.

## Web and ASP.NET Core

The identity provider owns authentication. The application authorizes every
request, resource and export download. With ASP.NET Core Identity, use the
host's account and sign-in services. Model operations as policies with
requirements and handlers. Use IAuthorizationService.AuthorizeAsync with the
actual resource for ownership, limits and tenant decisions. Pass only the
needed capability projection to the view. Handle challenge and forbidden
separately. Recheck on stale policy changes and before writing. Protect
cookie-authenticated writes against CSRF and allowlist return destinations.

Test keyboard, mobile, screen reader, lost connection and expiry mid-edit.
Test allowed and denied fixtures across menu, command, form, report and export.
Use integration tests for server denial and state invalidation.

Sources: [WCAG 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html),
[OWASP Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html),
[Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html),
[Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html),
[Identity](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity),
[Policies](https://learn.microsoft.com/en-us/aspnet/core/security/authorization/policies).
