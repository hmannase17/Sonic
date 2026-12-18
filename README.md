# Sonic V1

Sonic lets people create a listening room, share a link or Room ID, and listen to the preloaded library together. The host controls playback, and everyone can adjust their own volume.

## Run locally

Use Node.js 22.14 or later and npm. In VS Code, open the folder containing both `client` and `server`.

```powershell
npm --prefix server ci
npm --prefix client ci
```

Add a `server/.env` file with a private `JWT_SECRET`. For local setup, you can generate a value with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Keep the generated value in `.env`.

Run these in separate terminals.

```powershell
npm --prefix server run dev
npm --prefix client run dev
```

Open `http://localhost:5173`. Create one account in a regular browser window and another in an incognito window. Create a room with the first account, copy its link, and use it to join from the second. Start a track, pause it, seek, and switch tracks. If the browser asks for permission to start playback, click **Enable audio** in the player.

## Run the production build

```powershell
npm --prefix client run build
npm --prefix server start
```

Express serves the built client, API, media, and Socket.IO from one origin. Open `http://localhost:3000` for a local smoke test. On a hosting service, build `client/dist` before starting the server, set `NODE_ENV=production` and `JWT_SECRET`, and use HTTPS. Use one Node instance with WebSocket support. The server reads `PORT` from the environment when the host supplies it.

## Northflank demo

The Docker build generates three original demo tracks. Production starts with an empty account and room store, so create an account to try the hosted app.

Create one Combined Service using the root Dockerfile. Configure a public HTTP port on 3000 and set JWT_SECRET in the runtime environment. Use the generated HTTPS URL for CLIENT_URL.
