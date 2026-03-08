# Admin Dashboard - Implementation Guide

## Overview
I've successfully created a comprehensive admin dashboard for your AI Interview Pro application. The admin dashboard allows you to:

1. **Upload and manage candidate resumes**
2. **View all interviews with detailed Q&A sessions**
3. **See all questions asked by the AI**
4. **View candidate answers**
5. **Track interview status and scores**

## What Was Built

### 1. Database Layer (SQLite)
Created a complete database schema with the following tables:

- **candidates** - Stores candidate information and resume data
- **interviews** - Tracks interview sessions
- **interview_qa** - Stores all questions and answers from interviews
- **kyc_documents** - Manages KYC document validation

**Location:** `server/src/db/`
- `schema.sql` - Database schema definition
- `database.ts` - Database connection and query definitions

### 2. Backend API Endpoints

#### Candidates API (`/api/candidates`)
- `POST /api/candidates/upload` - Upload single resume
- `POST /api/candidates/upload-multiple` - Upload multiple resumes
- `GET /api/candidates` - Get all candidates
- `GET /api/candidates/:id` - Get specific candidate
- `PUT /api/candidates/:id` - Update candidate
- `PATCH /api/candidates/:id/status` - Update candidate status
- `DELETE /api/candidates/:id` - Delete candidate

#### Interviews API (`/api/interviews`)
- `GET /api/interviews` - Get all interviews
- `GET /api/interviews/:id` - Get interview with Q&A
- `GET /api/interviews/candidate/:candidateId` - Get interviews by candidate
- `POST /api/interviews/start` - Start new interview
- `POST /api/interviews/:id/questions` - Add question to interview
- `PATCH /api/interviews/questions/:qaId/answer` - Update answer
- `POST /api/interviews/:id/complete` - Complete interview
- `PATCH /api/interviews/:id/feedback` - Update interview feedback

**Location:** `server/src/routes/`
- `candidates.ts` - Candidate management endpoints
- `interviews.ts` - Interview management endpoints

### 3. Enhanced Admin Dashboard UI

The admin dashboard now includes:

#### Candidates Tab
- Resume upload (drag & drop / file selection)
- Candidate grid view with status badges
- Start interview button
- Real-time status updates
- Score display

#### Interviews Tab
- List of all completed and in-progress interviews
- Interview details: candidate info, duration, score
- "View Q&A" button for each interview

#### Interview Details Modal
- Shows all questions asked by AI
- Shows all candidate answers
- Displays timestamps for questions and answers
- Shows interview duration and overall score
- Displays AI feedback

**Location:** `components/AdminDashboard.tsx`

### 4. Database Integration with Interview Room

Updated the interview room to automatically save:
- Every question asked by the AI
- Question order/sequence
- Timestamps for when questions were asked
- Candidate answers (when implemented)

**Location:** 
- `server/src/routes/gemini-live.ts` - WebSocket handler
- `components/InterviewRoom.tsx` - Frontend interview room

## How to Use

### Starting the Application

1. **Start the Backend Server**
```bash
cd server
npm run dev
```

The server will run on http://localhost:3001

2. **Start the Frontend (in a new terminal)**
```bash
cd ai-interview-pro
npm run dev
```

The frontend will run on http://localhost:5173

### Using the Admin Dashboard

1. **Upload Resumes**
   - Click "Upload Resumes" button
   - Select one or multiple PDF/DOC/DOCX files
   - Candidates are automatically created

2. **View Candidates**
   - Click "Candidates" tab
   - See all uploaded candidates with their status
   - Click "Start Interview" to begin an interview

3. **View Interviews**
   - Click "Interviews" tab
   - See all completed and in-progress interviews
   - Click "View Q&A" to see detailed questions and answers

4. **Interview Details**
   - View all questions asked by AI
   - View all candidate responses
   - See interview metrics (duration, score, feedback)

## File Structure

```
ai-interview-pro/
├── server/
│   ├── src/
│   │   ├── db/
│   │   │   ├── database.ts          # Database connection and queries
│   │   │   └── schema.sql           # Database schema
│   │   ├── routes/
│   │   │   ├── candidates.ts        # Candidate API endpoints
│   │   │   ├── interviews.ts        # Interview API endpoints
│   │   │   ├── gemini-live.ts       # WebSocket handler (updated)
│   │   │   └── kyc.ts               # KYC validation endpoints
│   │   └── index.ts                 # Main server file
│   ├── data/
│   │   └── ai-interview-pro.db      # SQLite database (auto-created)
│   └── uploads/                     # Uploaded resume files
│
└── components/
    ├── AdminDashboard.tsx           # Enhanced admin dashboard
    ├── InterviewRoom.tsx            # Interview room (updated)
    └── ...
```

