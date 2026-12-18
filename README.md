# DSC Modification website (React + Supabase)

## Preview instantly (demo mode)
    npm install
    npm run dev
With no `.env`, the site runs in demo mode: sample products, and the owner panel at `/admin` accepts any login. Data lives only in your browser.

## Go live
1. Create a free project at supabase.com.
2. SQL Editor: paste and run `supabase.sql`.
3. Project Settings > API: copy the Project URL and anon public key into `.env` (see `.env.example`).
4. Authentication > Providers > Email: keep "Confirm email" enabled. Set the Supabase Site URL to the deployed site URL so confirmation links return to `/admin`.
5. Open `/admin` and create an account. The confirmation email must be verified before login. The first account created remains the shop owner; later accounts cannot manage products.
6. The database trigger in `supabase.sql` refuses the 21st account. Login attempts are stored server-side and temporarily blocked for 15 minutes after 7 failed attempts. Supabase Auth rate limiting should remain enabled.
7. Push to GitHub, import the repo in Vercel, and add the same two variables as Environment Variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY). Deploy.

In the owner panel, select multiple photos when adding or editing a product to show a photo gallery on its product page. Existing single-photo products continue to work; run the latest `supabase.sql` to add the gallery column to an existing project.
