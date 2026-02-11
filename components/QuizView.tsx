
import React, { useState } from 'react';
import { useStore } from '../store';
import { QuizQuestion, Quiz } from '../types';
import { generateQuiz } from '../services/gemini';
import { FileQuestion, CheckCircle2, XCircle, BrainCircuit } from 'lucide-react';

const QuizView: React.FC = () => {
  const { activeDocumentId, documents, quizzes, addQuiz, updateQuizScore } = useStore();
  const [loading, setLoading] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResult, setShowResult] = useState(false);

  const activeDoc = documents.find(d => d.id === activeDocumentId);

  const startNewQuiz = async () => {
    if (!activeDoc) return;
    setLoading(true);
    try {
      const questions = await generateQuiz(activeDoc.content);
      const newQuiz: Quiz = {
        id: `quiz-${Date.now()}`,
        documentId: activeDoc.id,
        questions,
        completed: false,
        createdAt: new Date().toISOString()
      };
      addQuiz(newQuiz);
      setCurrentQuiz(newQuiz);
      setAnswers({});
      setShowResult(false);
    } catch (e) {
      alert("Failed to generate quiz");
    } finally {
      setLoading(false);
    }
  };

  const submitQuiz = () => {
    if (!currentQuiz) return;
    let score = 0;
    currentQuiz.questions.forEach((q, i) => {
      if (answers[i] === q.correctAnswer) score++;
    });
    const finalScore = (score / currentQuiz.questions.length) * 100;
    updateQuizScore(currentQuiz.id, finalScore);
    setShowResult(true);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 space-y-4 text-center">
        <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
        <h3 className="font-bold text-slate-800">Generating Quiz...</h3>
        <p className="text-sm text-slate-500">Gemini is analyzing your document to create personalized practice questions.</p>
      </div>
    );
  }

  if (showResult && currentQuiz) {
    const score = Object.entries(answers).reduce((acc, [idx, ans]) => 
      ans === currentQuiz.questions[Number(idx)].correctAnswer ? acc + 1 : acc, 0
    );
    const percent = Math.round((score / currentQuiz.questions.length) * 100);

    return (
      <div className="p-6 h-full overflow-y-auto custom-scrollbar">
        <div className="text-center mb-8">
          <div className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center text-3xl font-bold mb-4 ${percent >= 70 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
            {percent}%
          </div>
          <h3 className="text-xl font-bold text-slate-800">Quiz Completed!</h3>
          <p className="text-slate-500">You got {score} out of {currentQuiz.questions.length} correct.</p>
        </div>

        <div className="space-y-6">
          {currentQuiz.questions.map((q, i) => (
            <div key={i} className={`p-4 rounded-xl border ${answers[i] === q.correctAnswer ? 'border-green-100 bg-green-50/30' : 'border-red-100 bg-red-50/30'}`}>
              <p className="font-medium text-slate-800 mb-2">{i + 1}. {q.question}</p>
              <div className="text-sm space-y-1 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Your answer:</span>
                  <span className={answers[i] === q.correctAnswer ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>{answers[i] || 'None'}</span>
                  {answers[i] === q.correctAnswer ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-red-500" />}
                </div>
                {answers[i] !== q.correctAnswer && (
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">Correct:</span>
                    <span className="text-green-600 font-semibold">{q.correctAnswer}</span>
                  </div>
                )}
              </div>
              <div className="text-xs text-slate-600 bg-white/50 p-2 rounded border border-slate-100 italic">
                {q.explanation}
              </div>
            </div>
          ))}
        </div>

        <button 
          onClick={startNewQuiz}
          className="w-full mt-8 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-lg shadow-blue-500/20 transition-all"
        >
          Take Another Quiz
        </button>
      </div>
    );
  }

  if (currentQuiz) {
    return (
      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800">Practice Quiz</h3>
          <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500">
            {Object.keys(answers).length} / {currentQuiz.questions.length} Answered
          </span>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          {currentQuiz.questions.map((q, i) => (
            <div key={i} className="space-y-4">
              <p className="font-semibold text-slate-800 leading-snug">{i + 1}. {q.question}</p>
              <div className="grid grid-cols-1 gap-3">
                {q.options.map((opt, optIdx) => (
                  <button
                    key={optIdx}
                    onClick={() => setAnswers(prev => ({ ...prev, [i]: opt }))}
                    className={`text-left p-3 rounded-xl border text-sm transition-all ${
                      answers[i] === opt 
                        ? 'border-blue-600 bg-blue-50 text-blue-700 font-medium' 
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={submitQuiz}
            disabled={Object.keys(answers).length < currentQuiz.questions.length}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50"
          >
            Submit Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full p-12 text-center">
      <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
        <BrainCircuit className="w-10 h-10" />
      </div>
      <h3 className="text-xl font-bold text-slate-800 mb-2">Knowledge Check</h3>
      <p className="text-slate-500 text-sm mb-8 leading-relaxed">
        Test your understanding of the material with a custom AI-generated quiz focused on the key concepts of this document.
      </p>
      <button 
        onClick={startNewQuiz}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-lg shadow-blue-500/20 transition-all"
      >
        Start Quiz
      </button>
    </div>
  );
};

export default QuizView;
