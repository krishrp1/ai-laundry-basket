# Developer View — Phase 1 audit: A&I Laundry Basket

Commit inspected: `dd6d151` (29 Nov 2026). Code was read directly; README used only to cross-check.

## 1. Architectural pattern

**Next.js App Router monolith on Vercel serverless (`bom1`)**: a public marketing site with lead-capture forms, plus a private admin back office. Prisma 7 (`adapter-pg`) over Supabase Postgres; Resend for email.

- Evidence: route groups `app/(marketing)` and `app/admin/(dashboard)`; Server Actions in `lib/actions/`; one Route Handler `app/admin/export/[resource]/route.ts`.

## 2. Key folders

| Folder | Responsibility |
|---|---|
| `app/(marketing)/` | Public pages: home, services, pricing, quote, contact, about, FAQ, legal |
| `app/admin/` | Login, forbidden page, dashboard (customers, orders, quotes, messages), CSV export |
| `components/sections/` | Marketing sections, quote form, contact form, price estimator |
| `components/estimator/` | Client-side price estimator UI |
| `components/admin/` | Admin list/detail/status UI |
| `lib/actions/` | Public actions (`quote`, `contact`) and admin actions (`admin/auth`, `admin/quotes`, `admin/orders`, `admin/messages`) |
| `lib/data/` | Admin read queries, list params, export |
| `lib/email/` | Resend client, `send.tsx`, React Email templates |
| `lib/` (root) | `session.ts`, `auth/dal.ts`, `rate-limit.ts`, `spam-guards.ts`, `pricing-engine.ts`, `scheduling.ts`, `csv.ts`, `env.ts`, `request-ip.ts` |
| `config/` | `pricing.ts`, `site.ts`, `social.ts` |
| `prisma/` | `schema.prisma`, 6 migrations, `seed.ts` |

## 3. Entry points and routing

- Root `app/layout.tsx`; error boundaries `app/error.tsx`, `app/global-error.tsx`; `not-found.tsx`; metadata routes `robots.ts`, `sitemap.ts`, `icon.tsx`, `apple-icon.tsx`, `opengraph-image.tsx`.
- `proxy.ts` (`proxy`, matcher `/admin/:path*`): cookie-presence redirect to `/admin/login`; comment says real enforcement is in the DAL.
- `app/admin/(dashboard)/layout.tsx` gates the dashboard through `getCurrentAdmin()`.
- Route Handler: `GET /admin/export/[resource]` → `requireSuperAdmin()` → CSV (`text/csv`, `no-store`, 404 for unknown resource).

## 4. State and persistence

- Server state via `lib/data/*`; per-request memoisation with React `cache()` (`verifySession`, `getCurrentAdmin`).
- Client: quote/contact forms with `useActionState`; price estimator computes in the browser (`lib/pricing-engine.ts` `computeEstimate_UI`).
- Browser storage: theme only (`next-themes`). No app `localStorage`/`sessionStorage` keys found.

## 5. Data storage and schema

Models (`prisma/schema.prisma`): `Customer`, `PickupAddress`, `Service`, `QuoteRequest`, `LaundryOrder`, `OrderStatusHistory`, `ContactMessage`, `AdminUser`, `RateLimitHit`; 8 enums (`CustomerType`, `ContactMethod`, `Urgency`, `RecurringFrequency`, `QuoteStatus`, `ContactStatus`, `OrderStatus`, `AdminRole`).

- 6 migrations: init, drop attachment fields, trigram search indexes (`pg_trgm`), least-privilege app role, form consent, RLS enable+force with app-role BYPASSRLS.
- `Service` exists in the schema and seed but the site's code does not read it (prices come from `config/pricing.ts`).

## 6. Auth lifecycle (admin only; the public site has no accounts)

- `loginAdmin` (`lib/actions/admin/auth.ts`): rate-limited, bcrypt compare against `DUMMY_HASH` for unknown emails (timing-safe), `createSession`.
- Session: HS256 JWT cookie `admin_session`, httpOnly, `sameSite=lax`, 7 days; payload `adminId`, `email`, `role` (`lib/session.ts`).
- `getCurrentAdmin` re-reads the admin row each request; `requireSuperAdmin` gates deletes and CSV export (redirects to `/admin/forbidden`).

## 7. APIs and external integrations

- Public Server Actions: `submitQuoteRequest`, `submitContactMessage` — honeypot/timing spam signals (`checkFormSpamSignals`, silent fake success), Zod validation, Postgres rate limit (quote 5 per 10 min per IP), `withSubmissionLock` (transaction-scoped advisory lock) for duplicate submits, email sent with `after()`.
- Admin actions: `updateQuoteStatusAction`, `deleteQuoteRequestAction`, `convertQuoteToOrderAction` (transaction: order + history + quote status), `updateOrderStatusAction`, `updateMessageStatusAction`, `deleteMessageAction`, `logoutAdmin`.
- Resend (`lib/email/client.ts`): optional; forms still save when it isn't configured.
- Env var names (validated in `lib/env.ts`): `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `RESEND_API_KEY`, `EMAIL_FROM`, `BUSINESS_NOTIFICATION_EMAIL`, `NEXT_PUBLIC_SITE_URL`; `DIRECT_URL` for the Prisma CLI.

## 8. Commands

`npm run dev`, `npm run build`, `npm run lint`, `npx tsc --noEmit`, `npm test` (Node test runner via `tsx --test`, 65 tests). CI (`.github/workflows/ci.yml`): typecheck, lint, test (no build). No Playwright dependency in `package.json` (the e2e run earlier in the session used an external script).

## 9. UI conventions

Tailwind v4 tokens in `app/globals.css` (terracotta/ink-brush identity), shadcn on Base UI, `lucide-react`, light/dark via `next-themes`. No CSS Modules yet.

## 10. Risks and unknowns

- Rate limiter prunes old rows opportunistically (2% of calls) — table growth is bounded only probabilistically.
- `pg_trgm` installed in the `public` schema (Supabase advisor warning).
- CSV export prefixes formula characters (`lib/csv.ts` `toCsv`) — formula injection handled.
- `Service` table unused by the app (seed only).
- Not inspected in depth: individual marketing section components, React Email template markup, shadcn primitives.
