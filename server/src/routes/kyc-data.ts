import express, { Request, Response } from 'express';
import { kycQueries, generateId } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Get KYC documents by candidate ID (Protected - admin only)
router.get('/candidate/:candidateId', requireAuth, (req: Request, res: Response) => {
  try {
    const candidateId = req.params.candidateId;
    
    const kyc = kycQueries.findByCandidateId.get(candidateId);
    
    if (!kyc) {
      return res.status(404).json({ error: 'KYC documents not found' });
    }

    res.json(kyc);
  } catch (error: any) {
    console.error('Error fetching KYC:', error);
    res.status(500).json({ error: error.message });
  }
});

// Save KYC documents
router.post('/submit', (req: Request, res: Response) => {
  try {
    const { candidateId, idCard, addressProof } = req.body;

    if (!candidateId || !idCard || !addressProof) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const kycId = generateId();
    
    kycQueries.create.run(
      kycId,
      candidateId,
      null, // id_card_path
      idCard, // id_card_data (base64)
      null, // address_proof_path
      addressProof // address_proof_data (base64)
    );

    const kyc = kycQueries.findByCandidateId.get(candidateId);
    
    res.json({
      success: true,
      kyc: kyc
    });
  } catch (error: any) {
    console.error('Error saving KYC:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
