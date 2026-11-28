# Oparetor safe release
The dashboard uses a consent-based PostgreSQL registry, not Facebook scraping or session cookies. It accepts numeric UIDs only and returns records explicitly registered in the authorized_profiles table. No passwords, Facebook tokens, account checks, or legacy telemetry are enabled.

Setup:
1. Provision or connect a dedicated PostgreSQL database in Vercel Storage.
2. Execute schema.sql with the migration role and give the application role SELECT on authorized_profiles.
3. Add DATABASE_URL (TLS-verified PostgreSQL connection) and OPARETOR_ACCESS_TOKEN (random secret at least 32 characters) in Vercel production environment settings. Never commit them. Use a separate application access token, not a Facebook password or session cookie.
4. Register explicitly authorized profiles via the database console.
5. Deploy and test /api/healthz, dashboard, and authenticated POST /api/profiles. Without configuration the profile API returns 503; with incorrect token it returns 401.
