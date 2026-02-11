
import React, { useState } from 'react';
import { useStore } from '../store';
import { generateFlashcards } from '../services/gemini';
import { Zap, RotateCw, ChevronLeft, ChevronRight, Brain } from 'lucide-react';

const FlashcardsView: React.FC = () => {
  const { activeDocumentId, documents, flashcards, addFlashcards } = useStore();
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const docFlashcards = flashcards.filter(f => f.documentId === activeDocumentId);
  const activeDoc = documents.find(d => d.id === activeDocumentId);

  const handleGenerate = async () => {
    if (!activeDoc) return;
    setLoading(true);
    try {
      const cardsData = await generateFlashcards(activeDoc.content);
      const newCards = cardsData.map((c, i) => ({
        ...c,
        id: `card-${Date.now()}-${i}`,
        documentId: activeDoc.id,
        nextReview: new Date().toISOString(),
        ease: 2.5
      })) as any;
      addFlashcards(newCards);
    } catch (e) {
      alert("Failed to generate flashcards");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 space-y-4 text-center">
        <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
        <h3 className="font-bold text-slate-800">Creating Flashcards...</h3>
        <p className="text-sm text-slate-500">Gemini is distilling your course content into bite-sized knowledge chunks.</p>
      </div>
    );
  }

  if (docFlashcards.length > 0) {
    const card = docFlashcards[currentIndex];
    return (
      <div className="flex flex-col h-full p-6">
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-bold text-slate-800">Study Cards</h3>
          <span className="text-xs font-medium text-slate-400">{currentIndex + 1} / {docFlashcards.length}</span>
        </div>

        <div className="flex-1 flex items-center justify-center perspective-1000">
          <div 
            onClick={() => setIsFlipped(!isFlipped)}
            className={`w-full aspect-[3/4] cursor-pointer transition-all duration-500 transform-style-preserve-3d relative ${isFlipped ? 'rotate-y-180' : ''}`}
          >
            {/* Front */}
            <div className={`absolute inset-0 backface-hidden bg-white border-2 border-slate-100 rounded-3xl shadow-xl flex flex-col items-center justify-center p-8 text-center`}>
              <span className="text-[10px] uppercase tracking-widest text-blue-500 font-bold mb-6">Question</span>
              <p className="text-xl font-bold text-slate-800 leading-tight">{card.front}</p>
              <div className="absolute bottom-6 flex items-center gap-2 text-slate-400 text-xs">
                <RotateCw className="w-3 h-3" /> Click to reveal answer
              </div>
            </div>
            {/* Back */}
            <div className={`absolute inset-0 backface-hidden bg-blue-600 border-2 border-blue-700 rounded-3xl shadow-xl flex flex-col items-center justify-center p-8 text-center rotate-y-180 text-white`}>
              <span className="text-[10px] uppercase tracking-widest text-blue-200 font-bold mb-6">Answer</span>
              <p className="text-lg font-medium leading-relaxed">{card.back}</p>
              <div className="absolute bottom-6 flex items-center gap-2 text-blue-200 text-xs">
                <RotateCw className="w-3 h-3" /> Click to flip back
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center gap-4">
          <button 
            disabled={currentIndex === 0}
            onClick={() => { setCurrentIndex(i => i - 1); setIsFlipped(false); }}
            className="flex-1 p-4 rounded-2xl bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-30 transition-all flex items-center justify-center"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button 
            disabled={currentIndex === docFlashcards.length - 1}
            onClick={() => { setCurrentIndex(i => i + 1); setIsFlipped(false); }}
            className="flex-1 p-4 rounded-2xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-30 transition-all flex items-center justify-center"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full p-12 text-center">
      <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
        <Zap className="w-10 h-10" />
      </div>
      <h3 className="text-xl font-bold text-slate-800 mb-2">Smart Flashcards</h3>
      <p className="text-slate-500 text-sm mb-8 leading-relaxed">
        Let Gemini automatically create a deck of flashcards based on the most important concepts and definitions in your document.
      </p>
      <button 
        onClick={handleGenerate}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-lg shadow-blue-500/20 transition-all"
      >
        Generate Cards
      </button>
    </div>
  );
};

export default FlashcardsView;
