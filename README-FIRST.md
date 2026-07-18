# Cyber Hound LinkedIn Setter CRM — Setup

## 1. Replace your project files
Copy this folder into your existing project folder. Keep your real `.env.local` file.

## 2. Confirm `.env.local`
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```
The app also accepts `VITE_SUPABASE_ANON_KEY`, but the publishable-key name above is preferred.

## 3. Install and test
```bash
cd /Users/randynyambaka/Projects/cyberhound-os-setters
rm -rf node_modules
npm install
npm run dev
```

## 4. Build the new Supabase database
1. Open Supabase.
2. Open **SQL Editor**.
3. Click **New query**.
4. Copy all of `supabase/setup.sql` into the editor.
5. Click **Run**.

This creates profiles, leads, activities, appointments, goals, notifications, security policies, triggers, indexes, and avatar storage.

## 5. Create your admin login
1. Supabase → **Authentication** → **Users** → **Add user**.
2. Enter your email and password.
3. Keep **Auto Confirm User** enabled.
4. Open `supabase/make-first-admin.sql`.
5. Replace `REPLACE_WITH_YOUR_LOGIN_EMAIL` with your exact login email.
6. Run that SQL in the SQL Editor.

## 6. Create setter accounts
For each setter:
1. Authentication → Users → Add user.
2. Enter their email and temporary password.
3. The database trigger automatically creates their profile as `setter`.
4. To change their name, open Table Editor → profiles and edit `full_name`.

## 7. Import leads
1. Sign into the CRM as admin.
2. Open **Lead Repository**.
3. Use `lead-import-template.csv` as the format.
4. Import the CSV.
5. Assign each lead to a setter.

Required CSV columns:
- first_name
- last_name
- company_name
- decision_maker_title
- linkedin_url

Optional columns:
- recent_post_url
- recent_post_topic
- industry
- notes

## 8. Test the workflow
1. Assign a lead.
2. Sign in as that setter.
3. Open **Today's Queue**.
4. Complete Engage.
5. The lead waits 48 hours.
6. Send the connection request.
7. Mark the connection accepted.
8. Send the personalized video.
9. The lead waits 72 hours.
10. Send the follow-up or book an appointment.

## 9. Production build
```bash
npm run build
```
The included code was build-tested successfully.

## 10. Vercel
Add these environment variables in Vercel:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Then deploy the GitHub repository.
