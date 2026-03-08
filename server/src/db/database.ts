import BetterSqlite3 from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create database directory if it doesn't exist
const dbDir = join(__dirname, '../../data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = join(dbDir, 'ai-interview-pro.db');

// Initialize database
export const db = new BetterSqlite3(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize schema first
const schemaPath = join(__dirname, 'schema.sql');
if (fs.existsSync(schemaPath)) {
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schema);
  console.log('✅ Database schema created');
  
  // Create default admin if none exists
  createDefaultAdminIfNeeded();
}

async function createDefaultAdminIfNeeded() {
  try {
    const bcrypt = await import('bcryptjs');
    const existingAdmin = db.prepare('SELECT id FROM admins LIMIT 1').get();
    
    if (!existingAdmin) {
      // Create default admin user
      const adminPasswordHash = await bcrypt.hash('admin123', 10);
      db.prepare(`
        INSERT INTO admins (id, email, password_hash, name, role)
        VALUES (?, ?, ?, ?, ?)
      `).run('admin-001', 'admin@example.com', adminPasswordHash, 'Admin User', 'admin');
      
      // Create default regular user
      const userPasswordHash = await bcrypt.hash('user123', 10);
      db.prepare(`
        INSERT INTO admins (id, email, password_hash, name, role)
        VALUES (?, ?, ?, ?, ?)
      `).run('user-001', 'user@example.com', userPasswordHash, 'Regular User', 'user');
      
      console.log('✅ Default users created:');
      console.log('   Admin - email: admin@example.com, password: admin123');
      console.log('   User  - email: user@example.com, password: user123');
    }
  } catch (error) {
    console.error('Error creating default users:', error);
  }
}

// Initialize schema function (for manual calls)
export function initializeDatabase() {
  const schemaPath = join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  
  // Execute schema
  db.exec(schema);
  
  console.log('✅ Database initialized successfully');
}

// Helper function to generate UUID
export function generateId(): string {
  return crypto.randomUUID();
}

// Admin queries
export const adminQueries = {
  findByEmail: db.prepare(`
    SELECT * FROM admins WHERE email = ?
  `),
  
  findById: db.prepare(`
    SELECT * FROM admins WHERE id = ?
  `),
  
  updateLastLogin: db.prepare(`
    UPDATE admins SET last_login = CURRENT_TIMESTAMP WHERE id = ?
  `),
  
  create: db.prepare(`
    INSERT INTO admins (id, email, password_hash, name, role)
    VALUES (?, ?, ?, ?, ?)
  `)
};

// Candidate queries
export const candidateQueries = {
  create: db.prepare(`
    INSERT INTO candidates (id, name, email, role, resume_url, resume_filename, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `),
  
  findAll: db.prepare(`
    SELECT * FROM candidates ORDER BY created_at DESC
  `),
  
  findById: db.prepare(`
    SELECT * FROM candidates WHERE id = ?
  `),
  
  findByLink: db.prepare(`
    SELECT * FROM candidates WHERE unique_link = ? AND (link_expires_at IS NULL OR link_expires_at > datetime('now'))
  `),
  
  update: db.prepare(`
    UPDATE candidates 
    SET name = ?, email = ?, role = ?, status = ?, score = ?, feedback = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `),
  
  updateStatus: db.prepare(`
    UPDATE candidates 
    SET status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `),
  
  generateLink: db.prepare(`
    UPDATE candidates 
    SET unique_link = ?, link_expires_at = datetime('now', '+7 days'), updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `),
  
  delete: db.prepare(`
    DELETE FROM candidates WHERE id = ?
  `)
};

// Interview queries
export const interviewQueries = {
  create: db.prepare(`
    INSERT INTO interviews (id, candidate_id, started_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
  `),
  
  findAll: db.prepare(`
    SELECT i.*, c.name as candidate_name, c.email as candidate_email, c.role as candidate_role
    FROM interviews i
    JOIN candidates c ON i.candidate_id = c.id
    ORDER BY i.started_at DESC
  `),
  
  findById: db.prepare(`
    SELECT i.*, c.name as candidate_name, c.email as candidate_email, c.role as candidate_role
    FROM interviews i
    JOIN candidates c ON i.candidate_id = c.id
    WHERE i.id = ?
  `),
  
  findByCandidateId: db.prepare(`
    SELECT * FROM interviews WHERE candidate_id = ? ORDER BY started_at DESC
  `),
  
  complete: db.prepare(`
    UPDATE interviews 
    SET ended_at = CURRENT_TIMESTAMP, 
        duration_seconds = ?,
        transcript = ?,
        ai_feedback = ?,
        overall_score = ?
    WHERE id = ?
  `),
  
  updateFeedback: db.prepare(`
    UPDATE interviews 
    SET ai_feedback = ?, overall_score = ?
    WHERE id = ?
  `)
};

// Interview Q&A queries
export const qaQueries = {
  create: db.prepare(`
    INSERT INTO interview_qa (id, interview_id, question_text, question_order)
    VALUES (?, ?, ?, ?)
  `),
  
  updateAnswer: db.prepare(`
    UPDATE interview_qa 
    SET answer_text = ?, answer_timestamp = CURRENT_TIMESTAMP
    WHERE id = ?
  `),
  
  findByInterviewId: db.prepare(`
    SELECT * FROM interview_qa 
    WHERE interview_id = ? 
    ORDER BY question_order ASC
  `),
  
  findById: db.prepare(`
    SELECT * FROM interview_qa WHERE id = ?
  `)
};

// KYC queries
export const kycQueries = {
  create: db.prepare(`
    INSERT INTO kyc_documents (id, candidate_id, id_card_path, address_proof_path)
    VALUES (?, ?, ?, ?)
  `),
  
  update: db.prepare(`
    UPDATE kyc_documents 
    SET validation_status = ?, confidence_score = ?, validation_reason = ?, validated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `),
  
  findByCandidateId: db.prepare(`
    SELECT * FROM kyc_documents WHERE candidate_id = ? ORDER BY created_at DESC LIMIT 1
  `)
};

export default db;
