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

### MVP Status: Deployment Ready ✅

**Completed Phases:**
- [x] **Phase 1** - Project Setup & Infrastructure
- [x] **Phase 2** - Backend API Development
- [x] **Phase 3** - Frontend Application Development
- [x] **Phase 4** - Integration & Component Library
- [x] **Phase 5** - Docker Deployment Configuration

**What's Included:**
- ✅ Complete authentication system
- ✅ Episode CRUD operations
- ✅ JSON import/export functionality
- ✅ MindSync teleprompter with all features
- ✅ VDO.Ninja video feed integration
- ✅ Timer with color-coded backgrounds
- ✅ Keyboard shortcuts
- ✅ Production-ready Docker setup
- ✅ SSL/TLS configuration
- ✅ Comprehensive documentation

### Next Steps

The application is ready for production deployment!

1. **Quick Start** - See `docs/QUICK_START.md` for local development
2. **Deploy to Production** - See `docs/DEPLOYMENT_GUIDE.md` for step-by-step deployment
3. **Testing** - Follow Phase 6 in `docs/MVP_DEVELOPMENT_CHECKLIST.md`

## Quick Commands

### Local Development

```bash
# Backend (from backend/)
npm install
npm run dev   # Starts on http://localhost:5000

# Frontend (from frontend/ in a new terminal)
npm install
npm run dev   # Starts on http://localhost:5173

# Create initial user
cd backend
node scripts/createUser.js admin YourSecurePassword123!
```

**Then visit:** http://localhost:5173 and login with your credentials.

### Docker Deployment

**Option 1: Automated Deployment (Recommended)**
```bash
# 1. Configure environment
cp .env.example .env
nano .env  # Add SESSION_SECRET and configure

# 2. Deploy with single command
./scripts/deploy.sh

# 3. Setup SSL (after DNS configured)
./scripts/setup-ssl.sh

# 4. Create initial user
./scripts/create-user.sh admin YourPassword123!
```

**Option 2: Manual Deployment**
```bash
# Create .env from example
cp .env.example .env
openssl rand -base64 64  # Generate SESSION_SECRET
nano .env  # Edit with values

# Build and start containers
docker-compose build
docker-compose up -d

# View logs
docker-compose logs -f

# Create initial user
docker-compose exec backend node scripts/createUser.js admin YourPassword123!
```

**Full guides:**
- Deployment: `docs/DEPLOYMENT_GUIDE.md`
- Scripts: `docs/DEPLOYMENT_SCRIPTS.md`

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

**Current Status:** 🚀 Deployment Ready (Phases 1-5 Complete)

Track detailed progress in `docs/MVP_DEVELOPMENT_CHECKLIST.md`

## Documentation

- 📖 `docs/QUICK_START.md` - Get started in 5 minutes
- 🚀 `docs/DEPLOYMENT_GUIDE.md` - Production deployment guide
- 🔧 `docs/DEPLOYMENT_SCRIPTS.md` - Automated deployment scripts
- 📋 `docs/WEBAPP_OVERVIEW.md` - Complete technical specification
- ✅ `docs/MVP_DEVELOPMENT_CHECKLIST.md` - Development roadmap
- 📺 `docs/NEW_WEB_DETAILS.md` - VDO.Ninja integration reference
- ✨ `PHASE_4_5_COMPLETION.md` - Phase 4 & 5 completion report

## License

ISC

## Contact

- Domain: pursuitofanaudience.com
- Repository: https://github.com/phillipw-orayh/mindsync_application

---

**Last Updated:** December 19, 2024
**Version:** 1.0.0-MVP
**Status:** 🚀 Deployment Ready
