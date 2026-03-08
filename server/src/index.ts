import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import authRouter from './routes/auth.js';
import kycRouter from './routes/kyc.js';
import kycDataRouter from './routes/kyc-data.js';
import candidatesRouter from './routes/candidates.js';
import interviewsRouter from './routes/interviews.js';
import { handleGeminiLiveConnection } from './routes/gemini-live.js';
import { initializeDatabase } from './db/database.js';
import { requireAuth } from './middleware/auth.js';
import {
  securityHeaders,
  apiLimiter,
  validateRequestSize,
  validateUrlParams,
  requestTimeout,
  securityLogger
} from './middleware/security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

// Initialize database
initializeDatabase();

const app = express();
const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Security middleware (should be first)
app.use(securityHeaders);
app.use(securityLogger);
app.use(validateUrlParams);
app.use(requestTimeout(60000)); // 60 second timeout for large file uploads

// CORS configuration
app.use(cors({
  origin: [FRONTEND_URL, 'http://localhost:5173', 'http://localhost:5174'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
  exposedHeaders: ['Set-Cookie']
}));

// Body parsing middleware with size limits
app.use(express.json({ limit: '50mb' })); // For base64 images
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());
app.use(validateRequestSize);

// Apply rate limiting to all API routes
app.use('/api', apiLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'AI Interview Pro API is running' });
});

// Serve uploaded files
const uploadsDir = join(__dirname, '../../uploads');
app.use('/uploads', express.static(uploadsDir));

// API Routes
app.use('/api/auth', authRouter); // Public auth routes

// Note: Some candidate routes need to be public (link access), others protected
// We'll handle this in the candidates router itself
app.use('/api/candidates', candidatesRouter);
// Interviews routes are protected with both auth and admin-only checks
app.use('/api/interviews', requireAuth, interviewsRouter);
app.use('/api/kyc', kycRouter); // KYC validation can be public (users submit)
app.use('/api/kyc', kycDataRouter); // KYC data viewing is protected in the router

// Create HTTP server
const server = createServer(app);

// WebSocket server for Gemini Live sessions
const wss = new WebSocketServer({ server, path: '/api/gemini-live' });

wss.on('connection', (ws, req) => {
  console.log('New WebSocket connection for Gemini Live');
  handleGeminiLiveConnection(ws, req);
});

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 WebSocket server ready at ws://localhost:${PORT}/api/gemini-live`);
  console.log(`🔐 API Key is securely stored on backend`);
});
