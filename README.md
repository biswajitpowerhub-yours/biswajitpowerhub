# Biswajit Power Hub

A configurable electric scooter showroom website with a public catalogue and a protected admin panel. Catalogue content, prices, offers, advertisements, showroom details, and media are managed through Supabase.

## Stack

Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Supabase Auth, Postgres and Storage, Zod, and React Hook Form.

## Local setup

Use Node.js 22 LTS.

1. Create a Supabase project.
2. Run the SQL files in `supabase/migrations` in filename order.
3. In Supabase Authentication → Providers → Email, turn off public sign-ups.
4. Create an admin user in Authentication → Users, copy the user UUID, and add it to the admin allowlist:

   ```sql
   insert into public.admin_users (user_id)
   values ('00000000-0000-0000-0000-000000000000');
   ```

5. Copy `.env.example` to `.env.local` and replace the placeholders. Never put a Supabase service-role key in this app.
6. Install dependencies and start the site:

   ```bash
   npm ci
   npm run dev
   ```

7. Open `/admin/login`, then add batteries, models, variants, offers, and showroom details. A model appears publicly after it has an active variant and is published.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key; database access is constrained by RLS |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for metadata and the sitemap; set this to the production domain in Vercel |

Keep `.env.local` and deployment secrets out of Git. The anon key is designed for client use; never use or expose a service-role key here.

## Offers and pricing

Selling prices belong to model–battery variants. Offers can be fixed amount or percentage discounts and can apply globally, to selected models, or to selected variants. When several offers apply, customers see the single largest saving. Discounts do not stack, and the stored selling price is never changed.

Offer data and its scope are saved in one database transaction. If the offer or any selected model/variant cannot be saved, the whole operation rolls back.

Public catalogue data is cached for about one minute. Admin changes invalidate that cache immediately; a scheduled offer also expires from the public catalogue within one minute of its end time.

## Production checklist

- Run all migrations in order before deploying a new version.
- Disable public sign-ups and provision admin users explicitly.
- Set `NEXT_PUBLIC_SITE_URL` to the canonical production domain.
- Confirm Supabase Row Level Security is enabled and keep the service-role key out of this repository.
- Review the catalogue, prices, contact links, and legal text before publishing.

## Checks

```bash
npm ci
npm run lint
npm run typecheck
npm run test:pricing
npm run test:format
npm run build
```
