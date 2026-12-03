# Author App

Vite + React 19 app for blog authors: author-only login and registration, a dashboard with search and state filters, and screens to create, edit, view and delete posts.

## Run locally (cloned repo)

1. Start the API first (see [`api/README.md`](../api/README.md)). Without it, every `/api` request fails.
2. Install dependencies and create the env file:
   ```bash
   cd author-app
   npm install
   cp .env.example .env
   ```
3. Set `VITE_AUTHOR_PARAM` in `.env` (see [Environment variables](#environment-variables)).
4. Start the dev server:
   ```bash
   npm run dev
   ```
   The app runs on `http://localhost:3001`.

## Environment variables

```env
VITE_AUTHOR_PARAM=your_author_param
```

- `VITE_AUTHOR_PARAM` is sent as `requireRole` on login. It must equal `AUTHOR_PARAM` in `api/.env`, or every login fails with "Bad request". When it matches, the API rejects logins from non-author accounts.
- This is a UI-level check, not a secret: every `VITE_` variable is bundled into the public JavaScript. Non-authors are kept out by the API's role check on the author endpoints (`/api/author/me`, `/api/author/posts`, and so on).
- Registration also asks for the `AUTHOR_SECRET` value (from `api/.env`) in the Secret field. That is what gives a new account the Author role.

## API requests

The app calls `/api/...` on its own origin:

- **Development:** Vite proxies `/api` to `http://localhost:8000` (see `vite.config.js`).
- **Production (Vercel):** `vercel.json` rewrites `/api/*` to the API on Render and sends every other path to `index.html` so client-side routes work on reload.

## Routes

| Route       | Access      | Page       |
| ----------- | ----------- | ---------- |
| `/`         | Author only | Dashboard  |
| `/create`   | Author only | CreatePost |
| `/edit/:id` | Author only | EditPost   |
| `/post/:id` | Author only | ViewPost   |
| `/login`    | Public only | Login      |
| `/register` | Public only | Register   |

Review comments on a post are not shown here. Authors read and write them on the reader app's Review page.

## Scripts

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "eslint .",
  "preview": "vite preview"
}
```

## How it was set up (from scratch)

```bash
npm create vite@latest author-app -- --template react
cd author-app
npm install
npm install react-router date-fns
```

## Notes

- Authentication works the same way in both apps. See [Authentication](../README.md#authentication) in the root README.
