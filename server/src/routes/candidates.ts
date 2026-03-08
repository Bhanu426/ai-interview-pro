import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { candidateQueries, interviewQueries, qaQueries, generateId } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/role-auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// Create uploads directory if it doesn't exist
const uploadsDir = join(__dirname, '../../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
    }
  }
});

// Get candidate by unique link (PUBLIC - no auth required)
router.get('/link/:token', (req: Request, res: Response) => {
  try {
    const token = req.params.token;
    
    const candidate = candidateQueries.findByLink.get(token);
    
    if (!candidate) {
      return res.status(404).json({ error: 'Invalid or expired link' });
    }

    res.json(candidate);
  } catch (error: any) {
    console.error('Error fetching candidate by link:', error);
    res.status(500).json({ error: error.message });
  }
});

// All routes below require authentication AND admin role
router.use(requireAuth);
router.use(requireAdmin);

// Upload resume and create candidate
router.post('/upload', upload.single('resume'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { name, email, role } = req.body;

    if (!name || !email || !role) {
      // Clean up uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Name, email, and role are required' });
    }

    const candidateId = generateId();
    const resumeUrl = `/uploads/${req.file.filename}`;

    candidateQueries.create.run(
      candidateId,
      name,
      email,
      role,
      resumeUrl,
      req.file.originalname,
      'PENDING'
    );

    const candidate = candidateQueries.findById.get(candidateId);

    res.json({
      success: true,
      candidate: candidate
    });
  } catch (error: any) {
    console.error('Error uploading resume:', error);
    res.status(500).json({ error: error.message });
  }
});

// Upload multiple resumes
router.post('/upload-multiple', upload.array('resumes', 10), (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const candidates = files.map(file => {
      const candidateId = generateId();
      const resumeUrl = `/uploads/${file.filename}`;
      
      // Extract name from filename (remove extension)
      const nameFromFile = path.basename(file.originalname, path.extname(file.originalname));
      const name = nameFromFile.replace(/[_-]/g, ' ');
      const email = `${nameFromFile.toLowerCase().replace(/\s+/g, '.')}@example.com`;

      candidateQueries.create.run(
        candidateId,
        name,
        email,
        'Software Engineer', // Default role
        resumeUrl,
        file.originalname,
        'PENDING'
      );

      return candidateQueries.findById.get(candidateId);
    });

    res.json({
      success: true,
      candidates: candidates,
      count: candidates.length
    });
  } catch (error: any) {
    console.error('Error uploading resumes:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all candidates
router.get('/', (req: Request, res: Response) => {
  try {
    const candidates = candidateQueries.findAll.all();
    res.json(candidates);
  } catch (error: any) {
    console.error('Error fetching candidates:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get candidate by ID
router.get('/:id', (req: Request, res: Response) => {
  try {
    const candidate = candidateQueries.findById.get(req.params.id);
    
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    res.json(candidate);
  } catch (error: any) {
    console.error('Error fetching candidate:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update candidate
router.put('/:id', (req: Request, res: Response) => {
  try {
    const { name, email, role, status, score, feedback } = req.body;
    const candidateId = req.params.id;

    // Check if candidate exists
    const existing = candidateQueries.findById.get(candidateId);
    if (!existing) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    candidateQueries.update.run(name, email, role, status, score, feedback, candidateId);

    const updated = candidateQueries.findById.get(candidateId);
    res.json(updated);
  } catch (error: any) {
    console.error('Error updating candidate:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update candidate status
router.patch('/:id/status', (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const candidateId = req.params.id;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    candidateQueries.updateStatus.run(status, candidateId);

    const updated = candidateQueries.findById.get(candidateId);
    res.json(updated);
  } catch (error: any) {
    console.error('Error updating candidate status:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete candidate
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const candidateId = req.params.id;
    
    // Check if candidate exists
    const candidate: any = candidateQueries.findById.get(candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    // Delete resume file if exists
    if (candidate.resume_url) {
      const filePath = join(__dirname, '../../../', candidate.resume_url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    candidateQueries.delete.run(candidateId);

    res.json({ success: true, message: 'Candidate deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting candidate:', error);
    res.status(500).json({ error: error.message });
  }
});

// Generate unique interview link for candidate
router.post('/:id/generate-link', (req: Request, res: Response) => {
  try {
    const candidateId = req.params.id;
    
    // Check if candidate exists
    const candidate = candidateQueries.findById.get(candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    // Generate unique link token
    const linkToken = generateId() + '-' + Date.now();
    
    candidateQueries.generateLink.run(linkToken, candidateId);

    const updated: any = candidateQueries.findById.get(candidateId);
    
    // Generate full URL
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const interviewUrl = `${frontendUrl}/interview/${linkToken}`;

    res.json({
      success: true,
      candidate: updated,
      interviewUrl: interviewUrl,
      linkToken: linkToken
    });
  } catch (error: any) {
    console.error('Error generating link:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
