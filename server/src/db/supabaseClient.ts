/**
 * Supabase Client Configuration
 * AI Interview Pro Backend
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

/**
 * User Management Functions
 */
export const userService = {
  /**
   * Create a new user
   * @param userData - User data
   * @returns Created user
   */
  async createUser(userData: {
    email: string;
    full_name: string;
    phone?: string;
  }) {
    const { data, error } = await supabase
      .from('users')
      .insert([
        {
          email: userData.email,
          full_name: userData.full_name,
          phone: userData.phone,
          email_verified: false,
          is_active: true
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Get user by ID
   * @param userId - User UUID
   * @returns User data
   */
  async getUserById(userId: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Get user by email
   * @param email - User email
   * @returns User data
   */
  async getUserByEmail(email: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Update user information
   * @param userId - User UUID
   * @param updates - Fields to update
   * @returns Updated user
   */
  async updateUser(userId: string, updates: Record<string, any>) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Update last login timestamp
   * @param userId - User UUID
   * @returns Updated user
   */
  async updateLastLogin(userId: string) {
    return this.updateUser(userId, { last_login: new Date().toISOString() });
  }
};

/**
 * User Profile Management Functions
 */
export const profileService = {
  /**
   * Create or update user profile
   * @param userId - User UUID
   * @param profileData - Profile data
   * @returns Created/updated profile
   */
  async upsertProfile(userId: string, profileData: Record<string, any>) {
    const { data, error } = await supabase
      .from('user_profiles')
      .upsert([
        {
          user_id: userId,
          ...profileData
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Get user profile
   * @param userId - User UUID
   * @returns Profile data
   */
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Get complete user data with profile
   * @param userId - User UUID
   * @returns User with profile data
   */
  async getCompleteUserProfile(userId: string) {
    const { data, error } = await supabase
      .from('users')
      .select(`
        *,
        user_profiles (*)
      `)
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  }
};

/**
 * KYC Document Management Functions
 */
export const kycService = {
  /**
   * Upload KYC document reference
   * @param kycData - KYC document data
   * @returns Created KYC record
   */
  async createKYCDocument(kycData: {
    user_id: string;
    document_type: string;
    document_number?: string;
    document_url: string;
    verification_status?: string;
    metadata?: Record<string, any>;
  }) {
    const { data, error } = await supabase
      .from('kyc_documents')
      .insert([kycData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Get user's KYC documents
   * @param userId - User UUID
   * @returns KYC documents
   */
  async getUserKYCDocuments(userId: string) {
    const { data, error } = await supabase
      .from('kyc_documents')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  /**
   * Update KYC document verification status
   * @param documentId - Document UUID
   * @param status - Verification status
   * @param additionalData - Additional data (verified_by, rejection_reason, etc.)
   * @returns Updated document
   */
  async updateVerificationStatus(
    documentId: string,
    status: string,
    additionalData: Record<string, any> = {}
  ) {
    const updates: Record<string, any> = {
      verification_status: status,
      ...additionalData
    };

    if (status === 'verified') {
      updates.verified_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('kyc_documents')
      .update(updates)
      .eq('id', documentId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

/**
 * Interview Question Management Functions
 */
export const questionService = {
  /**
   * Create a new interview question
   * @param questionData - Question data
   * @returns Created question
   */
  async createQuestion(questionData: {
    category: string;
    subcategory?: string;
    difficulty_level?: string;
    question_text: string;
    expected_answer?: string;
    evaluation_criteria?: Record<string, any>;
    time_limit_seconds?: number;
    tags?: string[];
    created_by?: string;
  }) {
    const { data, error } = await supabase
      .from('interview_questions')
      .insert([questionData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Get questions by filters
   * @param filters - Filter options
   * @returns Questions
   */
  async getQuestions(filters: {
    category?: string;
    difficulty?: string;
    subcategory?: string;
    limit?: number;
  } = {}) {
    let query = supabase
      .from('interview_questions')
      .select('*')
      .eq('is_active', true);

    if (filters.category) {
      query = query.eq('category', filters.category);
    }

    if (filters.difficulty) {
      query = query.eq('difficulty_level', filters.difficulty);
    }

    if (filters.subcategory) {
      query = query.eq('subcategory', filters.subcategory);
    }

    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  /**
   * Get random questions
   * @param count - Number of questions
   * @param filters - Filter options
   * @returns Random questions
   */
  async getRandomQuestions(
    count: number,
    filters: {
      category?: string;
      difficulty?: string;
      subcategory?: string;
    } = {}
  ) {
    // Note: For production, consider implementing this with a PostgreSQL function
    // for better performance with large datasets
    const questions = await this.getQuestions(filters);
    
    // Shuffle and return requested count
    const shuffled = questions.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }
};

/**
 * Interview Session Management Functions
 */
export const sessionService = {
  /**
   * Create a new interview session
   * @param sessionData - Session data
   * @returns Created session
   */
  async createSession(sessionData: {
    user_id: string;
    session_name?: string;
    session_type?: string;
    status?: string;
    scheduled_at?: string;
    total_questions?: number;
    metadata?: Record<string, any>;
  }) {
    const { data, error } = await supabase
      .from('interview_sessions')
      .insert([sessionData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Get user's interview sessions
   * @param userId - User UUID
   * @param filters - Filter options
   * @returns Sessions
   */
  async getUserSessions(
    userId: string,
    filters: {
      status?: string;
      type?: string;
    } = {}
  ) {
    let query = supabase
      .from('interview_sessions')
      .select('*')
      .eq('user_id', userId);

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    if (filters.type) {
      query = query.eq('session_type', filters.type);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  /**
   * Update session status
   * @param sessionId - Session UUID
   * @param status - New status
   * @param additionalData - Additional data to update
   * @returns Updated session
   */
  async updateSessionStatus(
    sessionId: string,
    status: string,
    additionalData: Record<string, any> = {}
  ) {
    const updates: Record<string, any> = {
      status,
      ...additionalData
    };

    if (status === 'in_progress' && !additionalData.started_at) {
      updates.started_at = new Date().toISOString();
    }

    if (status === 'completed' && !additionalData.completed_at) {
      updates.completed_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('interview_sessions')
      .update(updates)
      .eq('id', sessionId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Get session with responses
   * @param sessionId - Session UUID
   * @returns Session with responses
   */
  async getSessionWithResponses(sessionId: string) {
    const { data, error } = await supabase
      .from('interview_sessions')
      .select(`
        *,
        interview_responses (
          *,
          interview_questions (*)
        )
      `)
      .eq('id', sessionId)
      .single();

    if (error) throw error;
    return data;
  }
};

/**
 * Interview Response Management Functions
 */
export const responseService = {
  /**
   * Create an interview response
   * @param responseData - Response data
   * @returns Created response
   */
  async createResponse(responseData: {
    session_id: string;
    question_id: string;
    user_id: string;
    response_text?: string;
    response_audio_url?: string;
    response_video_url?: string;
    time_taken_seconds?: number;
    score?: number;
    ai_feedback?: string;
    strengths?: Record<string, any>;
    improvements?: Record<string, any>;
  }) {
    const { data, error } = await supabase
      .from('interview_responses')
      .insert([responseData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  /**
   * Get responses for a session
   * @param sessionId - Session UUID
   * @returns Responses
   */
  async getSessionResponses(sessionId: string) {
    const { data, error } = await supabase
      .from('interview_responses')
      .select(`
        *,
        interview_questions (*)
      `)
      .eq('session_id', sessionId)
      .order('answered_at', { ascending: true });

    if (error) throw error;
    return data;
  },

  /**
   * Update response with AI feedback
   * @param responseId - Response UUID
   * @param feedbackData - Feedback data
   * @returns Updated response
   */
  async updateResponseFeedback(
    responseId: string,
    feedbackData: {
      score?: number;
      ai_feedback?: string;
      strengths?: Record<string, any>;
      improvements?: Record<string, any>;
    }
  ) {
    const { data, error } = await supabase
      .from('interview_responses')
      .update(feedbackData)
      .eq('id', responseId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};
