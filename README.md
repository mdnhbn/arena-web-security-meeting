# Arena Web Security Student Private Meeting — registration

Vercel app for the optional Cyber Security and Ethical Hacking discussion. The public form collects name, Gmail address, phone, country and interest. It returns the current join link after a successful registration. Admins can change the link and event details at `/admin`; the new link takes effect without a redeploy. Registration data stays in a private Supabase database, not in the public GitHub repository.

Attendee data and the join link are stored in a private Supabase database. They are never written to the public GitHub source repository. The public meeting-info endpoint does not reveal the link.

## Deploy with Vercel and GitHub

1. Push this project to the root of the GitHub repository connected to Vercel. Vercel builds and hosts the site; GitHub is the source repository.
2. Create a Supabase project. Open **SQL Editor**, run [schema.sql](schema.sql), and copy the project URL and **service role** key from Project Settings → API. The service-role key is server-only; never add it to a `public/` file.
3. In Vercel project settings, add these environment variables for Production (and Preview if needed):
   - `SUPABASE_URL`: Supabase project URL
   - `SUPABASE_SERVICE_ROLE_KEY`: service-role key
   - `ADMIN_PASSWORD`: a unique, long admin password
   - `SESSION_SECRET`: a random secret of at least 32 characters
4. Redeploy after adding the variables. Open `https://YOUR-VERCEL-DOMAIN/admin.html`, sign in, and save the event title, date, Bangladesh time and join link.
5. Share the Vercel homepage URL with students. After a form submission, the current join link appears. If an admin changes the URL, the next successful registration receives the updated link; no build is needed.

The event copy is the announcement supplied for the optional discussion at 9:30 PM Bangladesh time. Admin settings let you change the displayed date and time.

## Admin and attendee data

- Admin sessions use a signed, HttpOnly, Secure, SameSite=Strict cookie and expire after eight hours.
- Only the server-side API uses the Supabase service-role key. Row-level security is enabled with no public policies.
- Registration details are visible only in the authenticated admin panel and private Supabase database.
- The admin panel can list the latest 500 registrations and update the event link/details.

For an actual production use, use a strong unique admin password, keep Vercel/Supabase credentials private, and review retention needs for personal information.

