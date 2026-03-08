-- AI Interview Pro Database Schema

-- Admin users table
CREATE TABLE IF NOT EXISTS admins (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_login DATETIME
);

-- Candidates table
CREATE TABLE IF NOT EXISTS candidates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL,
  resume_url TEXT,
  resume_filename TEXT,
  unique_link TEXT UNIQUE,
  link_expires_at DATETIME,
  status TEXT NOT NULL DEFAULT 'PENDING',
  score INTEGER,
  feedback TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Interviews table
CREATE TABLE IF NOT EXISTS interviews (
  id TEXT PRIMARY KEY,
  candidate_id TEXT NOT NULL,
  started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  ended_at DATETIME,
  duration_seconds INTEGER,
  transcript TEXT,
  ai_feedback TEXT,
  overall_score INTEGER,
  FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
);

-- Questions and Answers table (combined for interview Q&A)
CREATE TABLE IF NOT EXISTS interview_qa (
  id TEXT PRIMARY KEY,
  interview_id TEXT NOT NULL,
  question_text TEXT NOT NULL,
  answer_text TEXT,
  question_timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  answer_timestamp DATETIME,
  question_order INTEGER,
  FOREIGN KEY (interview_id) REFERENCES interviews(id) ON DELETE CASCADE
);

-- KYC Documents table
CREATE TABLE IF NOT EXISTS kyc_documents (
  id TEXT PRIMARY KEY,
  candidate_id TEXT NOT NULL,
  id_card_path TEXT,
  id_card_data TEXT,
  address_proof_path TEXT,
  address_proof_data TEXT,
  validation_status TEXT DEFAULT 'PENDING',
  confidence_score REAL,
  validation_reason TEXT,
  validation_details TEXT,
  validated_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email);
CREATE INDEX IF NOT EXISTS idx_candidates_email ON candidates(email);
CREATE INDEX IF NOT EXISTS idx_candidates_status ON candidates(status);
CREATE INDEX IF NOT EXISTS idx_candidates_link ON candidates(unique_link);
CREATE INDEX IF NOT EXISTS idx_interviews_candidate ON interviews(candidate_id);
CREATE INDEX IF NOT EXISTS idx_interview_qa_interview ON interview_qa(interview_id);
CREATE INDEX IF NOT EXISTS idx_kyc_candidate ON kyc_documents(candidate_id);

-- Default admin will be created on first server start (see database.ts)
