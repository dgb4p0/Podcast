# MindSync - Podcast Management & Teleprompter

A web application designed to help podcast hosts stay organized during live recordings with an integrated teleprompter, video feed monitoring, and episode management system.

## Features

- 🎯 **Episode Management** - Create, edit, and organize podcast episode rundowns
- 📺 **Live Teleprompter** - Display episode content with automatic scrolling
- 🎥 **Video Monitoring** - Integrate 3 VDO.Ninja video feeds
- ⏱️ **Smart Timer** - Color-coded countdown timer for segment time management
- 📁 **Import/Export** - JSON-based episode data management
- 🔒 **Secure Access** - Session-based authentication
- 🐳 **Docker Ready** - Containerized deployment with SSL/TLS support

## Tech Stack

**Frontend:**
- React 18 with Vite
- React Router for navigation
- Axios for API calls
- TailwindCSS for styling

**Backend:**
- Node.js with Express
- SQLite3 database
- Session-based authentication
- bcrypt for password hashing

**Infrastructure:**
- Docker & Docker Compose
- Nginx reverse proxy
- Let's Encrypt SSL/TLS
- File-based sessions

## Project Structure

```
MindSync/
├── backend/
│   ├── database/         # SQLite database & helpers
│   ├── routes/           # API route handlers
│   ├── middleware/       # Authentication & validation
│   ├── models/           # Data models
│   ├── scripts/          # Utility scripts
│   ├── uploads/          # File uploads directory
│   ├── server.js         # Express server entry point
│   ├── package.json      # Backend dependencies
│   └── Dockerfile        # Backend container config
├── frontend/
│   ├── public/           # Static assets
│   ├── src/              # React source code
│   ├── package.json      # Frontend dependencies
│   ├── Dockerfile        # Frontend container config
│   └── nginx.conf        # Frontend nginx config
├── nginx/
│   ├── nginx.conf        # Main reverse proxy config
│   └── ssl/              # SSL certificates
├── data/
│   ├── mindsync.db       # SQLite database (generated)
│   └── sessions/         # Session files
├── docs/                 # Documentation
├── docker-compose.yml    # Multi-container orchestration
├── .env.example          # Environment variables template
└── README.md             # This file
```

## Getting Started

### Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+
- Node.js 18+ (for local development)

### Phase 1 Setup (Complete ✅)

Phase 1 of the MVP development has been completed:

- [x] Git repository initialized
- [x] Project directory structure created
- [x] Backend Node.js project initialized
- [x] Frontend React project initialized
- [x] Docker configuration files created
- [x] Database schema defined
- [x] Environment configuration setup

### Next Steps (Phase 2)

Follow the `docs/MVP_DEVELOPMENT_CHECKLIST.md` for the complete development roadmap.

**Immediate next tasks:**
1. Create Express server (`backend/server.js`)
2. Set up authentication routes and middleware
3. Implement episode management API
4. Build React components and pages

## Quick Commands

### Local Development

```bash
# Backend (from backend/)
npm install
npm run dev

# Frontend (from frontend/)
npm install
npm run dev

# Create initial user
cd backend
npm run create-user admin YourSecurePassword123!
```

### Docker Deployment

```bash
# Create .env from example
cp .env.example .env

# Generate session secret
openssl rand -base64 64

# Build and start containers
docker-compose up -d

# View logs
docker-compose logs -f

# Create initial user
docker exec -it mindsync-backend npm run create-user admin YourPassword123!
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
DOMAIN=pursuitofanaudience.com
SESSION_SECRET=<generate-with-openssl>
LETSENCRYPT_EMAIL=your@email.com
NODE_ENV=production
PORT=5000
```

## Database

SQLite3 database with 3 tables:
- `users` - Authentication
- `episodes` - Episode rundowns
- `user_settings` - User preferences & VDO.Ninja feeds

Database location: `data/mindsync.db`

## API Endpoints

**Authentication:**
- POST `/api/auth/login` - User login
- POST `/api/auth/logout` - User logout
- GET `/api/auth/status` - Check auth status

**Episodes:**
- GET `/api/episodes` - List all episodes
- GET `/api/episodes/:id` - Get episode
- POST `/api/episodes` - Create episode
- PUT `/api/episodes/:id` - Update episode
- DELETE `/api/episodes/:id` - Delete episode
- POST `/api/episodes/import` - Import JSON
- GET `/api/episodes/:id/export` - Export JSON

**Settings:**
- GET `/api/settings` - Get user settings
- PUT `/api/settings` - Update settings

## Development Progress

Track progress in `docs/MVP_DEVELOPMENT_CHECKLIST.md`

**Current Phase:** Phase 1 ✅ Complete
**Next Phase:** Phase 2 - Backend Development

## Documentation

- `docs/WEBAPP_OVERVIEW.md` - Complete application specification
- `docs/MVP_DEVELOPMENT_CHECKLIST.md` - Development roadmap
- `docs/NEW_WEB_DETAILS.md` - VDO.Ninja integration reference

## License

ISC

## Contact

- Domain: pursuitofanaudience.com
- Repository: https://github.com/phillipw-orayh/mindsync_application

---

**Last Updated:** December 19, 2024
**Version:** 1.0.0-alpha
**Status:** Phase 1 Complete
