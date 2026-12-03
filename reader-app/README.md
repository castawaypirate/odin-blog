# Reader App

Vite + React 19 app for blog readers. It has:

- the published posts list, with search by title, body or author
- a post page with comments: anyone can read them, and signed-in users can add, edit and delete their own
- login and registration (accounts created here always get the User role)
- an author-only Review section, where authors read posts in the Review state and leave review comments

## Run locally (cloned repo)

1. Start the API first (see [`api/README.md`](../api/README.md)). Without it, every `/api` request fails.
2. Install dependencies and start the dev server:
   ```bash
   cd reader-app
   npm install
   npm run dev
   ```
   The app runs on `http://localhost:3000`.

No environment variables are needed.

## API requests

The app calls `/api/...` on its own origin (`baseURL` in `src/services/apiService.js`):

- **Development:** Vite proxies `/api` to `http://localhost:8000` (see `vite.config.js`).
- **Production (Vercel):** `vercel.json` rewrites `/api/*` to the API on Render and sends every other path to `index.html` so client-side routes work on reload.

## Routes

| Route         | Access                          | Page        |
| ------------- | ------------------------------- | ----------- |
| `/`           | Public                          | Home        |
| `/post/:id`   | Public (sign in to comment)     | ViewPost    |
| `/review`     | Author only                     | ReviewPosts |
| `/review/:id` | Author only                     | ReviewPost  |
| `/login`      | Public only                     | Login       |
| `/register`   | Public only                     | Register    |

Authors sign in here with the same account they use in the author app. The Review link appears in the nav bar only for authors.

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
npm create vite@latest reader-app -- --template react
cd reader-app
npm install
npm install react-router date-fns
```

## Notes

- Authentication works the same way in both apps. See [Authentication](../README.md#authentication) in the root README.
