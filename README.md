# Odin Blog

A blog built as three separate packages that share one API:

| Package                     | What it is                                                         | Dev port |
| --------------------------- | ------------------------------------------------------------------ | -------- |
| [`api/`](api/)               | Express 5 + Prisma 7 + PostgreSQL REST API                         | 8000     |
| [`reader-app/`](reader-app/) | React app for readers: published posts, comments, author review    | 3000     |
| [`author-app/`](author-app/) | React app for authors: dashboard, create, edit and delete posts    | 3001     |

## Run locally

1. Start the API first. Follow [`api/README.md`](api/README.md) (`.env`, migrations, `npm run dev`).
2. Start either app (or both) in another terminal. Follow [`reader-app/README.md`](reader-app/README.md) and [`author-app/README.md`](author-app/README.md).

Both apps call `/api/...` on their own origin. In development the Vite dev server proxies those requests to `http://localhost:8000`. In production, each app's `vercel.json` rewrites `/api/*` to the API hosted on Render. Because the browser only ever talks to the app's own origin, the refresh-token cookie works without cross-site cookie settings.

## Roles and post states

- **User**: created by registering in the reader app. Can read published posts and comment on them.
- **Author**: created by registering in the author app with the `AUTHOR_SECRET` value. Can write posts in the author app and review posts in the reader app.

A post is in one of three states:

- **Draft**: visible only to its author, in the author app.
- **Review**: visible to all authors on the reader app's Review page, where they leave review comments.
- **Publish**: visible to everyone on the reader app's home page, where signed-in users leave public comments.

## Authentication

Both apps use the same model:

- `POST /api/login` and `POST /api/register` return a short-lived JWT access token in the response body and set a refresh token in an httpOnly cookie.
- The access token is kept in memory only (a React ref), never in `localStorage`.
- Requests go through `withRetry` in `AuthContext`: on a `401` it calls `POST /api/refresh` once, then retries the request. If the refresh also fails, the user is logged out.
- Refresh tokens are stored hashed in the database, and a cron job in the API deletes expired ones.
