# ⚡ Quick Start - Production Deployment

Get your AI Interview Pro up and running in production in under 30 minutes.

---

## 🚦 Before You Start

You need:
- ✅ Google Gemini API key ([Get one here](https://ai.google.dev/))
- ✅ A server or cloud platform account
- ✅ A domain name (optional but recommended)
- ✅ 30 minutes of focused time

---

## 🎯 3-Step Deployment

### Step 1: Configure Secrets (5 minutes)

#### 1.1 Generate JWT Secret:
```bash
npm run generate-secret
```

Copy the generated secret (it looks like this):
```
JWT_SECRET=6937988a050b84debcc93f2ef042a99e...
```

#### 1.2 Fill Backend Environment:

Edit `server/.env.production`:
```env
GEMINI_API_KEY=YOUR_ACTUAL_GEMINI_API_KEY
JWT_SECRET=PASTE_GENERATED_SECRET_HERE
FRONTEND_URL=https://yourdomain.com
NODE_ENV=production
PORT=3001
```

#### 1.3 Fill Frontend Environment:

Edit `.env.production`:
```env
VITE_API_URL=https://api.yourdomain.com/api
VITE_WS_URL=wss://api.yourdomain.com
```

---

### Step 2: Build Application (5 minutes)

```bash
# Install and build backend
cd server
npm install
npm run build

# Install and build frontend
cd ..
npm install
npm run build
```

Verify builds:
- ✅ `server/dist/` folder exists with compiled JavaScript
- ✅ `dist/` folder exists with optimized HTML/CSS/JS

---

### Step 3: Deploy (Choose One)

#### Option A: Docker (Recommended for Beginners) 🐳

**Time**: 10 minutes

```bash
# 1. Copy production configs
cp server/.env.production server/.env
cp .env.production .env

# 2. Start containers
docker-compose up -d

# 3. Verify deployment
docker-compose ps
docker-compose logs backend
```

Your app is now running:
- Backend: http://localhost:3001
- Frontend: http://localhost:80

**Next**: Configure domain and SSL (see DEPLOYMENT_GUIDE.md)

---

#### Option B: VPS with PM2 (Recommended for Production) 🖥️

**Time**: 20 minutes

```bash
# 1. Upload to server
scp -r server/dist server/.env.production server/package.json user@your-server:/var/www/backend/
scp -r dist user@your-server:/var/www/frontend/

# 2. SSH to server
ssh user@your-server

# 3. Setup backend
cd /var/www/backend
npm install --production
mv .env.production .env
pm2 start dist/index.js --name ai-interview-backend
pm2 save
pm2 startup

# 4. Setup frontend (nginx)
sudo nano /etc/nginx/sites-available/ai-interview
# Paste nginx config from DEPLOYMENT_GUIDE.md
sudo ln -s /etc/nginx/sites-available/ai-interview /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# 5. Enable SSL
sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com
```

Your app is now live at your domain!

---

#### Option C: Heroku + Vercel (Fastest for Cloud) ⚡

**Time**: 15 minutes

**Backend (Heroku):**
```bash
# 1. Create app
cd server
heroku create ai-interview-backend

# 2. Set environment variables
heroku config:set GEMINI_API_KEY=your_key
heroku config:set JWT_SECRET=your_secret
heroku config:set NODE_ENV=production
heroku config:set FRONTEND_URL=https://your-app.vercel.app

# 3. Deploy
git init
git add .
git commit -m "Deploy backend"
heroku git:remote -a ai-interview-backend
git push heroku main
```

**Frontend (Vercel):**
```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Deploy
cd ..
vercel --prod

# 3. Set environment variables in Vercel dashboard
# VITE_API_URL=https://ai-interview-backend.herokuapp.com/api
# VITE_WS_URL=wss://ai-interview-backend.herokuapp.com
```

Done! Your app is deployed on cloud platforms.

---

## ✅ Verify Deployment

Test these URLs (replace with your domain):

### 1. Health Check:
```bash
curl https://api.yourdomain.com/health
# Expected: {"status":"ok"}
```

### 2. Login Test:
```bash
curl -X POST https://api.yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
# Expected: JSON with token and user data
```

### 3. Frontend:
Open browser: https://yourdomain.com
- ✅ Login page loads
- ✅ Can login with admin credentials
- ✅ Dashboard appears

### 4. Complete Flow:
1. Login as admin
2. Upload a resume
3. Generate interview link
4. Open link in incognito
5. Start audio interview
6. Speak to AI
7. Verify conversation saved
8. Check admin can view it

---

## 🔒 Post-Deployment Security

### IMMEDIATELY after deployment:

#### 1. Change Admin Password:
```bash
# Login to your server
ssh user@your-server

# Access database
cd /var/www/backend
sqlite3 data/ai-interview-pro.db

# Update admin password
# First, generate hash:
# node -e "import('bcryptjs').then(b => b.hash('NEW_PASSWORD', 10).then(console.log))"

# Then update database:
# UPDATE admins SET password_hash='NEW_HASH' WHERE email='admin@example.com';
```

#### 2. Remove Test User:
```sql
DELETE FROM admins WHERE email='user@example.com';
```

#### 3. Verify Security:
- ✅ HTTPS enabled (not HTTP)
- ✅ JWT_SECRET changed from default
- ✅ Admin password changed
- ✅ Test user removed
- ✅ CORS restricted to your domain

---

## 📊 Monitor Your Deployment

### Health Monitoring:
```bash
# Check if server is running
pm2 status

# View logs
pm2 logs ai-interview-backend

# Monitor resources
pm2 monit
```

### Application Logs:
```bash
# Backend logs
tail -f /var/www/backend/logs/combined.log

# Nginx logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### Database Backups:
```bash
# Manual backup
cp /var/www/backend/data/ai-interview-pro.db ~/backups/db-$(date +%Y%m%d).db

# Automated daily backups (add to crontab)
0 2 * * * cp /var/www/backend/data/ai-interview-pro.db ~/backups/db-$(date +\%Y\%m\%d).db
```

---

## 🐛 Common Issues

### Issue: "Failed to fetch"
**Solution**: Backend not running or CORS misconfigured
```bash
pm2 status
pm2 logs ai-interview-backend
# Check FRONTEND_URL in .env matches your domain
```

### Issue: WebSocket connection fails
**Solution**: Proxy not configured for WebSocket upgrade
```nginx
# Add to nginx config:
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection "upgrade";
```

### Issue: Build fails
**Solution**: Clear cache and rebuild
```bash
rm -rf node_modules dist
npm install
npm run build
```

---

## 📈 Performance Tips

### For Better Performance:
1. **Enable Gzip** - Already configured in nginx.conf
2. **Cache Static Assets** - Already configured
3. **Use CDN** - Optional (Cloudflare, BunnyCDN)
4. **Database Indexing** - Already configured in schema
5. **Rate Limiting** - Already enabled (100 req/15min)

### For High Traffic:
1. **Horizontal Scaling** - Deploy multiple backend instances
2. **Load Balancer** - Distribute traffic
3. **Migrate to PostgreSQL** - Better for concurrent writes
4. **Redis Cache** - Cache frequent queries
5. **CDN for Uploads** - Use S3 or cloud storage

---

## 💰 Estimated Costs

### Small Scale (< 1000 interviews/month):
- **VPS**: $10-20/month (DigitalOcean, Linode)
- **Domain**: $12/year
- **SSL**: Free (Let's Encrypt)
- **Total**: ~$15-25/month

### Medium Scale (1000-10000 interviews/month):
- **VPS**: $40-80/month
- **CDN**: $10/month
- **Monitoring**: $20/month
- **Total**: ~$70-110/month

### Enterprise Scale:
- Custom pricing based on needs
- Dedicated infrastructure
- Support & maintenance

---

## 🎓 What Happens Next?

### After Deployment:
1. **Monitor**: Watch logs for first few hours
2. **Test**: Run complete user flows
3. **Backup**: Set up automated backups
4. **Optimize**: Monitor performance metrics
5. **Secure**: Enable 2FA (future enhancement)

### Regular Maintenance:
- **Daily**: Check error logs, monitor health
- **Weekly**: Review interviews, check storage
- **Monthly**: Update dependencies, security patches
- **Quarterly**: Performance review, cost optimization

---

## 📚 Additional Resources

### Documentation:
- [`DEPLOYMENT_GUIDE.md`](./DEPLOYMENT_GUIDE.md) - Comprehensive guide
- [`PRODUCTION_CHECKLIST.md`](./PRODUCTION_CHECKLIST.md) - Complete checklist
- [`README.md`](./README.md) - Full project documentation
- [`TROUBLESHOOTING.md`](./TROUBLESHOOTING.md) - Problem solving

### Commands:
```bash
# Verify deployment readiness
npm run check-deployment

# Generate secrets
npm run generate-secret

# Build for production
cd server && npm run build
cd .. && npm run build

# Test locally
cd server && npm run prod
npm run preview
```

---

## 🎉 Success Criteria

Your deployment is successful when:
- ✅ Health endpoint responds
- ✅ Admin can login
- ✅ Can upload resumes
- ✅ Can generate interview links
- ✅ Interview links work for candidates
- ✅ Audio interview starts
- ✅ AI responds to questions
- ✅ Conversations saved to database
- ✅ Admin can view interviews
- ✅ No errors in logs

---

## ⏱️ Time Breakdown

- Configure environment: **5 min**
- Build application: **5 min**
- Deploy (Docker): **10 min**
- Deploy (VPS): **20 min**
- Deploy (Cloud): **15 min**
- Verify & test: **5 min**
- Security hardening: **10 min**

**Total**: 15-40 minutes depending on platform

---

## 🆘 Need Help?

If you encounter issues:
1. Check [`TROUBLESHOOTING.md`](./TROUBLESHOOTING.md)
2. Review logs: `pm2 logs` or `docker-compose logs -f`
3. Verify environment variables are correct
4. Test locally first: `npm run preview`
5. Check health endpoint: `/health`

---

## 🎯 Ready to Deploy?

**Checklist:**
- [ ] Generated JWT_SECRET
- [ ] Filled in GEMINI_API_KEY
- [ ] Configured domain URLs
- [ ] Built application successfully
- [ ] Chose deployment platform
- [ ] Read deployment guide

**All set?** Choose your deployment option above and follow the steps!

---

**Questions?** Refer to `DEPLOYMENT_GUIDE.md` for detailed explanations.

**Status**: ✅ **READY FOR PRODUCTION DEPLOYMENT**

🚀 **Let's ship it!**
