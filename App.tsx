
import React, { useState, useEffect } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLogin } from './components/AdminLogin';
import { UserDashboard } from './components/UserDashboard';
import { InterviewRoom } from './components/InterviewRoom';
import { KYCForm } from './components/KYCForm';
import { Header } from './components/Header';
import { Candidate, ViewState, InterviewStatus } from './types';

const API_URL = 'http://localhost:3001/api';

interface Admin {
  id: string;
  email: string;
  name: string;
  role?: string;
}

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('ADMIN');
  const [currentCandidate, setCurrentCandidate] = useState<Candidate | null>(null);
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [isUserMode, setIsUserMode] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Check if URL contains interview link token
  useEffect(() => {
    const path = window.location.pathname;
    const match = path.match(/\/interview\/([^\/]+)/);
    
    if (match && match[1]) {
      setLinkToken(match[1]);
      setIsUserMode(true);
      setView('CANDIDATE_AUTH');
      setIsCheckingAuth(false);
    } else {
      // Check authentication for admin
      checkAuthentication();
    }
  }, []);

  const checkAuthentication = async () => {
    const token = localStorage.getItem('auth_token');
    const savedAdmin = localStorage.getItem('admin');

    if (!token || !savedAdmin) {
      setIsAuthenticated(false);
      setIsCheckingAuth(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/auth/verify`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setAdmin(data.user || data.admin);
        setIsAuthenticated(true);
      } else {
        // Token invalid, clear storage
        localStorage.removeItem('auth_token');
        localStorage.removeItem('admin');
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setIsAuthenticated(false);
    } finally {
      setIsCheckingAuth(false);
    }
  };

  const handleLoginSuccess = (adminData: Admin, token: string) => {
    setAdmin(adminData);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    }

    localStorage.removeItem('auth_token');
    localStorage.removeItem('admin');
    setAdmin(null);
    setIsAuthenticated(false);
    setView('ADMIN');
  };

  const startInterview = (candidate: Candidate) => {
    setCurrentCandidate(candidate);
    setView('INTERVIEW_ROOM');
  };

  const completeInterview = (feedback: string, score: number) => {
    if (!currentCandidate) return;
    const updated = { 
      ...currentCandidate, 
      status: InterviewStatus.KYC_PENDING,
      feedback,
      score 
    };
    setCurrentCandidate(updated);
    setView('KYC_UPLOAD');
  };

  const completeKYC = (docs: { idCard: string; addressProof: string }) => {
    if (!currentCandidate) return;
    const updated = { 
      ...currentCandidate, 
      status: InterviewStatus.FINISHED,
      kycDocs: docs
    };
    setCurrentCandidate(updated);
    setView('SUCCESS');
  };

  // Show loading while checking auth
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-slate-600 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {!isUserMode && isAuthenticated && admin?.role === 'admin' && <Header setView={setView} currentView={view} admin={admin} onLogout={handleLogout} />}
      
      <main className="flex-1">
        {/* User Mode - accessed via unique link */}
        {isUserMode && linkToken && view === 'CANDIDATE_AUTH' && (
          <UserDashboard 
            linkToken={linkToken}
            onStartInterview={startInterview} 
          />
        )}
        
        {/* Admin Login */}
        {!isUserMode && !isAuthenticated && (
          <AdminLogin onLoginSuccess={handleLoginSuccess} />
        )}
        
        {/* Admin Mode - Only for admin role */}
        {!isUserMode && isAuthenticated && view === 'ADMIN' && admin?.role === 'admin' && (
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <AdminDashboard 
              onStartInterview={startInterview} 
            />
          </div>
        )}
        
        {/* User Mode - For regular users after login */}
        {!isUserMode && isAuthenticated && view === 'ADMIN' && admin?.role === 'user' && (
          <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
            <div className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold">User Portal</h1>
                    <p className="text-blue-100">Welcome, {admin.name}</p>
                  </div>
                </div>
              </div>

              <div className="p-8">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome to AI Interview Pro</h2>
                  <p className="text-slate-600">You're logged in as a user. Regular users can access interviews through unique links provided by the admin.</p>
                </div>

                <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 mb-6">
                  <h3 className="text-lg font-bold text-blue-900 mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    How to Access Your Interview
                  </h3>
                  <ol className="space-y-3 text-blue-800">
                    <li className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-200 text-blue-900 font-bold text-sm flex items-center justify-center">1</span>
                      <span>The admin will send you a unique interview link via email</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-200 text-blue-900 font-bold text-sm flex items-center justify-center">2</span>
                      <span>Click the link to access your personalized interview</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-200 text-blue-900 font-bold text-sm flex items-center justify-center">3</span>
                      <span>Complete your AI-powered interview and KYC verification</span>
                    </li>
                  </ol>
                </div>

                <div className="bg-slate-50 rounded-2xl p-6 mb-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-3">Your Account Details</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center py-2 border-b border-slate-200">
                      <span className="text-slate-600">Name:</span>
                      <span className="font-semibold text-slate-900">{admin.name}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-slate-200">
                      <span className="text-slate-600">Email:</span>
                      <span className="font-semibold text-slate-900">{admin.email}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-slate-600">Role:</span>
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-bold uppercase">{admin.role}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-4 mb-6">
                  <p className="text-sm text-yellow-800">
                    <strong>Note:</strong> You don't have admin privileges. If you need admin access, please contact your system administrator.
                  </p>
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full py-3 bg-slate-600 text-white rounded-xl font-semibold hover:bg-slate-700 transition flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Interview Room (both user and admin) */}
        {view === 'INTERVIEW_ROOM' && currentCandidate && (
          <InterviewRoom 
            candidate={currentCandidate} 
            onComplete={completeInterview} 
          />
        )}

        {/* KYC Upload (both user and admin) */}
        {view === 'KYC_UPLOAD' && currentCandidate && (
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            <KYCForm 
              candidate={currentCandidate} 
              onComplete={completeKYC} 
            />
          </div>
        )}

        {/* Success Page */}
        {view === 'SUCCESS' && (
          <div className="container mx-auto px-4">
            <div className="flex flex-col items-center justify-center py-20 text-center animate-fadeIn">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-4xl font-bold text-slate-900 mb-4">Application Complete!</h1>
              <p className="text-lg text-slate-600 max-w-md">
                Thank you, {currentCandidate?.name}. Your interview and KYC documentation have been successfully submitted. Our team will review your application soon.
              </p>
              {!isUserMode && (
                <button 
                  onClick={() => setView('ADMIN')}
                  className="mt-8 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                >
                  Back to Dashboard
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
