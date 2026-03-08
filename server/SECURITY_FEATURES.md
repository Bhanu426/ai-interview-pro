# 🔒 Security Features Overview

## Quick Reference

Your backend API now includes comprehensive security measures to prevent attacks and protect user data.

---

## 🛡️ Protection Against Common Attacks

### ✅ Cross-Site Scripting (XSS)
- All text inputs are sanitized using HTML entity escaping
- Content Security Policy (CSP) headers block malicious scripts
- Input validation prevents script injection

### ✅ SQL Injection
- Pattern detection blocks SQL keywords in URLs
- Query parameter validation
- No direct database queries (using ORMs/prepared statements where applicable)

### ✅ Path Traversal
- URL validation blocks `../` and `//` patterns
- File access restricted to designated directories
- Input sanitization on all file paths

### ✅ Brute Force Attacks
- Rate limiting: 100 requests per 15 minutes (general)
- Rate limiting: 10 requests per hour (KYC endpoint)
- Rate limiting: 5 requests per hour (interview sessions)

### ✅ DDoS Protection
- Request size limits (50MB max)
- Request timeouts (60 seconds)
- Rate limiting across all endpoints

### ✅ File Upload Attacks
- Base64 image validation
- MIME type verification
- File size limits (10MB per image)
- Format restrictions (JPEG, PNG, GIF, WebP only)

### ✅ CSRF Attacks
- CORS configured to allow only trusted origins
- Credential handling restricted
- Method and header whitelisting

### ✅ Clickjacking
- X-Frame-Options: DENY header
- Frame ancestors CSP directive

---

## 📋 Security Middleware

### 1. Helmet (Security Headers)
```typescript
import { securityHeaders } from './middleware/security.js';
app.use(securityHeaders);
```
**Provides**: 12+ security headers including CSP, HSTS, X-Frame-Options

### 2. Rate Limiting
```typescript
import { apiLimiter, kycLimiter } from './middleware/security.js';
app.use('/api', apiLimiter);        // General API limits
app.use('/api/kyc', kycLimiter);    // Stricter KYC limits
```

### 3. Input Validation
```typescript
import { validateKYCDocuments } from './middleware/validation.js';
router.post('/validate', validateKYCDocuments, handler);
```

### 4. Request Size & Timeout
```typescript
import { validateRequestSize, requestTimeout } from './middleware/security.js';
app.use(requestTimeout(60000));
app.use(validateRequestSize);
```

### 5. Attack Pattern Detection
```typescript
import { validateUrlParams } from './middleware/security.js';
app.use(validateUrlParams);
```

---

## 🔧 Configuration

### Environment Variables
```env
# API Security
GEMINI_API_KEY=your_key_here        # Kept secret on backend
NODE_ENV=production                  # Enables production security

# CORS
FRONTEND_URL=https://your-app.com   # Restrict to your domain

# Server
PORT=3001
```

### Rate Limit Configuration
Edit `server/src/middleware/security.ts`:
```typescript
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // Time window
  max: 100,                   // Max requests
  // ... more options
});
```

### Request Size Limits
Edit `server/src/index.ts`:
```typescript
app.use(express.json({ limit: '50mb' }));
```

---

## 📊 Validation Rules

### KYC Documents
- **Required**: idCard, addressProof
- **Format**: Base64 encoded images
- **MIME Types**: image/jpeg, image/png, image/gif, image/webp
- **Size Limit**: 10MB per image
- **Validation**: Data URI pattern, base64 encoding

### Text Inputs (Names, Roles)
- **Min Length**: 2 characters
- **Max Length**: 100 characters
- **Sanitization**: HTML entity escaping
- **Validation**: String type, no special characters

### Emails
- **Format**: Valid email address
- **Normalization**: Lowercase, trimmed
- **Max Length**: 255 characters

---

## 🔍 Security Logging

### What's Logged
- High-risk endpoint access (/api/kyc/*, /api/gemini-live)
- Timestamp of each request
- HTTP method and path
- Client IP address

### Log Format
```
[Security] 2026-02-03T12:00:00.000Z - POST /api/kyc/validate from 192.168.1.1
```

### Viewing Logs
Check server console output for security events.

---

## 🧪 Testing Security Features

### Test Rate Limiting
```bash
# Make 101 requests in 15 minutes to hit rate limit
for i in {1..101}; do
  curl http://localhost:3001/health
done
# Request 101 should return 429 (Too Many Requests)
```

### Test Input Validation
```bash
# Test with invalid data
curl -X POST http://localhost:3001/api/kyc/validate \
  -H "Content-Type: application/json" \
  -d '{"test": "invalid"}'
# Should return 400 with validation errors
```

### Test SQL Injection Prevention
```bash
curl "http://localhost:3001/api/test?query='; DROP TABLE users--"
# Should return 400 (Blocked)
```

### Test Path Traversal Prevention
```bash
curl "http://localhost:3001/../../../etc/passwd"
# Should return 400 or 404 (Blocked)
```

---

## 🚨 Security Incidents

### If You Suspect an Attack

1. **Check Rate Limits**: Look for 429 responses in logs
2. **Review Security Logs**: Check for suspicious patterns
3. **Monitor API Usage**: Watch for unusual traffic
4. **Update Dependencies**: Run `npm audit` and fix vulnerabilities
5. **Rotate API Keys**: Change GEMINI_API_KEY if compromised

### Security Checklist
- [ ] Review logs weekly
- [ ] Run `npm audit` monthly
- [ ] Update dependencies quarterly
- [ ] Rotate API keys annually
- [ ] Test security features after updates

---

## 📚 Additional Resources

### OWASP Top 10
https://owasp.org/www-project-top-ten/

### Express Security Best Practices
https://expressjs.com/en/advanced/best-practice-security.html

### Helmet Documentation
https://helmetjs.github.io/

### Express Rate Limit
https://express-rate-limit.mintlify.app/

---

## 🎯 Quick Security Audit

Run this checklist:

- ✅ API key not in frontend code
- ✅ `.env` files in `.gitignore`
- ✅ Rate limiting enabled
- ✅ Helmet headers configured
- ✅ Input validation on all endpoints
- ✅ CORS restricted to trusted origins
- ✅ Request size limits enforced
- ✅ Timeouts configured
- ✅ Error messages don't leak sensitive info
- ✅ Security logging enabled

**If all checked: Your API is secure! ✅**

---

*Last Updated: 2026-02-03*  
*Security Version: 1.0.0*
