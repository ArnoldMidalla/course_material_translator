
import { create } from 'zustand';
import { AppState, AppView, User, Course, Document, Quiz, Flashcard, ScheduleItem } from './types';

interface StoreActions {
  setUser: (user: User | null) => void;
  setView: (view: AppView) => void;
  setSidebar: (isOpen: boolean) => void;
  setActiveCourse: (id: string | null) => void;
  setActiveDocument: (id: string | null) => void;
  addCourse: (course: Course) => void;
  addDocument: (doc: Document) => void;
  toggleMastery: (docId: string) => void;
  addQuiz: (quiz: Quiz) => void;
  updateQuizScore: (quizId: string, score: number) => void;
  addFlashcards: (cards: Flashcard[]) => void;
  setSchedule: (courseId: string, items: ScheduleItem[]) => void;
}

const STORAGE_KEY = 'studyflow_data_v2';

const loadPersistedState = (): Partial<AppState> => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Failed to load state', e);
  }
  return {};
};

export const useStore = create<AppState & StoreActions>((set) => ({
  user: { id: 'user-1', name: 'John Doe', email: 'john@example.com' },
  courses: [],
  documents: [],
  quizzes: [],
  flashcards: [],
  activeCourseId: null,
  activeDocumentId: null,
  currentView: AppView.DASHBOARD,
  isSidebarOpen: true,
  schedules: {},
  ...loadPersistedState(),

  setUser: (user) => set({ user }),
  setView: (currentView) => set({ currentView }),
  setSidebar: (isSidebarOpen) => set({ isSidebarOpen }),
  setActiveCourse: (activeCourseId) => set({ activeCourseId }),
  setActiveDocument: (activeDocumentId) => set({ activeDocumentId }),
  
  addCourse: (course) => set((state) => {
    const newState = { courses: [...state.courses, course] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, ...newState }));
    return newState;
  }),

  addDocument: (doc) => set((state) => {
    const newState = { 
      documents: [...state.documents, doc],
      courses: state.courses.map(c => c.id === doc.courseId ? { ...c, documentIds: [...c.documentIds, doc.id] } : c)
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, ...newState }));
    return newState;
  }),

  toggleMastery: (docId) => set((state) => {
    const newState = {
      documents: state.documents.map(d => d.id === docId ? { ...d, isMastered: !d.isMastered } : d)
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, ...newState }));
    return newState;
  }),

  addQuiz: (quiz) => set((state) => {
    const newState = { quizzes: [...state.quizzes, quiz] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, ...newState }));
    return newState;
  }),

  updateQuizScore: (quizId, score) => set((state) => {
    const newState = {
      quizzes: state.quizzes.map(q => q.id === quizId ? { ...q, score, completed: true } : q)
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, ...newState }));
    return newState;
  }),

  addFlashcards: (newCards) => set((state) => {
    const newState = { flashcards: [...state.flashcards, ...newCards] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, ...newState }));
    return newState;
  }),

  setSchedule: (courseId, items) => set((state) => {
    const newState = {
      schedules: { ...state.schedules, [courseId]: items }
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, ...newState }));
    return newState;
  }),
}));
