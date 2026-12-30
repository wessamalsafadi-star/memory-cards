# Agent year recap

A mobile web app that shows each betterhomes agent their year, read from Supabase.
Agents sign in with their work email and a six-digit code.

## Preview without signing in

Add `?demo` to the address (for example `http://localhost:5173/?demo`) to see the recap with sample data.

## Run locally

```bash
cp .env.example .env
npm install
npm run dev
```

## Deploy on Vercel

1. Put this folder in a Git repository and import it in Vercel (framework: Vite), or run `npx vercel` from the folder.
2. In Vercel > Settings > Environment Variables add the three values from `.env.example`.
3. Deploy.

## Supabase settings (project: agent-recap)

In the Supabase dashboard, under Authentication:

1. **Hooks > Before User Created**: enable, type Postgres, function `public.hook_only_recap_emails`.
   Only emails that have a recap row can then sign in.
2. **Hooks > Send Email**: enable, type HTTPS, and paste the production URL of the
   "Agent year recap: send sign-in code" n8n workflow. Supabase then hands each code to n8n, which sends it by company SMTP.
3. **URL Configuration > Site URL**: set to the Vercel address.

## Data

The table `public.agent_recaps` holds one row per agent per year. It is filled by the n8n workflow
"Agent year recap: Engage to Supabase". Agents can read only their own row; nothing in this app can write to it.

## Files

- `src/App.jsx`: sign-in (email, then code) and loading the recap
- `src/Recap.jsx`: the cards and their animations; cards without data are skipped
- `src/sample.js`: sample data for `?demo`
- `src/styles.css`: brand colours, type and motion
- `public/fonts`: IvyMode and IvyEpic brand fonts
