# MindSync Deployment Scripts Guide

This document explains all the deployment scripts available in the `scripts/` directory.

## Available Scripts

### 1. `deploy.sh` - Main Deployment Script

Automates the complete deployment process for MindSync.

**Usage:**
```bash
./scripts/deploy.sh
```

**What it does:**
1. ✓ Checks prerequisites (Docker, Docker Compose)
2. ✓ Validates `.env` file exists and is configured
3. ✓ Stops existing containers
4. ✓ Builds fresh Docker images
5. ✓ Starts all containers
6. ✓ Waits for services to be ready
7. ✓ Checks backend health
8. ✓ Displays container status
9. ✓ Shows next steps

**Requirements:**
- Docker and Docker Compose installed
- `.env` file configured with SESSION_SECRET

**Example Output:**
```
=========================================
  MindSync Production Deployment
=========================================

Step 1: Checking prerequisites...
-----------------------------------
✓ Docker is installed: Docker version 20.10.17
✓ Docker Compose is installed: Docker Compose version 2.10.2
✓ .env file exists
✓ SESSION_SECRET is configured

Step 2: Stopping existing containers...
-----------------------------------
✓ Containers stopped

...

=========================================
  Deployment Complete!
=========================================

✓ MindSync has been deployed successfully
```

---

### 2. `setup-ssl.sh` - SSL/TLS Certificate Setup

Automates Let's Encrypt SSL certificate generation.

**Usage:**
```bash
./scripts/setup-ssl.sh
```

**What it does:**
1. ✓ Loads environment variables from `.env`
2. ✓ Validates domain and email configuration
3. ✓ Requests SSL certificate from Let's Encrypt
4. ✓ Restarts nginx to load certificate

**Requirements:**
- `LETSENCRYPT_DOMAIN` set in `.env`
- `LETSENCRYPT_EMAIL` set in `.env`
- nginx container running
- DNS pointing to server

**Environment Variables:**
```bash
LETSENCRYPT_DOMAIN=pursuitofanaudience.com
LETSENCRYPT_EMAIL=wilbur6689@gmail.com
LETSENCRYPT_USE_STAGING=0  # Set to 1 for testing
```

**Testing Mode:**
Set `LETSENCRYPT_USE_STAGING=1` to test without hitting Let's Encrypt rate limits.

**Example:**
```bash
# Test certificate generation
LETSENCRYPT_USE_STAGING=1 ./scripts/setup-ssl.sh

# Production certificate
LETSENCRYPT_USE_STAGING=0 ./scripts/setup-ssl.sh
```

---

### 3. `create-user.sh` - User Creation Wrapper

Simplified script for creating user accounts.

**Usage:**
```bash
./scripts/create-user.sh <username> <password>
```

**Examples:**
```bash
# Create admin user
./scripts/create-user.sh admin MySecurePassword123!

# Create additional user
./scripts/create-user.sh producer AnotherPassword456!
```

**Requirements:**
- Backend container must be running

**What it does:**
1. ✓ Validates arguments
2. ✓ Checks if backend container is running
3. ✓ Executes user creation script inside container
4. ✓ Displays success message

**Security Notes:**
- Use strong passwords (min 8 characters)
- Include uppercase, lowercase, numbers, and symbols
- Change default passwords immediately

---

### 4. `backup-database.sh` - Database Backup

Creates timestamped backups of the SQLite database.

**Usage:**
```bash
./scripts/backup-database.sh
```

**What it does:**
1. ✓ Creates `backups/` directory
2. ✓ Generates backup with timestamp
3. ✓ Creates backup inside container
4. ✓ Copies backup to host machine
5. ✓ Cleans up old backups (>7 days)
6. ✓ Shows restoration instructions

**Backup Location:**
```
./backups/mindsync_backup_YYYYMMDD_HHMMSS.db
```

**Example:**
```bash
./scripts/backup-database.sh

# Output:
=========================================
  MindSync Database Backup
=========================================

Creating backup...
-----------------------------------
✓ Backup created: ./backups/mindsync_backup_20241219_143052.db
  Size: 128K

Cleaning old backups (keeping last 7 days)...
✓ Old backups cleaned
```

**Restore Backup:**
```bash
# 1. Stop the application
docker-compose down

# 2. Replace database
cp ./backups/mindsync_backup_20241219_143052.db ./data/mindsync.db

# 3. Start the application
docker-compose up -d
```

