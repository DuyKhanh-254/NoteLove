# K&A Architecture

## Repo Structure
- `apps/web`: Next.js App Router application and the only place web UI components live.
- `apps/mobile`: Expo placeholder only for now. No production mobile UI is built in Phase 1.
- `packages/core`: normalized board helpers and pure platform-agnostic logic.
- `packages/types`: shared TypeScript types and zod schemas.
- `packages/design`: shared design tokens only, exported as plain values and CSS variables.
- `packages/data`: shared storage path helpers, serialization helpers, and typed query helpers.
- `packages/config`: shared TypeScript, ESLint, and Prettier config.

## Why UI Is Not Shared Across Web And Mobile
- Web and mobile have different interaction models, layout constraints, and rendering primitives.
- Sharing rendered React components across Next.js and Expo usually creates the wrong abstraction boundary early and makes both platforms worse to evolve.
- The stable thing to share is system-level logic: types, tokens, validation, serialization, and normalized layout helpers.
- This repo is structured so product behavior can be shared later without coupling the visual layer.

## Web Foundation
- The web app is desktop-first and optimized for large screens first.
- Phase 1 ships a homepage at `/` and a protected app layout placeholder at `/app`.
- The `/app` surface includes the top navigation, empty wall area, and placeholder toolbar actions so later features can plug into stable chrome instead of replacing it.

## Visual System Notes
- The visual source of truth now comes from the local UI pack: warm translucent top bar, scrapbook asymmetry, tactile paper surfaces, white instant-print frames, and soft ambient shadows.
- Typography is fixed to `Noto Serif` for headlines, `Plus Jakarta Sans` for body UI, and a single handwriting accent font for emotional notes.
- The loading motif is treated as a reusable web primitive rather than a one-off splash screen.

## Shared Foundations
- Design tokens live in `packages/design` and cover colors, spacing, shadows, paper-like surfaces, and motion constants.
- Normalized wall and string configuration lives in `packages/core` so layout math stays portable across future screen sizes.
- Boundary validation belongs in `packages/types` through zod schemas and inferred types.

## Phase 2 Backend Shape
- Supabase is the system of record for auth, Postgres, RLS, and Storage.
- Passwordless sign-in uses Supabase email OTP / magic-link delivery with a Next.js callback route and cookie-backed SSR sessions.
- `packages/types` contains the shared zod input schemas and the typed database snapshot used by the web app.
- `packages/data` keeps invite-code formatting and storage path helpers platform-agnostic.

## Data Model
- `profiles` is the local projection of `auth.users` and is created automatically by a trigger.
- `couples` defines the shared couple space and carries the invite code.
- `couple_members` links exactly one or two users to a couple. `user_id` is unique, so a user belongs to only one couple in V1.
- `relationship_settings` stores relationship start date and reminder preferences.
- `wall_items` is the shared parent table for board placement and normalized layout state.
- `note_items` and `photo_items` are subtype tables keyed by `wall_item_id`.
- `calendar_events`, `holiday_dates`, `notifications`, and `device_tokens` are created now so later phases can extend reminders and mobile push without a schema reset.

## Security Model
- Every user-facing table has Row Level Security enabled and forced.
- Couple-scoped tables use membership checks through `public.is_couple_member(...)`.
- `notifications` and `device_tokens` are user-scoped on top of couple membership, so one partner cannot read the other partner's delivery state unless explicitly intended later.
- Storage is private. The `couple-media` bucket is protected with policies that derive the `couple_id` from the object path.
- Service role keys stay server-only and are not used in the browser.

## Onboarding Flow
- Users sign in first, then land on `/app`.
- If the signed-in user is not in a couple yet, `/app` renders onboarding instead of the shared workspace.
- Couple creation and invite-code joining are implemented as SQL RPC functions:
  - `create_couple_space(...)`
  - `join_couple_space_by_code(...)`
- These RPCs are `security definer` on purpose because a user is not yet a member when creating or joining. The tables themselves remain RLS-protected for all normal reads and writes.
- A trigger prevents a third user from joining an already-full couple space.

## Tooling
- `pnpm` workspaces manage the monorepo package graph.
- Turborepo is configured for later orchestration and cacheable tasks as the codebase grows.
- Shared linting, formatting, and TypeScript rules are defined once in `packages/config`.
