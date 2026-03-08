# ✅ Production Deployment Checklist

Use this checklist to ensure everything is configured correctly before deploying.

---

## Pre-Deployment Checklist

### 🔐 Security (CRITICAL)

- [ ] **Generate strong JWT_SECRET** (64+ characters)
  ```bash
  cd server
  npm run generate-secret
  ```

- [ ] **Change default admin password**
  - Default: `admin123` ❌
  - Production: Strong password ✅

- [ ] **Remove or disable test user account**
  - user@example.com should be disabled in production

- [ ] **Update .env files with production values**
  - server/.env.production
  - .env.production

- [ ] **Verify GEMINI_API_KEY is production key**
  - Not the development/test key

- [ ] **Set NODE_ENV=production**
  - In server/.env.production

- [ ] **Configure CORS for production domain only**
  - FRONTEND_URL should be your actual domain

### 📦 Build & Dependencies

- [ ] **Install production dependencies**
  ```bash
  cd server && npm install --production=false
  cd .. && npm install
  ```

- [ ] **Build backend successfully**
  ```bash
  cd server && npm run build
  ```

- [ ] **Build frontend successfully**
  ```bash
  npm run build
  ```

- [ ] **Test production build locally**
  ```bash
  cd server && NODE_ENV=production node dist/index.js
  npm run preview
  ```

### 🗄️ Database

- [ ] **Verify database schema is up to date**
  - Check server/src/db/schema.sql

- [ ] **Create database backup directory**
  ```bash
  mkdir -p backups
  ```

- [ ] **Set proper file permissions**
  ```bash
  chmod 755 server/data
  chmod 644 server/data/*.db
  ```

- [ ] **Remove test/dummy data** (optional)
  - Or change default admin credentials

### 📁 Files & Directories

- [ ] **Create uploads directory**
  ```bash
  mkdir -p server/uploads
  ```

- [ ] **Create logs directory**
  ```bash
  mkdir -p server/logs
  ```

- [ ] **Verify .gitignore is correct**
  - .env files excluded ✅
  - node_modules excluded ✅
  - database files excluded ✅
  - uploads excluded ✅

### 🌐 Environment Variables

#### Backend (.env):
- [ ] `GEMINI_API_KEY` - Set to production key
- [ ] `JWT_SECRET` - Generated strong secret
- [ ] `NODE_ENV` - Set to "production"
- [ ] `PORT` - Set port (default 3001)
- [ ] `FRONTEND_URL` - Set production domain

#### Frontend (.env):
- [ ] `VITE_API_URL` - Set production API URL
- [ ] `VITE_WS_URL` - Set production WebSocket URL

### 🧪 Testing

- [ ] **Test login with admin credentials**
- [ ] **Test role-based access** (admin vs user)
- [ ] **Test upload resumes**
- [ ] **Test generate interview link**
- [ ] **Test interview link works**
- [ ] **Test audio interview starts**
- [ ] **Test AI conversation**
- [ ] **Test KYC upload**
- [ ] **Test admin monitoring**
- [ ] **Test view conversations**

### 🔒 SSL/HTTPS

- [ ] **Obtain SSL certificate**
  - Let's Encrypt (free)
  - CloudFlare (free)
  - Commercial certificate

- [ ] **Configure HTTPS on web server**
  - Nginx/Apache configuration
  - Redirect HTTP to HTTPS

- [ ] **Update FRONTEND_URL to https://**

- [ ] **Update WebSocket to wss://**

### 📊 Monitoring & Logging

- [ ] **Set up error logging**
  - Console logs
  - File logs
  - External service (Sentry, LogRocket)

- [ ] **Configure log rotation**
  - Daily rotation
  - Keep 30 days
  - Compress old logs

- [ ] **Set up uptime monitoring**
  - UptimeRobot
  - Pingdom
  - Custom health checks

- [ ] **Configure alerts**
  - Email notifications
  - Slack/Discord webhooks
  - SMS for critical issues

