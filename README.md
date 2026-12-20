# MegaBlog Frontend

React frontend built with Vite.

## Requirements

- Node.js and npm
- A running MegaBlog backend API

## Local development

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in this directory and set the API base URL:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

The value must be the backend API origin followed by `/api/v1`. Do not add a trailing slash.

Start the development server:

```bash
npm run dev
```

## Deploying to Vercel

Vite embeds `VITE_` environment variables at build time. In the Vercel project, open **Settings → Environment Variables** and add:

- **Name:** `VITE_API_BASE_URL`
- **Value:** `https://vynzo.onrender.com/api/v1`
- **Environments:** select every environment where the frontend should run (Production, Preview, and/or Development)

Do not use `localhost` or the frontend's Vercel URL. Save the variable and redeploy so Vite builds the app with it.

In the Render backend service, set `CORS_ORIGIN` to `https://mega-blog-ten-gamma.vercel.app` (no trailing slash), then redeploy/restart the service. Browser authentication requests use cookies and credentials.

## Build

```bash
npm run build
```
