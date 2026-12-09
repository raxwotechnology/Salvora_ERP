# Salvora — Next.js portfolio

This is the Salvora salon management portfolio. Next.js serves the public website, the admin dashboard and all API routes in one project. The existing Express handlers for authentication, bookings, portfolio content, MongoDB and Cloudinary run inside a Next.js API route. The project uses one install, one port and one deployment.

## Run locally

Use Node.js 22 or newer. Run these from the folder containing package.json:

```bash
npm ci
cp -n .env.example .env.local
npm run dev
```

Open [the portfolio](http://localhost:3000) or [admin sign-in](http://localhost:3000/admin/login). The public template can load without credentials. For database-backed features, fill in .env.local. Copy settings from an older backend/.env into the new root .env.local privately. Next.js uses port 3000 by default.

| Variable | Purpose |
| --- | --- |
| MONGODB_URI | Your Salvora database connection. Keep the same database name to keep existing records. |
| AUTH_SECRET | A strong random signing secret. Generate one with `openssl rand -base64 48`. |
| CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET | The matching credentials for the Cloudinary product environment. |
| CLOUDINARY_ASSET_FOLDER | Optional. In dynamic folder mode, set this to the exact folder the upload key can write to. |
| SITE_URL | Public site origin for SEO links. Locally it defaults to http://localhost:3000. |
| ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD | Only needed when seeding the first admin. The password must have at least 12 characters. |

If you are setting up a fresh database, run `npm run seed` once after filling the local environment variables. Existing admins can sign in with their existing password. Seeding does not reset existing accounts.

## Admin workflow

- **Media library** manages device screenshots, gallery images and logos. Use **Home page content** for text and the other editable sections.
- **Bookings** lists demo requests from the public form and lets you create, edit or delete them.
- Cloudinary stores published image files. MongoDB stores their URLs, labels, slots and draft or published status. The site uses its designed placeholders for empty screenshot slots. To resolve a Cloudinary 403, check that the key can add assets to the destination folder.

## Production and Vercel

Run `npm run build` and `npm start` to verify the production server locally. In Vercel, import the repository with this project folder as the root, choose the Next.js preset and Node.js 22, and set the server variables from the table in the appropriate environments. Use the public HTTPS URL for SITE_URL. Retain Vercel's default build command and output directory. Open the homepage, /admin/login, and /api/auth/me after deploying.

Portfolio screenshots use Cloudinary and have a 2 MB application limit. Use hosted YouTube/Vimeo links for videos on Vercel. The legacy disk-based media route is for local installations with persistent storage.
