import express, { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { validateKYCDocuments } from '../middleware/validation.js';
import { kycLimiter } from '../middleware/security.js';

const router = express.Router();

interface KYCValidationRequest {
  idCard: string;
  addressProof: string;
}

interface KYCValidationResponse {
  valid: boolean;
  confidence: number;
  reason: string;
  details: {
    idLooksValid: boolean;
    addressLooksValid: boolean;
  };
}

router.post('/validate', kycLimiter, validateKYCDocuments, async (req: Request, res: Response) => {
  try {
    const { idCard, addressProof } = req.body as KYCValidationRequest;

    if (!idCard || !addressProof) {
      return res.status(400).json({ 
        error: 'Missing required fields: idCard and addressProof' 
      });
    }

    // Validate API key
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('GEMINI_API_KEY not configured');
      return res.status(500).json({ 
        error: 'Server configuration error. Please contact support.' 
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    // Prepare parts for the model
    const idPart = {
      inlineData: {
        data: idCard.split(',')[1],
        mimeType: idCard.split(';')[0].split(':')[1]
      }
    };
    const addressPart = {
      inlineData: {
        data: addressProof.split(',')[1],
        mimeType: addressProof.split(';')[0].split(':')[1]
      }
    };

    const prompt = `You are a KYC document verification bot. 
    I have provided two images:
    1. An ID Card (Passport, Driver's License, or National ID)
    2. A Proof of Address (Utility bill, bank statement, etc.)
    
    Please verify if these look like valid, legitimate documents. 
    Return your response in strictly JSON format:
    {
      "valid": boolean,
      "confidence": number (0-1),
      "reason": "Short explanation of your finding",
      "details": {
        "idLooksValid": boolean,
        "addressLooksValid": boolean
      }
    }`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [{ parts: [idPart, addressPart, { text: prompt }] }],
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('Empty response from AI');
    }

    const result: KYCValidationResponse = JSON.parse(text);
    
    return res.json(result);
  } catch (error: any) {
    console.error('KYC Validation Error:', error);
    
    // Handle rate limiting or API errors
    if (error.message?.includes('quota') || error.message?.includes('rate limit')) {
      return res.status(429).json({ 
        error: 'Service is currently busy. Please try again in a moment.' 
      });
    }
    
    return res.status(500).json({ 
      error: 'Failed to validate documents. Please try again.' 
    });
  }
});

export default router;
