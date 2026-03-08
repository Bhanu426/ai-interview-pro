import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { Request, Response, NextFunction } from 'express';

/**
 * Rate limiting for API endpoints
 * Prevents brute force attacks and API abuse
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

/**
 * Stricter rate limiting for resource-intensive endpoints (KYC validation)
 */
export const kycLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 KYC validations per hour
  message: {
    error: 'Too many KYC validation requests. Please try again later.',
    retryAfter: '1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false, // Count all requests
});

/**
 * Rate limiting for interview sessions
 */
export const interviewLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 interview sessions per hour
  message: {
    error: 'Too many interview session requests. Please try again later.',
    retryAfter: '1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Security headers using Helmet
 * Protects against common web vulnerabilities
 */
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", 'https://generativelanguage.googleapis.com'],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false, // Required for some APIs
  crossOriginResourcePolicy: { policy: 'cross-origin' },
});

/**
 * Request size validation middleware
 */
export const validateRequestSize = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const contentLength = req.headers['content-length'];
  
  if (contentLength) {
    const sizeInMB = parseInt(contentLength) / (1024 * 1024);
    const maxSizeMB = 50; // 50MB max request size
    
    if (sizeInMB > maxSizeMB) {
      return res.status(413).json({
        error: 'Request too large',
        message: `Request size (${sizeInMB.toFixed(2)}MB) exceeds maximum allowed size of ${maxSizeMB}MB`
      });
    }
  }
  
  next();
};

/**
 * Request timeout middleware
 */
export const requestTimeout = (timeoutMs: number = 30000) => {
  return (req: Request, res: Response, next: NextFunction) => {
    req.setTimeout(timeoutMs, () => {
      res.status(408).json({
        error: 'Request timeout',
        message: 'Request took too long to process'
      });
    });
    next();
  };
};

/**
 * Prevent common attack patterns in URLs
 */
export const validateUrlParams = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const url = req.url;
  
  // Check for path traversal attempts
  if (url.includes('..') || url.includes('//')) {
    return res.status(400).json({
      error: 'Invalid request',
      message: 'Suspicious URL pattern detected'
    });
  }
  
  // Check for SQL injection patterns in query params
  const queryString = JSON.stringify(req.query).toLowerCase();
  const sqlPatterns = [
    'union select',
    'drop table',
    'drop database',
    'insert into',
    'delete from',
    'update set',
    '--',
    ';--',
    '/*',
    '*/',
    'xp_',
    'sp_'
  ];
  
  for (const pattern of sqlPatterns) {
    if (queryString.includes(pattern)) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Suspicious query pattern detected'
      });
    }
  }
  
  next();
};

/**
 * Log suspicious activity
 */
export const securityLogger = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log high-risk endpoints
  if (req.path.includes('kyc') || req.path.includes('gemini')) {
    console.log(`[Security] ${new Date().toISOString()} - ${req.method} ${req.path} from ${req.ip}`);
  }
  
  next();
};
