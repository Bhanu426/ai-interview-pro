# WebSocket Connection Fix

## ❌ Error: `WebSocket connection to 'ws://localhost:3000/' failed`

This error occurs when Vite's HMR (Hot Module Replacement) tries to connect to the wrong port.

## ✅ **FIXED!**

### What Was Wrong:
- Vite HMR trying to connect to port 3000
- Backend server running on port 3001
- Port mismatch causing WebSocket failure

### What Was Fixed:

#### 1. **Updated `vite.config.ts`:**
```typescript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    hmr: {
      protocol: 'ws',
      host: 'localhost',
      port: 5173  // ✅ Correct HMR port
    },
    proxy: {
      '/api': {
        target: 'http://localhost:3001',  // ✅ Backend on 3001
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
```

## 🚀 **How to Restart:**

### **Option 1: Restart Frontend Only**
```bash
# Stop frontend (Ctrl+C in terminal)
# Then restart:
npm run dev
```

### **Option 2: Restart Everything**
```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend (NEW terminal)
npm run dev
```

## 🔍 **What Should Happen:**

After restarting the frontend:

✅ **Frontend:** http://localhost:5173  
✅ **Backend:** http://localhost:3001  
✅ **WebSocket HMR:** ws://localhost:5173 (same as frontend)  
✅ **Interview WebSocket:** ws://localhost:3001/api/gemini-live  

## 📋 **Port Summary:**

| Service | Port | URL |
|---------|------|-----|
| **Frontend (Vite)** | 5173 | http://localhost:5173 |
| **Vite HMR WebSocket** | 5173 | ws://localhost:5173 |
| **Backend API** | 3001 | http://localhost:3001 |
| **Gemini Live WebSocket** | 3001 | ws://localhost:3001/api/gemini-live |

## ✅ **Verification:**

1. **Check Frontend:**
   - Open: http://localhost:5173
   - Should see login page
   - No WebSocket errors in console

2. **Check Backend:**
   - Open: http://localhost:3001/health
   - Should see: `{"status":"ok",...}`

3. **Check Console:**
   - Press F12
   - Go to Console tab
   - Should see no WebSocket errors
   - HMR should show: "connected" or similar

## 🛠️ **Additional Fixes:**

### If Port 5173 is Already in Use:

Vite will automatically try 5174, 5175, etc.

Check which port Vite is using:
```bash
npm run dev

# Look for output like:
# Local:   http://localhost:5173/
```

### If Still Getting WebSocket Errors:

1. **Clear Browser Cache:**
   - Ctrl+Shift+Delete (Windows/Linux)
   - Cmd+Shift+Delete (Mac)
   - Select "Cached images and files"
   - Clear

2. **Hard Reload:**
   - Ctrl+Shift+R (Windows/Linux)
   - Cmd+Shift+R (Mac)

3. **Check Running Processes:**
```bash
# Windows
netstat -ano | findstr :5173
netstat -ano | findstr :3001

# Kill process if needed
taskkill /PID [PID] /F
```

## 🎯 **Quick Test:**

After restart, open browser console (F12) and check:

```javascript
// Should see this in console when HMR connects:
[vite] connected.

// Or similar message indicating HMR is working
```

## 📝 **Environment Check:**

Make sure both servers are running:

```bash
# Terminal 1 - Should show:
✅ Database schema created
✅ Database initialized successfully
🚀 Server running on http://localhost:3001
📡 WebSocket server ready at ws://localhost:3001/api/gemini-live

# Terminal 2 - Should show:
  VITE v[version] ready in [time] ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

## 🆘 **Still Not Working?**

If you still see WebSocket errors:

1. **Stop all Node processes:**
```bash
# Windows
Get-Process node | Stop-Process -Force
```

2. **Clear all caches:**
```bash
rm -rf node_modules/.vite
rm -rf dist
```

3. **Restart both servers:**
```bash
# Terminal 1
cd server
npm run dev

# Terminal 2
npm run dev
```

4. **Try incognito/private browsing** to rule out cache issues

## ✅ **Success Indicators:**

You'll know it's working when:

1. ✅ Browser console shows no WebSocket errors
2. ✅ HMR updates work (change code, see instant update)
3. ✅ Login page loads properly
4. ✅ Can login without errors
5. ✅ Can use all admin features

---

**The fix has been applied! Restart your frontend dev server and the WebSocket error should be gone!** 🚀
