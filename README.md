# AI Interview Pro

An intelligent AI-powered interview platform with role-based access control, real-time audio interviews, and comprehensive admin monitoring.

> 🚀 **Ready to Deploy?** Start here: [`START_HERE.md`](./START_HERE.md) | [`QUICK_START_PRODUCTION.md`](./QUICK_START_PRODUCTION.md)

## Features

### 🎤 Audio-Only Interviews
- Real-time AI interviewer powered by Google Gemini
- Voice-based Q&A sessions
- Automatic transcription and recording
- No video complexity - just audio communication

### 👥 Role-Based Access Control
- **Admin**: Full dashboard with candidate management and interview monitoring
- **User**: Limited portal with interview link access
- **Candidate**: Direct interview access via unique links (no login required)

### 📊 Admin Monitoring
- View all interviews across candidates
- Monitor AI-user conversations in real-time
- Chat-like interface for conversation review
- Access interview scores and AI feedback
- Track interview progress and metrics

### 🔒 Security Features
- JWT-based authentication
- Role-based authorization
- Secure HTTP-only cookies
- Rate limiting and security headers
- Input validation and sanitization
- CORS protection

### 📄 Document Management
- Resume upload and parsing
- KYC document submission
- AI-powered document validation
- Secure file storage

---

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Google Gemini API key

### Installation

1. **Clone the repository**:
```bash
git clone <repository-url>
cd ai-interview-pro
```

2. **Install dependencies**:
```bash
# Frontend
npm install

# Backend
cd server
npm install
```

3. **Configure environment**:
```bash
# Backend
cd server
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

4. **Start development servers**:
```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
npm run dev
```

5. **Access application**:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

---

## Default Credentials

### Admin Account:
```
Email: admin@example.com
Password: admin123
```

### User Account:
```
Email: user@example.com
Password: user123
```

**⚠️ IMPORTANT**: Change these credentials in production!

---

## Project Structure

```
ai-interview-pro/
├── server/                      # Backend application
│   ├── src/
│   │   ├── routes/             # API endpoints
│   │   ├── middleware/         # Auth & security
│   │   ├── db/                 # Database & schema
│   │   └── index.ts            # Main server file
│   ├── dist/                   # Compiled JavaScript
│   ├── data/                   # SQLite database
│   ├── uploads/                # Uploaded files
│   └── package.json
├── components/                 # React components
│   ├── AdminDashboard.tsx     # Admin interface
│   ├── AdminLogin.tsx         # Login page
│   ├── InterviewRoom.tsx      # Audio interview
│   ├── UserDashboard.tsx      # Candidate welcome
│   └── KYCForm.tsx            # Document upload
├── App.tsx                    # Main application
├── vite.config.ts            # Vite configuration
└── package.json              # Frontend dependencies
```

---

## API Documentation

### Authentication Endpoints

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}

Response:
{
  "success": true,
  "user": {
    "id": "admin-001",
    "email": "admin@example.com",
    "name": "Admin User",
    "role": "admin"
  },
  "token": "eyJhbGc..."
}
```

#### Logout
```http
POST /api/auth/logout
```

#### Verify Token
```http
GET /api/auth/verify
Authorization: Bearer <token>
```

### Candidate Endpoints (Admin Only)

#### Get All Candidates
```http
GET /api/candidates
Authorization: Bearer <token>
```

#### Upload Resumes
```http
POST /api/candidates/upload-multiple
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

#### Generate Interview Link
```http
POST /api/candidates/:id/generate-link
Authorization: Bearer <token>

Response:
{
  "success": true,
  "interviewUrl": "http://localhost:5173/interview/token",
  "linkToken": "unique-token"
}
```

### Interview Endpoints (Admin Only)

#### Get All Interviews
```http
GET /api/interviews
Authorization: Bearer <token>
```

#### Get Interview Details
```http
GET /api/interviews/:id
Authorization: Bearer <token>

Response:
{
  "id": "interview-id",
  "candidate_name": "John Doe",
  "started_at": "2026-03-08T10:00:00Z",
  "questions": [
    {
      "id": "qa-1",
      "question_text": "Tell me about yourself",
      "answer_text": "I am a software engineer...",
      "question_timestamp": "2026-03-08T10:01:00Z",
      "answer_timestamp": "2026-03-08T10:01:30Z"
    }
  ]
}
```

---

## Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: SQLite (better-sqlite3)
- **AI**: Google Gemini 2.5 Flash
- **WebSocket**: ws library
- **Authentication**: JWT + bcrypt
- **Security**: Helmet, CORS, rate limiting

### Frontend
- **Framework**: React 19
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State**: React Hooks
- **Audio**: Web Audio API
- **WebSocket**: Native WebSocket

---

## Development

### Backend Development:
```bash
cd server
npm run dev        # Start with hot reload
npm run build      # Compile TypeScript
npm run start      # Run production build
```

### Frontend Development:
```bash
npm run dev        # Start dev server
npm run build      # Build for production
npm run preview    # Preview production build
```

### Generate JWT Secret:
```bash
cd server
npm run generate-secret
```

---

## Deployment

See [`DEPLOYMENT_GUIDE.md`](./DEPLOYMENT_GUIDE.md) for comprehensive deployment instructions.

### Quick Deploy with Docker:
```bash
# 1. Configure environment
cp .env.example .env
cp server/.env.example server/.env
# Edit both .env files with production values

