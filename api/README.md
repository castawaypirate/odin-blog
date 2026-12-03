# API

Express 5 + Prisma 7 + PostgreSQL API for the Odin Blog. It is plain JavaScript (ES modules), so Prisma uses the `prisma-client-js` generator, which emits compiled `.js`.

## Run locally (cloned repo)

1. Install dependencies:
   ```bash
   cd api
   npm install
   ```
2. Create `api/.env` (see [Environment variables](#environment-variables)).
3. Apply the existing migrations and generate the Prisma client:
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   The server runs on `http://localhost:8000`, and all routes are mounted under `/api`.

## Environment variables

```env
NODE_ENV=development
DATABASE_URL="postgresql://user:password@localhost:5432/odin_blog?schema=public"
DIRECT_URL="postgresql://user:password@localhost:5432/odin_blog?schema=public"
PORT=8000
CORS_ORIGIN=http://localhost:3000,http://localhost:3001

ACCESS_TOKEN_SECRET=your_access_secret
ACCESS_TOKEN_EXPIRY=1m
REFRESH_TOKEN_EXPIRY=10d

AUTHOR_SECRET=your_author_secret
AUTHOR_PARAM=your_author_param
```

- `DATABASE_URL`: used by the app at runtime (`lib/prisma.js`). On Neon, use the **pooled** connection string.
- `DIRECT_URL`: used only by the Prisma CLI for migrations (`prisma7.config.js`). On Neon, use the **direct** (non-pooled) string. Locally, both can be the same.
- `CORS_ORIGIN`: comma-separated list of allowed browser origins. The apps normally don't need it, because they reach the API through the Vite proxy in development and Vercel rewrites in production. It only matters when a browser calls the API directly.
- `REFRESH_TOKEN_EXPIRY`: a number of days followed by `d` (for example `10d`).
- `AUTHOR_SECRET`: the value an author types in the author app's Register form to get the Author role.
- `AUTHOR_PARAM`: must match `VITE_AUTHOR_PARAM` in `author-app/.env`, or every author-app login fails with "Bad request".

## Deploy (Render)

- Build command: `npm install && npx prisma generate && npx prisma migrate deploy`
- Start command: `npm start` (there is no `start` script, so npm runs `node server.js`)
- Set the environment variables above in the Render dashboard, with `NODE_ENV=production` so the refresh cookie is marked `secure`.

`prisma` is a regular dependency, not a dev dependency. With `NODE_ENV=production`, npm skips dev dependencies, and the build step needs the CLI.

## How Prisma was set up (from scratch)

This follows the [Prisma v7 PostgreSQL quickstart](https://www.prisma.io/docs/v7/prisma-orm/quickstart/postgresql) with [The Odin Project's](https://www.theodinproject.com/lessons/nodejs-prisma-orm) changes for JavaScript. Skip the TypeScript steps (`typescript`, `tsx`, `@types/node`, `@types/pg`, `tsc --init`).

1. Create the project, then set `"type": "module"` in `package.json`:
   ```bash
   mkdir api
   cd api
   npm init -y
   ```
2. Install dependencies:
   ```bash
   # Core
   npm install express cors cookie-parser dotenv nodemon node-cron

   # Auth
   npm install jsonwebtoken bcryptjs passport passport-jwt express-validator

   # Database (PostgreSQL + Prisma 7)
   npm install prisma@7 @prisma/client@7 @prisma/adapter-pg pg @prisma/client-runtime-utils
   ```
   - `@prisma/client-runtime-utils` is required by the `prisma-client-js` output. The quickstart leaves it out because its TypeScript generator doesn't need it.
   - Pin `@7`: Prisma 8 uses a different config format.
3. Initialize Prisma:
   ```bash
   npx prisma init --datasource-provider postgresql --output ../generated/prisma --generator-provider prisma-client-js --no-skills
   ```
   - Rename the generated `prisma7.config.ts` to `prisma7.config.js`. The Prisma 7 CLI finds it automatically.
   - In it, change `datasource.url` to `process.env["DIRECT_URL"]`.
   - In `prisma/schema.prisma`, keep `provider = "prisma-client-js"` and `output = "../generated/prisma"`. The `datasource db` block has **no** `url`: in Prisma 7 the URL lives in the config file, and `url = env(...)` is Prisma 6 syntax.
4. Fill in `.env`, write the models, then create the first migration and generate the client:
   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   ```
   Run `npx prisma generate` again after every schema change.
5. Create one shared client in `lib/prisma.js`. Note the explicit `client.js` in the import path:
   ```js
   import "dotenv/config";
   import { PrismaPg } from "@prisma/adapter-pg";
   import { PrismaClient } from "../generated/prisma/client.js";

   const connectionString = `${process.env.DATABASE_URL}`;

   const adapter = new PrismaPg({ connectionString });
   const prisma = new PrismaClient({ adapter });

   export { prisma };
   ```

## Scripts

```json
"scripts": {
  "dev": "nodemon --env-file=.env server.js"
}
```

## Notes

- `api/generated/prisma/` is gitignored. Run `npx prisma generate` after installing dependencies.
- Refresh tokens are stored as hashed values in the database. Access tokens are sent in the `Authorization` header, and refresh tokens are sent in an httpOnly cookie.
- A cron job deletes expired refresh tokens every minute.
