# 🎯 Deployment Commands Cheat Sheet

Quick reference for all deployment commands.

---

## 🔧 Pre-Deployment

### Generate JWT Secret:
```bash
npm run generate-secret
```

### Verify Deployment Readiness:
```bash
npm run check-deployment
```

### Build Applications:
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

---

## 🐳 Docker Deployment

### Setup:
```bash
# Copy environment files
cp server/.env.production server/.env
cp .env.production .env
```

### Deploy:
```bash
# Start containers
docker-compose up -d

# View logs
docker-compose logs -f

# Check status
docker-compose ps

# Stop containers
docker-compose down
```

### Management:
```bash
# Restart services
docker-compose restart

# Rebuild after code changes
docker-compose up -d --build

# View specific service logs
docker-compose logs backend
docker-compose logs frontend
```

---

## 🖥️ VPS Deployment (PM2)

### Upload Files:
```bash
# Backend
scp -r server/dist server/package.json server/.env.production user@server:/var/www/backend/
scp server/ecosystem.config.js user@server:/var/www/backend/

# Frontend
scp -r dist user@server:/var/www/frontend/
```

### Server Setup:
```bash
# SSH to server
ssh user@server

# Backend setup
cd /var/www/backend
npm install --production
mv .env.production .env

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### PM2 Management:
```bash
# Status
pm2 status

# Logs
pm2 logs ai-interview-backend

# Monitor
pm2 monit

# Restart
pm2 restart ai-interview-backend

# Stop
pm2 stop ai-interview-backend

# Delete
pm2 delete ai-interview-backend
```

---

## ☁️ Heroku Deployment

### Create App:
```bash
cd server
heroku create ai-interview-backend
```

### Configure Environment:
```bash
heroku config:set GEMINI_API_KEY=your_key
heroku config:set JWT_SECRET=your_secret
heroku config:set NODE_ENV=production
heroku config:set FRONTEND_URL=https://your-frontend.vercel.app
```

### Deploy:
```bash
git init
git add .
git commit -m "Deploy to Heroku"
heroku git:remote -a ai-interview-backend
git push heroku main
```

### Management:
```bash
# View logs
heroku logs --tail

# Restart
heroku restart

# Open app
heroku open

# Run commands
heroku run node dist/index.js
```

---

## ⚡ Vercel Deployment

### Deploy Frontend:
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### Set Environment Variables:
```bash
# Via CLI
vercel env add VITE_API_URL production
vercel env add VITE_WS_URL production

# Or in Vercel dashboard
# Settings → Environment Variables
```

### Management:
```bash
# View deployments
vercel ls

# View logs
vercel logs

# Redeploy
vercel --prod
```

---

## 🧪 Testing Commands

### Health Check:
```bash
# Local
curl http://localhost:3001/health

# Production
curl https://api.yourdomain.com/health
```

### Login Test:
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

### WebSocket Test (wscat):
```bash
# Install wscat
npm install -g wscat

# Test connection
wscat -c ws://localhost:3001/api/gemini-live
```

---

## 🔐 Security Commands

### Generate Password Hash:
```bash
node -e "import('bcryptjs').then(b => b.hash('NEW_PASSWORD', 10).then(console.log))"
```

### Update Admin Password:
```bash
# Access database
sqlite3 server/data/ai-interview-pro.db

# Update password
UPDATE admins SET password_hash='NEW_HASH' WHERE email='admin@example.com';
```

### Remove Test User:
```sql
DELETE FROM admins WHERE email='user@example.com';
```

---

## 💾 Database Commands

### Backup Database:
```bash
# Manual backup
cp server/data/ai-interview-pro.db backups/db-$(date +%Y%m%d).db

# Or with timestamp
cp server/data/ai-interview-pro.db backups/db-$(date +%Y%m%d_%H%M%S).db
```

### Restore Database:
```bash
cp backups/db-YYYYMMDD.db server/data/ai-interview-pro.db
```

### View Database:
```bash
sqlite3 server/data/ai-interview-pro.db

# Useful queries:
SELECT * FROM admins;
SELECT * FROM candidates;
SELECT * FROM interviews;
SELECT * FROM qa_pairs;
```

---

## 🌐 Nginx Commands

### Test Configuration:
```bash
sudo nginx -t
```

### Reload Configuration:
```bash
sudo systemctl reload nginx
```

### View Logs:
```bash
# Access log
tail -f /var/log/nginx/access.log

# Error log
tail -f /var/log/nginx/error.log
```

### SSL with Let's Encrypt:
```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com

# Renew (runs automatically)
sudo certbot renew
```

---

## 📊 Monitoring Commands

### System Resources:
```bash
# CPU and Memory
top
htop

# Disk space
df -h

# Disk usage by directory
du -sh server/data
du -sh server/uploads
```

### Application Logs:
```bash
# PM2
pm2 logs ai-interview-backend

# Docker
docker-compose logs -f backend