### 🚀 Deployment

- [ ] **Choose deployment platform**
  - VPS (DigitalOcean, AWS EC2)
  - PaaS (Heroku, Vercel)
  - Docker (Docker Compose, Kubernetes)

- [ ] **Configure domain DNS**
  - A record for frontend
  - A record for backend API
  - SSL/TLS certificate

- [ ] **Deploy backend**
  - Upload files
  - Install dependencies
  - Build application
  - Start with PM2/Docker

- [ ] **Deploy frontend**
  - Upload built files
  - Configure web server
  - Enable caching

- [ ] **Test production deployment**
  - All endpoints working
  - WebSocket connecting
  - Files uploading
  - Database accessible

### 🔄 Post-Deployment

- [ ] **Verify all features work**
  - Run through complete user flow
  - Test all admin features
  - Test all candidate features

- [ ] **Set up automated backups**
  - Database backups
  - File backups
  - Configuration backups

- [ ] **Document deployment**
  - Server details
  - Deployment process
  - Rollback procedure

- [ ] **Set up monitoring dashboards**
  - Server metrics
  - Application metrics
  - Error tracking

---

## Quick Start Commands

### Generate JWT Secret:
```bash
cd server
npm run generate-secret
# Copy output to .env.production
```

### Build Everything:
```bash
# Backend
cd server
npm install
npm run build

# Frontend
cd ..
npm install
npm run build
```

### Test Production Locally:
```bash
# Terminal 1 - Backend
cd server
cp .env.production .env
NODE_ENV=production node dist/index.js

# Terminal 2 - Frontend
npm run preview
```

### Deploy with Docker:
```bash
# Create .env file with production values
cp .env.example .env
nano .env  # Fill in values

# Start containers
docker-compose up -d

# Check status
docker-compose ps
docker-compose logs -f
```

---

## Critical Security Items

### ⚠️ MUST DO BEFORE PRODUCTION:

1. **Change JWT_SECRET** from default
2. **Change admin password** from admin123
3. **Enable HTTPS** (not HTTP)
4. **Restrict CORS** to your domain only
5. **Set secure cookie flags** (already done in code)
6. **Review rate limits** (currently 100/15min)
7. **Remove or disable test users** in production
8. **Never commit .env files** to git

---

## Deployment Risk Assessment

### Low Risk (Green):
- ✅ Code is tested
- ✅ Error handling in place
- ✅ Security middleware active
- ✅ Database schema stable

### Medium Risk (Yellow):
- ⚠️ Default admin credentials exist
- ⚠️ SQLite may not scale for high traffic
- ⚠️ No automated backups configured
- ⚠️ No load balancing

### High Risk (Red):
- 🔴 Must change JWT_SECRET
- 🔴 Must enable HTTPS
- 🔴 Must change default passwords
- 🔴 Must set production CORS

---

## Final Verification

Before going live, verify:

```bash
# Health check responds
curl https://api.yourdomain.com/health

# Login works
curl -X POST https://api.yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"your-admin@company.com","password":"your-new-password"}'

# Frontend loads
curl https://yourdomain.com

# WebSocket connects (use browser DevTools)
```

---

## Status Check

Current status of deployment readiness:

- ✅ Environment templates created
- ✅ Docker files created
- ✅ Build scripts configured
- ✅ .gitignore updated
- ✅ Dependencies listed
- ✅ Documentation complete

**Action Required:**
- Fill in production environment variables
- Choose deployment platform
- Follow deployment steps
- Test thoroughly

---

## Need Help?

Refer to these guides:
- 📄 `DEPLOYMENT_GUIDE.md` - Detailed deployment instructions
- 📄 `PRODUCTION_CHECKLIST.md` - This checklist
- 📄 `server/DUMMY_CREDENTIALS.md` - Credential management
- 📄 `TROUBLESHOOTING.md` - Common issues

---

**Ready to deploy!** Complete this checklist and follow the deployment guide. 🚀