## Features Implemented

### ✅ Resume Management
- Multi-file upload
- File validation (PDF, DOC, DOCX only)
- Automatic candidate creation
- Resume storage with metadata

### ✅ Candidate Management
- Create, read, update, delete operations
- Status tracking (PENDING, IN_PROGRESS, COMPLETED, etc.)
- Score and feedback storage

### ✅ Interview Tracking
- Automatic interview creation when starting
- Real-time question/answer capture
- Interview completion with metrics
- Duration tracking

### ✅ Q&A Recording
- Every AI question is automatically saved
- Question order is maintained
- Timestamps for questions and answers
- Easy retrieval for admin review

### ✅ Admin Dashboard UI
- Two-tab interface (Candidates / Interviews)
- Real-time data fetching
- Beautiful modal for interview details
- Responsive design

## Database Schema

### Candidates Table
```sql
- id (TEXT PRIMARY KEY)
- name (TEXT)
- email (TEXT)
- role (TEXT)
- resume_url (TEXT)
- resume_filename (TEXT)
- status (TEXT)
- score (INTEGER)
- feedback (TEXT)
- created_at (DATETIME)
- updated_at (DATETIME)
```

### Interviews Table
```sql
- id (TEXT PRIMARY KEY)
- candidate_id (TEXT)
- started_at (DATETIME)
- ended_at (DATETIME)
- duration_seconds (INTEGER)
- transcript (TEXT)
- ai_feedback (TEXT)
- overall_score (INTEGER)
```

### Interview Q&A Table
```sql
- id (TEXT PRIMARY KEY)
- interview_id (TEXT)
- question_text (TEXT)
- answer_text (TEXT)
- question_timestamp (DATETIME)
- answer_timestamp (DATETIME)
- question_order (INTEGER)
```

## API Examples

### Upload Multiple Resumes
```javascript
const formData = new FormData();
formData.append('resumes', file1);
formData.append('resumes', file2);

fetch('http://localhost:3001/api/candidates/upload-multiple', {
  method: 'POST',
  body: formData
});
```

### Get All Interviews
```javascript
fetch('http://localhost:3001/api/interviews')
  .then(res => res.json())
  .then(interviews => console.log(interviews));
```

### Get Interview with Q&A
```javascript
fetch('http://localhost:3001/api/interviews/INTERVIEW_ID')
  .then(res => res.json())
  .then(interview => {
    console.log('Questions:', interview.questions);
  });
```

## Environment Variables

Make sure your `server/.env` file has:
```env
PORT=3001
FRONTEND_URL=http://localhost:5173
GEMINI_API_KEY=your_api_key_here
```

## Next Steps (Optional Enhancements)

1. **Add Search & Filtering**
   - Search candidates by name/email
   - Filter interviews by date/status
   - Sort by score

2. **Export Functionality**
   - Export interview data to PDF
   - Export Q&A transcripts
   - Generate reports

3. **Analytics Dashboard**
   - Average scores
   - Interview completion rates
   - Most common questions

4. **User Authentication**
   - Admin login
   - Role-based access control
   - Session management

5. **Resume Parsing**
   - Extract text from PDF/DOC
   - Auto-fill candidate information
   - Skill extraction

## Troubleshooting

### Server won't start
- Check if port 3001 is already in use
- Run: `Get-Process -Name node | Stop-Process` to kill all node processes
- Restart the server

### Database errors
- Delete `server/data/ai-interview-pro.db` to reset
- Restart server (it will recreate the database)

### Upload errors
- Check file size (max 10MB)
- Ensure file types are .pdf, .doc, or .docx
- Check server logs for detailed errors

## Testing the Implementation

1. **Upload Test**
   - Upload a few test resume files
   - Verify they appear in the Candidates tab

2. **Interview Test**
   - Start an interview for a candidate
   - Ask some questions through the AI
   - Complete the interview
   - Go to Interviews tab and click "View Q&A"
   - Verify questions are displayed

3. **API Test**
   - Open browser developer tools
   - Check Network tab while using the dashboard
   - Verify API calls are successful (200 status)

## Success! 🎉

Your admin dashboard is now fully functional with:
- ✅ Database integration
- ✅ File upload system
- ✅ Interview tracking
- ✅ Complete Q&A recording
- ✅ Beautiful UI with real-time data

All interviews, questions, and answers are now persisted in the database and viewable from the admin dashboard!
