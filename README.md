# VillaVista

VillaVista is a vacation-stay listing app built with Node.js, Express, MongoDB, Mongoose, EJS, and Bootstrap.

## Features

- Browse, search, and view vacation listings
- Create, edit, and delete listings with owner checks
- Local username/password accounts and optional Google sign-in
- Listing photo uploads saved locally during development, with optional Cloudinary storage
- Guest reviews with author-only deletion
- Date-based reservations, overlap checks, a trip history, and cancellation
- Printable reservation details (use the browser's **Print → Save as PDF**)
- Optional Mapbox map and geocoding

Reservations in this project are a demo flow; there is no payment processing or email delivery configured.

## Run locally

1. Install Node.js and MongoDB Community Edition, then start MongoDB.
2. In this folder, install dependencies once:

   ```bash
   npm install
   ```

3. Optional: copy `.env.example` to `.env` and fill in credentials for the integrations you plan to use. The app runs without Google, Mapbox, or Cloudinary credentials. Local listing images are stored in `public/uploads/` when Cloudinary is not configured.
4. Add sample stays to an empty database (this command never deletes existing listings):

   ```bash
   npm run seed
   ```

5. Start the app:

   ```bash
   npm start
   ```

6. Visit [http://localhost:3003/listings](http://localhost:3003/listings).

The default database is `mongodb://127.0.0.1:27017/wanderlust`. Set `MONGODB_URI` to use another MongoDB instance and `PORT` to change the web port.

## Deploy a demo on Render

The included `render.yaml` creates a Node web service. For a first public demo, use Render for the app and MongoDB Atlas for the database:

1. Push this project to a GitHub repository. `.env` is ignored by Git; do not add it or paste its values into the repository.
2. Create an Atlas cluster and a database user, then copy the application's MongoDB connection string. Add the database name `wanderlust` to the URI and replace its username/password placeholders.
3. In Atlas **Network Access**, allow the Render service to connect. Render publishes the outbound IP ranges used by your service in its dashboard; Atlas accepts IP addresses and CIDR ranges in its access list.
4. In Render, choose **New → Blueprint**, connect the GitHub repository, and deploy the `render.yaml` blueprint. When prompted, provide `MONGODB_URI`. Render generates `SESSION_SECRET` for the service.
5. If the Atlas database is empty and you want the sample stays, run `npm run seed` with `MONGODB_URI` set to the Atlas URI. The seed script skips a database that already has listings.
6. To enable Google sign-in, copy the deployed service URL and add `<your-service-url>/auth/google/callback` as an authorized redirect URI in the Google OAuth web client. Then set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL` in the Render service environment. The callback URL must exactly match the URI registered with Google. Redeploy after saving environment variables.
7. Set `CLOUD_NAME`, `CLOUD_API_KEY`, and `CLOUD_API_SECRET` in Render if hosts should upload listing photos. Render's filesystem is ephemeral, so local uploads are lost when a free service restarts or redeploys. Set `MAP_TOKEN` only if you want maps and geocoding.

Free Render services spin down after 15 minutes without traffic and may take about a minute to wake up. This setup is suitable for a demo; plan limitations and current pricing can change.

## Optional services

- **Google sign-in:** create a web OAuth client and register `http://localhost:3003/auth/google/callback` as an authorized redirect URI. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL` in `.env`.
- **Mapbox:** set `MAP_TOKEN`. New listing creation still works without it; the map is hidden until a map token and coordinates are available.
- **Cloudinary:** set `CLOUD_NAME`, `CLOUD_API_KEY`, and `CLOUD_API_SECRET`. Without all three, uploads stay on this computer in `public/uploads/`.

Never commit `.env` or put service credentials in source files.
