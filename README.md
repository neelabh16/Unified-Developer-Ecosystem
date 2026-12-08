# 🌐 DevVerse — Unified Developer Ecosystem

> **A production-grade, full-stack MERN developer platform connecting builders, hackathons, engineering squads, technical knowledge, GitHub telemetry, and interactive 3D project showcases in a single unified ecosystem.**

<p align="center">
  <a href="https://devverse-t5cg.onrender.com/" target="_blank">
    <img src="https://img.shields.io/badge/Live%20Platform-devverse--t5cg.onrender.com-7c6fff?style=for-the-badge&logo=render&logoColor=white" alt="Live Platform">
  </a>
  <img src="https://img.shields.io/badge/React-18.3%20%2B%20Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18 + Vite">
  <img src="https://img.shields.io/badge/Three.js-3D%20%26%20Framer%20Motion-000000?style=for-the-badge&logo=three.js&logoColor=white" alt="Three.js & Framer Motion">
  <img src="https://img.shields.io/badge/Node.js-v20+-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/MongoDB%20Atlas-Cloud%20Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB Atlas">
  <img src="https://img.shields.io/badge/OAuth%202.0-Google%20%26%20GitHub-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="OAuth 2.0">
  <img src="https://img.shields.io/badge/Jest-54%20Backend%20Tests-C21325?style=for-the-badge&logo=jest&logoColor=white" alt="Jest Tests">
  <img src="https://img.shields.io/badge/Vitest-49%20Frontend%20Tests-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest Tests">
</p>

---

## 🚀 Live Deployment