# Follow logs
tail -f server/logs/combined.log
```

### Process Status:
```bash
# PM2
pm2 status
pm2 monit

# Docker
docker-compose ps
docker stats

# System
ps aux | grep node
```

---

## 🔄 Update & Maintenance

### Update Code:
```bash
# Pull changes
git pull origin main

# Rebuild
cd server && npm run build
cd .. && npm run build

# Restart
pm2 restart ai-interview-backend
# Or
docker-compose restart
```

### Update Dependencies:
```bash
# Check for updates
npm outdated

# Update
npm update

# Or update all to latest
npm install <package>@latest
```

### Database Maintenance:
```bash
# Vacuum database (optimize)
sqlite3 server/data/ai-interview-pro.db "VACUUM;"

# Check integrity
sqlite3 server/data/ai-interview-pro.db "PRAGMA integrity_check;"
```

---

## 🚨 Emergency Commands

### Kill Port 3001:
```bash
# Linux/Mac
lsof -ti:3001 | xargs kill -9

# Windows (PowerShell)
Get-Process -Id (Get-NetTCPConnection -LocalPort 3001).OwningProcess | Stop-Process -Force
```

### Quick Restart:
```bash
# PM2
pm2 restart all

# Docker
docker-compose restart

# Manual
pkill node
npm run prod
```

### Emergency Backup:
```bash
# Backup everything
tar -czf emergency-backup-$(date +%Y%m%d_%H%M%S).tar.gz \
  server/data server/uploads .env
```

---

## 🎓 Platform-Specific Commands

### AWS EC2:
```bash
# Connect
ssh -i key.pem ubuntu@ec2-xx-xx-xx-xx.compute.amazonaws.com

# View system logs
sudo journalctl -u ai-interview -f
```

### Google Cloud:
```bash
# Deploy
gcloud app deploy

# View logs
gcloud app logs tail
```

### Azure:
```bash
# Deploy
az webapp deployment source config-local-git

# Logs
az webapp log tail
```

---

## 📋 Daily Operations

### Morning Checklist:
```bash
# Check if running
pm2 status
# Or: docker-compose ps

# Check logs for errors
pm2 logs --lines 50
# Or: docker-compose logs --tail=50

# Check disk space
df -h
```

### Weekly Maintenance:
```bash
# Backup database
cp server/data/ai-interview-pro.db backups/db-weekly-$(date +%Y%m%d).db

# Clear old logs
pm2 flush

# Check for updates
npm outdated
```

---

## 🔍 Debugging Commands

### Check Service Status:
```bash
# Is server running?
curl http://localhost:3001/health

# What process is running?
ps aux | grep node

# What's using port 3001?
lsof -i :3001  # Mac/Linux
netstat -ano | findstr :3001  # Windows
```

### Database Debug:
```bash
# Check database file
ls -lh server/data/ai-interview-pro.db

# Count records
sqlite3 server/data/ai-interview-pro.db "SELECT COUNT(*) FROM interviews;"

# View recent interviews
sqlite3 server/data/ai-interview-pro.db "SELECT * FROM interviews ORDER BY created_at DESC LIMIT 5;"
```

### Network Debug:
```bash
# Test API connectivity
curl -v http://localhost:3001/health

# Test WebSocket
wscat -c ws://localhost:3001/api/gemini-live

# Check open connections
netstat -an | grep 3001
```

---

## 💡 One-Liners

### Quick Production Start:
```bash
cd server && NODE_ENV=production node dist/index.js
```

### Full Build Pipeline:
```bash
cd server && npm install && npm run build && cd .. && npm install && npm run build
```

### Docker Fresh Start:
```bash
docker-compose down -v && docker-compose up -d --build
```

### Complete Backup:
```bash
tar -czf backup-$(date +%Y%m%d).tar.gz server/data server/uploads
```

### Health Check Loop:
```bash
while true; do curl -s http://localhost:3001/health | jq; sleep 5; done
```

---

## 📱 Mobile Testing

### Test on Mobile Device:
```bash
# Find your local IP
ipconfig  # Windows
ifconfig  # Mac/Linux

# Start with network access
npm run dev -- --host

# Access from mobile
# http://YOUR_IP:5173
```

---

## 🎯 Quick Reference

| Task | Command |
|------|---------|
| Generate secret | `npm run generate-secret` |
| Check readiness | `npm run check-deployment` |
| Build backend | `cd server && npm run build` |
| Build frontend | `npm run build` |
| Start production | `cd server && npm run prod` |
| Preview frontend | `npm run preview` |
| Docker deploy | `docker-compose up -d` |
| PM2 deploy | `pm2 start ecosystem.config.js` |
| View logs | `pm2 logs` or `docker-compose logs -f` |
| Restart | `pm2 restart all` or `docker-compose restart` |
| Health check | `curl http://localhost:3001/health` |

---

**Print this page for quick reference during deployment!** 📄

*Last Updated: March 8, 2026*
