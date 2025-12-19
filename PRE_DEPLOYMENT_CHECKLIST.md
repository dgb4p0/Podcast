# MindSync Pre-Deployment Checklist

Use this checklist before deploying MindSync to production.

## ✅ Pre-Deployment Verification

### 1. Environment Configuration

- [ ] `.env` file created from `.env.example`
- [ ] `SESSION_SECRET` generated (use `openssl rand -base64 64`)
- [ ] `DOMAIN` set to `pursuitofanaudience.com`
- [ ] `LETSENCRYPT_EMAIL` set to your email
- [ ] `NODE_ENV` set to `production`
- [ ] All other environment variables configured

### 2. DNS Configuration

- [ ] Domain DNS A record points to server IP
- [ ] DNS propagation verified (use `nslookup pursuitofanaudience.com`)
- [ ] TTL set appropriately (recommended: 3600)

### 3. Server Preparation

- [ ] Server OS updated (`sudo apt update && sudo apt upgrade`)
- [ ] Docker installed and running
- [ ] Docker Compose installed
- [ ] Firewall configured (ports 80, 443, 22)
- [ ] SSH access configured with keys
- [ ] Git installed

### 4. Code Verification

- [ ] Latest code pulled from repository
- [ ] All dependencies listed in `package.json` files
- [ ] No development/debug code in production files
- [ ] No console.log statements with sensitive data
- [ ] All TODO comments addressed or documented

### 5. Docker Configuration

- [ ] `docker-compose.yml` reviewed
- [ ] Volume mounts configured correctly
- [ ] Network configuration verified
- [ ] Container restart policies set
- [ ] Resource limits appropriate (if needed)

### 6. Security

- [ ] Strong `SESSION_SECRET` generated
- [ ] Initial admin password is strong
- [ ] `.env` file not committed to git
- [ ] `.gitignore` includes sensitive files
- [ ] CORS origins restricted to production domain
- [ ] Nginx security headers configured
- [ ] CSP headers allow VDO.Ninja

### 7. SSL/TLS

- [ ] Certbot configuration verified
- [ ] Let's Encrypt email set
- [ ] SSL certificate paths in nginx.conf correct
- [ ] HTTP to HTTPS redirect configured
- [ ] Renewal script tested (if manual)

### 8. Database

- [ ] SQLite database location verified
- [ ] Data directory has correct permissions
- [ ] Backup strategy planned
- [ ] Session directory writable

### 9. Testing (Local)

- [ ] Backend starts without errors
- [ ] Frontend builds successfully
- [ ] Can create user account
- [ ] Can login
- [ ] Can create episode
- [ ] Can edit episode
- [ ] Can delete episode
- [ ] Can import JSON
- [ ] Can export JSON
- [ ] VDO.Ninja feeds can be configured
- [ ] MindSync app loads episode
- [ ] Timer functions correctly
- [ ] Keyboard shortcuts work

## 🚀 Deployment Steps

### Step 1: Clone Repository
```bash
cd /opt
git clone https://github.com/phillipw-orayh/mindsync_application.git
cd mindsync_application
```

### Step 2: Configure Environment
```bash
cp .env.example .env
nano .env  # Edit with your values
```

### Step 3: Build Containers
```bash
docker-compose build
```

### Step 4: Start Services
```bash
docker-compose up -d
```

### Step 5: Verify Containers
```bash
docker-compose ps
# All containers should be "Up"
```

### Step 6: Check Logs
```bash
docker-compose logs -f
# Look for any errors
```

### Step 7: Create User
```bash
docker-compose exec backend node scripts/createUser.js admin YourStrongPassword123!
```

### Step 8: Test Backend
```bash
curl http://localhost:5000/api/health
# Should return: {"success":true,"message":"MindSync API is running"...}
```

