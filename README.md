# Sanko

**Le monde se connecte.** Sanko is an international social platform for web, Android and iOS.

## Monorepo direction

- `apps/web`: Next.js App Router web client.
- `apps/mobile`: planned Expo / React Native client.
- Shared backend: Supabase (authentication, PostgreSQL, Storage and Realtime).

## Web app

```bash
cd apps/web
npm install
npm run dev
```

Open http://localhost:3000.

## Current status

The first web experience is a visual foundation with responsive navigation, stories, a post composer, feed cards, trends and discovery panels. The displayed sample content is static demo content: authentication, persistence, uploads, follows, likes, comments, messaging and moderation still need backend integration.

## Product principles

- International by default; no country-specific positioning.
- French and English first, with an extensible localization setup.
- Dark interface with emerald-green accents.
- Privacy, safety, accessibility and performance are core requirements.

## Planned delivery

1. Shared design system and responsive web shell.
2. Supabase schema, authentication and row-level security.
3. Profiles, follows, posts, media, stories and interactions.
4. Realtime messaging and notifications.
5. Expo mobile app using shared product conventions.
6. Moderation, reporting, privacy controls, testing and deployment.
