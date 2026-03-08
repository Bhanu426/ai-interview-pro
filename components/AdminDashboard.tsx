import React, { useState, useEffect } from 'react';
import { Candidate, InterviewStatus } from '../types';

interface AdminDashboardProps {
  onStartInterview: (candidate: Candidate) => void;
}

interface Interview {
  id: string;
  candidate_id: string;
  candidate_name: string;
  candidate_email: string;
  candidate_role: string;
  started_at: string;
  ended_at?: string;
  duration_seconds?: number;
  transcript?: string;
  ai_feedback?: string;
  overall_score?: number;
  questions?: QuestionAnswer[];
}

interface KYCDocument {
  id: string;
  candidate_id: string;
  id_card_data?: string;
  address_proof_data?: string;
  validation_status: string;
  confidence_score?: number;
  validation_reason?: string;
  validated_at?: string;
}

interface QuestionAnswer {
  id: string;
  interview_id: string;
  question_text: string;
  answer_text?: string;
  question_timestamp: string;
  answer_timestamp?: string;
  question_order: number;
}

const API_URL = 'http://localhost:3001/api';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onStartInterview }) => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);
  const [selectedCandidateKYC, setSelectedCandidateKYC] = useState<{candidate: Candidate, kyc: KYCDocument | null} | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'candidates' | 'interviews'>('candidates');
  const [error, setError] = useState<string>('');
  const [generatedLink, setGeneratedLink] = useState<string>('');

  // Fetch candidates on mount
  useEffect(() => {
    fetchCandidates();
    fetchInterviews();
  }, []);

  const fetchCandidates = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_URL}/candidates`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch candidates');
      const data = await response.json();
      setCandidates(data);
    } catch (err: any) {
      console.error('Error fetching candidates:', err);
      setError(err.message);
    }
  };

  const fetchInterviews = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_URL}/interviews`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch interviews');
      const data = await response.json();
      setInterviews(data);
    } catch (err: any) {
      console.error('Error fetching interviews:', err);
    }
  };

  const fetchInterviewDetails = async (interviewId: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_URL}/interviews/${interviewId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch interview details');
      const data = await response.json();
      setSelectedInterview(data);
    } catch (err: any) {
      console.error('Error fetching interview details:', err);
      setError(err.message);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setError('');

    try {
      const token = localStorage.getItem('auth_token');
      const formData = new FormData();
      
      for (let i = 0; i < files.length; i++) {
        formData.append('resumes', files[i]);
      }

      const response = await fetch(`${API_URL}/candidates/upload-multiple`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        credentials: 'include',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload resumes');
      }

      const result = await response.json();
      
      // Refresh candidates list
      await fetchCandidates();
      
      // Show success message
      alert(`Successfully uploaded ${result.count} resume(s)!`);
    } catch (err: any) {
      console.error('Error uploading files:', err);
      setError(err.message);
      alert(`Error uploading resumes: ${err.message}`);
    } finally {
      setIsUploading(false);
      // Reset file input
      e.target.value = '';
    }
  };

  const handleGenerateLink = async (candidateId: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_URL}/candidates/${candidateId}/generate-link`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        credentials: 'include'
      });

      if (!response.ok) throw new Error('Failed to generate link');

      const data = await response.json();
      setGeneratedLink(data.interviewUrl);
      
      // Refresh candidates to show updated link
      await fetchCandidates();
      
      // Copy to clipboard
      navigator.clipboard.writeText(data.interviewUrl);
      alert(`Interview link generated and copied to clipboard!\n\n${data.interviewUrl}`);
    } catch (err: any) {
      console.error('Error generating link:', err);
      alert(`Error generating link: ${err.message}`);
    }
  };

  const handleViewKYC = async (candidate: Candidate) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_URL}/kyc/candidate/${candidate.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        credentials: 'include'
      });
      
      let kycData = null;
      if (response.ok) {
        kycData = await response.json();
      }
      
      setSelectedCandidateKYC({ candidate, kyc: kycData });
    } catch (err: any) {
      console.error('Error fetching KYC:', err);
      setSelectedCandidateKYC({ candidate, kyc: null });
    }
  };

  const handleStartInterview = async (candidate: Candidate) => {
    try {
      const token = localStorage.getItem('auth_token');
      // Start interview in database
      const response = await fetch(`${API_URL}/interviews/start`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        credentials: 'include',
        body: JSON.stringify({ candidateId: candidate.id }),
      });

      if (!response.ok) throw new Error('Failed to start interview');

      // Refresh data
      await fetchCandidates();
      await fetchInterviews();

      // Start interview in UI
      onStartInterview(candidate);
    } catch (err: any) {
      console.error('Error starting interview:', err);
      alert(`Error starting interview: ${err.message}`);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500">Manage candidates, interviews, and view all Q&A sessions.</p>
        </div>
        
        <label className="cursor-pointer bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition flex items-center gap-2 shadow-lg shadow-indigo-100">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Upload Resumes
          <input 
            type="file" 
            multiple 
            accept=".pdf,.doc,.docx" 
            className="hidden" 
            onChange={handleFileUpload}
            disabled={isUploading}
          />
        </label>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-red-700 font-medium">{error}</p>
        </div>
      )}

      {/* Loading state */}
      {isUploading && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 flex items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <p className="text-indigo-700 font-medium">Processing resumes and uploading to server...</p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('candidates')}
          className={`px-6 py-3 font-semibold transition ${
            activeTab === 'candidates'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Candidates ({candidates.length})
        </button>
        <button
          onClick={() => setActiveTab('interviews')}
          className={`px-6 py-3 font-semibold transition ${
            activeTab === 'interviews'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Interviews ({interviews.length})
        </button>
      </div>

      {/* Candidates Tab */}
      {activeTab === 'candidates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {candidates.map((candidate) => (
            <div key={candidate.id} className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-xl transition-shadow group">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-lg">
                  {candidate.name.charAt(0)}
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  candidate.status === InterviewStatus.FINISHED ? 'bg-green-100 text-green-700' :
                  candidate.status === InterviewStatus.KYC_PENDING ? 'bg-yellow-100 text-yellow-700' :
                  candidate.status === InterviewStatus.IN_PROGRESS ? 'bg-blue-100 text-blue-700' :
                  'bg-slate-100 text-slate-600'
                }`}>
                  {candidate.status.replace('_', ' ')}
                </span>
              </div>
              
            <h3 className="text-xl font-bold text-slate-900 mb-1">{candidate.name}</h3>
            <p className="text-slate-500 text-sm mb-4">{candidate.role} • {candidate.email}</p>
            
            <div className="pt-4 border-t border-slate-50 space-y-2">
              {candidate.score !== undefined && (
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-slate-400 uppercase font-bold">AI Score</span>
                  <span className="text-lg font-bold text-indigo-600">{candidate.score}/100</span>
                </div>
              )}
              
              <button 
                onClick={() => handleGenerateLink(candidate.id)}
                className="w-full text-sm font-semibold py-2 px-4 rounded-lg transition bg-indigo-600 text-white hover:bg-indigo-700 flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                Generate Interview Link
              </button>
              
              <button 
                onClick={() => handleViewKYC(candidate)}
                className="w-full text-sm font-semibold py-2 px-4 rounded-lg transition bg-purple-600 text-white hover:bg-purple-700 flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                </svg>
                View KYC Documents
              </button>
            </div>
            </div>
          ))}

          {candidates.length === 0 && !isUploading && (
            <div className="col-span-full py-20 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-slate-400">
              <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-lg font-medium">No candidates yet. Upload some resumes to begin.</p>
            </div>
          )}
        </div>
      )}

      {/* Interviews Tab */}
      {activeTab === 'interviews' && (
        <div className="space-y-4">
          {interviews.map((interview) => (
            <div key={interview.id} className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
                      {interview.candidate_name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{interview.candidate_name}</h3>
                      <p className="text-sm text-slate-500">{interview.candidate_role} • {interview.candidate_email}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    <div>
                      <span className="text-xs text-slate-400 uppercase font-bold">Started</span>
                      <p className="text-sm text-slate-700">{formatDate(interview.started_at)}</p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 uppercase font-bold">Duration</span>
                      <p className="text-sm text-slate-700">{formatDuration(interview.duration_seconds)}</p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 uppercase font-bold">Status</span>
                      <p className="text-sm text-slate-700">{interview.ended_at ? 'Completed' : 'In Progress'}</p>
                    </div>
                    {interview.overall_score !== undefined && interview.overall_score !== null && (
                      <div>
                        <span className="text-xs text-slate-400 uppercase font-bold">Score</span>
                        <p className="text-lg font-bold text-indigo-600">{interview.overall_score}/100</p>
                      </div>
                    )}
                  </div>
                </div>
                
                <button
                  onClick={() => fetchInterviewDetails(interview.id)}
                  className="ml-4 px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition text-sm flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  View Conversation
                </button>
              </div>
            </div>
          ))}

          {interviews.length === 0 && (
            <div className="py-20 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-slate-400">
              <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-lg font-medium">No interviews yet. Start interviewing candidates to see data here.</p>
            </div>
          )}
        </div>
      )}

      {/* Interview Details Modal */}
      {selectedInterview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="bg-indigo-600 text-white p-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">{selectedInterview.candidate_name}'s Interview</h2>
                <p className="text-indigo-100 text-sm">{formatDate(selectedInterview.started_at)}</p>
              </div>
              <button
                onClick={() => setSelectedInterview(null)}
                className="text-white hover:bg-indigo-700 rounded-lg p-2 transition"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {/* Interview Info */}
              <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-slate-50 rounded-xl">
                <div>
                  <span className="text-xs text-slate-500 uppercase font-bold">Duration</span>
                  <p className="text-lg font-bold text-slate-900">{formatDuration(selectedInterview.duration_seconds)}</p>
                </div>
                {selectedInterview.overall_score !== undefined && selectedInterview.overall_score !== null && (
                  <div>
                    <span className="text-xs text-slate-500 uppercase font-bold">Overall Score</span>
                    <p className="text-lg font-bold text-indigo-600">{selectedInterview.overall_score}/100</p>
                  </div>
                )}
                <div>
                  <span className="text-xs text-slate-500 uppercase font-bold">Questions</span>
                  <p className="text-lg font-bold text-slate-900">{selectedInterview.questions?.length || 0}</p>
                </div>
              </div>

              {/* AI Feedback */}
              {selectedInterview.ai_feedback && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
                  <h3 className="text-sm font-bold text-blue-900 uppercase mb-2">AI Feedback</h3>
                  <p className="text-blue-800">{selectedInterview.ai_feedback}</p>
                </div>
              )}

              {/* Conversation View - AI & User Dialogue */}
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-slate-900">Interview Conversation</h3>
                  <span className="text-xs text-slate-500 uppercase font-bold">Admin View (Read-Only)</span>
                </div>
                
                {selectedInterview.questions && selectedInterview.questions.length > 0 ? (
                  <div className="space-y-3">
                    {selectedInterview.questions.map((qa, index) => (
                      <div key={qa.id} className="space-y-3">
                        {/* AI Message */}
                        <div className="flex gap-3 items-start">
                          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-md">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <div className="flex-1 bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl rounded-tl-none p-4 shadow-sm">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs font-bold text-indigo-700 uppercase">AI Interviewer</span>
                              <span className="text-xs text-indigo-400">#{index + 1}</span>
                            </div>
                            <p className="text-slate-800 leading-relaxed">{qa.question_text}</p>
                            <p className="text-xs text-indigo-400 mt-2">{formatDate(qa.question_timestamp)}</p>
                          </div>
                        </div>
                        
                        {/* Candidate Response */}
                        {qa.answer_text ? (
                          <div className="flex gap-3 items-start justify-end">
                            <div className="flex-1 max-w-[80%] bg-white border border-slate-200 rounded-2xl rounded-tr-none p-4 shadow-sm">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs font-bold text-slate-700 uppercase">{selectedInterview.candidate_name}</span>
                                <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-bold rounded-full">Answered</span>
                              </div>
                              <p className="text-slate-700 leading-relaxed">{qa.answer_text}</p>
                              {qa.answer_timestamp && (
                                <p className="text-xs text-slate-400 mt-2">{formatDate(qa.answer_timestamp)}</p>
                              )}
                            </div>
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-700 font-bold text-lg shadow-sm">
                              {selectedInterview.candidate_name.charAt(0)}
                            </div>
                          </div>
                        ) : (
                          <div className="flex gap-3 items-start justify-end">
                            <div className="flex-1 max-w-[80%] bg-yellow-50 border border-yellow-200 rounded-2xl rounded-tr-none p-4 shadow-sm">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-bold text-yellow-700 uppercase">{selectedInterview.candidate_name}</span>
                                <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs font-bold rounded-full">No Response</span>
                              </div>
                              <p className="text-sm text-yellow-600 italic">The candidate did not provide an answer to this question.</p>
                            </div>
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-yellow-200 flex items-center justify-center text-yellow-700 font-bold text-lg shadow-sm">
                              {selectedInterview.candidate_name.charAt(0)}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-slate-50 rounded-2xl text-slate-400">
                    <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <p className="text-lg font-medium">No conversation recorded yet</p>
                    <p className="text-sm mt-2">The interview hasn't started or no questions have been asked.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* KYC Documents Modal */}
      {selectedCandidateKYC && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="bg-purple-600 text-white p-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">{selectedCandidateKYC.candidate.name}'s KYC Documents</h2>
                <p className="text-purple-100 text-sm">{selectedCandidateKYC.candidate.email}</p>
              </div>
              <button
                onClick={() => setSelectedCandidateKYC(null)}
                className="text-white hover:bg-purple-700 rounded-lg p-2 transition"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {selectedCandidateKYC.kyc ? (
                <>
                  {/* Validation Status */}
                  <div className={`mb-6 p-4 rounded-xl border-2 ${
                    selectedCandidateKYC.kyc.validation_status === 'APPROVED' 
                      ? 'bg-green-50 border-green-200' 
                      : selectedCandidateKYC.kyc.validation_status === 'REJECTED'
                      ? 'bg-red-50 border-red-200'
                      : 'bg-yellow-50 border-yellow-200'
                  }`}>
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                        selectedCandidateKYC.kyc.validation_status === 'APPROVED' 
                          ? 'bg-green-100 text-green-700' 
                          : selectedCandidateKYC.kyc.validation_status === 'REJECTED'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {selectedCandidateKYC.kyc.validation_status}
                      </span>
                      {selectedCandidateKYC.kyc.confidence_score && (
                        <span className="text-sm font-semibold">
                          Confidence: {(selectedCandidateKYC.kyc.confidence_score * 100).toFixed(0)}%
                        </span>
                      )}
                    </div>
                    {selectedCandidateKYC.kyc.validation_reason && (
                      <p className="text-sm">{selectedCandidateKYC.kyc.validation_reason}</p>
                    )}
                  </div>

                  {/* Documents */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* ID Card */}
                    {selectedCandidateKYC.kyc.id_card_data && (
                      <div className="border border-slate-200 rounded-xl p-4">
                        <h3 className="text-lg font-bold text-slate-900 mb-3">ID Card</h3>
                        <img 
                          src={selectedCandidateKYC.kyc.id_card_data} 
                          alt="ID Card" 
                          className="w-full rounded-lg border border-slate-200"
                        />
                      </div>
                    )}

                    {/* Address Proof */}
                    {selectedCandidateKYC.kyc.address_proof_data && (
                      <div className="border border-slate-200 rounded-xl p-4">
                        <h3 className="text-lg font-bold text-slate-900 mb-3">Address Proof</h3>
                        <img 
                          src={selectedCandidateKYC.kyc.address_proof_data} 
                          alt="Address Proof" 
                          className="w-full rounded-lg border border-slate-200"
                        />
                      </div>
                    )}
                  </div>

                  {selectedCandidateKYC.kyc.validated_at && (
                    <p className="text-sm text-slate-500 mt-6 text-center">
                      Validated on {formatDate(selectedCandidateKYC.kyc.validated_at)}
                    </p>
                  )}
                </>
              ) : (
                <div className="text-center py-20 text-slate-400">
                  <svg className="w-16 h-16 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-lg font-medium">No KYC Documents Uploaded Yet</p>
                  <p className="text-sm mt-2">The candidate hasn't submitted their KYC documents.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
