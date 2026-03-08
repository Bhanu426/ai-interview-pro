import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import validator from 'validator';

/**
 * Middleware to handle validation errors
 */
export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array().map(err => ({
        field: err.type === 'field' ? err.path : 'unknown',
        message: err.msg
      }))
    });
  }
  next();
};

/**
 * Validate base64 image data
 */
const isValidBase64Image = (value: string): boolean => {
  if (!value || typeof value !== 'string') return false;
  
  // Check if it matches data URI pattern
  const dataUriPattern = /^data:image\/(jpeg|jpg|png|gif|webp);base64,/;
  if (!dataUriPattern.test(value)) return false;
  
  // Extract base64 part
  const base64Data = value.split(',')[1];
  if (!base64Data) return false;
  
  // Validate base64 format
  if (!validator.isBase64(base64Data)) return false;
  
  // Check reasonable size limits (max 10MB for base64)
  const sizeInBytes = (base64Data.length * 3) / 4;
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (sizeInBytes > maxSize) return false;
  
  return true;
};

/**
 * Sanitize text input to prevent XSS
 */
const sanitizeText = (value: string): string => {
  if (!value || typeof value !== 'string') return '';
  
  // Remove potentially dangerous characters and tags
  return validator.escape(value.trim());
};

/**
 * Validation rules for KYC document submission
 */
export const validateKYCDocuments = [
  body('idCard')
    .exists().withMessage('ID card is required')
    .custom((value) => {
      if (!isValidBase64Image(value)) {
        throw new Error('ID card must be a valid base64 encoded image (JPEG, PNG, GIF, or WebP) under 10MB');
      }
      return true;
    }),
  
  body('addressProof')
    .exists().withMessage('Address proof is required')
    .custom((value) => {
      if (!isValidBase64Image(value)) {
        throw new Error('Address proof must be a valid base64 encoded image (JPEG, PNG, GIF, or WebP) under 10MB');
      }
      return true;
    }),
  
  handleValidationErrors
];

/**
 * Validation rules for candidate information
 */
export const validateCandidateInfo = [
  body('name')
    .exists().withMessage('Name is required')
    .isString().withMessage('Name must be a string')
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters')
    .customSanitizer(sanitizeText),
  
  body('email')
    .exists().withMessage('Email is required')
    .isEmail().withMessage('Must be a valid email address')
    .normalizeEmail()
    .isLength({ max: 255 }).withMessage('Email too long'),
  
  body('role')
    .exists().withMessage('Role is required')
    .isString().withMessage('Role must be a string')
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Role must be between 2 and 100 characters')
    .customSanitizer(sanitizeText),
  
  handleValidationErrors
];

/**
 * Validation for WebSocket query parameters
 */
export const validateWebSocketParams = (candidateName?: string, candidateRole?: string): { valid: boolean; error?: string } => {
  if (!candidateName || typeof candidateName !== 'string') {
    return { valid: false, error: 'Candidate name is required' };
  }
  
  if (!candidateRole || typeof candidateRole !== 'string') {
    return { valid: false, error: 'Candidate role is required' };
  }
  
  // Sanitize and validate length
  const sanitizedName = sanitizeText(candidateName);
  const sanitizedRole = sanitizeText(candidateRole);
  
  if (sanitizedName.length < 2 || sanitizedName.length > 100) {
    return { valid: false, error: 'Candidate name must be between 2 and 100 characters' };
  }
  
  if (sanitizedRole.length < 2 || sanitizedRole.length > 100) {
    return { valid: false, error: 'Candidate role must be between 2 and 100 characters' };
  }
  
  return { valid: true };
};

/**
 * Sanitize candidate data
 */
export const sanitizeCandidateData = (name: string, role: string): { name: string; role: string } => {
  return {
    name: sanitizeText(name),
    role: sanitizeText(role)
  };
};
