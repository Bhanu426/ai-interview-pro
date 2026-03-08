import { WebSocket } from 'ws';
import { IncomingMessage } from 'http';
import { GoogleGenAI, Modality } from '@google/genai';
import { validateWebSocketParams, sanitizeCandidateData } from '../middleware/validation.js';
import { interviewQueries, qaQueries, generateId } from '../db/database.js';

export async function handleGeminiLiveConnection(clientWs: WebSocket, req: IncomingMessage) {
  let geminiSession: any = null;
  let questionOrder = 0;
  let currentQuestionId: string | null = null;
  
  try {
    // Get candidate info and interview ID from query params
    const url = new URL(req.url!, `http://${req.headers.host}`);
    const candidateName = url.searchParams.get('candidateName');
    const candidateRole = url.searchParams.get('candidateRole');
    const candidateId = url.searchParams.get('candidateId') || null;
    
    // Validate input parameters
    const validation = validateWebSocketParams(candidateName || undefined, candidateRole || undefined);
    if (!validation.valid) {
      console.error('WebSocket validation failed:', validation.error);
      clientWs.close(1008, validation.error);
      return;
    }
    
    // Sanitize candidate data
    const sanitized = sanitizeCandidateData(candidateName!, candidateRole!);
    
    // Get or find the most recent in-progress interview for this candidate
    let interviewId: string | null = null;
    if (candidateId) {
      const interviews: any = interviewQueries.findByCandidateId.all(candidateId);
      const inProgressInterview = interviews.find((i: any) => !i.ended_at);
      
      if (inProgressInterview) {
        interviewId = inProgressInterview.id;
        console.log(`Using existing interview ID: ${interviewId}`);
      }
    }

    // Validate API key
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('GEMINI_API_KEY not configured');
      clientWs.close(1011, 'Server configuration error');
      return;
    }

    const ai = new GoogleGenAI({ apiKey });

    // Connect to Gemini Live
    geminiSession = await ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks: {
        onopen: () => {
          console.log('Connected to Gemini Live');
          clientWs.send(JSON.stringify({ type: 'connected' }));
        },
        onmessage: (message) => {
          // Save AI questions to database
          if (interviewId && message.serverContent?.outputTranscription) {
            const text = message.serverContent.outputTranscription.text;
            if (text && text.trim().length > 0) {
              // Check if this is a question (ends with ? or is a statement prompt)
              // For simplicity, we'll save all AI output as potential questions
              currentQuestionId = generateId();
              questionOrder++;
              
              try {
                qaQueries.create.run(
                  currentQuestionId,
                  interviewId,
                  text,
                  questionOrder
                );
                console.log(`Saved question ${questionOrder}: ${text.substring(0, 50)}...`);
              } catch (error) {
                console.error('Error saving question:', error);
              }
            }
          }
          
          // Forward Gemini messages to client
          clientWs.send(JSON.stringify({ 
            type: 'gemini-message', 
            data: message 
          }));
        },
        onerror: (error) => {
          console.error('Gemini Live Error:', error);
          clientWs.send(JSON.stringify({ 
            type: 'error', 
            message: 'Gemini session error' 
          }));
        },
        onclose: () => {
          console.log('Gemini Live session closed');
          clientWs.send(JSON.stringify({ type: 'closed' }));
        }
      },
      config: {
        responseModalities: [Modality.AUDIO],
        outputAudioTranscription: {},
        systemInstruction: `You are an expert technical interviewer at a top tech company. 
        You are interviewing ${sanitized.name} for the role of ${sanitized.role}.
        Greet the candidate, explain that this is an AI-driven screening, and ask 3-4 probing technical questions based on their field.
        Keep the conversation natural, professional, and friendly. 
        When the interview is finished, say "Thank you for your time. The session will now conclude."`
      }
    });

    // Handle messages from client
    clientWs.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'realtime-input') {
          // Forward client input to Gemini
          await geminiSession.sendRealtimeInput(message.data);
        } else if (message.type === 'candidate-answer') {
          // Save candidate answer to the database
          if (interviewId && currentQuestionId && message.text) {
            try {
              qaQueries.updateAnswer.run(message.text, currentQuestionId);
              console.log(`Saved answer to question ${currentQuestionId}`);
            } catch (error) {
              console.error('Error saving answer:', error);
            }
          }
        } else if (message.type === 'close') {
          // Client requested to close the session
          if (geminiSession) {
            geminiSession.close();
          }
          clientWs.close();
        }
      } catch (error) {
        console.error('Error processing client message:', error);
      }
    });

    // Handle client disconnect
    clientWs.on('close', () => {
      console.log('Client disconnected from Gemini Live');
      if (geminiSession) {
        geminiSession.close();
      }
    });

    clientWs.on('error', (error) => {
      console.error('WebSocket error:', error);
      if (geminiSession) {
        geminiSession.close();
      }
    });

  } catch (error: any) {
    console.error('Failed to establish Gemini Live connection:', error);
    clientWs.send(JSON.stringify({ 
      type: 'error', 
      message: 'Failed to connect to AI interviewer' 
    }));
    clientWs.close(1011, 'Failed to connect to Gemini');
  }
}
