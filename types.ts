
export enum AppView {
  DASHBOARD = 'dashboard',
  STUDY = 'study',
  COURSES = 'courses',
  SCHEDULE = 'schedule',
  SETTINGS = 'settings'
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Document {
  id: string;
  courseId: string;
  filename: string;
  category: 'lecture' | 'textbook' | 'slides' | 'syllabus';
  content: string; 
  chunks: string[];
  uploadedAt: string;
  pageCount: number;
  isMastered?: boolean;
}

export interface Course {
  id: string;
  name: string;
  documentIds: string[];
  createdAt: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Quiz {
  id: string;
  documentId: string;
  questions: QuizQuestion[];
  score?: number;
  completed: boolean;
  createdAt: string;
}

export interface Flashcard {
  id: string;
  documentId: string;
  front: string;
  back: string;
  nextReview: string;
  ease: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface ScheduleItem {
  day: string;
  topic: string;
  activity: string;
  duration: string;
}

export interface AppState {
  user: User | null;
  courses: Course[];
  documents: Document[];
  quizzes: Quiz[];
  flashcards: Flashcard[];
  activeCourseId: string | null;
  activeDocumentId: string | null;
  currentView: AppView;
  isSidebarOpen: boolean;
  schedules: Record<string, ScheduleItem[]>; // CourseId -> Items
}
