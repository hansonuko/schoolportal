# CLAUDE.md — frontend/

Next.js (App Router) + TypeScript + Tailwind + Shadcn UI + Framer Motion, deployed to Cloudflare Workers via `@opennextjs/cloudflare`. Read root `CLAUDE.md` and `../docs/BLUEPRINT.md` first — this file only covers frontend-specific rules.

## Hard Constraints

1. **Cloudflare Workers CPU limit: 10ms per request.** This is the single most important constraint in this repo.
   - No PDF generation, image transformation, or heavy synchronous loops in any `app/api/**/route.ts` handler.
   - Report cards, broadsheets, transcripts, receipts: fetch structured data via a thin API route, render the PDF **client-side** with `@react-pdf/renderer` (preferred) or `jsPDF`.
   - If a computation genuinely needs server execution and exceeds what's safe on Workers, it belongs in a Supabase Edge Function, not here.
2. **`(marketing)` vs `(portal)` route groups are architecturally separate.**
   - `src/app/(marketing)/` — this client's bespoke public site. Do not import from `src/components/portal/`. Do not assume anything here will be reused for another client.
   - `src/app/(portal)/` — the reusable management system. Must stay driven by `src/lib/branding.config.ts` and feature flags, never hardcoded to one client's branding/copy.
3. **Never hand-edit `src/types/database.types.ts`.** It's generated from `backend/`. If a type is wrong, fix the migration in `backend/` and regenerate.
4. **No service-role key, Paystack secret key, or Termii API key ever reaches client-side code.** Anything prefixed `NEXT_PUBLIC_*` is assumed to be visible to every visitor — audit before adding that prefix to anything.
5. **Division scoping is enforced server-side (RLS) — the frontend must not rely on hiding UI as its only access control.** Hiding a nav item for a non-Super-Admin role is a UX nicety, not a security boundary; assume a curious user can hit the route directly.

## Design System

- `src/styles/design-tokens.css` is the fixed future-luxury visual language (typography scale, spacing, radius, glassmorphism, elevation, motion) shared by every install — import it once globally, never fork it per client.
- "Future-luxury": glassmorphism, refined typography, generous whitespace, dark/light mode as a fixed design language across all client installs — clients customize color tokens/logo/fonts via `branding.config.ts` (which overrides only the `--brand-*` variables in `design-tokens.css`), not the interaction design itself.
- Framer Motion for layout animation, staggered reveals, tactile button states — favor transform/opacity-driven animation (GPU-cheap) over JS-heavy effects, given the 3G/4G performance target.
- Shadcn UI components as the base primitive layer; customize via Tailwind tokens, not by forking component internals per client.

## Working Agreements

- No comments explaining what code does. A short comment is fine only for a non-obvious constraint (e.g. `// client-side only — Workers 10ms limit`).
- No speculative abstractions ahead of a second real use case — especially tempting here because "reusable for many clients" invites premature generalization. Build for the current client's config; generalize only when a second client's requirement actually differs.
- Test on throttled mobile network conditions before calling a UI feature done, not just desktop devtools at full speed.
