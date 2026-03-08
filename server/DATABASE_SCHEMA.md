# AI Interview Pro - Database Schema Documentation

## Overview

This document describes the Supabase PostgreSQL database schema for the AI Interview Pro application. The database is hosted in the **ap-south-1 (Mumbai, India)** region for optimal performance.

## Project Details

- **Project Name**: AI Interview Pro
- **Project ID**: vvmwbrpcytffddoluuml
- **Region**: ap-south-1 (Mumbai, India)
- **URL**: https://vvmwbrpcytffddoluuml.supabase.co

## Database Tables

### 1. `users` Table

Stores basic user authentication and profile information.

**Columns:**
- `id` (UUID, Primary Key) - Unique user identifier
- `email` (VARCHAR, UNIQUE, NOT NULL) - User email address
- `full_name` (VARCHAR, NOT NULL) - User's full name
- `phone` (VARCHAR) - User's phone number
- `created_at` (TIMESTAMP) - Account creation timestamp
- `updated_at` (TIMESTAMP) - Last update timestamp
- `last_login` (TIMESTAMP) - Last login timestamp
- `is_active` (BOOLEAN, DEFAULT true) - Account status
- `email_verified` (BOOLEAN, DEFAULT false) - Email verification status

**Indexes:**
- `idx_users_email` - For fast email lookups
- `idx_users_created_at` - For chronological sorting

---

### 2. `user_profiles` Table

Stores extended user profile information including education, experience, and skills.

**Columns:**
- `id` (UUID, Primary Key)
- `user_id` (UUID, UNIQUE, Foreign Key → users.id)
- `bio` (TEXT) - User biography
- `education` (JSONB) - Education history (structured JSON)
- `work_experience` (JSONB) - Work experience (structured JSON)
- `skills` (JSONB) - Skills array (structured JSON)
- `linkedin_url` (VARCHAR) - LinkedIn profile URL
- `github_url` (VARCHAR) - GitHub profile URL
- `portfolio_url` (VARCHAR) - Portfolio website URL
- `resume_url` (VARCHAR) - Resume document URL
- `profile_image_url` (VARCHAR) - Profile picture URL
- `date_of_birth` (DATE) - User's date of birth
- `address` (JSONB) - Address details (structured JSON)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

**Indexes:**
- `idx_user_profiles_user_id` - For user profile lookups

**Example JSONB Structure:**

```json
{
  "education": [
    {
      "degree": "B.Tech in Computer Science",
      "institution": "IIT Mumbai",
      "year": "2020-2024",
      "cgpa": "8.5"
    }
  ],
  "work_experience": [
    {
      "company": "Tech Corp",
      "position": "Software Engineer",
      "duration": "2024-Present",
      "description": "Full-stack development"
    }
  ],
  "skills": ["JavaScript", "Python", "React", "Node.js"],
  "address": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "country": "India",
    "pincode": "400001"
  }
}
```

---

### 3. `kyc_documents` Table

Stores KYC (Know Your Customer) verification documents for users.

**Columns:**
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users.id)
- `document_type` (VARCHAR, NOT NULL) - Type of document (e.g., 'aadhaar', 'pan', 'passport', 'driving_license')
- `document_number` (VARCHAR) - Document identification number
- `document_url` (VARCHAR, NOT NULL) - URL to the stored document
- `verification_status` (VARCHAR, DEFAULT 'pending') - Status: 'pending', 'verified', 'rejected'
- `verified_at` (TIMESTAMP) - Verification timestamp
- `verified_by` (VARCHAR) - Who verified the document
- `rejection_reason` (TEXT) - Reason if document was rejected
- `metadata` (JSONB) - Additional metadata
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

**Indexes:**
- `idx_kyc_user_id` - For user's documents lookup
- `idx_kyc_status` - For filtering by verification status
- `idx_kyc_type` - For filtering by document type

---

### 4. `interview_questions` Table

Stores all interview questions used in the system.

