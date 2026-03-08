# 🎯 Quick Test Guide - Generate Interview Link

## ✅ Issue Fixed!

The "Generate Interview Link" button now works correctly. Here's how to test it:

---

## Prerequisites Check

### 1. Backend Server Running
```bash
✅ Check terminal shows:
🚀 Server running on http://localhost:3001
📡 WebSocket server ready
```

### 2. Frontend Running
```bash
✅ Frontend should be on:
http://localhost:5173
```

### 3. Logged In as Admin (IMPORTANT!)
```
Email: admin@example.com
Password: admin123

⚠️ NOT user@example.com - that won't work!
```

---

## Step-by-Step Test

### Step 1: Login as Admin
```
1. Go to http://localhost:5173
2. Enter: admin@example.com
3. Password: admin123
4. Click "Sign In"
5. ✅ You should see "Admin Dashboard" header
```

### Step 2: Upload a Resume
```
1. Click "Upload Resumes" button (blue button top right)
2. Select a PDF, DOC, or DOCX file
3. Wait for success message
4. ✅ You should see a candidate card appear
```

### Step 3: Generate Interview Link
```
1. Find the candidate card
2. Click "Generate Interview Link" button (blue button)
3. ✅ Should see alert: "Interview link generated and copied!"
4. ✅ Link is now in your clipboard
```

### Step 4: Test the Link
```
1. Paste link in new incognito/private window
2. Should look like: http://localhost:5173/interview/abc-123...
3. ✅ Should see candidate welcome page
4. ✅ Can click "Start Interview Now"
```

---

## Common Issues & Solutions

### ❌ Button Doesn't Work

**Check #1: Are you logged in as ADMIN?**
```
Look at top of page:
- ✅ See "Admin Dashboard"? = Good!
- ❌ See "User Portal"? = Wrong! Logout and use admin@example.com
```

**Check #2: Is there a candidate?**
```
- ❌ No candidate cards visible? Upload a resume first!
- ✅ Candidate card visible? Good!
```

**Check #3: Check Browser Console**
```
Press F12 → Console tab
Look for errors:
- "403 Forbidden" = Not logged in as admin
- "404 Not Found" = Candidate doesn't exist
- "Failed to fetch" = Backend server not running
```

### ❌ Get "Access Denied" Error

**Solution:**
```
1. Logout (click logout button)
2. Login with ADMIN credentials:
   Email: admin@example.com
   Password: admin123
3. Try again
```

### ❌ No Candidates to Generate Links For

**Solution:**
```
1. Click "Upload Resumes" button
2. Select ANY PDF/DOC file (can be dummy)
3. Wait for upload
4. Candidate card will appear
5. Now try "Generate Interview Link"
```

---

## What Was Fixed

### Security Improvement
```typescript
// Before (WRONG):
router.use(requireAuth);  
// Any authenticated user could access

// After (CORRECT):
router.use(requireAuth);
router.use(requireAdmin);  // ← ADDED
// Only admins can access candidates now!
```

### Why It Matters
- Users (user@example.com) can NO LONGER manage candidates
- Only admins (admin@example.com) can generate links
- Better security and role separation

---

## Testing Checklist

Use this checklist to verify everything works:

```
□ Backend server running on port 3001
□ Frontend running on port 5173
□ Logged in as admin@example.com (NOT user)
□ At least one candidate uploaded
□ Click "Generate Interview Link" button
□ Alert appears with link
□ Link copied to clipboard
□ Link opens in new window/tab
□ Candidate welcome page displays
□ Can start interview from link
```

---

## Example Flow

```
1. Admin Login
   ✅ http://localhost:5173
   ✅ admin@example.com / admin123
   
2. Upload Resume
   ✅ Click "Upload Resumes"
   ✅ Select: resume.pdf
   ✅ See: "Successfully uploaded 1 resume(s)!"
   
3. See Candidate Card
   ✅ Shows: Name, Email, Role
   ✅ Status: PENDING
   ✅ Blue "Generate Interview Link" button visible
   
4. Generate Link
   ✅ Click: "Generate Interview Link"
   ✅ Alert: "Interview link generated and copied!"
   ✅ Link in clipboard
   
5. Test Link
   ✅ Open incognito window
   ✅ Paste link
   ✅ See: Welcome page with candidate name
   ✅ Button: "Start Interview Now"
```

---

## Browser Console Test

Want to test the API directly? Open browser console (F12) and run:

```javascript
// Make sure you're logged in as admin first!
const token = localStorage.getItem('auth_token');

// Get candidates
fetch('http://localhost:3001/api/candidates', {
  headers: { 'Authorization': `Bearer ${token}` },
  credentials: 'include'
})
.then(r => r.json())
.then(candidates => {
  console.log('Candidates:', candidates);
  
  if (candidates.length > 0) {
    const candidateId = candidates[0].id;
    
    // Generate link for first candidate
    return fetch(`http://localhost:3001/api/candidates/${candidateId}/generate-link`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      credentials: 'include'
    });
  }
})
.then(r => r.json())
.then(data => console.log('Link generated:', data))
.catch(err => console.error('Error:', err));
```

---

## Status Check Commands

### Check Backend
```bash
# Windows (PowerShell)
Invoke-RestMethod -Uri "http://localhost:3001/health"

# Should show: { "status": "ok", "message": "AI Interview Pro API is running" }
```

### Check If Logged In
```javascript
// In browser console
console.log('Token:', localStorage.getItem('auth_token'));
console.log('User:', JSON.parse(localStorage.getItem('admin') || '{}'));
```

---

## Need More Help?

Check these files:
- 📄 `GENERATE_LINK_FIX.md` - Detailed fix explanation
- 📄 `ROLE_BASED_ROUTING.md` - Why role matters
- 📄 `TROUBLESHOOTING.md` - General issues
- 📄 `server/DUMMY_CREDENTIALS.md` - All login credentials

---

## ✅ Everything Working?

If all steps work:
1. ✅ Generate link button works
2. ✅ Link copies to clipboard  
3. ✅ Link opens candidate page
4. ✅ Can start interview from link

**You're all set!** 🎉

The issue is completely fixed. Just make sure you're always logged in as ADMIN when managing candidates.