**Automated Backups:**

Add to crontab for daily backups:
```bash
# Edit crontab
crontab -e

# Add this line (runs daily at 2 AM)
0 2 * * * cd /opt/mindsync_application && ./scripts/backup-database.sh >> /var/log/mindsync-backup.log 2>&1
```

---

## Complete Deployment Workflow

### Initial Deployment

```bash
# 1. Clone repository
git clone https://github.com/phillipw-orayh/mindsync_application.git
cd mindsync_application

# 2. Configure environment
cp .env.example .env
nano .env  # Add SESSION_SECRET and other values

# 3. Deploy application
./scripts/deploy.sh

# 4. Setup SSL (after DNS is configured)
./scripts/setup-ssl.sh

# 5. Create initial user
./scripts/create-user.sh admin YourSecurePassword123!

# 6. Access application
# Visit https://pursuitofanaudience.com
```

### Regular Updates

```bash
# Pull latest code
git pull origin master

# Redeploy
./scripts/deploy.sh

# Verify everything works
docker-compose logs -f
```

### Maintenance

```bash
# Create backup before updates
./scripts/backup-database.sh

# View logs
docker-compose logs -f

# Restart specific service
docker-compose restart backend

# Check container status
docker-compose ps
```

---

## Script Permissions

All scripts should be executable:

```bash
chmod +x scripts/*.sh
```

If you encounter "Permission denied":
```bash
# Make all scripts executable
chmod +x scripts/deploy.sh
chmod +x scripts/setup-ssl.sh
chmod +x scripts/create-user.sh
chmod +x scripts/backup-database.sh
```

---

## Troubleshooting

### Script Won't Run

**Problem:** `Permission denied`

**Solution:**
```bash
chmod +x scripts/script-name.sh
```

### Docker Compose Not Found

**Problem:** `docker-compose: command not found`

**Solution:**
```bash
# Install Docker Compose
sudo apt install docker-compose

# Or use Docker Compose V2
docker compose up -d  # Note: 'compose' not 'docker-compose'
```

### Backend Container Not Running

**Problem:** `Error: backend container is not running`

**Solution:**
```bash
# Start backend
docker-compose up -d backend

# Check logs
docker-compose logs backend
```

### SSL Certificate Failed

**Problem:** Certificate generation fails

**Solutions:**
1. Verify DNS is pointing to server
2. Check firewall allows port 80
3. Use staging mode to test: `LETSENCRYPT_USE_STAGING=1`
4. Check certbot logs: `docker-compose logs certbot`

---

## Security Best Practices

### 1. Protect Scripts

```bash
# Ensure scripts are not world-writable
chmod 755 scripts/*.sh
```

### 2. Secure Environment File

```bash
# Restrict .env access
chmod 600 .env
```

### 3. Regular Backups

Set up automated daily backups:
```bash
0 2 * * * cd /opt/mindsync_application && ./scripts/backup-database.sh
```

### 4. Monitor Logs

```bash
# Watch for errors
docker-compose logs -f | grep -i error
```

### 5. Keep Updated

```bash
# Regular updates
git pull origin master
./scripts/deploy.sh
```

---

## Advanced Usage

### Custom Deployment

Modify `deploy.sh` for your needs:

```bash
# Example: Add pre-deployment health checks
echo "Running health checks..."
curl -f http://localhost:5000/api/health || exit 1

# Example: Send notification on deployment
curl -X POST https://hooks.slack.com/... \
  -d '{"text":"MindSync deployed successfully"}'
```

### Backup to Remote Storage

```bash
# Example: Upload to S3
./scripts/backup-database.sh
aws s3 cp ./backups/ s3://my-bucket/mindsync-backups/ --recursive
```

### Multi-Environment Deployment

```bash
# Development
ENVIRONMENT=dev ./scripts/deploy.sh

# Staging
ENVIRONMENT=staging ./scripts/deploy.sh

# Production
ENVIRONMENT=production ./scripts/deploy.sh
```

---

## Support

For issues with deployment scripts:

1. Check script output for error messages
2. Review container logs: `docker-compose logs`
3. Verify environment configuration: `cat .env`
4. Consult main deployment guide: `docs/DEPLOYMENT_GUIDE.md`

---

**Last Updated:** December 19, 2024
**Version:** 1.0.0-MVP
