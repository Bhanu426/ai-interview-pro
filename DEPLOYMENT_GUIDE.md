# 🚀 Deployment Guide - AI Interview Pro

## Pre-Deployment Checklist

Before deploying to production, complete these steps:

### 1. Environment Variables ✅
- [ ] Generate strong JWT_SECRET
- [ ] Add production Gemini API key
- [ ] Set production FRONTEND_URL
- [ ] Set NODE_ENV=production
- [ ] Configure production PORT

### 2. Security ✅
- [ ] Change default admin password
- [ ] Remove or disable user@example.com account
- [ ] Enable HTTPS
- [ ] Configure secure cookies
- [ ] Set up rate limiting
- [ ] Enable CORS for production domain only

### 3. Database ✅
- [ ] Backup database
- [ ] Remove test data
- [ ] Set up database backups
- [ ] Configure database location

### 4. Build & Test ✅
- [ ] Build frontend
- [ ] Build backend
- [ ] Test production build locally
- [ ] Run end-to-end tests

---

## Step 1: Generate Production Secrets

### Generate JWT Secret:
```bash
cd server
npm run generate-secret
```

This outputs:
```
JWT_SECRET=a1b2c3d4e5f6...long_random_string
```

Copy this to your production `.env` file.

---

## Step 2: Configure Production Environment

### Backend `.env` File:

Create `server/.env.production`:
```env
# Google Gemini API Key
GEMINI_API_KEY=your_production_gemini_api_key

# Server Configuration
PORT=3001
NODE_ENV=production

# JWT Secret - Use generated secret from Step 1
JWT_SECRET=your_64_character_random_secret_here

# CORS Configuration
FRONTEND_URL=https://yourdomain.com

# Optional: Supabase (if using)
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### Frontend `.env` File:

Create `.env.production`:
```env
# Production API URL
VITE_API_URL=https://api.yourdomain.com/api

# Production WebSocket URL
VITE_WS_URL=wss://api.yourdomain.com
```

---

## Step 3: Update Production Admin Credentials

### Change Default Admin Password:

```typescript
// Option 1: Via API after deployment
// Login as admin, then create new admin user with different password
// Delete the default admin

