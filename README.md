# Purushotham Ganta — Developer Portfolio

A React, TypeScript and Vite portfolio. Supabase stores the published portfolio content; the same data drives the website and generated PDF. The `/admin` page provides authenticated JSON editing and publishing.

## Run locally

```bash
npm install
npm run dev
```

Without Supabase environment variables, the app uses the sample profile in `src/data/resume.ts` as a local preview. To use live data locally, copy `.env.example` to `.env.local` and provide the Supabase project URL and publishable/anon key.

## Connect Supabase

1. Create a Supabase project.
2. In the Supabase SQL Editor, run `supabase/schema.sql` to create the content table and row-level security policies.
3. In Supabase Authentication, create/invite the admin user. Disable public sign-ups; the site intentionally has no sign-up flow.
4. Copy the project URL and publishable (or legacy anon) key into `.env.local`:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```

5. Run the app and open `/admin`. Sign in with the admin account, update the resume JSON, then publish. The sample profile is provided as the initial editor template.

The database stores one JSONB content document per admin user. RLS allows anyone to read published content, while authenticated users can only write their own row. Never put the Supabase service-role/secret key in this frontend project.

## Deploy to Vercel

Import the repository into Vercel and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the project's Environment Variables for the environments you use. Redeploy after setting or changing them. `vercel.json` routes `/admin` to the SPA entry point.

The public site requires a published row. If Supabase is configured but nothing has been published, the site provides a link to `/admin`; if Supabase is unreachable or content is invalid, it displays an error instead of silently showing stale sample data.

## Build

```bash
npm run build
npm run preview
```

Before publishing, verify all sample information in the admin editor, including contact details, employment dates, experience duration, skill claims and project status.
