# SANNESS

**Le monde se connecte.** SANNESS is a social platform project with a legacy static/PWA web experience and a newer Next.js application.

## Repository structure

- `apps/web`: the modern web application built with Next.js App Router, React and TypeScript.
- `supabase/`: database migrations, policies and backend configuration.
- `docs/`: architecture, deployment and product documentation.
- Root-level HTML, CSS and JavaScript files: the legacy static/PWA experience currently published by the GitHub Pages workflow.
- `.github/workflows/`: CI, static-site publishing and Android TWA build workflows.

There is currently **no Expo / React Native application source tree** in this repository. The Android packaging workflows use Bubblewrap to create a Trusted Web Activity (TWA) around the web experience. Do not describe this as a native React Native app or as an iOS app.

## Modern web application

Requirements: Node.js 22 and npm.

```bash
cd apps/web
cp .env.example .env.local
# Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local
npm install
npm run dev
```

Open http://localhost:3000.

Useful checks:

```bash
npm run lint
npm run build
```

The GitHub Actions workflow `.github/workflows/web-check.yml` runs lint and build checks for changes to `apps/web`.

## Current implementation

The Next.js application includes code for:

- Supabase authentication and server/browser session handling.
- Feed views for recent posts, followed accounts and a simple explainable “For you” ordering.
- Post interactions such as likes, comments, saves, sharing and reporting.
- Profiles, discovery, stories, notifications and follow relationships.
- Direct messaging with Supabase Realtime updates.
- Video and marketplace interfaces.
- Account security, MFA-related checks, cookie consent and moderation interfaces.
- Local feed controls to hide a post or reduce posts from an author; these preferences are stored in the browser.

The exact availability of each feature depends on its database schema, access policies, environment configuration and deployment. A component in the repository alone is not proof that the feature has been validated in production.

## Backend and data

The modern web application uses Supabase:

- PostgreSQL for relational data.
- Supabase Auth for authentication and sessions.
- Row Level Security (RLS) policies for data access.
- Supabase Realtime for supported live updates.
- Supabase Storage is available as a platform service; verify bucket configuration and policies before relying on media storage in production.

Never commit secrets or expose a Supabase `service_role` key to browser code. Only public client credentials belong in `NEXT_PUBLIC_*` variables.

## Mobile and installability

- The legacy web experience includes a web app manifest and service worker.
- GitHub Actions includes Bubblewrap workflows for Android TWA APK/AAB packaging. Builds require the Android signing secrets to be configured in GitHub.
- A native iOS app and a shared Expo / React Native client are not present in the repository at this time.

## Deployment status

- The GitHub Pages workflow publishes the **legacy static web experience** from the repository root. It does not deploy `apps/web`.
- `apps/web` is deployed through OpenNext to the Cloudflare Worker `sanness`, at `https://sanness.sangaresangare321-sudo.workers.dev/`. This is the canonical production host embedded in the Android TWA. The `sanko.workers.dev` hostname must not be used for production releases.
- Render configuration is present, but an active production service has not been confirmed here.

See [the web deployment guide](apps/web/DEPLOYMENT.md) before configuring a production deployment. Do not treat a successful GitHub Pages workflow as proof that the Next.js application is deployed.

## Architecture documentation

See [SANNESS software architecture, layer by layer](docs/architecture-logiciels-sanko.md) for the current stack, what is implemented, what is only configured, and the recommended technical priorities.

## Product principles

- International by default.
- Privacy, safety, accessibility and performance are core requirements.
- Prefer transparent, understandable feed controls over opaque personalization.
- Keep infrastructure simple and cost-conscious while the product grows.
