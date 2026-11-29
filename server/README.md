# PortfolioGenie - Server API

Backend service for **PortfolioGenie**, an AI-powered platform tailored to help junior developers build high-impact, recruiter-optimized portfolios by analyzing their GitHub activity.

---

## 🚀 Features

1. **GitHub Analysis Engine**:
   - Fetches and parses GitHub user profile and public repositories.
   - Calculates primary and secondary programming languages breakdown.
   - Automatically detects role specialization (`Frontend`, `Backend`, `Full-Stack`, `Mobile`, `AI/ML`).
   - Evaluates and ranks repositories by impact, stars, forks, recency, and live deployments.
   - Generates highlights showcasing junior developer strengths.

2. **AI Content Generation (Genie AI)**:
   - Formulates professional headlines and elevator pitch summaries.
   - Converts standard project descriptions into action-driven STAR bullet points.
   - Categorizes skills into `Core`, `Tools & Platforms`, and `Currently Learning`.
   - Supports Google Gemini API (via `GEMINI_API_KEY`) with intelligent heuristic fallback.

3. **Portfolio Management**:
   - Generates complete portfolios in seconds from just a GitHub username.
   - Supports custom slugs and unique URLs for public portfolio sharing.
   - Allows customization of personal details, themes, templates, and project visibility.
   - In-memory fallback mode for quick testing when MongoDB is offline.

4. **Authentication & Security**:
   - JWT-based authentication for user accounts.
   - Password hashing with `bcryptjs`.
   - Input validation with `zod`.
   - CORS protection.

---

## 🛠️ Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Language:** TypeScript
- **Framework:** Express.js
- **Database:** MongoDB & Mongoose (with in-memory fallback)
- **Validation:** Zod
- **External APIs:** GitHub REST API, Google Gemini API

---

## 📦 Getting Started

### 1. Environment Setup

Create `.env` file in `server/`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/portfoliogenie
JWT_SECRET=super_secret_jwt_key_portfoliogenie_2026
GITHUB_TOKEN=       # Optional: increases GitHub API rate limit from 60 to 5000 req/hr
GEMINI_API_KEY=     # Optional: enables Google Gemini LLM generation
CLIENT_URL=http://localhost:5173
```

### 2. Install & Run

```bash
# In the server directory:
npm install

# Start in development mode (with hot-reload via tsx):
npm run dev

# Build TypeScript to JavaScript:
npm run build

# Start production server:
npm start
```

---

## 📡 API Endpoints

### 🩺 Health Check
- `GET /api/health` - Server health status and environment check.

### 🐙 GitHub Analysis
- `GET /api/github/analyze/:username` - Analyzes user profile, statistics, language breakdown, and top projects.
- `GET /api/github/repos/:username` - Fetches raw owner repositories.

### 🪄 AI Content Generation
- `POST /api/ai/generate-content` - Generates optimized headline, bio, skills, and enhanced project bullet points.
  - Body: `{ "username": "github_username" }`

### 💼 Portfolios
- `POST /api/portfolios/generate` - Generates and stores a complete portfolio from a GitHub account.
  - Body: `{ "username": "github_username" }`
- `GET /api/portfolios/:slug` - Retrieves a published portfolio by unique slug.
- `PUT /api/portfolios/:slug` - Updates portfolio details, projects, theme, or settings.
- `GET /api/portfolios/me` - Lists all portfolios created by the authenticated user (requires Bearer token).

### 🔐 Authentication
- `POST /api/auth/register` - Create a new user account.
  - Body: `{ "name": "Aya", "email": "aya@example.com", "password": "secretPassword", "githubUsername": "AyaMohamed234" }`
- `POST /api/auth/login` - Authenticate user and receive JWT.
  - Body: `{ "email": "aya@example.com", "password": "secretPassword" }`
- `GET /api/auth/me` - Retrieve current user profile (requires Bearer token).
