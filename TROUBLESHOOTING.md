# Troubleshooting Guide

## "Failed to fetch" Error - SOLVED ✅

### Issue
The frontend was getting a "Failed to fetch" error when trying to login.

### Root Causes
1. **Backend server wasn't running** - The server needs to be started separately
2. **Database schema mismatch** - The database was created before the `role` column was added

### Solution Applied
1. ✅ Deleted old database file (`server/data/ai-interview-pro.db`)
2. ✅ Restarted server to recreate database with correct schema
3. ✅ Updated login component to handle new response format
4. ✅ Server now running on `http://localhost:3001`

## How to Start the Application

### Start Backend Server
```bash
cd server
npm run dev
```

The server will:
- Create database with dummy users if needed
- Run on `http://localhost:3001`
- Show confirmation messages for dummy users

### Start Frontend
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Dummy Login Credentials

### Admin Account
- **Email**: `admin@example.com`
- **Password**: `admin123`
- **Role**: `admin`

### User Account
- **Email**: `user@example.com`
- **Password**: `user123`
- **Role**: `user`

## Common Issues

### 1. "Failed to fetch" Error
**Cause**: Backend server not running  
**Solution**: Start the backend server with `npm run dev` in the `server` directory

### 2. User Seeing Admin Dashboard
**Cause**: Role-based routing not working or cached data  
**Solution**: 
- Logout completely
- Clear browser cache and cookies
- Login again with correct credentials
- Verify you're using the right email (user@example.com vs admin@example.com)

### 2. Database Errors (Column not found)
**Cause**: Database schema out of sync  
**Solution**: Delete `server/data/ai-interview-pro.db` and restart server

### 3. CORS Errors
**Cause**: Mismatched frontend/backend URLs  
**Solution**: Check `.env` file has `FRONTEND_URL=http://localhost:5173`

### 4. Port Already in Use
**Cause**: Another process using port 3001  
**Solution**: 
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Or change PORT in .env file
```

## Verify Server is Running

### Check Health Endpoint
```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "AI Interview Pro API is running"
}
```

### Test Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

## File Locations

- **Backend**: `server/`
- **Frontend**: root directory
- **Database**: `server/data/ai-interview-pro.db`
- **Environment**: `server/.env`
- **Credentials Doc**: `server/DUMMY_CREDENTIALS.md`

## Development Ports

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **WebSocket**: ws://localhost:3001/api/gemini-live

## Need Help?

If you're still experiencing issues:
1. Check both terminals are running (frontend and backend)
2. Check console for error messages
3. Verify `.env` file configuration
4. Delete database and restart if schema errors persist