# 2. Start containers
docker-compose up -d

# 3. Check status
docker-compose logs -f
```

### Deploy to VPS:
```bash
# 1. Build locally
npm run build
cd server && npm run build

# 2. Upload to server
scp -r dist user@server:/var/www/frontend
scp -r server/dist user@server:/var/www/backend

# 3. Start with PM2
pm2 start ecosystem.config.js
```

---

## Environment Variables

### Required Variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Google Gemini API key | `AIza...` |
| `JWT_SECRET` | Secret for JWT signing | `64char...` |
| `PORT` | Backend server port | `3001` |
| `FRONTEND_URL` | Frontend domain | `https://app.com` |
| `VITE_API_URL` | Backend API URL | `https://api.app.com/api` |
| `VITE_WS_URL` | WebSocket URL | `wss://api.app.com` |

See [`.env.example`](./.env.example) and [`server/.env.example`](./server/.env.example) for complete list.

---

## User Roles

### Admin
- Manage candidates
- Upload resumes
- Generate interview links
- Monitor all interviews
- View AI-user conversations
- Access KYC documents
- Full system access

### User
- View user portal
- Access interviews via unique links
- Limited system access

### Candidate (via unique link)
- Start interview directly
- Audio conversation with AI
- Upload KYC documents
- No login required

---

## Documentation

- [`DEPLOYMENT_GUIDE.md`](./DEPLOYMENT_GUIDE.md) - Complete deployment instructions
- [`PRODUCTION_CHECKLIST.md`](./PRODUCTION_CHECKLIST.md) - Pre-deployment checklist
- [`server/DUMMY_CREDENTIALS.md`](./server/DUMMY_CREDENTIALS.md) - Default credentials
- [`TROUBLESHOOTING.md`](./TROUBLESHOOTING.md) - Common issues and solutions
- [`ADMIN_MONITORING_GUIDE.md`](./ADMIN_MONITORING_GUIDE.md) - Admin features guide
- [`ROLE_BASED_ROUTING.md`](./ROLE_BASED_ROUTING.md) - Role system explanation
- [`AUDIO_ONLY_SIMPLIFICATION.md`](./AUDIO_ONLY_SIMPLIFICATION.md) - Audio interview details

---

## Features Overview

### For Administrators:
1. **Dashboard**: Tabbed interface for candidates and interviews
2. **Resume Processing**: Bulk upload and automatic parsing
3. **Link Generation**: Create unique interview links per candidate
4. **Live Monitoring**: View ongoing and completed interviews
5. **Conversation Review**: Chat-like interface to review AI-user dialogue
6. **KYC Verification**: View and validate identity documents
7. **Reporting**: Access scores, feedback, and metrics

### For Candidates:
1. **Easy Access**: Click unique link (no registration)
2. **Audio Interview**: Speak naturally with AI interviewer
3. **Real-time Feedback**: Instant AI responses
4. **Simple Setup**: Just microphone, no camera needed
5. **KYC Upload**: Submit identity documents
6. **Status Tracking**: Know where you are in the process

---

## Performance

### Optimizations:
- Audio-only mode (no video overhead)
- Efficient WebSocket communication
- Minimal bandwidth usage
- Fast SQLite database
- Static asset caching
- Gzip compression

### Scalability:
- Horizontal scaling ready
- Stateless backend design
- Can migrate to PostgreSQL
- Docker deployment ready
- Load balancer compatible

---

## Security

### Authentication:
- JWT tokens with 7-day expiration
- Bcrypt password hashing (10 rounds)
- HTTP-only cookies
- Secure session management

### Authorization:
- Role-based access control
- Route-level protection
- Middleware guards
- Admin-only endpoints

### Protection:
- Helmet security headers
- CORS restrictions
- Rate limiting (100 req/15min)
- Input validation
- File type restrictions
- SQL injection prevention

---

## Browser Support

### Recommended:
- Chrome 90+
- Firefox 88+
- Edge 90+
- Safari 14+

### Requirements:
- WebSocket support
- Web Audio API
- ES6+ JavaScript
- LocalStorage

---

## System Requirements

### Development:
- Node.js 18+
- 2GB RAM minimum
- 1GB free disk space

### Production:
- Node.js 18+
- 4GB RAM recommended
- 10GB disk space (for database & uploads)
- SSL certificate
- Domain name

---

## License

Proprietary - All rights reserved

---

## Support

For issues, questions, or contributions:
- Check documentation files
- Review troubleshooting guide
- Test with provided credentials

---

## Version

**Version**: 1.0.0  
**Last Updated**: March 8, 2026  
**Status**: Production Ready ✅

---

## Quick Links

- [Deployment Guide](./DEPLOYMENT_GUIDE.md)
- [Production Checklist](./PRODUCTION_CHECKLIST.md)
- [Troubleshooting](./TROUBLESHOOTING.md)
- [Admin Guide](./ADMIN_MONITORING_GUIDE.md)

---

**Built with ❤️ using React, Node.js, and Google Gemini AI**