### Step 9: Setup SSL
```bash
# Certbot will auto-request certificate
# Or manually trigger:
docker-compose exec certbot certbot certonly \
  --webroot \
  --webroot-path=/var/www/certbot \
  --email your@email.com \
  --agree-tos \
  -d pursuitofanaudience.com
```

### Step 10: Verify HTTPS
```bash
curl -I https://pursuitofanaudience.com
# Should return HTTP/2 200
```

## 🧪 Post-Deployment Testing

### Authentication
- [ ] Can access https://pursuitofanaudience.com
- [ ] Login page loads
- [ ] Can login with created credentials
- [ ] Invalid credentials are rejected
- [ ] Can logout
- [ ] Session persists after page refresh
- [ ] Session expires after timeout

### Episode Management
- [ ] Can create new episode
- [ ] Episode appears in list
- [ ] Can edit episode
- [ ] Changes are saved
- [ ] Can delete episode
- [ ] Delete requires confirmation
- [ ] Can export episode as JSON
- [ ] Can import episode from JSON

### MindSync Application
- [ ] Can access MindSync from dashboard
- [ ] Episode selector populated
- [ ] Can select an episode
- [ ] Episode content displays correctly
- [ ] Can configure VDO.Ninja feed
- [ ] Feed URL saves correctly
- [ ] Timer presets work
- [ ] Timer counts down correctly
- [ ] Background color changes work
- [ ] Previous/Next buttons work
- [ ] Restart button works
- [ ] Keyboard shortcuts work (arrows, R, space)

### Cross-Browser Testing
- [ ] Chrome/Edge
- [ ] Firefox
- [ ] Safari (if available)

### Mobile Testing
- [ ] Responsive layout works
- [ ] Touch controls work
- [ ] Can access on mobile device

### Performance
- [ ] Pages load quickly
- [ ] No console errors
- [ ] Video feeds load properly
- [ ] Timer is smooth

## 📊 Monitoring Setup

### Application Monitoring
- [ ] Set up log monitoring
- [ ] Configure error alerts
- [ ] Monitor disk space
- [ ] Monitor memory usage

### Backup Schedule
- [ ] Daily database backups configured
- [ ] Backup retention policy set
- [ ] Test backup restoration

### Maintenance Plan
- [ ] Update schedule planned
- [ ] Security patch process defined
- [ ] Rollback procedure documented

## 🔒 Security Hardening

### Server Security
- [ ] SSH password authentication disabled
- [ ] SSH keys only
- [ ] Fail2ban installed
- [ ] UFW firewall configured
- [ ] Automatic security updates enabled

### Application Security
- [ ] Change default admin password
- [ ] Review user permissions
- [ ] Enable audit logging (future)
- [ ] Regular security audits scheduled

## 📝 Documentation

- [ ] Deployment process documented
- [ ] Admin credentials stored securely
- [ ] Backup locations documented
- [ ] Emergency contacts listed
- [ ] Rollback procedure documented

## 🎯 Final Checklist

- [ ] All services running
- [ ] SSL certificate valid
- [ ] Can access via HTTPS
- [ ] Login works
- [ ] All features tested
- [ ] Logs look clean
- [ ] Backups configured
- [ ] Monitoring set up
- [ ] Documentation complete
- [ ] Admin notified

## 🎉 Launch

Once all items are checked:

1. **Final Smoke Test** - Run through all core workflows
2. **Create First Real Episode** - Test with actual content
3. **Record Test Podcast** - Use all features live
4. **Monitor for 24 hours** - Watch logs and metrics
5. **Document Issues** - Note any problems for future improvement

---

## Support Resources

- **Quick Start Guide:** `docs/QUICK_START.md`
- **Deployment Guide:** `docs/DEPLOYMENT_GUIDE.md`
- **Technical Docs:** `docs/WEBAPP_OVERVIEW.md`
- **GitHub Issues:** https://github.com/phillipw-orayh/mindsync_application/issues

---

**Prepared by:** MindSync Development Team
**Date:** December 19, 2024
**Version:** 1.0.0-MVP
