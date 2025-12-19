# MindSync MVP Development Checklist

## Project Overview
**Goal:** Build a functional MVP of MindSync - a podcast teleprompter and management web application
**Timeline:** MVP Release
**Focus:** Core functionality only, no optimization or extensive testing

---

## Phase 1: Project Setup & Infrastructure

### 1.1 Environment Setup
- [ ] Initialize Git repository
- [ ] Create project directory structure
- [ ] Set up Node.js project (backend)
- [ ] Set up React project (frontend)
- [ ] Install core dependencies
  - [ ] Backend: express, sqlite3, bcrypt, express-session, express-validator, multer, cors, helmet, dotenv
  - [ ] Frontend: react, react-router-dom, axios, tailwindcss (or mui)
- [ ] Create `.gitignore` file
- [ ] Create `.env.example` file

### 1.2 Docker Setup
- [ ] Create `docker-compose.yml`
- [ ] Create backend `Dockerfile`
- [ ] Create frontend `Dockerfile`
- [ ] Create Nginx configuration files
- [ ] Create `.env` file with environment variables
- [ ] Set up data directories (`data/`, `data/sessions/`)

### 1.3 Database Initialization
- [ ] Create database schema (`backend/database/init.js`)
- [ ] Create SQLite tables (users, episodes, user_settings)
- [ ] Add indexes for performance
- [ ] Create database helper/wrapper module

---

## Phase 2: Backend Development

### 2.1 Core Setup
- [ ] Set up Express server (`backend/server.js`)
- [ ] Configure middleware (cors, helmet, body-parser, sessions)
- [ ] Configure session store (file-based)
- [ ] Set up error handling middleware
- [ ] Create basic health check endpoint (`/api/health`)

### 2.2 Authentication System
- [ ] Create auth routes (`/api/auth/*`)
  - [ ] POST `/api/auth/login` - User login
  - [ ] POST `/api/auth/logout` - User logout
  - [ ] GET `/api/auth/status` - Check auth status
- [ ] Implement bcrypt password hashing
- [ ] Create authentication middleware (`requireAuth`)
- [ ] Create user creation script for initial setup

### 2.3 Episode Management API
- [ ] Create episode routes (`/api/episodes/*`)
  - [ ] GET `/api/episodes` - List all episodes
  - [ ] GET `/api/episodes/:id` - Get single episode
  - [ ] POST `/api/episodes` - Create episode
  - [ ] PUT `/api/episodes/:id` - Update episode
  - [ ] DELETE `/api/episodes/:id` - Delete episode
  - [ ] POST `/api/episodes/:id/duplicate` - Duplicate episode
  - [ ] GET `/api/episodes/:id/export` - Export as JSON
  - [ ] POST `/api/episodes/import` - Import from JSON
- [ ] Implement input validation with express-validator
- [ ] Add SQLite CRUD operations for episodes

### 2.4 User Settings API
- [ ] Create settings routes (`/api/settings/*`)
  - [ ] GET `/api/settings` - Get user settings
  - [ ] PUT `/api/settings` - Update settings
- [ ] Implement settings CRUD operations
- [ ] Store VDO.Ninja feed URLs
- [ ] Store timer and UI preferences

---

## Phase 3: Frontend Development

### 3.1 Project Structure & Routing
- [ ] Set up React Router
- [ ] Create page components structure
  - [ ] `pages/LoginPage.jsx`
  - [ ] `pages/Dashboard.jsx`
  - [ ] `pages/CreateEpisode.jsx`
  - [ ] `pages/EditEpisodeList.jsx`
  - [ ] `pages/MindSyncApp.jsx`
- [ ] Create protected route wrapper
- [ ] Set up Axios instance with credentials

### 3.2 Design System & Shared Components
- [ ] Set up TailwindCSS or Material-UI
- [ ] Create design tokens (colors, typography, spacing)
- [ ] Build reusable components
  - [ ] `Button.jsx`
  - [ ] `Input.jsx`
  - [ ] `Card.jsx`
  - [ ] `Modal.jsx`
  - [ ] `Spinner.jsx` (loading)

### 3.3 Authentication Flow
- [ ] Build Login Page
  - [ ] Login form with username/password
  - [ ] Form validation
  - [ ] Error handling
  - [ ] Loading states
- [ ] Implement authentication context/state
- [ ] Add auto-redirect for protected routes
- [ ] Add logout functionality

### 3.4 Dashboard (Main Screen)
- [ ] Create dashboard layout
- [ ] Build clickable tiles
  - [ ] Launch MindSync tile
  - [ ] Create Episode Rundown tile
  - [ ] Edit Episode Rundown tile
  - [ ] Import JSON File tile
- [ ] Add header with user info and logout
- [ ] Style responsive grid layout

