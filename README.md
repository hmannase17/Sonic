# Sonic V1

Sonic lets people create a listening room, share a link or Room ID, and listen to the preloaded library together. The host controls playback, and everyone can adjust their own volume.

## Run locally

Use Node.js 22.14 or later and npm. In VS Code, open the folder containing both `client` and `server`.

```powershell
npm --prefix server ci
npm --prefix client ci
```

Add a `server/.env` file with a private `JWT_SECRET`. For local setup, you can generate a value with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Keep the generated value in `.env`. Set `MONGO_URL` to a MongoDB connection string that names your database, such as `mongodb://127.0.0.1:27017/sonic`. Leave it unset only when you want to use temporary local demo accounts.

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

Express serves the built client, API, media, and Socket.IO from one origin. Open `http://localhost:3000` for a local smoke test. On a hosting service, build `client/dist` before starting the server, set `NODE_ENV=production`, `JWT_SECRET`, and `MONGO_URL`, and use HTTPS. Use one Node instance with WebSocket support. The server reads `PORT` from the environment when the host supplies it.

On Render, add MONGO_URL to the existing service's Environment settings before deploying this update. Use a connection string for a database the service can reach, and keep this value on the server. Accounts from the previous in-memory build do not migrate automatically.

## Northflank demo

The Docker build generates three original demo tracks. Production stores accounts in MongoDB. Active rooms, queues, playback, and presence stay in memory and reset when the server restarts.

Create one Combined Service using the root Dockerfile. Configure a public HTTP port on 3000 and set JWT_SECRET and MONGO_URL in the runtime environment. Use the generated HTTPS URL for CLIENT_URL.
