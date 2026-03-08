
export enum InterviewStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  KYC_PENDING = 'KYC_PENDING',
  FINISHED = 'FINISHED'
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  role: string;
  resumeUrl: string;
  status: InterviewStatus;
  score?: number;
  feedback?: string;
  kycDocs?: {
    idCard?: string;
    addressProof?: string;
  };
}

export type ViewState = 'ADMIN' | 'CANDIDATE_AUTH' | 'INTERVIEW_ROOM' | 'KYC_UPLOAD' | 'SUCCESS';
