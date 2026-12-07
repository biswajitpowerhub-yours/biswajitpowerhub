# Biswajit Power Hub

Electric Scooty showroom website. The public catalogue, prices, offers, advertisements and contact details are edited in the admin panel and stored in Supabase. Nothing on the public site is hardcoded in the pages.

## Stack

Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Supabase Auth, Postgres and Storage, Zod, and React Hook Form.

## Local setup

1. Create a Supabase project.
2. Open the SQL editor and run `supabase/migrations/20261207120000_init.sql`, then `supabase/migrations/20261207143000_showroom_profile.sql`. The second file stores the official showroom profile. It does not overwrite contact details you have already saved.
3. In Authentication → Providers → Email, turn off public sign-ups.
4. Create one admin user in Authentication → Users.
5. Copy that user's UUID and run:

```sql
insert into public.admin_users (user_id)
values ('00000000-0000-0000-0000-000000000000');
```

6. Copy `.env.example` to `.env.local` and fill in the project URL and anon key. Do not put the service role key in the app.
7. Install and start:

```bash
npm install
npm run dev
```

Open `/admin/login`, then add showroom details, batteries, models, variants, offers and advertisements. Published models appear on the site after you save. No redeploy is required.

## Pricing

Selling prices live on each model–battery variant. Offers never change that stored price.

An offer can be a fixed amount or a percentage, and it can apply to every model, selected models, or selected variants. It is used only when it is enabled and the current time is inside its start and end dates. Empty dates mean “no start limit” or “no end limit”.

If more than one offer matches, the customer sees the single largest saving. Discounts are not added together. Percentage savings are rounded to the nearest rupee.

The calculation is in `src/lib/pricing.ts`. Public pages cache that result for about a minute, and every admin save expires the cache immediately. A scheduled offer therefore drops off within a minute of its end time, even if nobody edits the site.

## Deployment

Deploy to Vercel. Set the same environment variables there, plus `NEXT_PUBLIC_SITE_URL` to the production address. The anon key is public by design. Row Level Security only lets visitors read published content, and only rows in `admin_users` can change it.

## Checks

```bash
npm run typecheck
npm run test:pricing
npm run build
```
