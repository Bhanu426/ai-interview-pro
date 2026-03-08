# Migration Guide: API Key Security Update

## What Changed?

Your application has been updated to use a secure backend architecture to protect your Gemini API key from exposure.

### Before (INSECURE ❌)
```
┌─────────────┐
│   Browser   │ ──[API Key Exposed]──> Google Gemini
│  (Frontend) │
└─────────────┘
```
- API key was in frontend code
- Visible in browser DevTools
- Anyone could steal and abuse it

### After (SECURE ✅)
```
┌─────────────┐          ┌─────────────┐
│   Browser   │ ─────> │   Backend   │ ──[API Key Hidden]──> Google Gemini
│  (Frontend) │          │   Server    │
└─────────────┘          └─────────────┘
```
- API key stored only on backend server
- Frontend makes requests to your backend
- Backend forwards to Gemini securely

## Files Added

### Backend Server
- `server/src/index.ts` - Express server with WebSocket support
- `server/src/routes/kyc.ts` - KYC document validation endpoint
- `server/src/routes/gemini-live.ts` - WebSocket proxy for live interviews
- `server/package.json` - Backend dependencies
- `server/tsconfig.json` - TypeScript configuration
- `server/.env.example` - Environment variable template
- `server/.env` - Your actual API key (GITIGNORED)
- `server/.gitignore` - Protect sensitive files

### Configuration
- `.env.local` - Frontend environment variables
- `.env.example` - Frontend environment template
- `SETUP.md` - Quick setup guide
- `MIGRATION_GUIDE.md` - This file

## Files Modified

### Frontend Components
- `components/KYCForm.tsx` - Now calls backend API instead of Gemini directly
- `components/InterviewRoom.tsx` - Now uses WebSocket to backend instead of direct connection

### Configuration
- `.gitignore` - Added .env files to prevent accidental commits
- `README.md` - Complete documentation update

## Breaking Changes

### Environment Variables
**OLD**: Frontend had `API_KEY` or `GEMINI_API_KEY`  
**NEW**: 
- Backend needs `GEMINI_API_KEY` in `server/.env`
- Frontend needs `VITE_API_URL` and `VITE_WS_URL` in `.env.local`

### API Calls
**OLD**: Direct calls to Google Gemini from frontend  
**NEW**: Frontend calls your backend, which calls Gemini

### Dependencies
**NEW**: Backend now requires:
- `express` - Web server
- `ws` - WebSocket support
- `cors` - Cross-origin requests
- `dotenv` - Environment variables

## Migration Steps

### 1. Install Backend Dependencies
```bash
cd server
npm install
```

### 2. Configure API Key
```bash
cd server
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

### 3. Start Backend Server
```bash
# From server/ directory
npm run dev
```

### 4. Reinstall Frontend (if needed)
```bash
# From project root
npm install
```

### 5. Start Frontend
```bash
npm run dev
```

## Verification Checklist

✅ Backend server starts without errors  
✅ Visit http://localhost:3001/health returns `{"status":"ok"}`  
✅ Frontend connects to backend  
✅ KYC document validation works  
✅ Interview room connects successfully  
✅ No API key visible in browser DevTools  
✅ `.env` files are gitignored  

## Security Improvements

| Issue | Before | After |
|-------|--------|-------|
| API Key Location | Frontend (exposed) | Backend (hidden) |
| Browser DevTools | Can see API key | Cannot see API key |
| Git Repository | Risk of commit | Protected by .gitignore |
| Network Requests | Direct to Gemini | Through your backend |
| Cost Control | Anyone can use your key | Only your app can use |
| Rate Limiting | No control | Backend can implement |

## Cost Savings

With this secure setup, you can now:
- Track API usage more easily
- Implement rate limiting per user
- Cache responses to reduce API calls
- Monitor and alert on unusual usage
- Revoke access instantly by stopping backend

## Production Deployment

### Backend
1. Deploy to Node.js hosting (Railway, Render, Heroku)
2. Set environment variables in hosting dashboard
3. Use production domain (HTTPS required)

### Frontend
1. Deploy to static hosting (Vercel, Netlify)
2. Update `VITE_API_URL` to production backend URL
3. Update `VITE_WS_URL` to use `wss://` (secure WebSocket)

### Example Production Config

**Backend** (server/.env):
```env
GEMINI_API_KEY=your_key
PORT=3001
NODE_ENV=production
FRONTEND_URL=https://your-app.vercel.app
```

**Frontend** (.env.production):
```env
VITE_API_URL=https://your-backend.railway.app
VITE_WS_URL=wss://your-backend.railway.app
```

## Rollback (If Needed)

If you need to temporarily revert:

1. The old code still exists in git history
2. Run: `git log --oneline` to find the commit before changes
3. Run: `git checkout <commit-hash>` to revert

**However**, keeping the secure architecture is strongly recommended for production use.

## Support

If you encounter issues:

1. Check `server/.env` has correct API key
2. Verify backend is running (`http://localhost:3001/health`)
3. Check browser console for errors
4. Check backend logs for errors
5. Ensure CORS is properly configured

## Next Steps

Consider adding:
- [ ] User authentication (protect admin dashboard)
- [ ] Database for candidate persistence
- [ ] Real resume parsing
- [ ] Transcript analysis for scoring
- [ ] Email notifications
- [ ] Monitoring and logging
- [ ] Rate limiting
- [ ] Request validation
- [ ] Unit tests
- [ ] CI/CD pipeline

Your application is now **production-ready from a security standpoint**! 🎉
