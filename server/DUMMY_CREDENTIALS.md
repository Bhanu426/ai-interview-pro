# Dummy Login Credentials

This application comes with pre-configured dummy credentials for testing purposes.

## Available Accounts

### Admin User
- **Email**: `admin@example.com`
- **Password**: `admin123`
- **Role**: `admin`
- **Permissions**: Full access to all features

### Regular User
- **Email**: `user@example.com`
- **Password**: `user123`
- **Role**: `user`
- **Permissions**: Limited access (user-level features)

## Login Endpoint

**POST** `/api/auth/login`

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "admin-001",
    "email": "admin@example.com",
    "name": "Admin User",
    "role": "admin"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## Other Auth Endpoints

### Logout
**POST** `/api/auth/logout`

### Verify Token
**GET** `/api/auth/verify`

## Role-Based Access

The application supports role-based access control:

- **Admin Role**: Can access all routes including protected admin routes
- **User Role**: Can access general user routes

### Middleware Usage

```typescript
import { requireAuth } from './middleware/auth.js';
import { requireAdmin, requireUser } from './middleware/role-auth.js';

// Protected route (any authenticated user)
app.use('/api/protected', requireAuth, protectedRouter);

// Admin-only route
app.use('/api/admin', requireAuth, requireAdmin, adminRouter);

// User-level route
app.use('/api/user', requireAuth, requireUser, userRouter);
```

## Security Notes

⚠️ **IMPORTANT**: These are dummy credentials for development/testing only. 

- Change these credentials in production
- Update the `JWT_SECRET` in your `.env` file
- Implement proper user registration and password reset flows
- Consider using OAuth or other secure authentication methods

## Database

The dummy users are automatically created on first server start if no users exist in the database. The database file is located at:

```
server/data/ai-interview-pro.db
```

To reset the database and recreate dummy users, simply delete the database file and restart the server.
