# MindSync Deployment Guide

This guide will walk you through deploying MindSync to production on pursuitofanaudience.com.

## Prerequisites

- Server with Docker and Docker Compose installed
- Domain name (pursuitofanaudience.com) pointing to your server's IP
- Ports 80 and 443 open in firewall
- SSH access to your server
- Git installed on server

## Deployment Steps

### 1. Server Preparation

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt install docker-compose -y

# Add user to docker group (optional, to avoid using sudo)
sudo usermod -aG docker $USER
# Log out and back in for this to take effect
```

### 2. Clone Repository

```bash
# Clone the repository
cd /opt  # or your preferred location
git clone https://github.com/phillipw-orayh/mindsync_application.git
cd mindsync_application
```

### 3. Environment Configuration

```bash
# Copy the environment template
cp .env.example .env

# Generate a secure session secret
openssl rand -base64 64

# Edit the .env file
nano .env
```

Update the following values in `.env`:

```bash
# Domain Configuration
DOMAIN=pursuitofanaudience.com
FRONTEND_URL=https://pursuitofanaudience.com
REACT_APP_API_URL=https://pursuitofanaudience.com/api

# Session Configuration (paste your generated secret)
SESSION_SECRET=your_generated_secret_here

# SSL/TLS Configuration
ENABLE_LETSENCRYPT=1
LETSENCRYPT_DOMAIN=pursuitofanaudience.com
LETSENCRYPT_EMAIL=wilbur6689@gmail.com
LETSENCRYPT_USE_STAGING=0  # Set to 1 for testing

# System Configuration
TZ=America/Chicago
RESTART_POLICY=unless-stopped

# Node Environment
NODE_ENV=production
PORT=5000
```

### 4. DNS Configuration

Ensure your domain's DNS A record points to your server's IP address:

```
Type: A
Name: @
Value: YOUR_SERVER_IP
TTL: 3600
```

Verify DNS propagation:
```bash
nslookup pursuitofanaudience.com
```

### 5. Build and Start Services

```bash
# Build Docker images
docker-compose build

# Start services
docker-compose up -d

# Check if all containers are running
docker-compose ps

# Expected output:
# mindsync-backend   running   0.0.0.0:5000->5000/tcp
# mindsync-frontend  running   0.0.0.0:3000->80/tcp
# mindsync-nginx     running   0.0.0.0:80->80/tcp, 0.0.0.0:443->443/tcp
# mindsync-certbot   running
```

### 6. SSL/TLS Certificate Setup

#### Option A: Automatic with Certbot (Recommended)

The certbot container will automatically request and renew SSL certificates. Check logs:

```bash
# View certbot logs
docker-compose logs certbot

# If you need to manually trigger certificate creation
docker-compose exec certbot certbot certonly \
  --webroot \
  --webroot-path=/var/www/certbot \
  --email wilbur6689@gmail.com \
  --agree-tos \
  --no-eff-email \
  -d pursuitofanaudience.com
```

#### Option B: Using Existing SSL Certificates

If you already have SSL certificates:

```bash
# Copy certificates to nginx SSL directory
mkdir -p nginx/ssl/letsencrypt/live/pursuitofanaudience.com/
cp fullchain.pem nginx/ssl/letsencrypt/live/pursuitofanaudience.com/
cp privkey.pem nginx/ssl/letsencrypt/live/pursuitofanaudience.com/

# Restart nginx
docker-compose restart nginx
```

### 7. Create Initial User Account

```bash
# Access the backend container
docker-compose exec backend node scripts/createUser.js admin YourSecurePassword123!

# Expected output:
# ✅ User 'admin' created successfully
```

**IMPORTANT:** Change the password immediately after first login or use a strong password from the start.

### 8. Verify Deployment

#### Check Backend API
```bash
curl http://localhost:5000/api/health

# Expected response:
# {"success":true,"message":"MindSync API is running","timestamp":"..."}
```

#### Check Frontend
Visit https://pursuitofanaudience.com in your browser. You should see the login page.

#### Check SSL
```bash
# Verify SSL certificate
curl -I https://pursuitofanaudience.com

