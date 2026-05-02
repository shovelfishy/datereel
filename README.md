# Ditto MVP

Mobile-first dating feed MVP built with Next.js and local PostgreSQL.

## Features implemented

- Reels-style vertical profile feed (`100dvh` snap cards).
- Profile media support (image/video).
- `Like` and `Like + message` flows.
- Full profile page with bio, extra media, and prompts.
- API routes:
  - `GET /api/feed?cursor=...`
  - `POST /api/likes`
  - `GET /api/profiles/[slug]`
- Fixed demo current user ID via env (`DEMO_CURRENT_USER_ID`).

## Local setup

1. Copy env:
   - `copy .env.example .env.local`
2. Ensure local Postgres is running and create DB:
   - DB name example: `ditto`
3. Run schema:
   - `psql -d ditto -f db/schema.sql`
4. Seed data:
   - `psql -d ditto -f db/seed.sql`
5. Install dependencies:
   - `npm install`
6. Start app:
   - `npm run dev`

## Schema notes

- Core tables: `users`, `profiles`, `profile_prompts`, `likes`, `matches`, `conversations`, `messages`.
- MVP extension table: `profile_media` for additional photos/videos on detail page.
- `likes` stores optional `intro_message`.
- Feed excludes:
  - current demo user
  - users already actioned by current user in `likes`.

