
import React, { useState } from 'react';
import { Candidate } from '../types';

interface KYCFormProps {
  candidate: Candidate;
  onComplete: (docs: { idCard: string; addressProof: string }) => void;
}

export const KYCForm: React.FC<KYCFormProps> = ({ candidate, onComplete }) => {
  const [idCard, setIdCard] = useState<string | null>(null);
  const [addressProof, setAddressProof] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationFeedback, setVerificationFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (setter: (val: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setter(reader.result as string);
        setError(null);
        setVerificationFeedback(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateDocumentsWithAI = async () => {
    if (!idCard || !addressProof) return;

    setIsSubmitting(true);
    setError(null);
    setVerificationFeedback("AI Bot is analyzing your documents...");

    const maxRetries = 3;
    let attempt = 0;

    const performValidation = async (): Promise<any> => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
        
        const response = await fetch(`${apiUrl}/api/kyc/validate`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            idCard,
            addressProof
          })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `Server error: ${response.status}`);
        }

        const result = await response.json();
        return result;
      } catch (err: any) {
        if (attempt < maxRetries) {
          attempt++;
          const delay = Math.pow(2, attempt) * 1000; // Exponential backoff: 2s, 4s, 8s
          setVerificationFeedback(`AI is busy. Retrying in ${delay / 1000}s (Attempt ${attempt}/${maxRetries})...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          return performValidation();
        }
        throw err;
      }
    };

    try {
      const result = await performValidation();

      if (result.valid) {
        setVerificationFeedback(`Success: ${result.reason}`);
        
        // Save KYC documents to database
        try {
          const saveResponse = await fetch(`${apiUrl}/api/kyc/submit`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              candidateId: candidate.id,
              idCard,
              addressProof
            })
          });

          if (!saveResponse.ok) {
            console.error('Failed to save KYC documents');
          }
        } catch (saveError) {
          console.error('Error saving KYC:', saveError);
        }
        
        // Delay slightly for UX so the user sees the "verified" state
        setTimeout(() => {
          onComplete({ idCard, addressProof });
          setIsSubmitting(false);
        }, 1500);
      } else {
        setError(`Verification Failed: ${result.reason}. Please upload clear, legitimate documents.`);
        setIsSubmitting(false);
        setVerificationFeedback(null);
      }
    } catch (err: any) {
      console.error("AI Validation Error after retries:", err);
      setError(err.message || "Document analysis failed repeatedly. This could be due to a connection issue or server issue.");
      setIsSubmitting(false);
      setVerificationFeedback(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    validateDocumentsWithAI();
  };

  return (
    <div className="max-w-2xl mx-auto py-12 animate-fadeIn">
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900">Identity Verification</h2>
          <p className="text-slate-500 mt-2">Almost there, {candidate.name}! Our AI bot will now validate your KYC documents to finalize your application.</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-4 rounded-xl flex flex-col gap-3 animate-shake">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="flex-1">
                <span className="text-sm font-bold block mb-1">Validation Error</span>
                <span className="text-sm font-medium">{error}</span>
              </div>
            </div>
            <div className="flex justify-end">
              <button 
                type="button"
                onClick={validateDocumentsWithAI}
                className="text-xs font-bold uppercase tracking-wider bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1.5 rounded-lg transition-colors border border-red-200"
              >
                Try Again Now
              </button>
            </div>
          </div>
        )}

        {verificationFeedback && !error && (
          <div className="mb-6 bg-indigo-50 border border-indigo-200 text-indigo-700 px-4 py-3 rounded-xl flex items-start gap-3 animate-pulse">
            <svg className="w-5 h-5 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <span className="text-sm font-medium">{verificationFeedback}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Government Issued ID</label>
            <div className={`border-2 border-dashed rounded-2xl p-6 text-center transition ${idCard ? 'border-green-200 bg-green-50' : 'border-slate-200 hover:border-indigo-300 bg-slate-50'}`}>
              {idCard ? (
                <div className="flex items-center justify-between text-green-700 font-medium">
                  <span className="flex items-center gap-2 truncate pr-4">
                    <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/></svg>
                    ID Document Uploaded
                  </span>
                  <button type="button" onClick={() => { setIdCard(null); setError(null); }} className="text-sm text-slate-400 hover:text-red-500 whitespace-nowrap">Change</button>
                </div>
              ) : (
                <label className="cursor-pointer block">
                  <div className="mb-2 text-slate-400">
                    <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/></svg>
                  </div>
                  <span className="text-slate-600 font-medium">Click to upload Passport or Driver's License</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFile(setIdCard)} />
                </label>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Proof of Address</label>
            <div className={`border-2 border-dashed rounded-2xl p-6 text-center transition ${addressProof ? 'border-green-200 bg-green-50' : 'border-slate-200 hover:border-indigo-300 bg-slate-50'}`}>
              {addressProof ? (
                <div className="flex items-center justify-between text-green-700 font-medium">
                  <span className="flex items-center gap-2 truncate pr-4">
                    <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/></svg>
                    Address Proof Uploaded
                  </span>
                  <button type="button" onClick={() => { setAddressProof(null); setError(null); }} className="text-sm text-slate-400 hover:text-red-500 whitespace-nowrap">Change</button>
                </div>
              ) : (
                <label className="cursor-pointer block">
                  <div className="mb-2 text-slate-400">
                    <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/></svg>
                  </div>
                  <span className="text-slate-600 font-medium">Click to upload Utility Bill or Bank Statement</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFile(setAddressProof)} />
                </label>
              )}
            </div>
          </div>

          <button 
            type="submit"
            disabled={!idCard || !addressProof || isSubmitting}
            className={`w-full py-4 rounded-xl font-bold transition text-white shadow-lg ${
              !idCard || !addressProof || isSubmitting 
                ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100'
            }`}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                AI Bot Validating Documents...
              </span>
            ) : error ? 'Retry Verification' : 'Submit for AI Verification'}
          </button>
        </form>
      </div>
    </div>
  );
};