# Should return HTTP/2 200 with valid SSL
```

### 9. Login and Test

1. Navigate to https://pursuitofanaudience.com
2. Login with your created credentials
3. Test each feature:
   - Create an episode
   - Edit an episode
   - Import/Export JSON
   - Launch MindSync app
   - Configure VDO.Ninja feeds
   - Test timer and navigation

## Monitoring & Maintenance

### View Logs

```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f nginx
```

### Restart Services

```bash
# Restart all services
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### Stop Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v
```

### Backup Database

```bash
# Create backup
docker-compose exec backend sqlite3 /app/data/mindsync.db ".backup '/app/data/backup-$(date +%Y%m%d).db'"

# Copy backup to host
docker cp mindsync-backend:/app/data/backup-$(date +%Y%m%d).db ./backups/

# Automate daily backups (add to crontab)
0 2 * * * cd /opt/mindsync_application && docker-compose exec backend sqlite3 /app/data/mindsync.db ".backup '/app/data/backup-$(date +\%Y\%m\%d).db'"
```

### Update Application

```bash
# Pull latest code
git pull origin master

# Rebuild and restart
docker-compose down
docker-compose build
docker-compose up -d
```

## Troubleshooting

### Issue: Cannot connect to backend

```bash
# Check if backend is running
docker-compose ps backend

# Check backend logs
docker-compose logs backend

# Verify network connectivity
docker-compose exec nginx ping backend
```

### Issue: SSL certificate not working

```bash
# Check certbot logs
docker-compose logs certbot

# Manually trigger certificate renewal
docker-compose exec certbot certbot renew --dry-run

# Check nginx SSL configuration
docker-compose exec nginx nginx -t
```

### Issue: Database locked errors

```bash
# This usually happens with multiple connections
# Restart backend to clear locks
docker-compose restart backend
```

### Issue: Session not persisting

```bash
# Check session directory permissions
ls -la backend/data/sessions/

# Ensure sessions directory exists in container
docker-compose exec backend ls -la /app/data/sessions/
```

### Issue: CORS errors

```bash
# Verify FRONTEND_URL in .env matches your domain
cat .env | grep FRONTEND_URL

# Restart backend after changing .env
docker-compose restart backend
```

## Security Recommendations

1. **Change default credentials** immediately after deployment
2. **Enable firewall** and only allow ports 80, 443, and 22
3. **Regular backups** - Set up automated daily backups
4. **Monitor logs** - Check logs regularly for suspicious activity
5. **Keep updated** - Regularly update the application and dependencies
6. **Session secret** - Use a strong, unique SESSION_SECRET
7. **SSH keys** - Use SSH key authentication instead of passwords

## Firewall Configuration (UFW)

```bash
# Enable UFW
sudo ufw enable

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Check status
sudo ufw status
```

## Performance Optimization

### Enable Nginx Caching

Already configured in `nginx/nginx.conf`. Static assets are cached for 1 year.

### Database Optimization

```bash
# Run VACUUM to optimize database
docker-compose exec backend sqlite3 /app/data/mindsync.db "VACUUM;"

# Run ANALYZE to update statistics
docker-compose exec backend sqlite3 /app/data/mindsync.db "ANALYZE;"
```

## Scaling Considerations

For future scaling beyond single-user:

1. **Database**: Migrate from SQLite to PostgreSQL
2. **Sessions**: Move from file-based to Redis
3. **Load Balancer**: Add multiple backend instances
4. **CDN**: Serve static assets via CDN
5. **Monitoring**: Add application monitoring (e.g., PM2, New Relic)

## Support

For issues or questions:
- GitHub Issues: https://github.com/phillipw-orayh/mindsync_application/issues
- Email: wilbur6689@gmail.com

## License

Copyright © 2024 Pursuit of an Audience

---

**Last Updated:** December 19, 2024
**Version:** 1.0.0
