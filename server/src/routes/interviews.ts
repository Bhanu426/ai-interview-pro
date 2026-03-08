import express, { Request, Response } from 'express';
import { interviewQueries, qaQueries, candidateQueries, generateId } from '../db/database.js';
import { requireAdmin } from '../middleware/role-auth.js';

const router = express.Router();

// Get all interviews (Admin only)
router.get('/', requireAdmin, (req: Request, res: Response) => {
  try {
    const interviews = interviewQueries.findAll.all();
    res.json(interviews);
  } catch (error: any) {
    console.error('Error fetching interviews:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get interview by ID with questions and answers (Admin only)
router.get('/:id', requireAdmin, (req: Request, res: Response) => {
  try {
    const interview = interviewQueries.findById.get(req.params.id);
    
    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    // Get all questions and answers for this interview
    const qa = qaQueries.findByInterviewId.all(req.params.id);

    res.json({
      ...interview,
      questions: qa
    });
  } catch (error: any) {
    console.error('Error fetching interview:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get interviews by candidate ID (Admin only)
router.get('/candidate/:candidateId', requireAdmin, (req: Request, res: Response) => {
  try {
    const interviews = interviewQueries.findByCandidateId.all(req.params.candidateId);
    res.json(interviews);
  } catch (error: any) {
    console.error('Error fetching candidate interviews:', error);
    res.status(500).json({ error: error.message });
  }
});

// Start a new interview
router.post('/start', (req: Request, res: Response) => {
  try {
    const { candidateId } = req.body;

    if (!candidateId) {
      return res.status(400).json({ error: 'Candidate ID is required' });
    }

    // Check if candidate exists
    const candidate = candidateQueries.findById.get(candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const interviewId = generateId();
    
    interviewQueries.create.run(interviewId, candidateId);

    // Update candidate status
    candidateQueries.updateStatus.run('IN_PROGRESS', candidateId);

    const interview = interviewQueries.findById.get(interviewId);
    res.json(interview);
  } catch (error: any) {
    console.error('Error starting interview:', error);
    res.status(500).json({ error: error.message });
  }
});

// Add question to interview
router.post('/:id/questions', (req: Request, res: Response) => {
  try {
    const { questionText, questionOrder } = req.body;
    const interviewId = req.params.id;

    if (!questionText) {
      return res.status(400).json({ error: 'Question text is required' });
    }

    // Check if interview exists
    const interview = interviewQueries.findById.get(interviewId);
    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const qaId = generateId();
    
    qaQueries.create.run(qaId, interviewId, questionText, questionOrder || 0);

    const qa = qaQueries.findById.get(qaId);
    res.json(qa);
  } catch (error: any) {
    console.error('Error adding question:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update answer for a question
router.patch('/questions/:qaId/answer', (req: Request, res: Response) => {
  try {
    const { answerText } = req.body;
    const qaId = req.params.qaId;

    if (!answerText) {
      return res.status(400).json({ error: 'Answer text is required' });
    }

    qaQueries.updateAnswer.run(answerText, qaId);

    const qa = qaQueries.findById.get(qaId);
    res.json(qa);
  } catch (error: any) {
    console.error('Error updating answer:', error);
    res.status(500).json({ error: error.message });
  }
});

// Complete interview
router.post('/:id/complete', (req: Request, res: Response) => {
  try {
    const { durationSeconds, transcript, aiFeedback, overallScore } = req.body;
    const interviewId = req.params.id;

    // Check if interview exists
    const interview: any = interviewQueries.findById.get(interviewId);
    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    interviewQueries.complete.run(
      durationSeconds || 0,
      transcript || '',
      aiFeedback || '',
      overallScore || null,
      interviewId
    );

    // Update candidate status and score
    if (overallScore !== undefined) {
      candidateQueries.update.run(
        interview.candidate_name,
        interview.candidate_email,
        interview.candidate_role,
        'COMPLETED',
        overallScore,
        aiFeedback || '',
        interview.candidate_id
      );
    } else {
      candidateQueries.updateStatus.run('COMPLETED', interview.candidate_id);
    }

    const updated = interviewQueries.findById.get(interviewId);
    res.json(updated);
  } catch (error: any) {
    console.error('Error completing interview:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update interview feedback
router.patch('/:id/feedback', (req: Request, res: Response) => {
  try {
    const { aiFeedback, overallScore } = req.body;
    const interviewId = req.params.id;

    interviewQueries.updateFeedback.run(aiFeedback, overallScore, interviewId);

    const interview = interviewQueries.findById.get(interviewId);
    res.json(interview);
  } catch (error: any) {
    console.error('Error updating feedback:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
