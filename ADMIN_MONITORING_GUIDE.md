# Admin Interview Monitoring Guide

## Overview

Admins have exclusive read-only access to monitor all interview processes and view AI-user conversations in real-time or after completion. This feature ensures admins can oversee the interview quality and review candidate interactions without interfering with the process.

## Key Features

### 🔒 Admin-Only Access
- **Role-Based Protection**: All interview monitoring endpoints require admin role
- **Read-Only Mode**: Admins can only view interviews, not modify or interfere
- **Security**: Users with "user" role cannot access interview monitoring features

### 👁️ Interview Monitoring Capabilities

1. **View All Interviews**
   - Access complete list of all interviews across all candidates
   - See interview status (In Progress / Completed)
   - View interview duration, scores, and timestamps

2. **Detailed Conversation View**
   - See full AI-User dialogue in chat-like format
   - AI questions displayed with distinctive styling
   - Candidate responses shown with answer status
   - Timestamps for each message
   - Visual indicators for unanswered questions

3. **Interview Metrics**
   - Overall interview score
   - Duration tracking
   - Number of questions asked
   - AI feedback summary

## How to Access

### Login as Admin
```
Email: admin@example.com
Password: admin123
```

### Navigate to Interviews Tab
1. Log in to the admin dashboard
2. Click on the **"Interviews"** tab
3. View all interviews with candidate information

### View Conversation
1. Find the interview you want to monitor
2. Click **"View Conversation"** button
3. Review the complete AI-User dialogue

## Conversation View Features

### AI Interviewer Messages
- **Purple gradient background** with AI icon
- Numbered questions (#1, #2, etc.)
- Timestamp of when question was asked
- Clear "AI INTERVIEWER" label

### Candidate Responses
- **White background** with candidate avatar
- Shows candidate name
- Status badge (Answered / No Response)
- Timestamp of response
- Yellow highlight for unanswered questions

### Interview Summary
- **Duration**: Total time spent in interview
- **Overall Score**: AI-generated score (0-100)
- **Question Count**: Number of questions asked
- **AI Feedback**: Detailed feedback from AI interviewer

## Protected API Endpoints

All these endpoints require both authentication AND admin role:

### Get All Interviews
```
GET /api/interviews
Headers: Authorization: Bearer <token>
Admin Role: Required
```

### Get Interview Details
```
GET /api/interviews/:id
Headers: Authorization: Bearer <token>
Admin Role: Required
```

### Get Interviews by Candidate
```
GET /api/interviews/candidate/:candidateId
Headers: Authorization: Bearer <token>
Admin Role: Required
```

## Role-Based Access Control

### Admin Role Capabilities
✅ View all interviews  
✅ See full AI-User conversations  
✅ Access interview metrics  
✅ View candidate information  
✅ Monitor ongoing interviews  
✅ Review completed interviews  

### User Role Limitations
❌ Cannot view other users' interviews  
❌ Cannot access interview monitoring  
❌ Cannot see AI-User conversations  
❌ No access to interview endpoints  

## Technical Implementation

### Middleware Protection
```typescript
import { requireAuth } from './middleware/auth.js';
import { requireAdmin } from './middleware/role-auth.js';

// All interview routes protected
app.use('/api/interviews', requireAuth, interviewsRouter);

// Individual routes also check admin role
router.get('/', requireAdmin, (req, res) => { ... });
router.get('/:id', requireAdmin, (req, res) => { ... });
```

### Database Schema
Interviews are stored with:
- Interview ID and candidate reference
- Start/end timestamps
- Full transcript
- Q&A pairs with timestamps
- AI feedback and scores

### Real-Time Updates
The system captures:
- Every AI question asked
- Every candidate response
- Exact timestamps for all interactions
- Audio transcriptions
- Interview duration

## Best Practices

### For Admins
1. **Review interviews after completion** for best accuracy
2. **Check timestamps** to understand response times
3. **Read AI feedback** for comprehensive candidate assessment
4. **Monitor multiple interviews** to compare candidates
5. **Use scores as guidance** but review conversations for context

### Security Considerations
- Never share admin credentials
- Log out after monitoring sessions
- Only access interviews for legitimate review purposes
- Keep candidate information confidential
- Follow data privacy regulations

## Troubleshooting

### "Access Denied" Error
- **Cause**: Not logged in as admin
- **Solution**: Log out and log back in with admin credentials

### Interview Not Showing
- **Cause**: Interview hasn't been started or saved yet
- **Solution**: Check if interview was properly initiated

### Missing Conversation Data
- **Cause**: Interview is still in progress or wasn't completed properly
- **Solution**: Wait for interview completion or check interview logs

### No Questions Displayed
- **Cause**: AI hasn't asked questions yet or recording failed
- **Solution**: Check WebSocket connection and Gemini API status

## System Requirements

### Browser Support
- Chrome 90+ (recommended)
- Firefox 88+
- Safari 14+
- Edge 90+

### Network Requirements
- Stable internet connection
- WebSocket support enabled
- No blocking of WebSocket ports (3001)

### Server Requirements
- Backend running on port 3001
- Frontend running on port 5173
- Gemini API configured
- Database properly initialized

## Example Admin Workflow

1. **Login**
   ```
   Navigate to: http://localhost:5173
   Login as: admin@example.com / admin123
   ```

2. **Access Dashboard**
   ```
   Click: "Interviews" tab
   View: List of all interviews
   ```

3. **Monitor Interview**
   ```
   Select: Specific interview
   Click: "View Conversation"
   Review: Full AI-User dialogue
   ```

4. **Analyze Results**
   ```
   Check: Overall score
   Read: AI feedback
   Review: Individual responses
   ```

## Support

For issues or questions:
- Check `TROUBLESHOOTING.md` for common problems
- Review server logs in console
- Verify admin role in JWT token
- Check network connectivity

---

**Note**: This monitoring system is designed for administrative oversight and quality assurance. All access is logged and should be used responsibly in accordance with company policies and data protection regulations.
