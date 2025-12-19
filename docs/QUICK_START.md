# MindSync Quick Start Guide

Get MindSync running locally in 5 minutes!

## Prerequisites

- Node.js 18 or higher
- npm or yarn
- Git

## Local Development Setup

### 1. Clone the Repository

```bash
git clone https://github.com/phillipw-orayh/mindsync_application.git
cd mindsync_application
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create data directories (they'll be created automatically, but you can do it manually)
mkdir -p data/sessions uploads

# Create a user account
node scripts/createUser.js admin password123

# Expected output:
# ✅ User 'admin' created successfully

# Start backend server
npm run dev
# Server will start on http://localhost:5000
```

Keep this terminal open. Open a new terminal for frontend setup.

### 3. Frontend Setup

```bash
# From project root, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
# Frontend will start on http://localhost:5173
```

### 4. Access the Application

Open your browser and navigate to:
```
http://localhost:5173
```

Login with:
- Username: `admin`
- Password: `password123`

## Testing the Application

### 1. Create Your First Episode

1. Click "Create Episode" on the dashboard
2. Fill in episode details:
   - **Episode Title**: "Test Episode"
   - **Episode Number**: "001"
   - **Date**: Today's date
3. Add topics to the intro section
4. Add a transition message
5. Click "Save Episode"

### 2. Configure VDO.Ninja Feeds

1. Click "Launch MindSync"
2. Click "Configure" on any video feed
3. Enter a VDO.Ninja URL (format: `https://vdo.ninja/?view=XXXXXXXX`)
4. Click "Save"
5. The video feed should load

### 3. Test the Teleprompter

1. Select your episode from the dropdown
2. Use navigation buttons:
   - **Next** - Move to next segment
   - **Prev** - Move to previous segment
   - **Restart** - Go back to first segment
3. Test timer presets (5m, 10m, 15m, etc.)
4. Watch the background color change as timer counts down

### 4. Keyboard Shortcuts

While in the MindSync app:
- **Left Arrow** - Previous segment
- **Right Arrow** - Next segment
- **R** - Restart segments
- **Space** - Start/Pause timer

### 5. Import/Export Episodes

#### Export an Episode:
1. Go to "Edit Episodes"
2. Click "Export" on any episode
3. JSON file will download

#### Import an Episode:
1. Click "Import JSON" on dashboard
2. Select a JSON file
3. Episode will be imported

## Sample Episode JSON

Save this as `sample-episode.json` to test importing:

```json
{
  "metadata": {
    "episodeTitle": "Welcome to MindSync",
    "episodeNumber": "001",
    "date": "2024-12-19"
  },
  "intro": {
    "segment01": {
      "topics": [
        "Welcome to the show",
        "Introduce today's topics",
        "Thank sponsors"
      ],
      "transition": "Now let's dive into our main content..."
    }
  },
  "mainContent": {
    "segment01": {
      "topics": [
        "Topic 1: Main discussion point",
        "Topic 2: Supporting details",
        "Topic 3: Examples and stories"
      ],
      "transition": "That wraps up our main discussion..."
    }
  },
  "outro": {
    "segment01": {
      "topics": [
        "Recap main points",
        "Call to action",
        "Where to find us"
      ],
      "transition": "Thanks for watching!"
    }
  }
}
```

## Development Commands

### Backend

```bash
cd backend

# Start development server (with auto-reload)
npm run dev

# Start production server
npm start

# Create a new user
node scripts/createUser.js <username> <password>
```

### Frontend

```bash
cd frontend

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
mindsync_application/
├── backend/
│   ├── database/       # Database initialization and helpers
│   ├── routes/         # API routes (auth, episodes, settings)
│   ├── middleware/     # Authentication middleware
│   ├── scripts/        # Utility scripts (createUser)
│   ├── data/           # SQLite database and sessions (auto-created)
│   └── server.js       # Express server
├── frontend/
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── context/    # React context (auth)
│   │   ├── pages/      # Page components
│   │   ├── utils/      # Utilities (API client)
│   │   └── App.jsx     # Main app component
│   └── public/         # Static assets
├── nginx/              # Nginx configuration for production
├── docs/               # Documentation
└── docker-compose.yml  # Docker configuration
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/status` - Check auth status

### Episodes
- `GET /api/episodes` - List all episodes
- `GET /api/episodes/:id` - Get single episode
- `POST /api/episodes` - Create episode
- `PUT /api/episodes/:id` - Update episode
- `DELETE /api/episodes/:id` - Delete episode
- `POST /api/episodes/:id/duplicate` - Duplicate episode
- `GET /api/episodes/:id/export` - Export as JSON
- `POST /api/episodes/import` - Import from JSON

### Settings
- `GET /api/settings` - Get user settings
- `PUT /api/settings` - Update settings

## VDO.Ninja URL Format

MindSync supports VDO.Ninja video feeds. URLs should follow this format:

```
https://vdo.ninja/?view=XXXXXXXX&quality=0&bitrate=2000
```

Where:
- `XXXXXXXX` is your unique VDO.Ninja stream ID
- `quality=0` sets lower quality for bandwidth conservation
- `bitrate=2000` limits bitrate to 2Mbps

## Troubleshooting

### Backend won't start

```bash
# Check if port 5000 is in use
lsof -i :5000  # Mac/Linux
netstat -ano | findstr :5000  # Windows

# Kill the process using the port or change PORT in .env
```

### Frontend won't start

```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Database issues

```bash
# Delete and recreate database
rm backend/data/mindsync.db
# Restart backend - it will create a new database
# Create user again
```

### CORS errors

```bash
# Make sure backend is running on port 5000
# Make sure frontend proxy is configured in vite.config.js
```

## Next Steps

- Read the [Deployment Guide](./DEPLOYMENT_GUIDE.md) for production deployment
- Check the [WebApp Overview](./WEBAPP_OVERVIEW.md) for complete technical specifications
- Review the [MVP Development Checklist](./MVP_DEVELOPMENT_CHECKLIST.md) for development roadmap

## Support

Need help? Check:
- [GitHub Issues](https://github.com/phillipw-orayh/mindsync_application/issues)
- Email: wilbur6689@gmail.com

---

**Happy podcasting with MindSync! 🎬**
