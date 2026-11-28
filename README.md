# DSC Modification website (React + Supabase)

## Preview instantly (demo mode)
    npm install
    npm run dev
With no `.env`, the site runs in demo mode: sample products, and the owner panel at `/admin` accepts any login. Data lives only in your browser.

## Go live
1. Create a free project at supabase.com.
2. SQL Editor: paste and run `supabase.sql`.
3. Project Settings > API: copy the Project URL and anon public key into `.env` (see `.env.example`).
4. Authentication > Providers > Email: turn off "Confirm email" so the owner can sign in straight after signing up.
5. Open `/admin` and create the owner account. The first account created becomes the owner.
6. Authentication > Sign In / Providers: turn off "Allow new users to sign up" for extra safety.
7. Push to GitHub, import the repo in Vercel, and add the same two variables as Environment Variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY). Deploy.
