# K&A PRD

## Product Intent
K&A is a romantic shared memory wall built for couples who want a warm, tactile digital space for notes, letters, diary entries, photos, birthdays, and anniversaries.

## Platform Sequence
1. Desktop-first web application.
2. iOS and Android only after the web experience is solid.

## Phase 1
- Monorepo foundation with `pnpm` workspaces and Turborepo.
- Desktop-first web shell with a homepage, top navigation, protected app layout placeholder, empty wall area, and placeholder toolbar actions.
- Shared packages for types, design tokens, data helpers, normalized board configuration, and repo-wide config.

## Later Phases
- Supabase auth, realtime sync, and storage-backed uploads.
- Couple onboarding and invitation flow.
- Persistent board state, birthday reminders, and push or email delivery.
- Native mobile clients with platform-specific UI.
