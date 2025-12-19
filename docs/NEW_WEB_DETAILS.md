# VDO.Ninja Video Capture Website - Docker Setup Guide

## Overview

This document provides complete details for hosting a local website that captures and displays multiple video feeds from VDO.Ninja using Docker containers. The website will be accessible via your domain `http://pursuitofanaudience.com/` (or a subdomain).

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [VDO.Ninja Integration](#vdoninja-integration)
3. [Docker Setup Requirements](#docker-setup-requirements)
4. [Environment Configuration](#environment-configuration)
5. [Docker Compose Configuration](#docker-compose-configuration)
6. [Website Implementation](#website-implementation)
7. [Nginx Configuration](#nginx-configuration)
8. [Deployment Steps](#deployment-steps)
9. [Testing & Troubleshooting](#testing--troubleshooting)

---

## Architecture Overview

### Components

1. **Web Container**: Nginx server hosting the static website
2. **VDO.Ninja Feeds**: Multiple video streams captured via WebRTC
3. **Reverse Proxy**: Nginx handling SSL/TLS and routing
4. **Domain**: pursuitofanaudience.com (or subdomain like vdo.pursuitofanaudience.com)

### Network Flow

```
VDO.Ninja Streams → Browser → Your Website → Display Multiple Feeds
```

---

## VDO.Ninja Integration

### What is VDO.Ninja?

VDO.Ninja (formerly OBS.Ninja) is a free WebRTC-based service that allows you to bring remote video feeds into your browser with zero latency.

### Key Concepts

- **Room ID**: A unique identifier for a streaming session
- **View Link**: URL to view streams from a room
- **Push Link**: URL for participants to push their video/audio
- **Stream ID**: Individual identifier for each participant

### Integration Methods

#### Method 1: Direct iFrame Embedding

```html
<iframe src="https://vdo.ninja/?view=ROOM_ID&scene"
        allow="camera;microphone;display-capture"
        allowfullscreen></iframe>
```

#### Method 2: JavaScript API (Recommended for Multiple Feeds)

```javascript
// Capture specific stream IDs
const streamIds = ['stream1', 'stream2', 'stream3'];
streamIds.forEach(id => {
    const iframe = document.createElement('iframe');
    iframe.src = `https://vdo.ninja/?view=${id}&scene`;
    iframe.allow = "camera;microphone;display-capture";
    document.getElementById('video-container').appendChild(iframe);
});
```

---

## Docker Setup Requirements

### System Requirements

- Docker Engine 20.10+
- Docker Compose 2.0+
- Minimum 2GB RAM
- 10GB available disk space

### Domain Configuration

**Current Setup (from .env):**
- Domain: `pursuitofanaudience.com`
- HTTP Port: 80
- HTTPS Port: 443
- Let's Encrypt: Enabled
- Email: wilbur6689@gmail.com

**Options for New Website:**

1. **Subdomain (Recommended)**
   - `vdo.pursuitofanaudience.com`
   - Requires DNS A record pointing to your server IP
   - Can run alongside existing Jitsi setup

2. **Path-based routing**
   - `pursuitofanaudience.com/vdo/`
   - Modify existing Nginx config
   - Shares port 443 with Jitsi

3. **Different Port**
   - `pursuitofanaudience.com:8443`
   - Requires port forwarding
   - Separate from Jitsi

---

## Environment Configuration

### Create `.env.vdo` File

```bash
# Domain Configuration
VDO_DOMAIN=vdo.pursuitofanaudience.com
VDO_PUBLIC_URL=https://vdo.pursuitofanaudience.com

# Port Configuration (if using separate ports)
VDO_HTTP_PORT=8080
VDO_HTTPS_PORT=8443

# SSL/TLS Configuration
ENABLE_LETSENCRYPT=1
LETSENCRYPT_DOMAIN=vdo.pursuitofanaudience.com
LETSENCRYPT_EMAIL=wilbur6689@gmail.com
LETSENCRYPT_USE_STAGING=0
LETSENCRYPT_ACME_SERVER=letsencrypt

# System Configuration
TZ=America/Chicago
CONFIG=~/.vdo-ninja-cfg

# Video Quality Settings (matching your Jitsi setup)
RESOLUTION=1080
RESOLUTION_MAX=1440
RESOLUTION_MIN=360

# Audio Settings (High Quality for Podcast)
AUDIO_BITRATE=510000
ENABLE_AUDIO_PROCESSING=false

# VDO.Ninja Configuration
VDO_DEFAULT_ROOM=pursuit-podcast
VDO_AUTO_START=true
VDO_QUALITY=3
VDO_STEREO=true

# Container Configuration
RESTART_POLICY=unless-stopped
```

---

## Docker Compose Configuration

### Option 1: Standalone Container (Recommended)

Create `docker-compose.vdo.yml`:

```yaml
version: '3.8'

services:
  vdo-web:
    image: nginx:alpine
    container_name: vdo-ninja-web
    restart: ${RESTART_POLICY:-unless-stopped}
    ports:
      - '${VDO_HTTP_PORT:-8080}:80'
      - '${VDO_HTTPS_PORT:-8443}:443'
    volumes:
      - ./vdo-website:/usr/share/nginx/html:ro
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/ssl:/etc/nginx/ssl:ro
      - ${CONFIG}/web:/config:Z
    environment:
      - TZ=${TZ:-America/Chicago}
      - VDO_DOMAIN=${VDO_DOMAIN}
      - VDO_DEFAULT_ROOM=${VDO_DEFAULT_ROOM}
    networks:
      - vdo-network
    labels:
      - "com.vdo-ninja.description=VDO.Ninja capture website"

  # Optional: Certbot for Let's Encrypt SSL
  certbot:
    image: certbot/certbot
    container_name: vdo-certbot
    volumes:
      - ./nginx/ssl/letsencrypt:/etc/letsencrypt
      - ./vdo-website:/var/www/certbot
    entrypoint: "/bin/sh -c 'trap exit TERM; while :; do certbot renew; sleep 12h & wait $${!}; done;'"
    networks:
      - vdo-network

networks:
  vdo-network:
    driver: bridge
```

### Option 2: Add to Existing docker-compose.yml

Add this service to your existing `docker-compose.yml`:

```yaml
  vdo-web:
    image: nginx:alpine
    container_name: vdo-ninja-web
    restart: ${RESTART_POLICY:-unless-stopped}
    ports:
      - '8080:80'
      - '8443:443'
    volumes:
      - ./vdo-website:/usr/share/nginx/html:ro
      - ./nginx/vdo.conf:/etc/nginx/conf.d/default.conf:ro
    environment:
      - TZ=${TZ:-America/Chicago}
    networks:
      meet.jitsi:
        aliases:
          - vdo.meet.jitsi
```

---

## Website Implementation

### Directory Structure

```
vdo-website/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── config/
    └── streams.json
```

### index.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pursuit of an Audience - Video Capture</title>
    <link rel="stylesheet" href="/css/style.css">
</head>
<body>
    <header>
        <h1>Pursuit of an Audience - Live Video Feeds</h1>
        <div id="controls">
            <input type="text" id="roomInput" placeholder="Enter Room ID or Stream IDs (comma-separated)">
            <button id="loadStreams">Load Streams</button>
            <button id="clearStreams">Clear All</button>
            <select id="layoutSelect">
                <option value="grid">Grid Layout</option>
                <option value="speaker">Speaker View</option>
                <option value="gallery">Gallery View</option>
            </select>
        </div>
    </header>

    <main>
        <div id="video-container" class="grid-layout">
            <!-- Video streams will be dynamically inserted here -->
        </div>
    </main>

    <footer>
        <div id="stats">
            <span id="streamCount">Streams: 0</span>
            <span id="quality">Quality: HD</span>
        </div>
    </footer>

    <script src="/js/app.js"></script>
</body>
</html>
```

### css/style.css

```css
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background: #1a1a1a;
    color: #ffffff;
    height: 100vh;
    display: flex;
    flex-direction: column;
}

header {
    background: #2a2a2a;
    padding: 20px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.3);
}

header h1 {
    font-size: 24px;
    margin-bottom: 15px;
}

#controls {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
}

#roomInput {
    flex: 1;
    min-width: 300px;
    padding: 10px;
    border: none;
    border-radius: 4px;
    background: #3a3a3a;
    color: #ffffff;
}

button {
    padding: 10px 20px;
    border: none;
    border-radius: 4px;
    background: #0066cc;
    color: white;
    cursor: pointer;
    font-weight: bold;
    transition: background 0.3s;
}

button:hover {
    background: #0052a3;
}

#clearStreams {
    background: #cc0000;
}

#clearStreams:hover {
    background: #a30000;
}

#layoutSelect {
    padding: 10px;
    border: none;
    border-radius: 4px;
    background: #3a3a3a;
    color: #ffffff;
}

main {
    flex: 1;
    padding: 20px;
    overflow: auto;
}

#video-container {
    width: 100%;
    height: 100%;
    display: grid;
    gap: 15px;
}

/* Grid Layout */
.grid-layout {
    grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
    grid-auto-rows: minmax(300px, 1fr);
}

/* Speaker View */
.speaker-layout {
    grid-template-columns: 3fr 1fr;
    grid-template-rows: repeat(auto-fit, minmax(150px, 1fr));
}

.speaker-layout .video-wrapper:first-child {
    grid-row: 1 / -1;
}

/* Gallery View */
.gallery-layout {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    grid-auto-rows: 300px;
}

.video-wrapper {
    position: relative;
    background: #000;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 4px 6px rgba(0,0,0,0.3);
}

.video-wrapper iframe {
    width: 100%;
    height: 100%;
    border: none;
}

.video-label {
    position: absolute;
    top: 10px;
    left: 10px;
    background: rgba(0,0,0,0.7);
    padding: 5px 10px;
    border-radius: 4px;
    font-size: 14px;
    z-index: 10;
}

.remove-stream {
    position: absolute;
    top: 10px;
    right: 10px;
    background: rgba(204, 0, 0, 0.8);
    border: none;
    color: white;
    padding: 5px 10px;
    border-radius: 4px;
    cursor: pointer;
    z-index: 10;
}

.remove-stream:hover {
    background: rgba(163, 0, 0, 0.9);
}

footer {
    background: #2a2a2a;
    padding: 15px 20px;
    display: flex;
    justify-content: space-between;
}

#stats span {
    margin-right: 20px;
}

/* Responsive Design */
@media (max-width: 768px) {
    .grid-layout {
        grid-template-columns: 1fr;
    }

    .speaker-layout {
        grid-template-columns: 1fr;
    }

    #controls {
        flex-direction: column;
    }

    #roomInput {
        width: 100%;
    }
}
```

### js/app.js

```javascript
class VDONinjaManager {
    constructor() {
        this.streams = [];
        this.container = document.getElementById('video-container');
        this.roomInput = document.getElementById('roomInput');
        this.layoutSelect = document.getElementById('layoutSelect');
        this.streamCount = document.getElementById('streamCount');

        this.init();
    }

    init() {
        // Event listeners
        document.getElementById('loadStreams').addEventListener('click', () => this.loadStreams());
        document.getElementById('clearStreams').addEventListener('click', () => this.clearAllStreams());
        this.layoutSelect.addEventListener('change', (e) => this.changeLayout(e.target.value));

        // Load saved streams from localStorage
        this.loadSavedStreams();

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.loadStreams();
            }
        });
    }

    loadStreams() {
        const input = this.roomInput.value.trim();
        if (!input) {
            alert('Please enter a Room ID or Stream IDs');
            return;
        }

        // Parse input - can be room ID or comma-separated stream IDs
        const ids = input.split(',').map(id => id.trim()).filter(id => id);

        ids.forEach(id => {
            this.addStream(id);
        });

        this.saveStreams();
        this.updateStats();
    }

    addStream(streamId, isRoom = false) {
        // Check if stream already exists
        if (this.streams.find(s => s.id === streamId)) {
            console.log('Stream already loaded:', streamId);
            return;
        }

        // Create video wrapper
        const wrapper = document.createElement('div');
        wrapper.className = 'video-wrapper';
        wrapper.dataset.streamId = streamId;

        // Create iframe
        const iframe = document.createElement('iframe');
        const baseUrl = 'https://vdo.ninja/';

        // Build URL with optimal parameters for podcast recording
        const params = new URLSearchParams({
            [isRoom ? 'room' : 'view']: streamId,
            scene: '',
            quality: '3',           // High quality
            stereo: '1',            // Stereo audio
            codec: 'h264',          // H.264 codec
            bitrate: '20000',       // High bitrate (20 Mbps)
            buffer: '1000',         // 1 second buffer
            audiobitrate: '510',    // Match your Opus bitrate setting
            noaudio: '0',
            novideo: '0',
            screenshare: '0',
            effects: '0',
            aspectratio: '16:9'
        });

        iframe.src = `${baseUrl}?${params.toString()}`;
        iframe.allow = "camera;microphone;display-capture;autoplay;picture-in-picture";
        iframe.allowFullscreen = true;

        // Create label
        const label = document.createElement('div');
        label.className = 'video-label';
        label.textContent = `Stream: ${streamId}`;

        // Create remove button
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-stream';
        removeBtn.textContent = '×';
        removeBtn.onclick = () => this.removeStream(streamId);

        // Assemble wrapper
        wrapper.appendChild(iframe);
        wrapper.appendChild(label);
        wrapper.appendChild(removeBtn);
        this.container.appendChild(wrapper);

        // Track stream
        this.streams.push({
            id: streamId,
            element: wrapper,
            isRoom: isRoom
        });

        console.log('Added stream:', streamId);
    }

    removeStream(streamId) {
        const stream = this.streams.find(s => s.id === streamId);
        if (stream) {
            stream.element.remove();
            this.streams = this.streams.filter(s => s.id !== streamId);
            this.saveStreams();
            this.updateStats();
        }
    }

    clearAllStreams() {
        if (confirm('Remove all video streams?')) {
            this.streams.forEach(stream => stream.element.remove());
            this.streams = [];
            this.saveStreams();
            this.updateStats();
        }
    }

    changeLayout(layout) {
        this.container.className = '';
        this.container.classList.add(`${layout}-layout`);
        localStorage.setItem('vdo-layout', layout);
    }

    updateStats() {
        this.streamCount.textContent = `Streams: ${this.streams.length}`;
    }

    saveStreams() {
        const streamData = this.streams.map(s => ({
            id: s.id,
            isRoom: s.isRoom
        }));
        localStorage.setItem('vdo-streams', JSON.stringify(streamData));
    }

    loadSavedStreams() {
        const saved = localStorage.getItem('vdo-streams');
        const savedLayout = localStorage.getItem('vdo-layout');

        if (savedLayout) {
            this.layoutSelect.value = savedLayout;
            this.changeLayout(savedLayout);
        }

        if (saved) {
            try {
                const streamData = JSON.parse(saved);
                streamData.forEach(s => this.addStream(s.id, s.isRoom));
                this.updateStats();
            } catch (e) {
                console.error('Error loading saved streams:', e);
            }
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.vdoManager = new VDONinjaManager();
});
```

### config/streams.json (Optional)

```json
{
  "defaultRoom": "pursuit-podcast",
  "defaultStreams": [
    "host",
    "guest1",
    "guest2",
    "guest3"
  ],
  "quality": {
    "video": "1080p",
    "audioBitrate": 510000,
    "videoBitrate": 20000000
  },
  "layout": {
    "default": "grid",
    "mobile": "gallery"
  }
}
```

---

## Nginx Configuration

### nginx/nginx.conf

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

    # HTTP server (redirect to HTTPS)
    server {
        listen 80;
        server_name vdo.pursuitofanaudience.com;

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
        server_name vdo.pursuitofanaudience.com;

        # SSL certificates
        ssl_certificate /etc/nginx/ssl/letsencrypt/live/vdo.pursuitofanaudience.com/fullchain.pem;
        ssl_certificate_key /etc/nginx/ssl/letsencrypt/live/vdo.pursuitofanaudience.com/privkey.pem;

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header Referrer-Policy "no-referrer-when-downgrade" always;

        # Allow iframes from VDO.Ninja
        add_header Content-Security-Policy "frame-src 'self' https://vdo.ninja https://*.vdo.ninja; default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';" always;

        # Root directory
        root /usr/share/nginx/html;
        index index.html;

        # Main location
        location / {
            try_files $uri $uri/ /index.html;
        }

        # Static assets caching
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # Error pages
        error_page 404 /404.html;
        error_page 500 502 503 504 /50x.html;
    }
}
```

---

## Deployment Steps

### 1. Prepare Directory Structure

```bash
cd C:\Programming\docker-jitsi-meet-custom
mkdir -p vdo-website/{css,js,config}
mkdir -p nginx/ssl/letsencrypt
mkdir -p ~/.vdo-ninja-cfg
```

### 2. Create Configuration Files

Copy all the files from the [Website Implementation](#website-implementation) and [Nginx Configuration](#nginx-configuration) sections into their respective directories.

### 3. Set Up DNS

Add a DNS A record for your subdomain:
```
Host: vdo
Type: A
Value: [Your Server IP]
TTL: 3600
```

### 4. Configure Environment

Create `.env.vdo` with your specific settings (see [Environment Configuration](#environment-configuration)).

### 5. Initial SSL Certificate (Let's Encrypt)

If using Let's Encrypt, get initial certificate:

```bash
docker run -it --rm \
  -v ./nginx/ssl/letsencrypt:/etc/letsencrypt \
  -v ./vdo-website:/var/www/certbot \
  -p 80:80 \
  certbot/certbot certonly --standalone \
  -d vdo.pursuitofanaudience.com \
  -m wilbur6689@gmail.com \
  --agree-tos
```

### 6. Start the Container

```bash
# Using standalone compose file
docker-compose -f docker-compose.vdo.yml up -d

# Or if added to main compose file
docker-compose up -d vdo-web
```

### 7. Verify Deployment

```bash
# Check container status
docker ps | grep vdo

# Check logs
docker logs vdo-ninja-web

# Test HTTP access
curl http://vdo.pursuitofanaudience.com

# Test HTTPS access
curl https://vdo.pursuitofanaudience.com
```

### 8. Configure Firewall

If using a firewall, open required ports:

```bash
# For Windows (if using WSL2 Docker)
# Open ports in Windows Firewall: 8080, 8443

# For Linux
sudo ufw allow 8080/tcp
sudo ufw allow 8443/tcp
```

---

## Testing & Troubleshooting

### Testing VDO.Ninja Integration

1. **Create Test Stream:**
   - Go to https://vdo.ninja/
   - Click "Create Reusable Invite"
   - Set a room name (e.g., "test-room")
   - Copy the "Solo View Link" stream ID

2. **Add to Your Website:**
   - Open your website: https://vdo.pursuitofanaudience.com
   - Paste the stream ID or room name
   - Click "Load Streams"

3. **Test Multiple Streams:**
   - Create multiple invite links in VDO.Ninja
   - Add them comma-separated: `stream1,stream2,stream3`

### Common Issues

#### Issue: Container won't start

```bash
# Check logs
docker logs vdo-ninja-web

# Common fixes:
# 1. Port already in use
docker ps -a | grep 8080
# Kill conflicting container or change port

# 2. Volume mount issues
ls -la vdo-website/
# Ensure files exist and have correct permissions
```

#### Issue: SSL certificate errors

```bash
# Verify certificate
docker exec vdo-nginx-web ls -la /etc/nginx/ssl/letsencrypt/live/

# Regenerate if needed
docker-compose down
# Run certbot command again (step 5)
docker-compose up -d
```

#### Issue: VDO.Ninja streams not loading

1. Check browser console for errors (F12)
2. Verify iframe permissions in CSP headers
3. Test VDO.Ninja links directly in browser
4. Check network connectivity

#### Issue: Can't access website from outside network

1. Verify DNS records: `nslookup vdo.pursuitofanaudience.com`
2. Check port forwarding on router
3. Verify firewall rules
4. Test with: `curl -I https://vdo.pursuitofanaudience.com`

### Performance Optimization

**For High-Quality Podcast Recording:**

1. **Network Bandwidth:**
   - Ensure 25+ Mbps upload per stream
   - Use wired Ethernet connection
   - Close unnecessary applications

2. **Browser Settings:**
   - Use Chrome or Edge (best WebRTC support)
   - Enable hardware acceleration
   - Close unused tabs

3. **VDO.Ninja Parameters:**
   ```javascript
   // Optimize URL parameters
   quality=3          // Max quality
   stereo=1          // Stereo audio
   bitrate=20000     // 20 Mbps video
   audiobitrate=510  // 510 kbps audio (matches your .env)
   buffer=1000       // 1 second buffer
   ```

### Monitoring

**Check Container Health:**

```bash
# View real-time logs
docker logs -f vdo-ninja-web

# Check resource usage
docker stats vdo-ninja-web

# Restart if needed
docker restart vdo-ninja-web
```

**Monitor Network:**

```bash
# Check open ports
netstat -tuln | grep -E '8080|8443'

# Test SSL
openssl s_client -connect vdo.pursuitofanaudience.com:443
```

---

## Advanced Configuration

### Integrating with Existing Jitsi Setup

If you want to run this alongside your Jitsi setup on the same ports:

**Option 1: Path-based routing**

Modify your existing Jitsi Nginx config to add:

```nginx
location /vdo {
    alias /usr/share/nginx/vdo-website;
    try_files $uri $uri/ /vdo/index.html;
}
```

**Option 2: Subdomain routing**

Use your existing web container and add server block for vdo subdomain.

### Recording Streams

To record VDO.Ninja streams locally:

1. **Use Browser-based recording:**
   - Add MediaRecorder API to app.js
   - Save recordings locally or to server

2. **Use OBS:**
   - Add browser source: VDO.Ninja view link
   - Configure OBS to capture all feeds
   - Record/stream as needed

3. **Server-side recording:**
   - Add Puppeteer container to docker-compose
   - Automate browser recording
   - Save to mounted volume

### Auto-start Streams

Add this to your `app.js` to auto-load predefined streams:

```javascript
// In init() method
if (window.location.search.includes('autostart')) {
    const params = new URLSearchParams(window.location.search);
    const room = params.get('room') || 'pursuit-podcast';
    this.roomInput.value = room;
    this.loadStreams();
}
```

Access with: `https://vdo.pursuitofanaudience.com/?autostart&room=my-room`

---

## Additional Resources

### VDO.Ninja Documentation
- Main site: https://vdo.ninja/
- GitHub: https://github.com/steveseguin/vdo.ninja
- URL Parameters: https://github.com/steveseguin/vdo.ninja/wiki/Advanced-Settings

### Docker Documentation
- Docker Compose: https://docs.docker.com/compose/
- Networking: https://docs.docker.com/network/

### SSL/TLS
- Let's Encrypt: https://letsencrypt.org/
- Certbot: https://certbot.eff.org/

### WebRTC
- MDN WebRTC API: https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API

---

## Summary Checklist

- [ ] DNS configured for subdomain
- [ ] Docker and Docker Compose installed
- [ ] Directory structure created
- [ ] All configuration files in place
- [ ] `.env.vdo` configured with your settings
- [ ] SSL certificate obtained (Let's Encrypt)
- [ ] Docker container started
- [ ] Website accessible via HTTPS
- [ ] VDO.Ninja test stream loaded successfully
- [ ] Firewall/port forwarding configured
- [ ] Multiple streams tested
- [ ] Layout options working
- [ ] Performance satisfactory

---

## Maintenance

### Regular Tasks

**Weekly:**
- Check disk space for recordings
- Review nginx access logs
- Test SSL certificate validity

**Monthly:**
- Update Docker images: `docker-compose pull && docker-compose up -d`
- Backup configuration files
- Review and optimize performance

**As Needed:**
- SSL certificates auto-renew via certbot
- Update VDO.Ninja parameters as needed
- Adjust quality settings based on bandwidth

---

*Last Updated: December 19, 2024*
*Domain: pursuitofanaudience.com*
*Primary Use: Podcast video capture via VDO.Ninja*
