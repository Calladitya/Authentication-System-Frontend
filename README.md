# 🔐 Authentication System API

<p align="center">
  A secure, scalable authentication backend built with <b>Node.js, Express.js and MongoDB</b>.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" />
</p>

<p align="center">
  <b>Secure Authentication. Reliable Sessions. Complete API Control.</b>
</p>

---

## 🚀 Overview

Authentication System API is a backend authentication solution designed to handle user identity, secure access and session management.

Built using Express.js and MongoDB, it provides authentication functionality that can be integrated with independently hosted frontend applications, including React applications deployed on GitHub Pages.

The repository contains the backend API only. The React frontend is maintained separately.

## ✨ Key Features

| Feature | Description |
|---|---|
| 🔑 User Authentication | Secure registration and login |
| 🔐 JWT Authentication | Short-lived access tokens |
| ♻️ Refresh Tokens | Renew expired access tokens |
| 🍪 HTTP-only Cookies | Secure refresh-token handling |
| 📧 Email Verification | OTP-based email verification |
| 🛡️ Protected Routes | Authentication middleware |
| 👤 User Sessions | Session management |
| 🚪 Logout | Secure session termination |
| 🔄 Token Rotation | Refresh-token lifecycle management |

## 🏗️ Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Express.js API]
    B --> C[Authentication Middleware]
    C --> D[JWT Access Token]
    B --> E[MongoDB]
    B --> F[Session Management]
    B --> G[Email Service]
    G --> H[OTP Verification]
```

## 🔄 Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as React Frontend
    participant A as Express API
    participant D as MongoDB

    U->>F: Enter Login Credentials
    F->>A: POST Login Request
    A->>D: Validate User
    D-->>A: User Details
    A-->>F: Access Token + HTTP-only Cookie
    F->>A: Protected API Request
    A->>A: Verify JWT
    A-->>F: Protected Resource
```

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Backend:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JWT
- **Password Security:** bcrypt
- **Email Service:** Nodemailer
- **API Testing:** Postman
- **Deployment:** Railway

## 📁 Project Setup

### 1. Clone the repository

```bash
git clone https://github.com/Calladitya/Authentication-System.git
```

```bash
cd Authentication-System
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory.

```env
PORT=3000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_private_random_jwt_secret

FRONTEND_ORIGIN=http://localhost:5173

EMAIL=your_email@gmail.com
APP_PASSWORD=your_gmail_app_password

PASSWORD_RESET_URL=http://localhost:5173/reset-password

COOKIE_SAME_SITE=lax
COOKIE_SECURE=false
```

For production deployments with separately hosted HTTPS frontend and API, configure the appropriate frontend origin and cookie settings.

**Important:** Never commit your `.env` file or expose database credentials, JWT secrets or email app passwords.

### 4. Start the development server

```bash
npm run dev
```

For production:

```bash
npm start
```

Server runs on:

```text
http://localhost:3000
```

Health check:

```http
GET /health
```

## 🔌 API Documentation

Base URL:

```text
/api/auth
```

All authentication endpoints use JSON.

Browser requests must include:

```javascript
credentials: "include"
```

Protected API requests require:

```http
Authorization: Bearer <accessToken>
```

### Token Management

| Token | Purpose |
|---|---|
| Access Token | Authorizes protected API requests |
| Refresh Token | Obtains a new access token |
| HTTP-only Cookie | Securely transports the refresh token |

**Login response:**

```json
{
  "user": {},
  "accessToken": "your_access_token"
}
```

**Refresh response:**

```json
{
  "accessToken": "new_access_token"
}
```

<details>
<summary><b>🔐 Learn more about token security</b></summary>

- Access tokens are short-lived.
- Refresh tokens are handled using HTTP-only cookies.
- Access tokens should be kept in application memory.
- Refresh tokens should not be manually exposed to frontend JavaScript.
- On application reload, the frontend can request a new access token through the refresh endpoint.

</details>

## 🌐 Frontend Integration

This API is designed to work with independently hosted frontend applications.

Example Axios configuration:

```javascript
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true
});

export default api;
```

Example protected request:

```javascript
const response = await api.get("/api/auth/me", {
  headers: {
    Authorization: `Bearer ${accessToken}`
  }
});
```

Use the actual protected endpoint exposed by your backend when integrating.

## ⚙️ Deployment Configuration

For separately hosted HTTPS frontend and backend:

```env
FRONTEND_ORIGIN=https://USERNAME.github.io
COOKIE_SAME_SITE=none
COOKIE_SECURE=true
```

Configure `PASSWORD_RESET_URL` with the actual reset page URL in your frontend.

For GitHub Pages, the repository path belongs in the reset URL, not in the origin.

Ensure your backend CORS configuration allows the exact frontend origin and credentials.

## 🔒 Security Practices

- Never expose JWT secrets.
- Never commit `.env` files.
- Use HTTP-only cookies for refresh tokens.
- Use HTTPS in production.
- Validate incoming user input.
- Keep authentication middleware on protected routes.
- Restrict CORS to trusted frontend origins.
- Use strong, unique database credentials.

## 🧪 API Testing

The API can be tested using Postman.

Recommended testing scenarios:

- User registration
- User login
- Email verification
- Access-token validation
- Refresh-token flow
- Protected route access
- Logout
- Invalid credentials
- Expired sessions

## 🎯 Project Goals

This project focuses on understanding and implementing:

- Authentication architecture
- JWT-based authorization
- Secure cookie handling
- Session lifecycle management
- MongoDB integration
- Backend API design
- Frontend-backend integration

## 👨‍💻 Author

**Aditya Nath Tiwari**

B.Tech Computer Science Engineering

<p>
  <a href="https://github.com/Calladitya">GitHub</a>
</p>

---

<p align="center">
  <b>Built with ❤️ using Node.js, Express.js and MongoDB.</b>
</p>
