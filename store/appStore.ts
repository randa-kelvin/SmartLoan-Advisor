import { create } from 'zustand';
import { Session } from '@supabase/supabase-js';

interface LoanAssessment {
  id: string;
  monthlyIncome: number;
  monthlyExpenses: number;
  existingDebts: number;
  desiredLoanAmount: number;
  creditScore?: number;
  employmentType: string;
  isEligible: boolean;
  recommendedAmount: number;
  debtToIncomeRatio: number;
  aiAdvice: string;
  createdAt: string;
}

interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  employmentType: string;
  themePreference: 'light' | 'dark';
}

interface AppState {
  session: Session | null;
  userProfile: UserProfile | null;
  assessments: LoanAssessment[];
  currentAssessment: LoanAssessment | null;
  themeMode: 'light' | 'dark';

  setSession: (session: Session | null) => void;
  setUserProfile: (profile: UserProfile | null) => void;
  setAssessments: (assessments: LoanAssessment[]) => void;
  setCurrentAssessment: (assessment: LoanAssessment | null) => void;
  addAssessment: (assessment: LoanAssessment) => void;
  toggleTheme: () => void;
  setThemeMode: (mode: 'light' | 'dark') => void;
}

export const useAppStore = create<AppState>((set) => ({
  session: null,
  userProfile: null,
  assessments: [],
  currentAssessment: null,
  themeMode: 'light',

  setSession: (session) => set({ session }),

  setUserProfile: (profile) => set({ userProfile: profile }),

  setAssessments: (assessments) => set({ assessments }),

  setCurrentAssessment: (assessment) => set({ currentAssessment: assessment }),

  addAssessment: (assessment) =>
    set((state) => ({
      assessments: [assessment, ...state.assessments],
      currentAssessment: assessment,
    })),

  toggleTheme: () =>
    set((state) => ({
      themeMode: state.themeMode === 'light' ? 'dark' : 'light',
    })),

  setThemeMode: (mode) => set({ themeMode: mode }),
}));
