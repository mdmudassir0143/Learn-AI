# Learning site

Live at https://learn-ai-bice.vercel.app. Every push to `main` on GitHub publishes it again.

A self-paced AI engineering course: 130 four-hour sessions over six months. All lessons use Learn, Code, Build, Check and Finish. Any lesson can be previewed. Completion stays sequential. In Build, lessons 1–49 offer browser practice from browser-builds.json alongside the full project. Lessons 50–130 use guided.ts, cases.json, labs.json, integrations.ts and drills.ts in src/content. Python simulations run in a browser worker. Live integrations require a separate environment and provider access. Keep all IDs stable for saved progress. Use synthetic data and mark replays separately from live results.

## Start it on this computer

```
npm install        # only the first time
npm run build      # after any change
npm start          # then open http://localhost:3000
```

While editing, use `npm run dev` instead of the last two commands.

Without account settings, work is saved in the browser only. When sign-in is set up, work done at the same address moves into the first account that signs in on that browser.

## Accounts

Sign-in is with Google, and progress is stored in Supabase. Sign-in rules are in `supabase/config.jsonc` and the tables are in `supabase/migrations`.

`.env.local` holds the private settings and is ignored by Git: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Never put a Supabase secret key here. Without the two Supabase settings the site runs on this device only.

After changing the sign-in rules or tables, with the project linked (`npx supabase link`):

```
set -a; . ./.env.local; set +a
npx supabase config diff
npx supabase config push
npx supabase db push --remote
```

If the public address changes, update it in `supabase/config.jsonc` and push the rules again. The Vercel project needs the two `NEXT_PUBLIC_` settings.

## Add a lesson

Copy a file in `src/content/lessons`, change it, and add it to `src/content/index.ts`. `npm test` runs its Python examples and answers.

## Check everything

`npm run check` runs types, lint, unit and database tests, and the build. `npm run e2e` uses the site in Chrome.
