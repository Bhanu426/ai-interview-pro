
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LiveServerMessage } from '@google/genai';
import { Candidate } from '../types';

interface InterviewRoomProps {
  candidate: Candidate;
  onComplete: (feedback: string, score: number) => void;
}

// Utility functions for audio encoding/decoding as required by instructions
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const InterviewRoom: React.FC<InterviewRoomProps> = ({ candidate, onComplete }) => {
  const [isMeetingStarted, setIsMeetingStarted] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcriptions, setTranscriptions] = useState<string[]>([]);
  const [hasVideo, setHasVideo] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);
  
  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);

  // Interview state
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(true);
  const [meetingTime, setMeetingTime] = useState(0);

  useEffect(() => {
    let timer: any;
    if (isMeetingStarted) {
      timer = setInterval(() => setMeetingTime(prev => prev + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isMeetingStarted]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const startMeeting = async () => {
    setIsConnecting(true);
    setError(null);
    
    try {
      // Audio-only mode (no video required)
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true, 
        video: false 
      });
      
      setIsMeetingStarted(true);
      setIsCameraOff(true);
      setIsConnecting(false);
      connectToGemini(stream);
    } catch (err: any) {
      console.error('Error accessing microphone:', err);
      setIsConnecting(false);
      
      if (err.name === 'NotAllowedError') {
        setError("Microphone permission denied. Please click 'Allow' when your browser asks for permission, then try again.");
      } else {
        setError("Could not access microphone. Please check your device permissions and try again.");
      }
    }
  };

  const connectToGemini = async (stream: MediaStream) => {
    try {
      const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';
      const ws = new WebSocket(
        `${wsUrl}/api/gemini-live?candidateName=${encodeURIComponent(candidate.name)}&candidateRole=${encodeURIComponent(candidate.role)}&candidateId=${encodeURIComponent(candidate.id)}`
      );
      wsRef.current = ws;
      
      const inputAudioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputAudioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputAudioCtx;
      inputAudioContextRef.current = inputAudioCtx;

      ws.onopen = () => {
        console.log('Connected to backend WebSocket');
      };

      ws.onmessage = async (event) => {
        const message = JSON.parse(event.data);

        if (message.type === 'connected') {
          setIsLive(true);
          
          // Audio streaming setup
          const source = inputAudioCtx.createMediaStreamSource(stream);
          const scriptProcessor = inputAudioCtx.createScriptProcessor(4096, 1, 1);
          scriptProcessorRef.current = scriptProcessor;
          
          scriptProcessor.onaudioprocess = (event) => {
            if (!isMuted && ws.readyState === WebSocket.OPEN) {
              const inputData = event.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              ws.send(JSON.stringify({
                type: 'realtime-input',
                data: { media: pcmBlob }
              }));
            }
          };
          source.connect(scriptProcessor);
          scriptProcessor.connect(inputAudioCtx.destination);
        } else if (message.type === 'gemini-message') {
          const geminiMessage: LiveServerMessage = message.data;
          
          if (geminiMessage.serverContent?.outputTranscription) {
            const text = geminiMessage.serverContent.outputTranscription.text;
            setTranscriptions(prev => [...prev, `AI: ${text}`]);
          }

          const base64Audio = geminiMessage.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (base64Audio) {
            const ctx = audioContextRef.current!;
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
            const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(ctx.destination);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += audioBuffer.duration;
            sourcesRef.current.add(source);
            source.onended = () => sourcesRef.current.delete(source);
          }

          if (geminiMessage.serverContent?.interrupted) {
            sourcesRef.current.forEach(s => s.stop());
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }
        } else if (message.type === 'error') {
          setError(message.message || "Connection error");
          setIsLive(false);
        } else if (message.type === 'closed') {
          setIsLive(false);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setError("Failed to connect to AI interviewer. Please check if the backend server is running.");
        setIsLive(false);
      };

      ws.onclose = () => {
        console.log('WebSocket connection closed');
        setIsLive(false);
      };
    } catch (error) {
      console.error('Connection error:', error);
      setError("Failed to establish connection to interview server.");
    }
  };

  const endSession = () => {
    // Clean up WebSocket connection
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'close' }));
      wsRef.current.close();
    }
    
    // Clean up audio contexts
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
    }
    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    
    onComplete("Excellent performance with deep technical knowledge.", 88);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (scriptProcessorRef.current) {
        scriptProcessorRef.current.disconnect();
      }
      if (inputAudioContextRef.current) {
        inputAudioContextRef.current.close();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  if (!isMeetingStarted) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-6 bg-white rounded-3xl border border-slate-200 shadow-2xl animate-fadeIn">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-indigo-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Ready to Join?</h2>
          <p className="text-slate-500">Candidate: <span className="text-indigo-600 font-semibold">{candidate.name}</span></p>
          <p className="text-slate-500">Interviewing for: <span className="font-semibold">{candidate.role}</span></p>
        </div>

        <div className="aspect-video bg-gradient-to-br from-indigo-900 to-purple-900 rounded-2xl mb-8 flex items-center justify-center overflow-hidden relative">
           <div className="text-center">
             <div className="w-24 h-24 rounded-full bg-white/10 backdrop-blur flex items-center justify-center mx-auto mb-4">
               <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
               </svg>
             </div>
             <p className="text-white text-xl font-semibold">Audio-Only Interview</p>
             <p className="text-indigo-200 text-sm mt-2">No video required - just your voice</p>
           </div>
        </div>

        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
            <div className="text-sm text-blue-800">
              <p className="font-bold mb-1">Audio Interview:</p>
              <ul className="space-y-1 list-disc list-inside">
                <li>This is an audio-only interview (no video required)</li>
                <li>Allow microphone access when prompted</li>
                <li>Speak clearly and answer the AI interviewer's questions</li>
              </ul>
            </div>
          </div>
        </div>

        {error && !isMeetingStarted && (
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <p className="text-sm font-bold text-red-900 mb-1">Error</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-center gap-4">
          <button 
            onClick={startMeeting}
            disabled={isConnecting}
            className={`px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 flex items-center gap-3 ${
              isConnecting ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isConnecting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Connecting...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Join Interview Now
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-slate-950 z-[100] flex flex-col animate-fadeIn">
      {/* Header */}
      <div className="p-4 flex justify-between items-center text-white">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-red-500 rounded flex items-center justify-center animate-pulse">
            <div className="w-3 h-3 bg-white rounded-full"></div>
          </div>
          <span className="font-medium">Interview Session - {candidate.role}</span>
        </div>
        <div className="text-slate-400 text-sm font-mono">{formatTime(meetingTime)}</div>
      </div>

      {/* Main Content - Audio-Only Interview */}
      <div className="flex-1 p-4 flex items-center justify-center">
        <div className="max-w-4xl w-full bg-slate-900 rounded-3xl p-8 border border-slate-800">
          {/* AI Interviewer Section */}
          <div className="text-center mb-8">
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center mx-auto mb-6 shadow-2xl">
               <svg className={`w-16 h-16 text-white ${isLive ? 'animate-pulse' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
               </svg>
            </div>
            <h3 className="text-white text-2xl font-bold mb-2">Gemini AI Interviewer</h3>
            <p className="text-indigo-400">{isLive ? 'Listening to your responses...' : 'Connecting to AI...'}</p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-white font-bold text-lg">
                {candidate.name.charAt(0)}
              </div>
              <span className="text-white">{candidate.name}</span>
            </div>
          </div>

          {/* Transcript / Conversation */}
          <div className="bg-slate-800 rounded-2xl p-6 min-h-[300px] max-h-[400px] overflow-y-auto">
            <h4 className="text-white font-bold mb-4 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Interview Conversation
            </h4>
            <div className="space-y-3">
              {transcriptions.length > 0 ? (
                transcriptions.map((t, i) => (
                  <div key={i} className="bg-slate-700/50 px-4 py-3 rounded-lg text-slate-200 animate-fadeIn">
                    {t}
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-500">
                  <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <p>Waiting for AI to start the conversation...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="p-6 flex justify-center items-center gap-6">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className={`w-14 h-14 rounded-full flex items-center justify-center transition shadow-lg ${isMuted ? 'bg-red-500 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
          title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
        >
          {isMuted ? (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/><path d="M3 3l18 18" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/></svg>
          ) : (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/></svg>
          )}
        </button>

        <button 
          onClick={endSession}
          className="px-10 py-4 bg-red-600 text-white rounded-full font-bold text-lg hover:bg-red-700 transition shadow-lg shadow-red-900/30 flex items-center gap-3"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
          End Interview
        </button>
      </div>

      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-red-500 text-white px-6 py-2 rounded-full text-sm font-medium shadow-xl">
          {error}
        </div>
      )}
    </div>
  );
};