* **Production URL:** [https://devverse-t5cg.onrender.com/](https://devverse-t5cg.onrender.com/)
* **API Base:** `https://devverse-t5cg.onrender.com/api/v1`
* **Status:** 🟢 **Live & Operational** (Unified Full-Stack MERN Deployment on Render)

---

## 📖 Overview

Modern developers are forced to fragment their online journey across multiple isolated tools:
* **GitHub** for repositories
* **Devpost** for hackathon submissions
* **Discord / Slack** for developer communities
* **LinkedIn** for professional resumes & portfolios
* **Medium / Dev.to** for technical posts

**DevVerse unifies these experiences into one connected, high-performance MERN ecosystem.** From finding hackathon teammates and competing in live events to publishing open-source projects, running real-time GitHub Engineering X-Ray audits, issuing verifiable Engineering Passports, writing architectural post-mortems in the Codex, and tracking reputation on global leaderboards — everything happens seamlessly in one place.

---

## 🏗️ Full-Stack System Architecture

```text
                       ┌───────────────────────────────────────┐
                       │    React 18 + Vite + Tailwind SPA     │
                       │  Three.js / Framer Motion / TanStack  │
                       │   Query / React Hook Form + Zod       │
                       └───────────────────┬───────────────────┘
                                           │
                     HTTPS / REST APIs     │ Cookie / Bearer Auth
                                           ▼
                       ┌───────────────────────────────────────┐
                       │         Express 4 REST Server         │
                       │  (Reverse Proxy Trusted / Rate Limiter│
                       │   Helmet CSP / Mongo Sanitize / CSRF) │
                       └───────────────────┬───────────────────┘
                                           │
        ┌──────────────────────────────────┼──────────────────────────────────┐
        │                                  │                                  │
        ▼                                  ▼                                  ▼
┌───────────────────┐            ┌───────────────────┐             ┌───────────────────┐
│  Authentication   │            │  Domain Modules   │             │   Gamification    │
│  - Bcrypt (12)    │            │  - Projects CRUD  │             │  - Activity Ledger│
│  - JWT Engine     │            │  - Hackathons     │             │  - Atomic $inc    │
│  - Google OAuth   │            │  - Squad Matcher  │             │  - Tier Milestones│
│  - GitHub OAuth   │            │  - Community Hubs │             │  - Global Ranks   │
│  - Forgot/Reset   │            │  - Codex Hub      │             │  - GitHub X-Ray   │
│  - Multer Avatars │            │  - Portfolios     │             │                   │
└─────────┬─────────┘            └─────────┬─────────┘             └─────────┬─────────┘
          │                                │                                 │
          └────────────────────────────────┼─────────────────────────────────┘
                                           │ Mongoose ODM (Pooled Connections)
                                           ▼
                            ┌─────────────────────────────┐
                            │    MongoDB Atlas Cluster    │
                            │ (Encrypted / Scalable Cloud)│
                            └─────────────────────────────┘
```

---

## ✨ Key Features & Capabilities

### 1. 🎨 Interactive 3D, Stack Fusion Lab & Kinetic Motion Frontend
* **Stack Fusion Lab (`/studio`):** Interactive 2D physics reactor where builders throw and collide 14 tech stack orbs (Frontend, AI/ML, Systems, Cloud, Data, Crypto) to infinitely synthesize novel hackathon build concepts, 48h execution plans, novelty scores, and instant `Remix`, `Copy Pitch`, `Form Squad`, and `Hackathons` workflows.
* **Global Three.js Scene (`AmbientThreeField`):** Persistent full-viewport WebGL wireframe sculpture (`IcosahedronGeometry`, `TorusKnotGeometry`, `TorusGeometry`, and 260-particle starfield) with scroll-driven flight across all routes, plus interactive `TechUniverse3D` and `AuthShowcase3D` canvases.
* **Mascot Visor Site-Loading Curtain (`VisorIntroCurtain`):** Site-loading animation (`0% → 100%`) featuring a mascot-only cursor-tracked X-Ray visor canvas before smoothly lifting to reveal the home hero.
* **Kinetic Motion & Responsive Glassmorphism:** Velocity-reactive marquees, kinetic typography, magnetic CTAs, clip-path route transitions, scroll-progress telemetry HUD, foggy glassmorphism with distinct Light/Dark palettes, responsive mobile drawer, global `Ctrl + K` Command Palette, and an interactive `InteractiveTerminal` (`$ devverse` CLI overlay).

### 2. 🔍 Developer Intelligence & Verification
* **Global GitHub Engineering X-Ray (`GitHubXRay`):** Live GitHub profile & repository analyzer surfacing Language DNA, top repositories, and live event pulse.
* **Verified Engineering Passport & Builder Readiness Index:** Printable/shareable developer credential card (`EngineeringPassport`) paired with a `ReadinessAudit` scoring engineering profile completeness and shipping momentum (`ContributionHeatmap`).

### 3. 🔐 Hybrid Authentication & Identity Management
* **Dual-Transport Auth:** Stateless JWT authentication delivered via secure, `HttpOnly`, `SameSite: lax` cookies, with automatic fallback support for `Authorization: Bearer <token>` headers.
* **Password Recovery Flow:** End-to-end `forgot-password` and `reset-password` endpoints with token validation and instant UI feedback.
* **OAuth 2.0 Integration:** Native single-sign-on (SSO) via **Google** and **GitHub** with state-token validation for CSRF mitigation and reverse-proxy protocol detection (`x-forwarded-proto`).
* **Cryptographic Password Security:** Salted hashes generated with Bcrypt (12 rounds) and constant-time password matching.
* **Custom Avatar Processing:** Sandboxed Multer file-upload pipeline with MIME-type sniffing (`image/jpeg`, `image/png`, `image/webp`) and strict payload limits.

### 4. 🛡️ Enterprise-Grade Security Hardening
* **Helmet CSP:** Customized Content Security Policy allowing verified avatar CDNs (`api.dicebear.com`, `avatars.githubusercontent.com`, `lh3.googleusercontent.com`) while blocking cross-site scripting (XSS).
* **CSRF & Origin Guard:** Inbound mutating requests (`POST`, `PUT`, `DELETE`) are strictly validated against whitelisted client origins.
* **NoSQL Injection Sanitization:** Payload keys starting with `$` or containing `.` are stripped via `express-mongo-sanitize`.
* **Brute-Force Protection:** Rate-limiting middleware dynamically throttles repeat authentication requests by IP.

### 5. 🏆 Centralized Gamification Engine & Audit Ledger
* **Atomic Points Tracking:** Points are updated at the database level using MongoDB's `$inc` operator, preventing race conditions.
* **Immutable Activity Ledger:** Every point transaction (e.g., submitting a project `+25`, registering for a hackathon `+20`, forming a squad `+20`, commenting `+15`, joining community `+5`) writes an auditable record to the `Activity` collection.
* **Milestone Privileges:**
  * **Codex Contributor Gate:** Developers must accrue $\ge 200$ points to author documentation guides.
  * **Legend Tier Handle:** Developers must reach $\ge 600$ points to claim custom vanity usernames.

### 6. 🤝 Hackathon Hub, Squads, Auto-Thumbnails, Codex & Portfolios
* **Synced Live Hackathon Registry & Squad Builder:** Real-time participant counter, unified live/upcoming/ended countdowns (`resolveHackathonStatus` + `useCountdown`), prize pool breakdowns, role-based teammate matching, and atomic squad hackathon enrollment.
* **Project Showcase & Auto-Generated Thumbnails:** Filterable project directory with custom photo upload or automatic domain-matched SVG thumbnail generation tailored to each project's title, description, and category, alongside bespoke 3D product renders, upvoting, bookmarks, and discussion threads.
* **The Codex, Tech Communities & Dynamic Portfolio:** Developer-curated Codex for production post-mortems and architectural guides, domain-specific channels (Web3, AI/ML, DevOps, UI/UX, Cloud), and a live portfolio editor.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18.3, Vite 8, Tailwind CSS 3.4, React Router v6 |
| **3D & Motion** | Three.js (`0.187`), Framer Motion (`14.x`), Custom Canvas/WebGL Shaders |
| **Data & Forms** | TanStack Query v5, Axios, React Hook Form, Zod |
| **Icons & UI** | Lucide React, Glassmorphism Design System, Dark/Light Theme Engine |
| **Backend** | Node.js (v20+), Express 4.x REST API |
| **Database** | MongoDB Atlas (Cloud) via Mongoose ODM |
| **Authentication** | JSON Web Tokens (JWT), Bcrypt.js (12 rounds), Google OAuth 2.0, GitHub OAuth 2.0 |
| **Security** | Helmet (CSP), `express-mongo-sanitize`, `express-rate-limit`, CORS, CSRF Protection |
| **Media & Uploads** | Multer (Multipart Form Data with MIME validation) |
| **Testing** | Vitest + Testing Library + jsdom (49 frontend tests), Jest + Supertest (54 backend tests), Playwright E2E |
| **Hosting & CI/CD** | Render (Web Service), GitHub Version Control |

---

## 📂 Repository Structure

```text
Unified-Developer-Ecosystem/
├── CE1/                               # Continuous Evaluation 1 (HTML, CSS, JavaScript)
├── CE2/                               # Continuous Evaluation 2 (HTML, CSS, JS + Node.js & MongoDB MVC Backend)
│   ├── public/                        # HTML, CSS, JavaScript static frontend
│   ├── src/
│   │   ├── config/                    # Database connection & env validation
│   │   ├── controllers/               # Auth, Projects, Hackathons, Squads, Codex, GitHub, Uploads
│   │   ├── middleware/                # JWT protect, CSRF guard, Helmet CSP, Error handler
│   │   ├── models/                    # Mongoose MVC models (User, Project, Hackathon, Squad, Codex, Activity)
│   │   ├── routes/                    # Modular Express API v1 routers
│   │   ├── utils/                     # AppError, responses, seeder, lookup helpers
│   │   ├── app.js                     # Express server serving CE2/public
│   │   └── server.js                  # HTTP entry point
│   ├── tests/                         # 10 Jest test suites (54 automated tests)
│   └── package.json                   # Backend dependencies and scripts
├── FE/                                # Final Evaluation (Complete React + Node.js + MongoDB Stack)
│   ├── client/                        # React 18 + Vite + Tailwind CSS SPA
│   │   ├── src/
│   │   │   ├── api/                   # Axios client & domain API modules
│   │   │   ├── assets/                # Mascot artwork & project card media
│   │   │   ├── components/            # 3D scenes, Motion, GitHubXRay, Passport, UI primitives
│   │   │   ├── context/               # AuthContext, ThemeContext, ToastContext
│   │   │   ├── layouts/               # MainLayout (Dock, HUD, 3D field, CommandPalette, Terminal)
│   │   │   ├── pages/                 # Routed pages (Home, Explore, Project, Hackathons, Squads, Studio, Codex, etc.)
│   │   │   ├── tests/                 # 12 Vitest test suites (50 automated tests)
│   │   │   ├── utils/                 # Validation, formatting, gamification, asset helpers
│   │   │   ├── App.jsx                # Root router & providers
│   │   │   └── main.jsx               # Vite entry point
│   │   ├── index.html                 # SPA HTML shell
│   │   ├── package.json               # Frontend dependencies and scripts
│   │   ├── tailwind.config.js         # Custom theme tokens & animations
│   │   └── vite.config.js             # Vite build & /api proxy configuration
│   ├── server/                        # Express + MongoDB MVC API & FE/client/dist SPA server
│   ├── e2e/                           # Playwright End-to-End Test Suite
│   └── ...
├── .gitignore
└── README.md                          # Repository documentation
```

---

## ⚡ Quick Start & Local Setup

### 1. Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher; v20+ recommended)
* [Git](https://git-scm.com/)
* A free [MongoDB Atlas Cluster](https://www.mongodb.com/cloud/atlas) (or local MongoDB daemon)

### 2. Clone the Repository
```bash
git clone https://github.com/neelabh16/Unified-Developer-Ecosystem.git
cd Unified-Developer-Ecosystem
```

### 3. Backend Setup (`FE/server` or `CE2`)
```bash
cd FE/server

# Install backend dependencies
npm install

# Create environment configuration
cp .env.example .env
```

Configure your `.env` file:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_key_minimum_32_characters
JWT_EXPIRES_IN=7d
JWT_COOKIE_EXPIRES_IN=7
CLIENT_ORIGIN=http://localhost:5173
COOKIE_SECURE=false

# Optional: OAuth 2.0 Credentials
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

Seed the database & start the API server:
```bash
npm run seed
npm run dev
```
The backend API boots at `http://localhost:5000`.

### 4. Frontend Setup (`FE/client` — React + Vite)
In a separate terminal:
```bash
cd FE/client

# Install frontend dependencies
npm install

# Start Vite dev server (proxies /api requests to localhost:5000)
npm run dev
```
Open **`http://localhost:5173/`** in your browser.

For production builds, run `npm run build` inside `FE/client`; Express (`FE/server`) automatically serves `FE/client/dist` with SPA fallback.

---

## 🧪 Automated Testing

### Backend Tests (Jest + Supertest)
```bash
cd CE2
npm test
```
* **10 passed suites / 54 passed tests** covering `auth`, `security`, `projects`, `hackathons`, `squads`, `communities`, `codex`, `bookmarks_activity`, `uploads_security`, and `health`.

### Frontend Tests (Vitest + Testing Library)
```bash
cd FE/client
npm run lint
npm test
npm run build
```
* **12 passed test files / 49 passed tests** covering routing, protected routes, theme context, validation rules, and core pages.

---

## 📡 API Reference Overview

| Module | Method | Endpoint | Description | Access |
|---|---|---|---|---|
| **Auth** | `POST` | `/api/v1/auth/register` | Register new user account (+20 pts) | Public |
| **Auth** | `POST` | `/api/v1/auth/login` | Authenticate user & issue JWT | Public |
| **Auth** | `POST` | `/api/v1/auth/forgot-password` | Request password reset token | Public |
| **Auth** | `POST` | `/api/v1/auth/reset-password` | Reset password with token | Public |
| **Auth** | `POST` | `/api/v1/auth/logout` | Clear session cookie | Authenticated |
| **Auth** | `GET` | `/api/v1/auth/me` | Retrieve current authenticated user | Authenticated |
| **Auth** | `GET` | `/api/v1/auth/google` | Initiate Google OAuth 2.0 flow | Public |
| **Auth** | `GET` | `/api/v1/auth/github` | Initiate GitHub OAuth 2.0 flow | Public |
| **GitHub X-Ray** | `GET` | `/api/v1/github/user/:username` | Fetch GitHub user, repos & event telemetry | Public |
| **Projects** | `GET` | `/api/v1/projects` | List projects with search & filtering | Public |
| **Projects** | `POST` | `/api/v1/projects` | Publish a new project (+25 pts) | Authenticated |
| **Projects** | `POST` | `/api/v1/projects/:id/upvote` | Toggle atomic project upvote | Authenticated |
| **Projects** | `POST` | `/api/v1/projects/:id/comments` | Add comment to project (+15 pts) | Authenticated |
| **Hackathons** | `GET` | `/api/v1/hackathons` | List upcoming and active hackathons | Public |
| **Hackathons** | `POST` | `/api/v1/hackathons/:id/register` | Register for hackathon (+20 pts) | Authenticated |
| **Squads** | `GET` | `/api/v1/squads` | Discover open squads & team matches | Public |
| **Squads** | `POST` | `/api/v1/squads` | Create a new squad (+20 pts) | Authenticated |
| **Communities** | `GET` | `/api/v1/communities` | List all tech communities | Public |
| **Communities** | `POST` | `/api/v1/communities/:id/join` | Join or leave a community (+5 pts) | Authenticated |
| **Codex** | `GET` | `/api/v1/codex` | Retrieve documentation entries | Public |
| **Codex** | `POST` | `/api/v1/codex` | Publish guide (Requires $\ge 200$ pts) | Gated |
| **Leaderboard** | `GET` | `/api/v1/leaderboard` | Get ranked developers by total points | Public |
| **Uploads** | `POST` | `/api/v1/uploads/avatar` | Upload custom profile avatar image | Authenticated |

---

## 👥 Contributors

* **Neelabh** — [@neelabh16](https://github.com/neelabh16)
* **Aryan Verma** — [@Aryan-verma-ai](https://github.com/Aryan-verma-ai)
* **Nitin Kataria** — [@NITIN17102004](https://github.com/NITIN17102004)

---

<p align="center">
  <b>DevVerse</b> — Built for developers, by developers.
</p>
