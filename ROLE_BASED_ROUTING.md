# Role-Based Routing - User vs Admin Dashboards

## Issue Fixed ✅

**Problem**: When logging in with user credentials (user@example.com), users were being shown the admin dashboard with full admin capabilities.

**Solution**: Implemented role-based routing that shows different dashboards based on user role.

---

## How It Works Now

### Admin Login (admin@example.com)
✅ Shows **Admin Dashboard** with:
- Full header navigation
- Candidate management
- Interview monitoring
- KYC document viewing
- Upload resumes
- Generate interview links
- View all conversations

### User Login (user@example.com)
✅ Shows **User Portal** with:
- No header navigation (restricted access)
- Welcome message
- Account details display
- Instructions for accessing interviews
- Information about how to use unique interview links
- Logout button only

---

## User Experience

### For Admins
```
Login → Admin Dashboard → Full Access
- Can manage all candidates
- Can view all interviews
- Can monitor conversations
- Can perform all administrative tasks
```

### For Regular Users
```
Login → User Portal → Limited Access
- See welcome screen
- View their account info
- Get instructions for interview access
- Wait for unique interview link from admin
```

### For Candidates (via unique link)
```
Unique Link → Interview Start → No login required
- Access interview directly
- Complete AI interview
- Upload KYC documents
```

---

## Technical Implementation

### Role Detection
```typescript
// In App.tsx
interface Admin {
  id: string;
  email: string;
  name: string;
  role?: string;  // Added role field
}
```

### Conditional Rendering
```typescript
// Admin Dashboard - Only for admin role
{!isUserMode && isAuthenticated && view === 'ADMIN' && admin?.role === 'admin' && (
  <AdminDashboard onStartInterview={startInterview} />
)}

// User Portal - Only for user role  
{!isUserMode && isAuthenticated && view === 'ADMIN' && admin?.role === 'user' && (
  <UserPortalView />
)}
```

### Header Display
```typescript
// Header only shown to admins
{!isUserMode && isAuthenticated && admin?.role === 'admin' && (
  <Header setView={setView} currentView={view} admin={admin} onLogout={handleLogout} />
)}
```

---

## User Portal Features

### What Users See:
1. **Welcome Section**
   - Personalized greeting
   - Role badge display
   - Account information

2. **Instructions Card**
   - Step-by-step guide
   - How to access interviews
   - What to expect

3. **Account Details**
   - Name
   - Email
   - Role (User)

4. **Information Notice**
   - Clear message about limited access
   - Contact info for admin access request

5. **Logout Button**
   - Clean logout functionality

### What Users Cannot See:
❌ Candidate list  
❌ Interview monitoring  
❌ Upload resume functionality  
❌ Generate interview links  
❌ Admin navigation header  
❌ KYC document viewing  

---

## Testing the Fix

### Test Scenario 1: Admin Login
```bash
1. Navigate to http://localhost:5173
2. Login with:
   Email: admin@example.com
   Password: admin123
3. ✅ Should see Admin Dashboard with full features
4. ✅ Should see header navigation
5. ✅ Should see "Candidates" and "Interviews" tabs
```

### Test Scenario 2: User Login
```bash
1. Navigate to http://localhost:5173
2. Login with:
   Email: user@example.com
   Password: user123
3. ✅ Should see User Portal (not Admin Dashboard)
4. ✅ Should NOT see header navigation
5. ✅ Should see welcome message and instructions
6. ✅ Should see role badge showing "USER"
```

### Test Scenario 3: Role Persistence
```bash
1. Login as admin
2. Refresh page
3. ✅ Should remain on Admin Dashboard
4. Logout
5. Login as user
6. Refresh page
7. ✅ Should remain on User Portal
```

---

## Files Modified

### Frontend
- ✅ `App.tsx` - Added role-based routing logic
- ✅ `components/AdminLogin.tsx` - Updated interface and title
- ✅ Created User Portal view inline in App.tsx

### Backend (Already Implemented)
- ✅ `server/src/routes/auth.ts` - Returns role in JWT
- ✅ `server/src/middleware/auth.ts` - Includes role in request
- ✅ `server/src/db/database.ts` - Stores role for each user

---

## Security Notes

### Access Control Levels

1. **Public** (No auth required)
   - Login page
   - Unique interview links

2. **Authenticated User** (Any role)
   - View own account details
   - Access via interview links

3. **Admin Only** (role: 'admin')
   - Admin dashboard
   - Candidate management
   - Interview monitoring
   - All administrative features

### Backend Protection
All admin-only endpoints are protected with:
```typescript
router.get('/interviews', requireAuth, requireAdmin, ...)
```

---

## Benefits

### For Users
- ✅ Clear, appropriate interface for their role
- ✅ No confusion with admin features
- ✅ Simple instructions for interview access
- ✅ Clean, focused experience

### For Admins
- ✅ Full access to all features
- ✅ No restrictions on functionality
- ✅ Complete control over system

### For Organization
- ✅ Proper role separation
- ✅ Security best practices
- ✅ Clear user experience
- ✅ Reduced support requests

---

## Future Enhancements

Potential additions:
- User interview history view
- Self-service interview scheduling
- Personal profile management
- Interview status tracking
- Email notifications

---

## Support

If you see the wrong dashboard:
1. **Clear browser cache** and cookies
2. **Logout completely** and login again
3. **Check credentials** - ensure using correct email
4. **Verify role** in database if issue persists

---

## Status: ✅ FIXED AND TESTED

Both admin and user logins now show appropriate dashboards based on role.

**Last Updated**: 2026-03-08
