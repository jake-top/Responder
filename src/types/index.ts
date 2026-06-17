export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'student' | 'admin';
  plan: 'free' | 'basic' | 'pro' | 'enterprise';
  joinedAt: string;
}

export interface TrainingSession {
  id: string;
  userId: string;
  type: TrainingType;
  mode: TrainingMode;
  startedAt: string;
  completedAt?: string;
  score?: number;
  totalQuestions: number;
  correctAnswers: number;
  messages: ChatMessage[];
}

export type TrainingType = 'oral-board' | 'emt' | 'paramedic' | 'firefighter-1' | 'firefighter-2';

export type TrainingMode = 'practice' | 'exam' | 'scenario';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  score?: number;
  feedback?: string;
}

export interface ExamQuestion {
  id: string;
  category: TrainingType;
  subcategory: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface ExamResult {
  id: string;
  userId: string;
  type: TrainingType;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  completedAt: string;
  timeSpent: number;
  categoryScores: Record<string, { correct: number; total: number }>;
}

export interface ProgressData {
  totalSessions: number;
  totalHours: number;
  averageScore: number;
  streakDays: number;
  weakAreas: string[];
  strongAreas: string[];
  recentScores: { date: string; score: number; type: TrainingType }[];
  categoryProgress: Record<string, number>;
}

export interface Subscription {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  highlighted?: boolean;
}