**Columns:**
- `id` (UUID, Primary Key)
- `category` (VARCHAR, NOT NULL) - Question category (e.g., 'technical', 'behavioral', 'situational')
- `subcategory` (VARCHAR) - Subcategory (e.g., 'algorithms', 'system-design')
- `difficulty_level` (VARCHAR) - Difficulty: 'easy', 'medium', 'hard'
- `question_text` (TEXT, NOT NULL) - The actual question
- `expected_answer` (TEXT) - Expected or ideal answer
- `evaluation_criteria` (JSONB) - Criteria for evaluating answers
- `time_limit_seconds` (INTEGER) - Time limit for answering
- `tags` (JSONB) - Tags for categorization
- `is_active` (BOOLEAN, DEFAULT true) - Whether question is active
- `created_by` (VARCHAR) - Who created the question
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

**Indexes:**
- `idx_questions_category` - For filtering by category
- `idx_questions_difficulty` - For filtering by difficulty
- `idx_questions_active` - For filtering active questions

**Example JSONB Structure:**

```json
{
  "evaluation_criteria": {
    "key_points": ["Scalability", "Security", "Performance"],
    "weight": {
      "technical_accuracy": 40,
      "communication": 30,
      "problem_solving": 30
    }
  },
  "tags": ["javascript", "async", "promises", "senior-level"]
}
```

---

### 5. `interview_sessions` Table

Tracks interview sessions and their status.

**Columns:**
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key → users.id)
- `session_name` (VARCHAR) - Name/title of the session
- `session_type` (VARCHAR) - Type: 'practice', 'mock', 'real'
- `status` (VARCHAR, DEFAULT 'scheduled') - Status: 'scheduled', 'in_progress', 'completed', 'cancelled'
- `scheduled_at` (TIMESTAMP) - When the session is scheduled
- `started_at` (TIMESTAMP) - When the session actually started
- `completed_at` (TIMESTAMP) - When the session was completed
- `total_questions` (INTEGER) - Total number of questions in session
- `questions_answered` (INTEGER, DEFAULT 0) - Number of questions answered
- `overall_score` (DECIMAL) - Overall session score (0-100)
- `feedback` (TEXT) - Overall AI feedback for the session
- `recording_url` (VARCHAR) - URL to session recording
- `metadata` (JSONB) - Additional session metadata
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

**Indexes:**
- `idx_sessions_user_id` - For user's sessions lookup
- `idx_sessions_status` - For filtering by status
- `idx_sessions_scheduled` - For chronological sorting

---

### 6. `interview_responses` Table

Stores individual responses to interview questions within sessions.

**Columns:**
- `id` (UUID, Primary Key)
- `session_id` (UUID, Foreign Key → interview_sessions.id)
- `question_id` (UUID, Foreign Key → interview_questions.id)
- `user_id` (UUID, Foreign Key → users.id)
- `response_text` (TEXT) - Transcribed text response
- `response_audio_url` (VARCHAR) - URL to audio recording
- `response_video_url` (VARCHAR) - URL to video recording
- `time_taken_seconds` (INTEGER) - Time taken to answer
- `score` (DECIMAL) - Score for this response (0-100)
- `ai_feedback` (TEXT) - AI-generated feedback
- `strengths` (JSONB) - Identified strengths
- `improvements` (JSONB) - Suggested improvements
- `answered_at` (TIMESTAMP) - When the response was given
- `created_at` (TIMESTAMP)

**Indexes:**
- `idx_responses_session_id` - For session's responses lookup
- `idx_responses_user_id` - For user's responses lookup
- `idx_responses_question_id` - For question statistics

**Example JSONB Structure:**

```json
{
  "strengths": [
    "Clear communication",
    "Good problem-solving approach",
    "Mentioned relevant technologies"
  ],
  "improvements": [
    "Could elaborate more on scalability",
    "Missing error handling discussion",
    "Time management needs improvement"
  ]
}
```

---

## Database Features

### Automatic Timestamp Updates

All tables with `updated_at` columns have automatic triggers that update the timestamp whenever a row is modified.

### Cascading Deletes

