# Final Cyber Hound OS upgrade

## What this version adds

- Real dashboard numbers only. New accounts show zero until real work occurs.
- Setter-first navigation with **Today** as the primary workspace.
- Daily progress bar, remaining-action count, conversations, and bookings.
- Action cards that show the exact next step, personalization clue, and estimated time.
- Inline coaching and approved scripts inside the lead workflow.
- Structured reply handling for interested, question, not now, objection, wrong person, and not interested replies.
- Real notification center with unread counts.
- Automatic Calendly-to-CRM saving through the `calendly-sync` Edge Function, with a manual backup.
- Low-inventory notifications inside the CRM in addition to Resend email warnings.
- Daily "Today’s leads are ready" notifications for setters after distribution.
- Shared appointments page remains visible after booking.

## One-time database update

Run all of:

`supabase/final-psychology-upgrade.sql`

in Supabase SQL Editor.

## Deploy Edge Functions

```bash
npx supabase functions deploy daily-lead-distribution
npx supabase functions deploy create-setter
npx supabase functions deploy calendly-sync
```

## Enable automatic Calendly saving

Create a Calendly personal access token, then save it in Supabase:

```bash
npx supabase secrets set CALENDLY_API_TOKEN=PASTE_TOKEN_HERE
```

The token stays in Supabase and is never placed in the website or GitHub.

Resend must remain configured as:

```bash
npx supabase secrets set RESEND_API_KEY=YOUR_EXISTING_RESEND_KEY
```

## Existing services that remain outside the ZIP

- Supabase project data and Authentication users
- Resend API key and verified sending domain
- Calendly account, availability, event type, and reminder workflows
- Supabase Cron job
- Vercel project and environment variables

After the SQL, function deployments, and Calendly token are complete, the operational step left is importing leads and testing the first assignment batch.
