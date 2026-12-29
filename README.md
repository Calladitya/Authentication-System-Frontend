# Authentication System API

Express and MongoDB authentication backend. The repository contains no React application or frontend files; the API can be called by a separately hosted React client, including GitHub Pages.

## Run locally

1. Run `npm install`.
2. Copy `.env.example` to `.env` and set `MONGO_URI`, a private random `JWT_SECRET`, `FRONTEND_ORIGIN`, and the existing Gmail `EMAIL` and `APP_PASSWORD` values. Keep `.env` private.
3. Set `PASSWORD_RESET_URL` to the reset page in the frontend. Set `COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true` for separately hosted HTTPS frontend and API deployments. For same-site local development, use `COOKIE_SAME_SITE=lax` and `COOKIE_SECURE=false`.
4. Run `npm run dev` (or `npm start`). The API listens on `PORT` (default `3000`); `GET /health` checks that the server is responding.

`FRONTEND_ORIGIN` must be one exact origin, including scheme and port, with no trailing slash. For GitHub Pages it is typically `https://USERNAME.github.io` or `https://USERNAME.github.io` with the repository path included only in reset URLs, not the origin.

## Authentication API

All endpoints are under `/api/auth` and use JSON. Browser requests must use `credentials: "include"` so the HTTP-only refresh cookie can be sent. Send the short-lived access token as `Authorization: Bearer <accessToken>` to protected endpoints. Login responds with `{ user, accessToken }`; refresh responds with `{ accessToken }`. Keep the access token in app memory and refresh it through `POST /api/auth/refresh-token` on reload or after a 401.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/register` | Body: `name`, `email`, `password`, `confirmPassword`. Creates user and emails a verification code. |
| POST | `/verify-email` | Body: `email`, `otp`. Verifies the code; codes expire after 5 minutes. |
| POST | `/login` | Body: `email`, `password`. Returns access token and sets HTTP-only refresh cookie. |
| GET | `/me` | Protected current user profile. |
| POST | `/refresh-token` | Uses refresh cookie, rotates it, and returns new access token. |
| POST | `/logout` | Revokes current refresh session and clears cookie. |
| POST | `/logout-all` | Protected; revokes all of the current user's sessions. |
| POST | `/forgot-password` | Body: `email`. Sends a 30-minute reset link if a verified account exists; response does not reveal account existence. |
| POST | `/reset-password` | Body: `token`, `password`, `confirmPassword`. Consumes the reset token and revokes sessions. |

The old `GET /api/auth/get-me` path remains as a protected compatibility alias. Passwords and reset tokens are never returned by API responses. Password reset uses the existing Nodemailer/Gmail setup. Email verification remains required before login.

## Frontend

The Vite React frontend is in `client/`. It includes the landing page, registration, login, email OTP verification, forgot/reset password, protected dashboard, account settings, responsive navigation, and toast feedback. The access token stays in memory; refresh requests use the HTTP-only cookie. The client refreshes after reload and retries one protected request after a 401.

Start the backend from the repository root:

```bash
npm install
npm run dev
```

In a second terminal, start the frontend:

```bash
cd client
npm install
Copy-Item .env.example .env
npm run dev
```

The frontend defaults to `VITE_API_URL=http://localhost:3000/api`. For deployment, set it to the backend API base URL. Set `VITE_BASE_PATH=/Authentication-System/` for this repository's GitHub Pages project URL, or `/` for a user site/custom root. The Vite build emits a GitHub Pages `404.html` SPA fallback.

The verification API has no resend-code route, so the verification page explains that and does not pretend a resend occurred. The API also has no profile-editing or session-history endpoints; account settings show only returned user information and accurately mark recent activity unavailable.

## Configuration and deployment

The backend retains its existing MongoDB database and user fields (`username`, `email`, `password`, `verified`); API `name` maps to `username`. Existing Gmail credentials are needed for both verification and password reset emails. Deploy the API over HTTPS when the frontend is on GitHub Pages, use a strong `JWT_SECRET`, and set `FRONTEND_ORIGIN` to the frontend's exact origin (for a GitHub Pages project site, normally `https://USERNAME.github.io`). Set `PASSWORD_RESET_URL` to the deployed reset page, including its repository path when applicable. MongoDB must be reachable from the API host.