- When a user is deleted, all related records in `user_profiles`, `kyc_documents`, `interview_sessions`, and `interview_responses` are automatically deleted.
- When a session is deleted, all related `interview_responses` are deleted.

### UUID Generation

All primary keys use UUID v4 for better security and distributed systems compatibility.

---

## Connection Configuration

Add these to your `.env` file:

```env
SUPABASE_URL=https://vvmwbrpcytffddoluuml.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2bXdicnBjeXRmZmRkb2x1dW1sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxMTU1NDUsImV4cCI6MjA4NTY5MTU0NX0.Z-SDbZglv2yTnwSCp2ACsrWc1Ho3jGnvEp5fje8yATM
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

---

## Usage Example (Node.js)

### Installation

```bash
npm install @supabase/supabase-js
```

### Basic Setup

```javascript
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### Example Operations

#### 1. Create a New User

```javascript
const { data, error } = await supabase
  .from('users')
  .insert([
    {
      email: 'user@example.com',
      full_name: 'John Doe',
      phone: '+91-9876543210'
    }
  ])
  .select();
```

#### 2. Create User Profile

```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .insert([
    {
      user_id: 'user-uuid-here',
      bio: 'Software Engineer with 5 years experience',
      skills: ['JavaScript', 'Python', 'React'],
      linkedin_url: 'https://linkedin.com/in/johndoe'
    }
  ])
  .select();
```

#### 3. Upload KYC Document

```javascript
// First upload the file to Supabase Storage
const { data: fileData, error: uploadError } = await supabase.storage
  .from('kyc-documents')
  .upload(`${userId}/aadhaar.pdf`, file);

// Then save the reference in the database
const { data, error } = await supabase
  .from('kyc_documents')
  .insert([
    {
      user_id: userId,
      document_type: 'aadhaar',
      document_number: '1234-5678-9012',
      document_url: fileData.path,
      verification_status: 'pending'
    }
  ])
  .select();
```

#### 4. Create Interview Session

```javascript
const { data, error } = await supabase
  .from('interview_sessions')
  .insert([
    {
      user_id: 'user-uuid-here',
      session_name: 'Full Stack Developer Interview',
      session_type: 'mock',
      status: 'scheduled',
      scheduled_at: new Date().toISOString(),
      total_questions: 10
    }
  ])
  .select();
```

#### 5. Get User's Interview History

```javascript
const { data, error } = await supabase
  .from('interview_sessions')
  .select(`
    *,
    interview_responses (
      id,
      question_id,
      score,
      ai_feedback
    )
  `)
  .eq('user_id', userId)
  .order('created_at', { ascending: false });
```

#### 6. Get Interview Questions by Category

```javascript
const { data, error } = await supabase
  .from('interview_questions')
  .select('*')
  .eq('category', 'technical')
  .eq('difficulty_level', 'medium')
  .eq('is_active', true)
  .limit(10);
```

---

## Security Considerations

### Row Level Security (RLS)

**Note**: Currently RLS is disabled on all tables. For production, you should enable RLS and create appropriate policies:

```sql
-- Enable RLS on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Users can only read their own data
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (auth.uid() = id);

-- Users can update their own data
CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (auth.uid() = id);
```

### Storage Buckets

Create storage buckets for:
- `kyc-documents` - For KYC document uploads
- `interview-recordings` - For interview audio/video recordings
- `profile-images` - For user profile pictures
- `resumes` - For resume uploads

---

## Next Steps

1. **Enable Supabase Authentication**: Set up email/password or OAuth authentication
2. **Configure Row Level Security**: Implement RLS policies for data protection
3. **Create Storage Buckets**: Set up file storage for documents and recordings
4. **Add Sample Data**: Populate `interview_questions` table with sample questions
5. **Set Up Realtime**: Enable realtime subscriptions for live interview features
6. **Configure Edge Functions**: Create serverless functions for AI processing

---

## Support

For Supabase documentation and support:
- Dashboard: https://supabase.com/dashboard/project/vvmwbrpcytffddoluuml
- Docs: https://supabase.com/docs
- API Reference: https://supabase.com/docs/reference/javascript/introduction
