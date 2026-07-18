# Cyber Hound OS — Final Setter Operations Setup

## Included in this project

- Admin-created setter accounts.
- Admin-editable Playbook with optional video/embed links.
- Calendly booking using `https://calendly.com/randy-cyberhoundsec/30min`.
- Shared appointment records with setter, prospect, company, date/time, notes, and status.
- Automatic assignment of 100 fresh unassigned prospects per active setter.
- Duplicate protection by assigning only unassigned `new_lead` records.
- Inventory check for the next morning's distribution.
- Resend warning email to `Randy@CyberHoundSec.com` when more prospects are needed.
- Detailed email results: `email_status`, `email_error`, and `resend_message_id`.

## Already completed in the live Supabase project

- `supabase/setter-operations-upgrade.sql` was run.
- `daily-lead-distribution` was deployed.
- `RESEND_API_KEY` was saved as a Supabase secret.
- `alerts.cyberhoundsec.com` was verified in Resend.
- Sender used by the function: `Cyber Hound OS <notifications@alerts.cyberhoundsec.com>`.
- The warning email was tested successfully.
- Supabase Cron and `pg_net` were installed.
- A daily Cron job was created for 8:00 AM CDT using `0 13 * * *`.

## Only needed after restoring this project into a different Supabase project

1. Run `supabase/setter-operations-upgrade.sql` in Supabase SQL Editor.
2. Deploy the function:
   `npx supabase functions deploy daily-lead-distribution`
3. Save the Resend key as a secret:
   `npx supabase secrets set RESEND_API_KEY=YOUR_RESEND_API_KEY`
4. Verify `alerts.cyberhoundsec.com` in Resend.
5. Install Supabase Cron and `pg_net`.
6. Create a daily Edge Function Cron job:
   - Function: `daily-lead-distribution`
   - Method: `POST`
   - Body: `{}`
   - Timeout: `5000`
   - Schedule during CDT: `0 13 * * *`
   - Schedule during CST: `0 14 * * *`

## What remains

Upload prospects through Lead Repository, then verify the first real assignment batch and setter workflow.

## Security note

The Resend API key, Supabase service-role key, and Cron configuration are intentionally not stored in this ZIP. Secrets belong in Supabase, not in website files or GitHub.