### 3.5 Create Episode Page
- [ ] Build episode creation form
  - [ ] Metadata section (title, number, date)
  - [ ] Intro section (topics, transition)
  - [ ] Main Content section (multiple segments)
  - [ ] Outro section (topics, transition)
- [ ] Implement dynamic topic list (add/remove)
- [ ] Implement dynamic segment management
- [ ] Add form validation
- [ ] Connect to POST `/api/episodes` endpoint
- [ ] Show success/error messages
- [ ] Add "Save and Launch" option

### 3.6 Edit Episode List Page
- [ ] Fetch and display episode list
- [ ] Implement search functionality
- [ ] Add filter by date
- [ ] Add sort options
- [ ] Implement pagination
- [ ] Create episode list item component
  - [ ] Edit button (opens create form with data)
  - [ ] Delete button (with confirmation)
  - [ ] Duplicate button
  - [ ] Export button (download JSON)
- [ ] Connect to GET/PUT/DELETE endpoints

### 3.7 Import JSON Page
- [ ] Create file upload interface
  - [ ] Drag and drop zone
  - [ ] File input button
  - [ ] File validation (JSON only, max 5MB)
- [ ] Display upload progress
- [ ] Show parsed data preview
- [ ] Validate JSON structure
- [ ] Connect to POST `/api/episodes/import` endpoint
- [ ] Handle errors with detailed messages
- [ ] Provide sample template download

### 3.8 MindSync Application (Main Feature)
- [ ] **Video Feeds Section**
  - [ ] Create 3 iframe containers (16:9 ratio)
  - [ ] Implement VDO.Ninja URL integration
  - [ ] Add low-quality parameters for bandwidth
  - [ ] Show placeholder when no feed assigned
  - [ ] Display connection status

- [ ] **Menu Bar**
  - [ ] Video feed assignment buttons (3)
    - [ ] Modal for entering VDO.Ninja URL
    - [ ] URL validation
    - [ ] Save to local storage
  - [ ] Episode selector dropdown
    - [ ] Fetch episodes list
    - [ ] Load selected episode data
  - [ ] Navigation buttons (Previous, Next, Restart)
    - [ ] Update current segment state
    - [ ] Auto-scroll teleprompter
  - [ ] Timer controls
    - [ ] Preset buttons (5, 10, 15, 20, 25, 30 minutes)
    - [ ] Countdown display (MM:SS)
    - [ ] Start/Pause/Reset functionality
    - [ ] Calculate remaining percentage

- [ ] **Teleprompter Display**
  - [ ] Display episode metadata (title, number, date)
  - [ ] Render section headers (INTRO, MAIN CONTENT, OUTRO)
  - [ ] Render segments with topics and transitions
  - [ ] Highlight current segment
  - [ ] Auto-scroll to current segment
  - [ ] Apply timer-based background colors
    - [ ] Green: 50-100% remaining
    - [ ] Yellow: 25-49% remaining
    - [ ] Orange: 5-24% remaining
    - [ ] Red: 0-5% remaining (with glow)
  - [ ] Implement smooth color transitions

- [ ] **Keyboard Shortcuts**
  - [ ] Left Arrow: Previous segment
  - [ ] Right Arrow: Next segment
  - [ ] R: Restart to first segment
  - [ ] Space: Start/Pause timer

- [ ] **State Management**
  - [ ] Current episode state
  - [ ] Current segment index
  - [ ] Timer state (duration, remaining, running)
  - [ ] VDO feed URLs
  - [ ] Settings persistence (localStorage)

---

## Phase 4: Integration & Styling

### 4.1 API Integration
- [ ] Connect all frontend components to backend API
- [ ] Implement error handling for all API calls
- [ ] Add loading states for async operations
- [ ] Handle session expiration gracefully

### 4.2 Responsive Design
- [ ] Mobile layout adjustments
  - [ ] Stack video feeds vertically
  - [ ] Collapse menu bar
  - [ ] Adjust teleprompter font size
- [ ] Tablet layout
- [ ] Desktop layout
- [ ] Test on different screen sizes

### 4.3 UI Polish
- [ ] Consistent spacing and alignment
- [ ] Color scheme application
- [ ] Hover states and transitions
- [ ] Loading spinners
- [ ] Success/error notifications
- [ ] Form validation feedback

---

## Phase 5: Docker Deployment

### 5.1 Build Process
- [ ] Create optimized production builds
  - [ ] Frontend: `npm run build`
  - [ ] Backend: Production configuration
- [ ] Test Docker builds locally
- [ ] Verify environment variables

### 5.2 SSL/TLS Setup
- [ ] Configure Nginx for HTTPS
- [ ] Obtain Let's Encrypt certificate
- [ ] Set up auto-renewal with Certbot
- [ ] Configure security headers
- [ ] Add CSP for VDO.Ninja iframes

