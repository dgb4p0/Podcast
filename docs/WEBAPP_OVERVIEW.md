# MindSync - Podcast Management & Teleprompter Web Application

## Overview

MindSync is a comprehensive web application designed to help podcast hosts stay organized during live recordings. It combines video feed monitoring, episode rundown management, and an intelligent teleprompter system with time-tracking features.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Technology Stack](#technology-stack)
3. [Features Breakdown](#features-breakdown)
4. [Database Schema](#database-schema)
5. [API Endpoints](#api-endpoints)
6. [UI/UX Design](#uiux-design)
7. [Docker Configuration](#docker-configuration)
8. [Security Implementation](#security-implementation)
9. [Deployment Steps](#deployment-steps)
10. [Testing & Troubleshooting](#testing--troubleshooting)

---

## Architecture Overview

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                      MindSync Application                    │
├─────────────────────────────────────────────────────────────┤
│  ┌────────────┐  ┌────────────┐  ┌────────────────────────┐│
│  │  Frontend  │◄─┤   Nginx    │◄─┤   SSL/TLS (Let's      ││
│  │  (React)   │  │  (Reverse  │  │   Encrypt)             ││
│  │            │  │   Proxy)   │  │                        ││
│  └─────┬──────┘  └────────────┘  └────────────────────────┘│
│        │                                                     │
│  ┌─────▼──────┐  ┌────────────┐  ┌────────────────────────┐│
│  │  Backend   │◄─┤  SQLite3   │  │   VDO.Ninja           ││
│  │  (Node.js/ │  │  Database  │  │   Video Feeds         ││
│  │   Express) │  │  (File)    │  │   (External)          ││
│  └────────────┘  └────────────┘  └────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
```

### Network Flow

```
User → HTTPS → Nginx → React Frontend
                  ↓
            Node.js Backend → Database
                  ↓
         VDO.Ninja API (WebRTC Streams)
```

### Deployment Options

**Deployment Configuration**
- URL: `pursuitofanaudience.com`
- Main domain deployment
- DNS A record pointing to server IP
- Shares infrastructure with existing services

---

## Technology Stack

### Frontend

**React.js** (v18+)
- Modern component-based architecture
- Efficient state management with Context API or Redux
- Real-time updates for teleprompter

**Additional Libraries:**
- **React Router** - Navigation and routing
- **Axios** - HTTP requests to backend API
- **Socket.io-client** - Real-time synchronization
- **TailwindCSS / Material-UI** - Styling framework
- **React Hook Form** - Form validation
- **date-fns** - Date formatting

### Backend

**Node.js with Express.js** (v18+ LTS)
- RESTful API endpoints
- Session-based authentication
- File upload handling

**Additional Libraries:**
- **sqlite3** - SQLite database driver
- **bcrypt** - Password hashing
- **express-session** - Session management
- **express-validator** - Input validation
- **multer** - File uploads (JSON)
- **socket.io** - Real-time communication (optional)
- **cors** - Cross-origin requests
- **helmet** - Security headers
- **dotenv** - Environment variables

### Database

**SQLite3** (Lightweight file-based database)
- File-based storage (single `.db` file)
- Zero configuration required
- No separate database container needed
- Perfect for single-user/small-scale deployment
- Built-in JSON support for episode rundowns
- Minimal memory footprint (~1-5MB)
- Easy backup (just copy the `.db` file)

### Containerization

**Docker & Docker Compose**
- Multi-container orchestration
- Frontend container (Nginx serving React build)
- Backend container (Node.js application with SQLite)
- Reverse proxy (Nginx)
- SSL/TLS with Certbot

---

## Features Breakdown

### 1. Login Screen

**Purpose:** Simple authentication for private access

**Features:**
- Username and password input
- Form validation with error messages
- Session-based authentication
- Redirect to Main Screen after authentication

**Security:**
- Password hashing with bcrypt
- Session cookies
- HTTPS enforcement

**UI Elements:**
- Clean, centered login form
- MindSync logo/branding
- Responsive design for all devices
- Loading spinner during authentication

---

### 2. Main Screen (Dashboard)

**Purpose:** Central hub for accessing all MindSync features

**Layout:**
```
┌─────────────────────────────────────────────┐
│  MindSync Dashboard                          │
│  [User: username] [Logout]                  │
├─────────────────────────────────────────────┤
│                                             │
│  ┌──────────┐  ┌──────────┐                │
│  │  Launch  │  │  Create  │                │
│  │ MindSync │  │ Episode  │                │
│  │          │  │ Rundown  │                │
│  └──────────┘  └──────────┘                │
│                                             │
│  ┌──────────┐  ┌──────────┐                │
│  │   Edit   │  │  Import  │                │
│  │ Episode  │  │   JSON   │                │
│  │ Rundown  │  │   File   │                │
│  └──────────┘  └──────────┘                │
│                                             │
└─────────────────────────────────────────────┘
```

**Tile Components:**

1. **Launch MindSync**
   - Icon: Play/Broadcast icon
   - Action: Navigate to MindSync Application
   - Color: Primary blue/green

2. **Create Episode Rundown**
   - Icon: Plus/Document icon
   - Action: Open episode creation form
   - Color: Success green

3. **Edit Episode Rundown**
   - Icon: Edit/Pencil icon
   - Action: Show list of existing rundowns
   - Color: Warning yellow

4. **Import JSON File**
   - Icon: Upload/File icon
   - Action: Open file upload dialog
   - Color: Info blue

**Header:**
- MindSync logo (top left)
- User profile dropdown (top right)
  - User info
  - Settings option (future)
  - Logout button

---

### 3. Create Episode Rundown

**Purpose:** Form to create new episode rundowns

**Form Fields:**

**Metadata Section:**
- Episode Title (text input, required)
- Episode Number (text/number input, required)
- Date (date picker, defaults to today)

**Intro Section:**
- Segment name (auto: "segment01" or custom)
- Topics (dynamic list, add/remove buttons)
- Transition text (textarea)

**Main Content Section:**
- Multiple segments (add/remove segment buttons)
- Each segment contains:
  - Segment name (e.g., "segment02")
  - Topics (dynamic list)
  - Transition text

**Outro Section:**
- Segment name (auto: "segmentXX" or custom)
- Topics (dynamic list)
- Transition text

**Form Actions:**
- Save button (validates and saves to database)
- Cancel button (returns to dashboard)
- Clear form button (resets all fields)

**Validation Rules:**
- Episode title: Required, 3-100 characters
- Episode number: Required
- At least one topic per segment
- Maximum 50 topics per segment
- Transition text: Max 500 characters

**User Experience:**
- Real-time validation feedback
- Auto-save draft (local storage)
- Confirmation dialog before cancel
- Success message after save
- Option to "Save and Launch" (saves and opens in MindSync)

---

### 4. Edit Episode Rundown

**Purpose:** Manage existing episode rundowns

**List View:**

```
┌──────────────────────────────────────────────────────────┐
│  Episode Rundowns                      [+ Create New]    │
├──────────────────────────────────────────────────────────┤
│  Search: [_______________] [Filter ▼]  Sort: [Date ▼]   │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │ Episode #42: "The Future of AI"                │    │
│  │ Date: December 19, 2024                        │    │
│  │ 3 segments, 12 topics                          │    │
│  │ [Edit] [Delete] [Duplicate] [Export]           │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │ Episode #41: "Podcast Equipment Review"        │    │
│  │ Date: December 12, 2024                        │    │
│  │ 4 segments, 15 topics                          │    │
│  │ [Edit] [Delete] [Duplicate] [Export]           │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

**Features:**
- Paginated list (10 per page)
- Search by title, episode number, or topic
- Filter by date range
- Sort by date (newest/oldest), title, episode number
- Bulk actions (select multiple to delete)

**Actions per Episode:**
- **Edit:** Opens same form as Create with pre-filled data
- **Delete:** Confirmation dialog, then permanent deletion
- **Duplicate:** Creates copy with " (Copy)" appended to title
- **Export:** Downloads rundown as JSON file

**Delete Confirmation:**
- Modal dialog with episode details
- Warning: "This action cannot be undone"
- Require typing episode title to confirm
- Cancel and Delete buttons

---

### 5. Import JSON File

**Purpose:** Bulk import pre-generated episode rundowns

**Upload Interface:**

```
┌──────────────────────────────────────────┐
│  Import Episode Rundown                  │
├──────────────────────────────────────────┤
│                                          │
│  Drag and drop JSON file here           │
│           or                             │
│      [Choose File]                       │
│                                          │
│  Supported format: .json                 │
│  Max size: 5MB                           │
│                                          │
│  [Download Sample Template]              │
│                                          │
└──────────────────────────────────────────┘
```

**Import Process:**
1. User selects JSON file
2. Frontend validates JSON structure
3. Preview shows parsed data
4. User confirms import
5. Backend validates and saves to database
6. Success message with link to edit

**Validation:**
- Valid JSON syntax
- Required fields present (metadata, intro, outro)
- Topic arrays not empty
- Character limits on text fields
- Duplicate episode number check (warn user)

**Error Handling:**
- Display specific validation errors
- Option to download error report
- Partial import not allowed (all or nothing)

**Sample Template:**
- Downloadable JSON file with example structure
- Comments explaining each field (in separate docs)
- Pre-filled with placeholder data

---

### 6. MindSync Application (Main Interface)

**Purpose:** Live podcast management with teleprompter

**Layout Reference:** `C:\Programming\MindSync\reference\ExampleRundown.png`

**Screen Division:**

```
┌─────────────────────────────────────────────────────────────┐
│                    Video Feeds Section                       │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐                     │
│  │ Feed 1  │  │ Feed 2  │  │ Feed 3  │                     │
│  │ 16:9    │  │ 16:9    │  │ 16:9    │                     │
│  └─────────┘  └─────────┘  └─────────┘                     │
├─────────────────────────────────────────────────────────────┤
│                       Menu Bar                               │
│ [VDO 1] [VDO 2] [VDO 3] | [Episode ▼] | [◄Prev] [Next►]   │
│ [Restart] | Timer: [15:00] [5m][10m][15m][20m][25m][30m]   │
├─────────────────────────────────────────────────────────────┤
│                     Teleprompter Display                     │
│                                                              │
│  Episode #42: "The Future of AI" - December 19, 2024       │
│  ════════════════════════════════════════════════════════   │
│                                                              │
│  ► INTRO - Segment 01                                       │
│    • Welcome message and show introduction                   │
│    • Today's topic overview                                  │
│    • Guest introduction                                      │
│    Transition: "Let's dive into our first topic..."         │
│                                                              │
│  [Current segment highlighted with background color]         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

#### 6.1 Video Feeds Section

**Specifications:**
- 3 video feeds in horizontal row
- Aspect ratio: 16:9 (locked)
- Low bandwidth mode for previews
- Responsive sizing based on screen width

**VDO.Ninja Integration:**

Example URL format:
```
https://vdo.ninja/?view=remxq9P&solo&room=WillisPodcast_testvideo&password=lasers&quality=0&codec=h264
```

**URL Parameters for Bandwidth Conservation:**
```javascript
{
  view: 'streamId',        // Stream ID from VDO.Ninja
  solo: '',                // Solo view mode
  room: 'roomName',        // Room identifier
  password: 'password',    // Room password
  quality: '0',            // Low quality (0=360p, 1=540p, 2=720p, 3=1080p)
  codec: 'h264',           // Video codec
  bitrate: '2000',         // 2 Mbps for preview
  audiobitrate: '128',     // 128 kbps audio
  buffer: '200',           // 200ms buffer
  novideo: '0',            // Enable video
  noaudio: '1'             // Disable audio for preview (optional)
}
```

**Video Feed Component:**
```jsx
<div className="video-feed">
  <iframe
    src={vdoNinjaUrl}
    allow="camera;microphone;display-capture;autoplay"
    allowFullScreen
    title={`Feed ${index + 1}`}
  />
  <div className="feed-label">Feed {index + 1}</div>
</div>
```

**Features:**
- Click to expand full screen (optional)
- Mute/unmute audio (if enabled)
- Visual indicator if feed disconnected
- Fallback placeholder if no URL assigned

---

#### 6.2 Menu Bar

**Left Section: Video Controls**

```
[Assign Feed 1] [Assign Feed 2] [Assign Feed 3]
```

**Video Assignment Modal:**
- Opens when clicking any feed button
- Input field for VDO.Ninja URL
- Validation of URL format
- Save to local storage for persistence
- Clear button to remove feed

**Middle Section: Episode Selection**

```
Episode: [Select Rundown ▼]
```

**Dropdown Features:**
- Lists all saved episode rundowns
- Shows: "Episode #XX: Title - Date"
- Search/filter capability for many episodes
- "No episode selected" placeholder
- Real-time load when selection changes

**Right Section: Navigation Controls**

```
[◄ Previous] [Next ►] [⟲ Restart]
```

**Navigation Logic:**
- **Previous:** Navigate to previous segment
  - If at first segment, stay on first (or loop to last)
  - Update teleprompter display
  - Reset timer (optional)

- **Next:** Navigate to next segment
  - If at last segment, stay on last (or show completion message)
  - Update teleprompter display
  - Reset timer (optional)

- **Restart:** Return to first segment (intro)
  - Confirmation dialog (optional)
  - Reset timer
  - Scroll teleprompter to top

**Keyboard Shortcuts:**
- Left Arrow: Previous
- Right Arrow: Next
- R: Restart
- Space: Start/Pause timer

---

#### 6.3 Timer System

**Display:**
```
Timer: [15:00]  [5m] [10m] [15m] [20m] [25m] [30m]
```

**Features:**
- Current time display (MM:SS format)
- Preset interval buttons (5, 10, 15, 20, 25, 30 minutes)
- Start/Pause/Reset controls
- Progress bar (optional)
- Sound alert when time expires (optional)

**Timer Controls:**
- Click preset to set duration and auto-start
- Click timer display to pause/resume
- Double-click to reset
- Visual countdown

**Color-Coded Background System:**

The timer influences the teleprompter background color:

```javascript
const getTimerColor = (remainingPercent) => {
  if (remainingPercent >= 50) return 'green';       // 50-100%
  if (remainingPercent >= 25) return 'yellow';      // 25-49%
  if (remainingPercent >= 5) return 'orange';       // 5-24%
  return 'red';                                      // 0-5%
};
```

**CSS Implementation:**
```css
.teleprompter {
  transition: background-color 1s ease, box-shadow 1s ease;
}

.teleprompter.timer-green {
  background: linear-gradient(135deg, #1a1a1a 0%, #0a3a0a 100%);
  box-shadow: 0 0 20px rgba(0, 255, 0, 0.1);
}

.teleprompter.timer-yellow {
  background: linear-gradient(135deg, #1a1a1a 0%, #3a3a0a 100%);
  box-shadow: 0 0 20px rgba(255, 255, 0, 0.15);
}

.teleprompter.timer-orange {
  background: linear-gradient(135deg, #1a1a1a 0%, #3a1a0a 100%);
  box-shadow: 0 0 20px rgba(255, 165, 0, 0.2);
}

.teleprompter.timer-red {
  background: linear-gradient(135deg, #1a1a1a 0%, #3a0a0a 100%);
  box-shadow: 0 0 20px rgba(255, 0, 0, 0.25);
  animation: pulse-red 2s infinite;
}

@keyframes pulse-red {
  0%, 100% { box-shadow: 0 0 20px rgba(255, 0, 0, 0.25); }
  50% { box-shadow: 0 0 30px rgba(255, 0, 0, 0.4); }
}
```

**Timer State Management:**
```javascript
{
  duration: 900,           // Total seconds (15 minutes)
  remaining: 900,          // Remaining seconds
  isRunning: false,        // Timer active
  startTime: null,         // When timer started
  pausedTime: null         // When timer paused
}
```

---

#### 6.4 Teleprompter Display

**Purpose:** Display episode rundown with clear visual hierarchy

**Layout Structure:**

```
┌─────────────────────────────────────────────────┐
│  Episode #42: "The Future of AI"                │
│  December 19, 2024                              │
│  ═══════════════════════════════════════════════│
│                                                 │
│  ► INTRO                                        │
│  ┌─────────────────────────────────────────┐   │
│  │ Segment 01                              │   │
│  │ • Welcome message and show intro        │   │
│  │ • Today's topic overview                │   │
│  │ • Guest introduction                    │   │
│  │                                         │   │
│  │ Transition: "Let's dive in..."          │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  ► MAIN CONTENT                                 │
│  ┌─────────────────────────────────────────┐   │
│  │ Segment 02                              │   │
│  │ • AI in healthcare applications         │   │
│  │ • Recent breakthrough discussion        │   │
│  │ • Ethical considerations               │   │
│  │                                         │   │
│  │ Transition: "Moving to our next..."     │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  ┌─────────────────────────────────────────┐   │
│  │ Segment 03                              │   │
│  │ • AI tools for content creators         │   │
│  │ • Audience questions                    │   │
│  │                                         │   │
│  │ Transition: "Let's wrap up with..."     │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  ► OUTRO                                        │
│  ┌─────────────────────────────────────────┐   │
│  │ Segment 04                              │   │
│  │ • Episode summary and key takeaways     │   │
│  │ • Call to action for listeners          │   │
│  │ • Next episode teaser                   │   │
│  │                                         │   │
│  │ Transition: "Thanks for listening!"     │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
└─────────────────────────────────────────────────┘
```

**Visual Hierarchy:**

1. **Episode Header** (Top)
   - Episode number and title (large, bold)
   - Date (smaller, muted)
   - Separator line

2. **Section Headers** (INTRO, MAIN CONTENT, OUTRO)
   - Large, uppercase, bold
   - Icon indicator (►)
   - Distinct color accent
   - Extra top margin for separation

3. **Segment Boxes**
   - Bordered container
   - Segment number as header
   - Background color for current segment
   - Subtle shadow/elevation

4. **Topics** (Bullet Points)
   - Left-aligned with indent
   - Bullet character: •
   - Comfortable line spacing
   - Large, readable font

5. **Transitions**
   - Italic text
   - Slightly muted color
   - "Transition:" prefix
   - Bottom of each segment

**Current Segment Highlighting:**

The active segment gets visual emphasis:
- Brighter background color
- Thicker border
- Scroll into view automatically
- Optional pulse animation

```css
.segment {
  border: 2px solid #333;
  background: #1a1a1a;
  transition: all 0.3s ease;
}

.segment.current {
  border: 3px solid #0066cc;
  background: #252525;
  box-shadow: 0 0 15px rgba(0, 102, 204, 0.3);
}
```

**Auto-Scroll Behavior:**
- When navigating with Previous/Next
- Smooth scroll animation
- Current segment centered in viewport
- Maintain readable position

**Font & Sizing:**
- Base font size: 18px (adjustable in settings)
- Line height: 1.6 for readability
- Monospace option for consistent layout
- High contrast for teleprompter reading

**Responsive Design:**
- Scales for different screen sizes
- Maintains readability on tablets
- Mobile view collapses video feeds

---

## Database Schema

### SQLite3 Schema

**Database File:** `mindsync.db`

#### 1. users

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_login DATETIME
);

CREATE UNIQUE INDEX idx_users_username ON users(username);
```

**Fields:**
- `id`: Auto-incrementing primary key
- `username`: Unique username for login
- `password`: Bcrypt hashed password
- `created_at`: Account creation timestamp
- `last_login`: Last successful login timestamp

---

#### 2. episodes

```sql
CREATE TABLE episodes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  episode_title TEXT NOT NULL,
  episode_number TEXT NOT NULL,
  episode_date TEXT NOT NULL,
  rundown_json TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_deleted INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(user_id, episode_number)
);

CREATE INDEX idx_episodes_user_id ON episodes(user_id);
CREATE INDEX idx_episodes_created_at ON episodes(created_at DESC);
```

**Fields:**
- `id`: Auto-incrementing primary key
- `user_id`: Foreign key to users table
- `episode_title`: Episode title (max 100 chars)
- `episode_number`: Episode identifier (e.g., "42" or "S02E05")
- `episode_date`: Episode date (ISO 8601 format)
- `rundown_json`: Complete episode rundown stored as JSON string
- `created_at`: Record creation timestamp
- `updated_at`: Last update timestamp
- `is_deleted`: Soft delete flag (0=active, 1=deleted)

**Example rundown_json:**
```json
{
  "metadata": {
    "episodeTitle": "The Future of AI",
    "episodeNumber": "42",
    "date": "2024-12-19"
  },
  "intro": {
    "segment01": {
      "topics": ["Welcome message", "Topic overview"],
      "transition": "Let's dive in..."
    }
  },
  "mainContent": {
    "segment02": {
      "topics": ["AI in healthcare", "Recent breakthroughs"],
      "transition": "Moving to our next topic..."
    }
  },
  "outro": {
    "segment03": {
      "topics": ["Summary", "Call to action"],
      "transition": "Thanks for listening!"
    }
  }
}
```

---

#### 3. user_settings

```sql
CREATE TABLE user_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER UNIQUE NOT NULL,
  vdo_feed1 TEXT,
  vdo_feed2 TEXT,
  vdo_feed3 TEXT,
  default_timer_duration INTEGER DEFAULT 900,
  auto_start_timer INTEGER DEFAULT 0,
  font_size INTEGER DEFAULT 18,
  theme TEXT DEFAULT 'dark',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX idx_settings_user_id ON user_settings(user_id);
```

**Fields:**
- `id`: Auto-incrementing primary key
- `user_id`: Foreign key to users table (one-to-one relationship)
- `vdo_feed1`: VDO.Ninja URL for feed 1
- `vdo_feed2`: VDO.Ninja URL for feed 2
- `vdo_feed3`: VDO.Ninja URL for feed 3
- `default_timer_duration`: Default timer in seconds (900 = 15 minutes)
- `auto_start_timer`: Auto-start timer flag (0=false, 1=true)
- `font_size`: Teleprompter font size in pixels
- `theme`: UI theme ('dark' or 'light')
- `updated_at`: Last update timestamp

---

### Database Initialization

**backend/database/init.js:**

```javascript
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../data/mindsync.db');
const db = new sqlite3.Database(dbPath);

// Initialize database schema
db.serialize(() => {
  // Create users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
  )`);

  // Create episodes table
  db.run(`CREATE TABLE IF NOT EXISTS episodes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    episode_title TEXT NOT NULL,
    episode_number TEXT NOT NULL,
    episode_date TEXT NOT NULL,
    rundown_json TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_deleted INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(user_id, episode_number)
  )`);

  // Create user_settings table
  db.run(`CREATE TABLE IF NOT EXISTS user_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL,
    vdo_feed1 TEXT,
    vdo_feed2 TEXT,
    vdo_feed3 TEXT,
    default_timer_duration INTEGER DEFAULT 900,
    auto_start_timer INTEGER DEFAULT 0,
    font_size INTEGER DEFAULT 18,
    theme TEXT DEFAULT 'dark',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

  // Create indexes
  db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users(username)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_episodes_user_id ON episodes(user_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_episodes_created_at ON episodes(created_at DESC)`);
  db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_settings_user_id ON user_settings(user_id)`);
});

module.exports = db;
```

---

## API Endpoints

### Authentication Endpoints

**Note:** All authenticated endpoints use session cookies. No manual headers required.

#### POST /api/auth/login
**Description:** Authenticate user and create session

**Request Body:**
```json
{
  "username": "podcaster",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "username": "podcaster"
  }
}
```

**Response (401):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

**Notes:**
- Session cookie is automatically set on successful login
- Cookie name: `mindsync_session`
- HttpOnly, Secure (HTTPS only), SameSite=Strict

---

#### POST /api/auth/logout
**Description:** Logout user and destroy session

**Authentication:** Session cookie required

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

#### GET /api/auth/status
**Description:** Check if user is currently logged in

**Authentication:** Session cookie (optional)

**Response (200) - Logged in:**
```json
{
  "success": true,
  "authenticated": true,
  "user": {
    "id": 1,
    "username": "podcaster"
  }
}
```

**Response (200) - Not logged in:**
```json
{
  "success": true,
  "authenticated": false
}
```

---

### Episode Endpoints

#### GET /api/episodes
**Description:** Get all episodes for authenticated user

**Authentication:** Session cookie required

**Query Parameters:**
```
?page=1&limit=10&sort=date&order=desc&search=keyword
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "episodes": [
      {
        "id": "episode_id",
        "metadata": {
          "episodeTitle": "The Future of AI",
          "episodeNumber": "42",
          "date": "2024-12-19"
        },
        "segmentCount": 4,
        "topicCount": 12,
        "createdAt": "2024-12-19T10:00:00Z",
        "updatedAt": "2024-12-19T10:00:00Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalEpisodes": 47,
      "limit": 10
    }
  }
}
```

---

#### GET /api/episodes/:id
**Description:** Get specific episode by ID

**Authentication:** Session cookie required

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "episode_id",
    "metadata": {
      "episodeTitle": "The Future of AI",
      "episodeNumber": "42",
      "date": "2024-12-19"
    },
    "intro": {
      "segment01": {
        "topics": ["Welcome message", "Topic overview"],
        "transition": "Let's dive in..."
      }
    },
    "mainContent": {
      "segment02": {
        "topics": ["AI in healthcare", "Recent breakthroughs"],
        "transition": "Moving to our next topic..."
      }
    },
    "outro": {
      "segment03": {
        "topics": ["Summary", "Call to action"],
        "transition": "Thanks for listening!"
      }
    }
  }
}
```

**Response (404):**
```json
{
  "success": false,
  "message": "Episode not found"
}
```

---

#### POST /api/episodes
**Description:** Create new episode rundown

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "metadata": {
    "episodeTitle": "The Future of AI",
    "episodeNumber": "42",
    "date": "2024-12-19"
  },
  "intro": {
    "segment01": {
      "topics": ["Welcome message", "Topic overview", "Guest intro"],
      "transition": "Let's dive into our first topic..."
    }
  },
  "mainContent": {
    "segment02": {
      "topics": ["AI in healthcare", "Recent breakthroughs", "Ethics"],
      "transition": "Moving to our next segment..."
    }
  },
  "outro": {
    "segment03": {
      "topics": ["Episode summary", "Call to action"],
      "transition": "Thanks for listening!"
    }
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Episode created successfully",
  "data": {
    "id": "new_episode_id",
    "metadata": { /* ... */ }
  }
}
```

**Response (400):**
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    "Episode title is required",
    "At least one topic required per segment"
  ]
}
```

---

#### PUT /api/episodes/:id
**Description:** Update existing episode

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:** (Same as POST, full episode object)

**Response (200):**
```json
{
  "success": true,
  "message": "Episode updated successfully",
  "data": {
    "id": "episode_id",
    "metadata": { /* ... */ },
    "updatedAt": "2024-12-19T11:30:00Z"
  }
}
```

---

#### DELETE /api/episodes/:id
**Description:** Delete episode (soft delete)

**Authentication:** Session cookie required

**Response (200):**
```json
{
  "success": true,
  "message": "Episode deleted successfully"
}
```

---

#### POST /api/episodes/:id/duplicate
**Description:** Duplicate an episode

**Authentication:** Session cookie required

**Response (201):**
```json
{
  "success": true,
  "message": "Episode duplicated successfully",
  "data": {
    "id": "new_episode_id",
    "metadata": {
      "episodeTitle": "The Future of AI (Copy)",
      "episodeNumber": "42-copy",
      "date": "2024-12-19"
    }
  }
}
```

---

#### GET /api/episodes/:id/export
**Description:** Export episode as JSON file

**Authentication:** Session cookie required

**Response (200):**
- Content-Type: application/json
- Content-Disposition: attachment; filename="episode-42.json"
- Body: Full episode JSON

---

#### POST /api/episodes/import
**Description:** Import episode from JSON file

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request Body:**
```
file: <JSON file>
```

**Response (201):**
```json
{
  "success": true,
  "message": "Episode imported successfully",
  "data": {
    "id": "imported_episode_id",
    "metadata": { /* ... */ }
  }
}
```

**Response (400):**
```json
{
  "success": false,
  "message": "Invalid JSON format",
  "errors": ["Missing required field: metadata.episodeTitle"]
}
```

---

### Settings Endpoints

#### GET /api/settings
**Description:** Get user settings

**Authentication:** Session cookie required

**Response (200):**
```json
{
  "success": true,
  "data": {
    "vdoFeeds": {
      "feed1": "https://vdo.ninja/?view=...",
      "feed2": "https://vdo.ninja/?view=...",
      "feed3": null
    },
    "preferences": {
      "defaultTimerDuration": 900,
      "autoStartTimer": false,
      "fontSize": 18,
      "theme": "dark"
    }
  }
}
```

---

#### PUT /api/settings
**Description:** Update user settings

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "vdoFeeds": {
    "feed1": "https://vdo.ninja/?view=remxq9P&solo...",
    "feed2": "https://vdo.ninja/?view=abc123&solo...",
    "feed3": null
  },
  "preferences": {
    "defaultTimerDuration": 600,
    "fontSize": 20
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Settings updated successfully"
}
```

---

## UI/UX Design

### Design System

#### Color Palette

**Primary Colors:**
```css
--primary: #0066cc;        /* Blue - Main actions */
--primary-hover: #0052a3;  /* Darker blue */
--primary-light: #3385d6;  /* Lighter blue */

--secondary: #00cc66;      /* Green - Success */
--secondary-hover: #00a352;
--warning: #ffaa00;        /* Yellow/Orange - Warning */
--danger: #cc0000;         /* Red - Danger/Delete */
--danger-hover: #a30000;
```

**Background Colors:**
```css
--bg-primary: #1a1a1a;     /* Main background */
--bg-secondary: #2a2a2a;   /* Cards, header */
--bg-tertiary: #3a3a3a;    /* Inputs, hover states */
--bg-elevated: #252525;    /* Elevated elements */
```

**Text Colors:**
```css
--text-primary: #ffffff;   /* Main text */
--text-secondary: #cccccc; /* Secondary text */
--text-muted: #999999;     /* Muted text */
--text-disabled: #666666;  /* Disabled text */
```

**Border Colors:**
```css
--border-primary: #333333;
--border-secondary: #444444;
--border-accent: #0066cc;
```

---

#### Typography

**Font Family:**
```css
--font-primary: 'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: 'Fira Code', 'Consolas', 'Monaco', monospace;
```

**Font Sizes:**
```css
--text-xs: 12px;
--text-sm: 14px;
--text-base: 16px;
--text-lg: 18px;
--text-xl: 20px;
--text-2xl: 24px;
--text-3xl: 30px;
--text-4xl: 36px;
```

**Font Weights:**
```css
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

---

#### Spacing System

```css
--space-xs: 4px;
--space-sm: 8px;
--space-md: 16px;
--space-lg: 24px;
--space-xl: 32px;
--space-2xl: 48px;
--space-3xl: 64px;
```

---

#### Border Radius

```css
--radius-sm: 4px;
--radius-md: 8px;
--radius-lg: 12px;
--radius-xl: 16px;
--radius-full: 9999px;
```

---

#### Shadows

```css
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.3);
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.4);
--shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.5);
```

---

### Component Specifications

#### Button Component

**Variants:**

```css
/* Primary Button */
.btn-primary {
  background: var(--primary);
  color: var(--text-primary);
  padding: 10px 20px;
  border-radius: var(--radius-md);
  font-weight: var(--font-semibold);
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background: var(--primary-hover);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  border: 2px solid var(--border-accent);
  color: var(--primary);
}

/* Danger Button */
.btn-danger {
  background: var(--danger);
  color: var(--text-primary);
}

/* Icon Button */
.btn-icon {
  padding: 8px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
}
```

---

#### Input Component

```css
.input {
  width: 100%;
  padding: 12px 16px;
  background: var(--bg-tertiary);
  border: 2px solid var(--border-primary);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  font-size: var(--text-base);
  transition: border-color 0.2s ease;
}

.input:focus {
  outline: none;
  border-color: var(--border-accent);
  box-shadow: 0 0 0 3px rgba(0, 102, 204, 0.1);
}

.input.error {
  border-color: var(--danger);
}

.input-label {
  display: block;
  margin-bottom: var(--space-sm);
  font-weight: var(--font-medium);
  color: var(--text-secondary);
}

.input-error {
  margin-top: var(--space-xs);
  color: var(--danger);
  font-size: var(--text-sm);
}
```

---

#### Card Component

```css
.card {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  box-shadow: var(--shadow-md);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.card-header {
  font-size: var(--text-xl);
  font-weight: var(--font-bold);
  margin-bottom: var(--space-md);
}

.card-body {
  color: var(--text-secondary);
}
```

---

#### Modal Component

```css
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: var(--bg-secondary);
  border-radius: var(--radius-xl);
  padding: var(--space-xl);
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: var(--shadow-xl);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-lg);
}

.modal-close {
  background: transparent;
  border: none;
  font-size: var(--text-2xl);
  cursor: pointer;
  color: var(--text-muted);
}
```

---

### Responsive Breakpoints

```css
/* Mobile */
@media (max-width: 640px) {
  .video-feeds {
    flex-direction: column;
  }

  .menu-bar {
    flex-wrap: wrap;
  }

  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

/* Tablet */
@media (min-width: 641px) and (max-width: 1024px) {
  .video-feeds {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .dashboard-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Desktop */
@media (min-width: 1025px) {
  .video-feeds {
    flex-direction: row;
  }

  .dashboard-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Large Desktop */
@media (min-width: 1440px) {
  .container {
    max-width: 1400px;
  }
}
```

---

## Docker Configuration

### Directory Structure

```
C:\Programming\MindSync\
├── docker-compose.yml
├── .env
├── .env.production
├── .dockerignore
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── public/
│   └── src/
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js
│   ├── routes/
│   ├── models/
│   └── middleware/
├── nginx/
│   └── nginx.conf
└── docs/
    └── WEBAPP_OVERVIEW.md (this file)
```

---

### Docker Compose Configuration

**docker-compose.yml:**

```yaml
version: '3.8'

services:
  # Backend API
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: mindsync-backend
    restart: unless-stopped
    environment:
      NODE_ENV: production
      PORT: 5000
      SESSION_SECRET: ${SESSION_SECRET}
      FRONTEND_URL: ${FRONTEND_URL}
    volumes:
      - ./backend:/app
      - /app/node_modules
      - ./data:/app/data
      - backend_uploads:/app/uploads
    networks:
      - mindsync-network
    ports:
      - "5000:5000"

  # Frontend React App
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      args:
        REACT_APP_API_URL: ${REACT_APP_API_URL}
    container_name: mindsync-frontend
    restart: unless-stopped
    depends_on:
      - backend
    volumes:
      - ./frontend/build:/usr/share/nginx/html:ro
      - ./frontend/nginx.conf:/etc/nginx/conf.d/default.conf:ro
    networks:
      - mindsync-network
    ports:
      - "3000:80"

  # Nginx Reverse Proxy
  nginx:
    image: nginx:alpine
    container_name: mindsync-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/ssl:/etc/nginx/ssl:ro
      - certbot_www:/var/www/certbot:ro
    depends_on:
      - frontend
      - backend
    networks:
      - mindsync-network

  # Certbot for SSL
  certbot:
    image: certbot/certbot
    container_name: mindsync-certbot
    volumes:
      - ./nginx/ssl/letsencrypt:/etc/letsencrypt
      - certbot_www:/var/www/certbot
    entrypoint: "/bin/sh -c 'trap exit TERM; while :; do certbot renew; sleep 12h & wait $${!}; done;'"
    networks:
      - mindsync-network

networks:
  mindsync-network:
    driver: bridge

volumes:
  backend_uploads:
  certbot_www:
```

---

### Environment Configuration

**.env:**

```bash
# Domain Configuration
DOMAIN=pursuitofanaudience.com
FRONTEND_URL=https://pursuitofanaudience.com
REACT_APP_API_URL=https://pursuitofanaudience.com/api

# Session Configuration
SESSION_SECRET=<GENERATE_STRONG_SECRET_HERE>

# SSL/TLS Configuration
ENABLE_LETSENCRYPT=1
LETSENCRYPT_DOMAIN=pursuitofanaudience.com
LETSENCRYPT_EMAIL=wilbur6689@gmail.com
LETSENCRYPT_USE_STAGING=0

# System Configuration
TZ=America/Chicago
RESTART_POLICY=unless-stopped

# Node Environment
NODE_ENV=production
PORT=5000
```

**Security Note:** Generate strong session secret:
```bash
# Generate session secret
openssl rand -base64 64
```

---

### Frontend Dockerfile

**frontend/Dockerfile:**

```dockerfile
# Build stage
FROM node:18-alpine AS build

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build argument for API URL
ARG REACT_APP_API_URL
ENV REACT_APP_API_URL=$REACT_APP_API_URL

# Build React app
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built files
COPY --from=build /app/build /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
```

---

### Backend Dockerfile

**backend/Dockerfile:**

```dockerfile
FROM node:18-alpine

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application source
COPY . .

# Create uploads directory
RUN mkdir -p /app/uploads

# Expose port
EXPOSE 5000

# Start application
CMD ["node", "server.js"]
```

---

### Nginx Configuration

**nginx/nginx.conf:**

```nginx
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log warn;
pid /var/run/nginx.pid;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;

    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    client_max_body_size 10M;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript
               application/json application/javascript application/xml+rss;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=login_limit:10m rate=5r/m;
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=100r/m;

    # HTTP server (redirect to HTTPS)
    server {
        listen 80;
        server_name pursuitofanaudience.com;

        # Let's Encrypt challenge
        location /.well-known/acme-challenge/ {
            root /var/www/certbot;
        }

        # Redirect all other traffic to HTTPS
        location / {
            return 301 https://$server_name$request_uri;
        }
    }

    # HTTPS server
    server {
        listen 443 ssl http2;
        server_name pursuitofanaudience.com;

        # SSL certificates
        ssl_certificate /etc/nginx/ssl/letsencrypt/live/pursuitofanaudience.com/fullchain.pem;
        ssl_certificate_key /etc/nginx/ssl/letsencrypt/live/pursuitofanaudience.com/privkey.pem;

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header Referrer-Policy "no-referrer-when-downgrade" always;
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

        # CSP for VDO.Ninja iframes
        add_header Content-Security-Policy "default-src 'self'; frame-src 'self' https://vdo.ninja https://*.vdo.ninja; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://vdo.ninja wss://vdo.ninja;" always;

        # API endpoints
        location /api/ {
            limit_req zone=api_limit burst=20 nodelay;

            proxy_pass http://backend:5000/api/;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;

            # Timeouts
            proxy_connect_timeout 60s;
            proxy_send_timeout 60s;
            proxy_read_timeout 60s;
        }

        # Login rate limiting
        location /api/auth/login {
            limit_req zone=login_limit burst=2 nodelay;

            proxy_pass http://backend:5000/api/auth/login;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Frontend
        location / {
            proxy_pass http://frontend:80;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Static assets caching
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            proxy_pass http://frontend:80;
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # WebSocket support (for real-time features)
        location /socket.io/ {
            proxy_pass http://backend:5000/socket.io/;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        }

        # Error pages
        error_page 404 /404.html;
        error_page 500 502 503 504 /50x.html;
    }
}
```

---

## Security Implementation

### Authentication Flow

1. **User Login:**
   - User submits credentials
   - Backend validates username/password
   - Password compared with bcrypt hash
   - Create session and store user ID
   - Set session cookie in response

2. **Session Storage:**
   - Session data stored in memory (or file-based for persistence)
   - HttpOnly, Secure, SameSite=Strict cookie
   - Cookie name: `mindsync_session`

3. **Protected Routes:**
   - Backend middleware checks for valid session
   - Extracts user ID from session
   - Attaches user to request object
   - Frontend receives 401 if session invalid/expired

4. **Logout:**
   - Destroy session on server
   - Clear session cookie

---

### Password Security

**Hashing with bcrypt:**

```javascript
const bcrypt = require('bcrypt');
const saltRounds = 10;

// Hash password on registration
const hashedPassword = await bcrypt.hash(password, saltRounds);

// Verify password on login
const isValid = await bcrypt.compare(password, hashedPassword);
```

**Password Requirements (Simple):**
- Minimum 8 characters

---

### Session Implementation

**Session Configuration:**

```javascript
const session = require('express-session');
const FileStore = require('session-file-store')(session);

app.use(session({
  store: new FileStore({
    path: './data/sessions',
    ttl: 86400 // 24 hours
  }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  },
  name: 'mindsync_session'
}));
```

**Authentication Middleware:**

```javascript
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({
      success: false,
      message: 'Not authenticated'
    });
  }
  next();
};

// Usage
app.get('/api/episodes', requireAuth, (req, res) => {
  const userId = req.session.userId;
  // Get episodes for this user
});
```

---

### Input Validation

**Using express-validator:**

```javascript
const { body, validationResult } = require('express-validator');

// Episode creation validation
const validateEpisode = [
  body('metadata.episodeTitle')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Episode title must be 3-100 characters'),

  body('metadata.episodeNumber')
    .notEmpty()
    .withMessage('Episode number is required'),

  body('metadata.date')
    .isISO8601()
    .withMessage('Invalid date format'),

  body('intro.*.topics')
    .isArray({ min: 1 })
    .withMessage('At least one topic required in intro'),

  // ... more validation rules
];

// In route handler
app.post('/api/episodes', requireAuth, validateEpisode, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  const userId = req.session.userId;
  // Process valid request
});
```

---

### XSS Protection

**Sanitize User Input:**

```javascript
const xss = require('xss');

const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return xss(input);
  }
  return input;
};

// Apply to all user inputs before saving to database
```

---

**Note:** CSRF protection is built-in via SameSite=Strict cookie setting in session configuration.

---

### Rate Limiting

**Prevent brute force attacks:**

```javascript
const rateLimit = require('express-rate-limit');

// Login rate limiting
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many login attempts, please try again later'
});

app.post('/api/auth/login', loginLimiter, loginHandler);

// API rate limiting
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100 // 100 requests per minute
});

app.use('/api/', apiLimiter);
```

---

### HTTPS Enforcement

- All HTTP requests redirected to HTTPS
- HSTS header set (Strict-Transport-Security)
- SSL certificates from Let's Encrypt
- Auto-renewal via certbot container

---

## Deployment Steps

### Prerequisites

1. **Server Requirements:**
   - Linux server (Ubuntu 20.04+ recommended)
   - Minimum 2GB RAM, 2 CPU cores
   - 20GB available disk space
   - Docker Engine 20.10+
   - Docker Compose 2.0+

2. **Domain Configuration:**
   - DNS A record: `pursuitofanaudience.com` → Server IP
   - TTL: 3600 seconds
   - Wait for DNS propagation (up to 24 hours)

3. **Firewall Configuration:**
   - Open port 80 (HTTP)
   - Open port 443 (HTTPS)

---

### Step 1: Prepare Directory Structure

```bash
cd C:\Programming\
git clone <repository-url> MindSync
cd MindSync

# Create required directories
mkdir -p nginx/ssl/letsencrypt
mkdir -p backend/uploads
mkdir -p frontend/build
mkdir -p data/sessions
```

---

### Step 2: Configure Environment Variables

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your values
nano .env
```

**Generate secure session secret:**

```bash
# Session secret
echo "SESSION_SECRET=$(openssl rand -base64 64)"
```

---

### Step 3: Initial SSL Certificate

**Obtain Let's Encrypt certificate:**

```bash
# Temporarily start nginx for certificate challenge
docker run -it --rm \
  -v ./nginx/ssl/letsencrypt:/etc/letsencrypt \
  -v ./certbot-www:/var/www/certbot \
  -p 80:80 \
  certbot/certbot certonly --standalone \
  -d pursuitofanaudience.com \
  -m wilbur6689@gmail.com \
  --agree-tos \
  --non-interactive
```

---

### Step 4: Build Docker Images

```bash
# Build all services
docker-compose build

# Or build individually
docker-compose build frontend
docker-compose build backend
```

---

### Step 5: Start Services

```bash
# Start all containers
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

---

### Step 6: Verify Deployment

```bash
# Check container health
docker ps

# Test HTTP to HTTPS redirect
curl -I http://pursuitofanaudience.com

# Test HTTPS
curl -I https://pursuitofanaudience.com

# Check API health
curl https://pursuitofanaudience.com/api/health

# Check logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs nginx
```

---

### Step 7: Create Initial User

**Option 1: Using Backend Script**

Create a setup script (`backend/scripts/createUser.js`):

```javascript
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const path = require('path');

const dbPath = path.join(__dirname, '../data/mindsync.db');
const db = new sqlite3.Database(dbPath);

async function createUser(username, password) {
  const hashedPassword = await bcrypt.hash(password, 10);

  db.run(
    'INSERT INTO users (username, password) VALUES (?, ?)',
    [username, hashedPassword],
    (err) => {
      if (err) {
        console.error('Error creating user:', err.message);
      } else {
        console.log('User created successfully!');
      }
      db.close();
    }
  );
}

createUser('admin', 'SecurePassword123!');
```

Run it:
```bash
docker exec -it mindsync-backend node scripts/createUser.js
```

**Option 2: Direct SQLite Insert**

```bash
# Connect to backend container
docker exec -it mindsync-backend sh

# Install sqlite3 CLI if needed
apk add sqlite

# Open database
sqlite3 /app/data/mindsync.db

# Insert user (generate hashed password first using bcrypt)
INSERT INTO users (username, password)
VALUES ('admin', '<bcrypt_hashed_password>');

# Exit
.exit
```

---

### Step 8: Test Application

1. Open browser: `https://pursuitofanaudience.com`
2. Login with created credentials
3. Test each feature:
   - Create episode rundown
   - Edit episode rundown
   - Import JSON file
   - Launch MindSync application
   - Configure VDO.Ninja feeds
   - Test navigation and timer

---

## Testing & Troubleshooting

### Testing Checklist

#### Authentication Tests

- [ ] Login with valid credentials succeeds
- [ ] Login with invalid credentials fails
- [ ] Session is created on successful login
- [ ] Protected routes require authentication
- [ ] Session persists across requests
- [ ] Logout clears session

#### Episode Management Tests

- [ ] Create new episode with valid data
- [ ] Create fails with invalid data
- [ ] Edit existing episode updates correctly
- [ ] Delete episode works with confirmation
- [ ] Duplicate episode creates copy
- [ ] Export episode downloads JSON
- [ ] Import valid JSON succeeds
- [ ] Import invalid JSON shows errors
- [ ] Search and filter work correctly
- [ ] Pagination displays correct results

#### MindSync Application Tests

- [ ] VDO.Ninja feeds load correctly
- [ ] Video feed quality is optimized
- [ ] Episode selection dropdown works
- [ ] Episode data loads when selected
- [ ] Previous/Next navigation works
- [ ] Restart button returns to first segment
- [ ] Current segment is highlighted
- [ ] Timer starts and counts down
- [ ] Timer color changes at thresholds
- [ ] Teleprompter displays formatted content
- [ ] Auto-scroll works on navigation
- [ ] Keyboard shortcuts work
- [ ] Settings are saved and persisted

---

### Common Issues

#### Issue 1: Container won't start

**Symptoms:**
- `docker-compose up` fails
- Container exits immediately

**Diagnosis:**

```bash
# Check logs
docker-compose logs backend
docker-compose logs mongodb

# Check if ports are in use
netstat -tuln | grep -E '80|443|5000|27017'
```

**Solutions:**

1. **Port conflict:**
   ```bash
   # Change ports in docker-compose.yml
   ports:
     - "8080:80"  # Change from 80
   ```

2. **Environment variables missing:**
   ```bash
   # Verify .env file exists and has all required variables
   cat .env
   ```

3. **Volume permission issues:**
   ```bash
   # Fix permissions
   sudo chown -R $USER:$USER ./nginx/ssl
   sudo chmod -R 755 ./nginx/ssl
   ```

---

#### Issue 2: Database errors

**Symptoms:**
- Backend logs show SQLite errors
- API requests fail with 500 errors
- "Database locked" errors

**Diagnosis:**

```bash
# Check backend logs
docker logs mindsync-backend

# Check database file exists
docker exec -it mindsync-backend ls -la /app/data/

# Test database access
docker exec -it mindsync-backend sqlite3 /app/data/mindsync.db ".tables"
```

**Solutions:**

1. **Database file missing:**
   ```bash
   # Ensure data directory exists and is mounted
   mkdir -p ./data
   docker-compose restart backend
   ```

2. **Permission issues:**
   ```bash
   # Fix permissions on data directory
   chmod -R 755 ./data
   docker-compose restart backend
   ```

3. **Database locked:**
   ```bash
   # Check for stuck processes
   docker exec -it mindsync-backend sh
   ps aux | grep node

   # Restart backend
   docker-compose restart backend
   ```

---

#### Issue 3: SSL certificate errors

**Symptoms:**
- HTTPS not working
- "Your connection is not private" browser error
- Certificate not found errors in logs

**Diagnosis:**

```bash
# Check certificate files
ls -la ./nginx/ssl/letsencrypt/live/pursuitofanaudience.com/

# Test SSL with OpenSSL
openssl s_client -connect pursuitofanaudience.com:443
```

**Solutions:**

1. **Certificate not obtained:**
   ```bash
   # Re-run certbot
   docker-compose down nginx
   docker run -it --rm \
     -v ./nginx/ssl/letsencrypt:/etc/letsencrypt \
     -v ./certbot-www:/var/www/certbot \
     -p 80:80 \
     certbot/certbot certonly --standalone \
     -d pursuitofanaudience.com \
     -m wilbur6689@gmail.com \
     --agree-tos

   docker-compose up -d nginx
   ```

2. **Wrong certificate path:**
   ```bash
   # Verify paths in nginx.conf match actual certificate location
   docker exec mindsync-nginx ls -la /etc/nginx/ssl/letsencrypt/live/
   ```

---

#### Issue 4: VDO.Ninja feeds not loading

**Symptoms:**
- Video iframes show blank/black screen
- Console errors about blocked iframes
- Feeds load on VDO.Ninja site but not in app

**Diagnosis:**

```bash
# Check browser console (F12)
# Look for CSP or CORS errors

# Test VDO.Ninja URL directly
curl -I https://vdo.ninja
```

**Solutions:**

1. **CSP blocking iframes:**
   ```nginx
   # Update Content-Security-Policy in nginx.conf
   add_header Content-Security-Policy "frame-src 'self' https://vdo.ninja https://*.vdo.ninja;";

   # Reload nginx
   docker exec mindsync-nginx nginx -s reload
   ```

2. **Invalid VDO.Ninja URL:**
   ```javascript
   // Validate URL format
   const isValidVDOUrl = (url) => {
     return url.startsWith('https://vdo.ninja/') && url.includes('view=');
   };
   ```

3. **Network/firewall issues:**
   ```bash
   # Test from server
   docker exec mindsync-backend curl -I https://vdo.ninja
   ```

---

#### Issue 5: Frontend not updating after code changes

**Symptoms:**
- Changes to React code not reflected
- Old version still displaying

**Solutions:**

```bash
# Rebuild frontend container
docker-compose build frontend

# Force recreate
docker-compose up -d --force-recreate frontend

# Clear browser cache
# In browser: Ctrl+Shift+Del → Clear cache

# If using volume for development
docker-compose down -v
docker-compose up -d --build
```

---

#### Issue 6: API requests failing with CORS errors

**Symptoms:**
- Browser console shows CORS errors
- API requests blocked

**Solutions:**

```javascript
// backend/server.js
const cors = require('cors');

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));

// Or for development
app.use(cors({
  origin: '*'  // Allow all (dev only!)
}));
```

---

### Performance Optimization

#### Backend Optimization

1. **Database Indexing:**
   ```javascript
   // Ensure indexes are created
   db.episodes.createIndex({ userId: 1, createdAt: -1 });
   db.episodes.createIndex({ userId: 1, "metadata.episodeNumber": 1 });
   ```

2. **Query Optimization:**
   ```javascript
   // Use projection to limit returned fields
   const episodes = await Episode.find({ userId })
     .select('metadata.episodeTitle metadata.episodeNumber metadata.date')
     .limit(10)
     .sort({ createdAt: -1 });
   ```

3. **Caching:**
   ```javascript
   // Add Redis for caching (optional)
   const redis = require('redis');
   const client = redis.createClient();

   // Cache episode list
   const cacheKey = `episodes:${userId}`;
   const cached = await client.get(cacheKey);
   if (cached) return JSON.parse(cached);
   ```

#### Frontend Optimization

1. **Code Splitting:**
   ```javascript
   // Use React.lazy for route-based splitting
   const MindSyncApp = React.lazy(() => import('./pages/MindSyncApp'));
   const Dashboard = React.lazy(() => import('./pages/Dashboard'));
   ```

2. **Memoization:**
   ```javascript
   // Use React.memo for expensive components
   const TeleprompterDisplay = React.memo(({ episode, currentSegment }) => {
     // Component logic
   });

   // Use useMemo for expensive calculations
   const sortedTopics = useMemo(() => {
     return topics.sort((a, b) => a.localeCompare(b));
   }, [topics]);
   ```

3. **Image Optimization:**
   ```javascript
   // Use WebP format
   // Lazy load images
   <img src="image.webp" loading="lazy" alt="Description" />
   ```

---

## Maintenance & Updates

### Regular Maintenance Tasks

**Daily:**
- Monitor container health: `docker-compose ps`
- Check disk space: `df -h`
- Review error logs: `docker-compose logs --tail=100 backend`

**Weekly:**
- Review access logs for anomalies
- Check SSL certificate expiration
- Backup database
- Review and clean old episode data

**Monthly:**
- Update Docker images: `docker-compose pull`
- Update dependencies: `npm audit fix`
- Review and update environment variables
- Performance monitoring and optimization

---

### Backup Strategy

**Database Backup:**

```bash
# Manual backup
docker exec mindsync-mongodb mongodump \
  --username=admin \
  --password=<password> \
  --authenticationDatabase=admin \
  --db=mindsync \
  --out=/backup

# Copy from container
docker cp mindsync-mongodb:/backup ./backups/$(date +%Y%m%d)

# Automated backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="./backups/${DATE}"

docker exec mindsync-mongodb mongodump \
  --username=${MONGO_ROOT_USERNAME} \
  --password=${MONGO_ROOT_PASSWORD} \
  --authenticationDatabase=admin \
  --db=mindsync \
  --out=/tmp/backup

docker cp mindsync-mongodb:/tmp/backup ${BACKUP_DIR}

# Keep only last 7 days of backups
find ./backups/* -mtime +7 -exec rm -rf {} \;
```

**Restore from Backup:**

```bash
# Copy backup to container
docker cp ./backups/20241219_120000 mindsync-mongodb:/tmp/restore

# Restore
docker exec mindsync-mongodb mongorestore \
  --username=admin \
  --password=<password> \
  --authenticationDatabase=admin \
  --db=mindsync \
  /tmp/restore/mindsync
```

---

### Update Procedure

**Updating Application:**

```bash
# Pull latest code
git pull origin main

# Rebuild containers
docker-compose build

# Restart with zero downtime
docker-compose up -d --no-deps --build frontend
docker-compose up -d --no-deps --build backend

# Verify
docker-compose ps
docker-compose logs -f
```

**Updating Dependencies:**

```bash
# Backend
cd backend
npm update
npm audit fix

# Frontend
cd frontend
npm update
npm audit fix

# Rebuild containers
cd ..
docker-compose build
docker-compose up -d
```

---

## Future Enhancements

### Phase 2 Features

1. **Multi-user Support**
   - User roles (admin, editor, viewer)
   - Team collaboration features
   - Shared episode rundowns

2. **Advanced Timer Features**
   - Multiple timers per segment
   - Audio alerts
   - Scheduled breaks

3. **Episode Templates**
   - Save episode structure as template
   - Quick create from template
   - Template library

4. **Analytics Dashboard**
   - Episode duration tracking
   - Segment time analysis
   - Topic usage statistics

5. **Export Options**
   - PDF export of rundown
   - Print-friendly format
   - Share via link

6. **Mobile App**
   - React Native mobile app
   - Remote teleprompter control
   - Push notifications

7. **Integration Features**
   - Webhook notifications
   - Calendar integration
   - Spotify podcast integration

8. **Advanced Teleprompter**
   - Auto-scroll speed control
   - Font size adjustment
   - Custom themes
   - Presentation mode

---

## Support & Resources

### Documentation
- MindSync User Guide: (to be created)
- API Documentation: (to be created)
- Video Tutorials: (to be created)

### External Resources
- **VDO.Ninja**: https://vdo.ninja/
- **React**: https://react.dev/
- **Node.js**: https://nodejs.org/
- **SQLite**: https://www.sqlite.org/docs.html
- **Docker**: https://docs.docker.com/
- **Let's Encrypt**: https://letsencrypt.org/

### Contact
- Email: wilbur6689@gmail.com
- Website: pursuitofanaudience.com

---

## Summary

MindSync is a full-stack web application designed specifically for podcast hosts to manage episode rundowns with an integrated teleprompter and video monitoring system. The application features:

✅ **Secure authentication** with JWT tokens
✅ **Episode management** with CRUD operations
✅ **JSON import/export** for episode rundowns
✅ **Live video feeds** from VDO.Ninja (3 streams)
✅ **Intelligent teleprompter** with color-coded timer
✅ **Segment navigation** with keyboard shortcuts
✅ **Docker deployment** for easy hosting
✅ **SSL/TLS security** with Let's Encrypt
✅ **Responsive design** for all devices

**Technology Stack:**
- Frontend: React.js, TailwindCSS
- Backend: Node.js, Express.js
- Database: SQLite3 (file-based)
- Deployment: Docker, Nginx, Let's Encrypt
- Video: VDO.Ninja WebRTC integration

**Deployment:**
- Domain: pursuitofanaudience.com
- Infrastructure: Docker containers
- SSL: Let's Encrypt auto-renewal
- Database: SQLite3 (simple file backup)

---

*Last Updated: December 19, 2024*
*Version: 1.0*
*Author: MindSync Development Team*
*Domain: pursuitofanaudience.com*
