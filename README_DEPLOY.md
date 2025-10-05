Deployment options for LUCT Reporting App

Overview
This repository contains a React frontend (`luct-reporting-app`) built with Vite and an Express-based API server in `Server`.

Quick choices
- Single-container (recommended): Build a Docker image that builds the frontend and serves it from Express (Dockerfile included).
- Two-deployments: Deploy frontend separately to a static host (Netlify, Vercel, S3) and deploy the Server to Heroku / Render / Railway.

Environment
Create a `.env` file at `Server/.env` using `.env.example`.

Docker (local)

Build image:

```powershell
# From repo root (Windows PowerShell)
docker build -t luct-reporting-app:latest .
```

Run container:

```powershell
docker run -e DB_HOST=... -e DB_USER=... -e DB_PASSWORD=... -e DB_NAME=... -e JWT_SECRET=... -p 5000:5000 luct-reporting-app:latest
```

Deploying to a cloud provider
- For single-container platforms (Render, Railway, Fly.io): push the repo and set build command to `docker build -t luct-reporting-app .` or let the platform use the Dockerfile.
- For two-deployment approach: build the frontend `npm run build` inside `luct-reporting-app` then deploy the `dist` folder to the static host and set API base URL to your Server.

Next steps and common checks
- Ensure your MySQL database is reachable from the host and that the user has correct permissions.
- Set `JWT_SECRET` to a secure random string.
- If you want automatic TLS and domain, use Render/Cloudflare/Netlify or a reverse proxy (Caddy/Nginx) in front of the container.