### 5.3 Server Deployment
- [ ] Set up DNS A record for domain
- [ ] Configure firewall (ports 80, 443)
- [ ] Upload project files to server
- [ ] Create `.env` with production values
- [ ] Generate session secret
- [ ] Build and start Docker containers
- [ ] Verify all containers are running

### 5.4 Initial Data Setup
- [ ] Create initial user account
  - [ ] Run user creation script
  - [ ] Test login with credentials
- [ ] Verify database tables created
- [ ] Test database write/read operations

---

## Phase 6: Basic Functionality Testing

### 6.1 Authentication Testing
- [ ] Test successful login
- [ ] Test failed login (wrong credentials)
- [ ] Test session persistence
- [ ] Test logout
- [ ] Test protected route access

### 6.2 Episode Management Testing
- [ ] Create new episode
- [ ] Edit existing episode
- [ ] Delete episode
- [ ] Duplicate episode
- [ ] Export episode to JSON
- [ ] Import episode from JSON

### 6.3 MindSync App Testing
- [ ] Load episode in MindSync
- [ ] Configure VDO.Ninja feeds
- [ ] Test segment navigation
- [ ] Test timer functionality
- [ ] Test keyboard shortcuts
- [ ] Verify background color changes
- [ ] Test auto-scroll behavior

### 6.4 Cross-Browser Testing
- [ ] Chrome/Edge
- [ ] Firefox
- [ ] Safari (if available)

### 6.5 Mobile Testing
- [ ] Test on mobile device
- [ ] Verify responsive layout
- [ ] Test touch interactions

---

## Phase 7: Documentation & Handoff

### 7.1 User Documentation
- [ ] Create quick start guide
- [ ] Document how to create episodes
- [ ] Document VDO.Ninja URL format
- [ ] Document keyboard shortcuts
- [ ] Document JSON import format

### 7.2 Technical Documentation
- [ ] Document API endpoints
- [ ] Document environment variables
- [ ] Document database schema
- [ ] Document deployment process
- [ ] Document backup procedure

### 7.3 Repository Cleanup
- [ ] Remove unused dependencies
- [ ] Clean up commented code
- [ ] Update README.md
- [ ] Add LICENSE file
- [ ] Tag MVP release (v1.0.0)

---

## Phase 8: MVP Launch

### 8.1 Pre-Launch Checklist
- [ ] Verify all core features work
- [ ] Ensure HTTPS is working
- [ ] Test from external network
- [ ] Create backup of database
- [ ] Document known issues/limitations

### 8.2 Launch
- [ ] Deploy to production
- [ ] Create first real episode rundown
- [ ] Use in actual podcast recording
- [ ] Gather initial feedback

### 8.3 Post-Launch
- [ ] Monitor server logs for errors
- [ ] Check resource usage (CPU, memory, disk)
- [ ] Document any issues found
- [ ] Create issue tracker for future improvements

---

## MVP Feature Scope

### ✅ Included in MVP
- User authentication (login/logout)
- Episode CRUD operations
- JSON import/export
- MindSync teleprompter application
- 3 VDO.Ninja video feeds
- Timer with color-coded backgrounds
- Segment navigation
- Basic responsive design
- Docker deployment
- SSL/TLS security

### ❌ NOT Included in MVP (Future Versions)
- User registration (only admin creates users)
- Multi-user support / permissions
- Real-time collaboration
- Advanced analytics
- Mobile app
- Email notifications
- Episode templates
- Search optimization
- Performance optimizations
- Comprehensive testing suite
- CI/CD pipeline
- Advanced error monitoring
- User preferences customization
- Export to PDF
- Audio recording integration

---

## Notes

**Development Order:**
The phases are designed to be completed sequentially, but some tasks can be parallelized:
- Backend API and Frontend can be developed simultaneously once contracts are defined
- Design system can be built early and used throughout frontend development
- Docker setup can be refined in parallel with development

**Key Milestones:**
1. ✅ Phase 2 Complete → Backend API functional
2. ✅ Phase 3 Complete → Frontend functional locally
3. ✅ Phase 5 Complete → Application deployed and accessible
4. ✅ Phase 8 Complete → MVP ready for production use

**Estimated Effort:**
- Phase 1-2: ~15-20 hours (Backend)
- Phase 3: ~25-30 hours (Frontend)
- Phase 4: ~10-15 hours (Integration)
- Phase 5: ~5-10 hours (Deployment)
- Phase 6: ~5-8 hours (Testing)
- Phase 7: ~3-5 hours (Documentation)
- Phase 8: ~2-3 hours (Launch)

**Total: ~65-90 hours for MVP**

---

*Last Updated: December 19, 2024*
*Document Version: 1.0*
*Project: MindSync MVP*
