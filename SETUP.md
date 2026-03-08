# Quick Setup Guide

## Prerequisites
- Node.js v18+
- Google Gemini API Key

## Setup Steps

### 1. Get Your API Key
Visit https://ai.google.dev/ and create a Gemini API key.

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Edit server/.env and add your GEMINI_API_KEY
npm run dev
```

### 3. Frontend Setup
```bash
# In a new terminal, from project root
npm install
npm run dev
```

### 4. Access Application
Open http://localhost:5173 in your browser

## Quick Test

1. **Upload Resumes**: Click "Upload Resumes" and select any PDF/DOC files
2. **Start Interview**: Click "Start Interview" on a candidate card
3. **Join Interview**: Click "Join Interview Now" and allow camera/mic access
4. **Complete Interview**: After the AI interview, click "Leave Interview"
5. **Upload KYC**: Upload ID and address proof documents
6. **Done**: Application complete!

## Common Issues

**Backend Error: "GEMINI_API_KEY not configured"**
- Make sure you created `server/.env` file
- Verify your API key is correctly set in the file

**Frontend Error: "Failed to connect"**
- Check if backend is running at http://localhost:3001
- Visit http://localhost:3001/health to verify

**Interview Connection Fails**
- Grant camera/microphone permissions when prompted
- Ensure backend server is running
- Check browser console for detailed errors

## Need Help?

Check the full README.md for detailed documentation.
