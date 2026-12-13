# ASCEND 21 · Account setup

[Guest play](https://ascend-aster.wavymallard32.chatgpt.site/guest) uses local storage. Anyone with this browser profile can see that guest hero. Clearing site data removes it. To transfer progress, select Guest · Device → Export backup. Sign in, open Account & sync and import the JSON. This replaces that account’s progress. Export any existing hero first. Keep backups private.

Existing ChatGPT saves remain available. A new provider gets a separate save even if the email matches.

## Enable email accounts

1. At https://supabase.com/dashboard create a project and keep its database password private. ASCEND uses Supabase for authentication only. Game saves stay in the site's D1 database.
2. Under Authentication → Providers, enable Email, allow new registrations and keep Confirm email enabled. Configure custom SMTP for email delivery to the public. The default email service restricts recipients and rates.
3. In Authentication → URL Configuration set the Site URL to https://ascend-aster.wavymallard32.chatgpt.site and allow both exact redirects below.

   - https://ascend-aster.wavymallard32.chatgpt.site/access
   - https://ascend-aster.wavymallard32.chatgpt.site/reset

4. In Connect or Project Settings → API Keys find the project URL and publishable key. Set the hosting environment variables SUPABASE_URL (https://your-project-ref.supabase.co without a trailing slash) and SUPABASE_PUBLISHABLE_KEY (sb_publishable_…). Redeploy. Never use a secret key, service_role key or database password here.
5. At /access test registration and recovery using the same browser for the email link. Check that an account syncs across two devices and that signing out removes the local account save.

## Optional Google login

Enable Google in Supabase Authentication → Providers. In Google Cloud create a Web application OAuth client and register the exact callback URL shown by Supabase. Enter the Google client ID and secret only in Supabase. Set GOOGLE_ENABLED=true on the site and redeploy after configuring consent and provider access.

## Development

Use Node 24 and Python 3. Run npm ci and npm test. Serve only behind the Sites identity gateway with D1 bound as DB. The gateway must control the oai-authenticated-user headers. Supabase tokens are checked by the Worker with the configured provider on each API call. Tests simulate provider responses.