// Option 2: Update database.ts before building
// Change the createDefaultAdminIfNeeded() function
```

**IMPORTANT**: Never use `admin123` in production!

---

## Step 4: Build for Production

### Build Backend:
```bash
cd server
npm install --production=false
npm run build
```

Output: `server/dist/` folder with compiled JavaScript

### Build Frontend:
```bash
cd ..
npm install
npm run build
```

Output: `dist/` folder with optimized production files

---

## Step 5: Test Production Build Locally

### Test Backend:
```bash
cd server
NODE_ENV=production node dist/index.js
```

Should see:
```
🚀 Server running on http://localhost:3001
```

### Test Frontend:
```bash
cd ..
npm run preview
```

Access at: http://localhost:4173

---

## Deployment Options

### Option 1: Traditional VPS (DigitalOcean, AWS EC2, Linode)

#### Backend Deployment:

1. **Setup Server**:
```bash
# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2
```

2. **Upload Files**:
```bash
# Upload server folder to /var/www/ai-interview-backend
scp -r server/* user@your-server:/var/www/ai-interview-backend/
```

3. **Install & Build**:
```bash
cd /var/www/ai-interview-backend
npm install --production
npm run build
```

4. **Configure Environment**:
```bash
cp .env.example .env
nano .env
# Add your production values
```

5. **Start with PM2**:
```bash
pm2 start dist/index.js --name "ai-interview-backend"
pm2 save
pm2 startup
```

6. **Setup Nginx Reverse Proxy**:
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

7. **Enable SSL with Let's Encrypt**:
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

#### Frontend Deployment:

1. **Build Locally**:
```bash
npm run build
```

2. **Upload to Server**:
```bash
scp -r dist/* user@your-server:/var/www/ai-interview-frontend/
```

3. **Configure Nginx**:
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/ai-interview-frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

4. **Enable SSL**:
```bash
sudo certbot --nginx -d yourdomain.com
```

---

### Option 2: Heroku

#### Backend (Heroku):

1. **Create Heroku App**:
```bash
heroku create ai-interview-backend
```

2. **Add Procfile** in `server/`:
```
web: node dist/index.js
```

3. **Set Environment Variables**:
```bash
heroku config:set NODE_ENV=production
heroku config:set GEMINI_API_KEY=your_key
heroku config:set JWT_SECRET=your_secret
heroku config:set FRONTEND_URL=https://your-frontend.vercel.app
```

4. **Deploy**:
```bash
cd server
git init
git add .
git commit -m "Initial backend deployment"
heroku git:remote -a ai-interview-backend
git push heroku main
```

#### Frontend (Vercel):

1. **Install Vercel CLI**:
```bash
npm install -g vercel
```

2. **Deploy**:
```bash
vercel --prod
```

3. **Set Environment Variables** in Vercel Dashboard:
```
VITE_API_URL=https://ai-interview-backend.herokuapp.com/api
VITE_WS_URL=wss://ai-interview-backend.herokuapp.com
```

---

### Option 3: Docker Deployment

#### Create `server/Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .
RUN npm run build

EXPOSE 3001

CMD ["node", "dist/index.js"]
```

#### Create `Dockerfile` (frontend):
```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  backend:
    build: ./server
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - GEMINI_API_KEY=${GEMINI_API_KEY}
      - JWT_SECRET=${JWT_SECRET}
      - FRONTEND_URL=${FRONTEND_URL}
    volumes:
      - ./server/data:/app/data
      - ./server/uploads:/app/uploads
    restart: unless-stopped

  frontend:
    build: .
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped
```

#### Deploy:
```bash
docker-compose up -d
```

---

### Option 4: Cloud Platforms

#### AWS (Elastic Beanstalk):
```bash
# Install EB CLI
pip install awsebcli

# Initialize
eb init -p node.js ai-interview-pro

# Create environment
eb create production-env

# Deploy
eb deploy
```

#### Google Cloud (App Engine):
```bash
# Create app.yaml in server/
runtime: nodejs18
env: standard

# Deploy
gcloud app deploy
```

#### Azure (App Service):
```bash
# Create App Service
az webapp create --resource-group myResourceGroup \
  --plan myAppServicePlan --name ai-interview-backend

# Deploy
az webapp deployment source config-local-git
git push azure main
```

---

## Step 6: Database Management

### Production Database:

#### Option 1: Keep SQLite (Simple)
```bash
# Ensure data directory exists
mkdir -p server/data

# Set proper permissions
chmod 755 server/data

# Backup regularly
cp server/data/ai-interview-pro.db backups/db-$(date +%Y%m%d).db
```

#### Option 2: Migrate to PostgreSQL (Scalable)
```bash
# Install PostgreSQL
# Update database.ts to use pg instead of better-sqlite3
# Convert schema.sql to PostgreSQL syntax
```

---

## Step 7: Production Checklist

### Security:
- [ ] Environment variables set correctly
- [ ] JWT_SECRET is strong (64+ chars)
- [ ] HTTPS enabled (SSL certificate)
- [ ] Secure cookies enabled
- [ ] Rate limiting configured
- [ ] CORS restricted to production domain
- [ ] Default passwords changed
- [ ] API keys secured

### Performance:
- [ ] Frontend built and minified
- [ ] Backend compiled
- [ ] Static assets compressed
- [ ] CDN configured (optional)
- [ ] Database indexed
- [ ] Logs configured

### Monitoring:
- [ ] Error logging (Sentry, LogRocket)
- [ ] Performance monitoring
- [ ] Uptime monitoring
- [ ] Database backups scheduled
- [ ] Health check endpoints

### Testing:
- [ ] All API endpoints work
- [ ] Login/logout functions
- [ ] Role-based access works
- [ ] Interview flow completes
- [ ] File uploads work
- [ ] WebSocket connections stable

---

## Step 8: Post-Deployment

### 1. Verify Deployment:
```bash
# Test health endpoint
curl https://api.yourdomain.com/health

# Test login
curl -X POST https://api.yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

### 2. Create First Production Admin:
```bash
# Login to server
ssh user@your-server

# Access database
cd /var/www/ai-interview-backend
sqlite3 data/ai-interview-pro.db

# Change admin email and password hash
UPDATE admins SET email='your-real-email@company.com' WHERE id='admin-001';
# Generate new password hash and update
```

### 3. Monitor Logs:
```bash
# PM2 logs
pm2 logs ai-interview-backend

# Or using journalctl
journalctl -u ai-interview-backend -f
```

### 4. Set Up Backups:
```bash
# Create backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
cp /var/www/ai-interview-backend/data/ai-interview-pro.db \
   /backups/db-$DATE.db

# Add to crontab for daily backups
crontab -e
# Add: 0 2 * * * /path/to/backup-script.sh
```

---

## Environment Variables Reference

### Required Variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Google Gemini API key | `AIza...` |
| `JWT_SECRET` | Secret for JWT tokens | `a1b2c3...64chars` |
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | Server port | `3001` |
| `FRONTEND_URL` | Frontend domain | `https://yourdomain.com` |

### Optional Variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `SUPABASE_URL` | Supabase project URL | `https://xxx.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase anon key | `eyJ...` |

---

## Common Deployment Issues

### Issue: Build Fails
```bash
# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Issue: WebSocket Not Connecting
```bash
# Ensure WebSocket upgrade is allowed in proxy
# Nginx example:
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection "upgrade";
```

### Issue: Database Permission Errors
```bash
# Fix permissions
chmod 755 server/data
chmod 644 server/data/*.db
```

### Issue: CORS Errors
```bash
# Update FRONTEND_URL in backend .env
# Ensure frontend domain matches CORS config
```

---

## Monitoring & Maintenance

### Health Checks:
```bash
# Setup monitoring service (UptimeRobot, Pingdom, etc.)
# Monitor: https://api.yourdomain.com/health
# Alert if down
```

### Log Rotation:
```bash
# Install logrotate
sudo apt install logrotate

# Configure in /etc/logrotate.d/ai-interview
/var/log/ai-interview/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
}
```

### Database Backups:
```bash
# Automated daily backups
0 2 * * * /usr/local/bin/backup-db.sh
```

---

## Scaling Considerations

### For High Traffic:

1. **Load Balancer**
   - Use Nginx/HAProxy
   - Multiple backend instances
   - Session affinity for WebSocket

2. **Database**
   - Migrate to PostgreSQL
   - Connection pooling
   - Read replicas

3. **File Storage**
   - Use S3/Cloud Storage
   - CDN for static assets
   - Separate upload service

4. **Caching**
   - Redis for sessions
   - Cache API responses
   - Static asset caching

---

## Production URLs

After deployment, your URLs will look like:

- **Frontend**: `https://yourdomain.com`
- **Backend API**: `https://api.yourdomain.com`
- **WebSocket**: `wss://api.yourdomain.com/api/gemini-live`
- **Health**: `https://api.yourdomain.com/health`

---

## Rollback Plan

If deployment fails:

1. **Keep Previous Version**:
```bash
# Before deploying, backup current version
cp -r /var/www/ai-interview-backend /var/www/ai-interview-backend.backup
```

2. **Quick Rollback**:
```bash
# Stop current version
pm2 stop ai-interview-backend

# Restore backup
mv /var/www/ai-interview-backend.backup /var/www/ai-interview-backend

# Restart
pm2 restart ai-interview-backend
```

3. **Database Rollback**:
```bash
# Restore database from backup
cp /backups/db-YYYYMMDD.db /var/www/ai-interview-backend/data/ai-interview-pro.db
```

---

## Cost Estimation

### Small Scale (< 1000 users):
- **VPS**: $10-20/month (DigitalOcean, Linode)
- **Domain**: $10-15/year
- **SSL**: Free (Let's Encrypt)
- **Total**: ~$15-25/month

### Medium Scale (1000-10000 users):
- **VPS**: $40-100/month (more resources)
- **CDN**: $5-20/month (Cloudflare, BunnyCDN)
- **Monitoring**: $10-30/month (optional)
- **Backups**: $5-10/month
- **Total**: ~$60-160/month

### Large Scale (10000+ users):
- **Cloud Platform**: $200-500/month
- **Load Balancer**: $20-50/month
- **Database**: $50-200/month (PostgreSQL)
- **CDN**: $20-100/month
- **Monitoring & Logs**: $30-100/month
- **Total**: ~$320-950/month

---

## Security Best Practices

### 1. Environment Variables:
- Never commit `.env` files
- Use secrets manager in production
- Rotate keys periodically

### 2. Authentication:
- Change default passwords immediately
- Use strong JWT secrets (64+ chars)
- Enable 2FA for admin (future enhancement)

### 3. HTTPS:
- Always use HTTPS in production
- Enable HSTS headers
- Configure secure cookies

### 4. Rate Limiting:
- Current: 100 requests per 15 minutes
- Adjust based on usage patterns
- Monitor for abuse

### 5. File Uploads:
- Validate file types strictly
- Scan for malware (optional)
- Limit file sizes (current: 10MB)
- Store in secure location

---

## Maintenance Tasks

### Daily:
- [ ] Check error logs
- [ ] Monitor server health
- [ ] Check disk space

### Weekly:
- [ ] Review new interviews
- [ ] Check database size
- [ ] Update documentation

### Monthly:
- [ ] Update dependencies
- [ ] Security patches
- [ ] Database backup verification
- [ ] Performance review

---

## Support & Troubleshooting

### Common Production Issues:

1. **Server Won't Start**
   - Check environment variables
   - Verify port not in use
   - Check file permissions
   - Review error logs

2. **Database Errors**
   - Check file permissions
   - Verify disk space
   - Restore from backup if corrupted

3. **WebSocket Fails**
   - Check proxy configuration
   - Verify Upgrade headers
   - Check firewall rules

4. **High Memory Usage**
   - Monitor with `pm2 monit`
   - Check for memory leaks
   - Restart process if needed

---

## Quick Deployment Scripts

### Create `deploy.sh`:
```bash
#!/bin/bash
set -e

echo "🚀 Starting deployment..."

# Pull latest code
git pull origin main

# Build backend
cd server
npm install --production
npm run build

# Build frontend
cd ..
npm install
npm run build

# Restart backend
pm2 restart ai-interview-backend

# Deploy frontend
rsync -avz --delete dist/ /var/www/ai-interview-frontend/

echo "✅ Deployment complete!"
```

### Make executable:
```bash
chmod +x deploy.sh
```

### Run deployment:
```bash
./deploy.sh
```

---

## Testing Production Deployment

### Pre-Deployment Tests:
```bash
# Test health
curl https://api.yourdomain.com/health

# Test login
curl -X POST https://api.yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"NEW_PASSWORD"}'

# Test WebSocket (use wscat)
npm install -g wscat
wscat -c wss://api.yourdomain.com/api/gemini-live
```

### Post-Deployment Verification:
- [ ] Login page loads
- [ ] Admin can login
- [ ] Can upload resumes
- [ ] Can generate links
- [ ] Interview links work
- [ ] Audio interview starts
- [ ] AI responds
- [ ] Data saves to database
- [ ] Admin can view conversations

---

## Continuous Integration (Optional)

### GitHub Actions Example:

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Build Backend
      run: |
        cd server
        npm install
        npm run build
    
    - name: Build Frontend
      run: |
        npm install
        npm run build
    
    - name: Deploy to Server
      run: |
        # Add your deployment commands here
        # e.g., rsync, scp, or cloud CLI commands
```

---

## Files Created for Deployment

- ✅ `server/.env.example` - Updated with all variables
- ✅ `.env.example` - Frontend environment template
- ✅ `server/package.json` - Added production scripts
- ✅ `server/.gitignore` - Excludes sensitive files
- ✅ `DEPLOYMENT_GUIDE.md` - This comprehensive guide

---

## Next Steps

1. **Choose Deployment Platform** (VPS, Heroku, Docker, etc.)
2. **Generate Production Secrets** (`npm run generate-secret`)
3. **Configure Environment** (copy .env.example → .env with real values)
4. **Build Application** (`npm run build` in both folders)
5. **Deploy** (follow platform-specific instructions above)
6. **Test Thoroughly** (all features in production)
7. **Monitor** (set up logging and alerts)

---

## Status: ✅ READY FOR DEPLOYMENT

All necessary files and configurations are in place. Choose your deployment platform and follow the instructions above!

**Your application is production-ready!** 🚀
