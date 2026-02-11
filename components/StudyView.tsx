
import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { AppView, Document } from '../types';
import { 
  MessageSquare, 
  HelpCircle, 
  Zap, 
  Layers, 
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  FileQuestion,
  BookMarked,
  CheckCircle,
  Circle
} from 'lucide-react';
import ChatSidebar from './ChatSidebar';
import QuizView from './QuizView';
import FlashcardsView from './FlashcardsView';
import ConceptMapView from './ConceptMapView';
import { explainConcept } from '../services/gemini';

const StudyView: React.FC = () => {
  const { activeDocumentId, documents, courses, activeCourseId, setView, toggleMastery } = useStore();
  const [activeTab, setActiveTab] = useState<'chat' | 'quiz' | 'flashcards' | 'map'>('chat');
  const [showExplanation, setShowExplanation] = useState<{ text: string; explanation: string } | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);

  const activeDoc = documents.find(d => d.id === activeDocumentId);
  const activeCourse = courses.find(c => c.id === activeCourseId);

  if (!activeDoc) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 bg-slate-50">
        <BookMarked className="w-16 h-16 mb-6 opacity-10" />
        <p className="text-lg font-medium text-slate-400">No document selected</p>
        <button onClick={() => setView(AppView.DASHBOARD)} className="text-blue-600 mt-4 font-bold hover:underline">
          Go back to Dashboard
        </button>
      </div>
    );
  }

  const handleTextSelection = async () => {
    const selection = window.getSelection();
    const selectedText = selection?.toString().trim();
    
    if (selectedText && selectedText.length > 5) {
      setIsExplaining(true);
      try {
        const explanation = await explainConcept(activeDoc.content.slice(0, 8000), selectedText);
        setShowExplanation({ text: selectedText, explanation: explanation || "I couldn't generate an explanation for this." });
      } catch (e) {
        console.error(e);
      } finally {
        setIsExplaining(false);
      }
    }
  };

  return (
    <div className="h-[calc(100vh-5rem)] flex overflow-hidden">
      {/* PDF & Content Area */}
      <div className="flex-1 flex flex-col bg-slate-50 border-r border-slate-200">
        <div className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setView(AppView.DASHBOARD)}
              className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-slate-800 truncate max-w-xs">{activeDoc.filename}</span>
              <span className="text-[10px] px-2 py-0.5 bg-slate-100 rounded-full font-bold text-slate-400 uppercase">{activeDoc.pageCount} Pages</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <button 
              onClick={() => toggleMastery(activeDoc.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
                activeDoc.isMastered 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {activeDoc.isMastered ? <CheckCircle className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
              {activeDoc.isMastered ? 'Mastered' : 'Mark as Mastered'}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-12 custom-scrollbar relative bg-[#f1f1f1]" onMouseUp={handleTextSelection}>
          <div className="max-w-3xl mx-auto bg-white shadow-2xl rounded-sm min-h-[1100px] p-16 text-slate-800 leading-relaxed whitespace-pre-wrap font-serif selection:bg-blue-100">
            <h1 className="text-4xl font-black mb-12 text-slate-900 border-b pb-8 tracking-tight">{activeDoc.filename.replace('.pdf', '')}</h1>
            <div className="text-lg opacity-90">{activeDoc.content}</div>
          </div>

          {showExplanation && (
            <div className="fixed bottom-12 left-1/2 -translate-x-1/2 w-full max-w-xl z-[60] animate-in slide-in-from-bottom-8 duration-500">
              <div className="bg-slate-900 text-white p-8 rounded-[32px] shadow-2xl border border-slate-700">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-widest text-[10px]">
                    <Sparkles className="w-4 h-4" />
                    <span>Gemini Tutor</span>
                  </div>
                  <button onClick={() => setShowExplanation(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400">✕</button>
                </div>
                <div className="max-h-72 overflow-y-auto text-sm space-y-4 custom-scrollbar pr-4 whitespace-pre-wrap">
                  <p className="italic text-slate-400 border-l-4 border-blue-500/30 pl-4 py-1 mb-6 text-base font-serif">"{showExplanation.text}"</p>
                  <div className="text-slate-200 leading-relaxed text-base">
                    {showExplanation.explanation}
                  </div>
                </div>
              </div>
            </div>
          )}

          {isExplaining && (
            <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50">
              <div className="bg-blue-600 text-white px-6 py-3 rounded-full flex items-center gap-4 shadow-2xl shadow-blue-600/30 scale-105 transition-transform">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span className="text-sm font-bold tracking-tight">AI Reasoning in progress...</span>
              </div>
            </div>
          )}
        </div>

        <div className="h-20 bg-white border-t border-slate-200 px-8 flex items-center gap-3">
           {[
             { id: 'chat', icon: MessageSquare, label: 'Tutor Chat' },
             { id: 'quiz', icon: FileQuestion, label: 'Practice Quiz' },
             { id: 'flashcards', icon: Zap, label: 'Flashcards' },
             { id: 'map', icon: Layers, label: 'Concept Map' }
           ].map(tab => (
             <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2.5 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all ${
                activeTab === tab.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
             >
              <tab.icon className="w-4 h-4" /> {tab.label}
             </button>
           ))}
        </div>
      </div>

      {/* AI Sidebar */}
      <div className="w-[450px] bg-white flex flex-col h-full overflow-hidden shadow-2xl z-20">
        {activeTab === 'chat' && <ChatSidebar />}
        {activeTab === 'quiz' && <QuizView />}
        {activeTab === 'flashcards' && <FlashcardsView />}
        {activeTab === 'map' && <ConceptMapView />}
      </div>
    </div>
  );
};

export default StudyView;
