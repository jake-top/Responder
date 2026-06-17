import { useState, useCallback } from 'react';
import type { User, TrainingSession, ExamResult, ProgressData } from '../types';
import { mockUser, mockProgress, mockExamResults, mockSessions } from '../data/mockData';

const STORAGE_KEY = 'fra_auth';

function getStoredAuth(): { isAuthenticated: boolean; user: User | null } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {}
  return { isAuthenticated: false, user: null };
}

export function useAppStore() {
  const [auth, setAuth] = useState(getStoredAuth);
  const [sessions] = useState<TrainingSession[]>(mockSessions);
  const [examResults] = useState<ExamResult[]>(mockExamResults);
  const [progress] = useState<ProgressData>(mockProgress);

  const login = useCallback((email: string, _password: string) => {
    const user = { ...mockUser, email };
    const state = { isAuthenticated: true, user };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    setAuth(state);
  }, []);

  const register = useCallback((name: string, email: string, _password: string) => {
    const user = { ...mockUser, name, email };
    const state = { isAuthenticated: true, user };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    setAuth(state);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setAuth({ isAuthenticated: false, user: null });
  }, []);

  return {
    isAuthenticated: auth.isAuthenticated,
    user: auth.user,
    sessions,
    examResults,
    progress,
    login,
    register,
    logout,
  };
}
