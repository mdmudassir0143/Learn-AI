# Learning site

A self-paced AI engineering course: 130 lessons planned, lessons 1 to 4 written, 18 and 19 as previews.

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

To put the site online, deploy this folder with the two `NEXT_PUBLIC_` settings, add its address to `supabase/config.jsonc`, push, and add it in the Google client too.

## Add a lesson

Copy a file in `src/content/lessons`, change it, and add it to `src/content/index.ts`. `npm test` runs its Python examples and answers.

## Check everything

`npm run check` runs types, lint, unit and database tests, and the build. `npm run e2e` uses the site in Chrome.
