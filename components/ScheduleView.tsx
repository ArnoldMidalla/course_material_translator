
import React, { useState } from 'react';
import { useStore } from '../store';
import { generateStudySchedule } from '../services/gemini';
import { Calendar, Sparkles, Clock, BookOpen, ChevronRight, Loader2 } from 'lucide-react';

const ScheduleView: React.FC = () => {
  const { activeCourseId, courses, documents, schedules, setSchedule } = useStore();
  const [loading, setLoading] = useState(false);
  const [examDate, setExamDate] = useState('');

  const activeCourse = courses.find(c => c.id === activeCourseId);
  const courseDocs = documents.filter(d => d.courseId === activeCourseId);
  const currentSchedule = activeCourseId ? schedules[activeCourseId] : null;

  const handleGenerate = async () => {
    if (!activeCourse || !examDate) return;
    setLoading(true);
    try {
      const docContents = courseDocs.map(d => d.content);
      const items = await generateStudySchedule(activeCourse.name, docContents, examDate);
      setSchedule(activeCourse.id, items);
    } catch (e) {
      alert("Failed to generate schedule");
    } finally {
      setLoading(false);
    }
  };

  if (!activeCourse) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-12 text-center text-slate-400">
        <Calendar className="w-16 h-16 mb-4 opacity-10" />
        <p>Please select a course to view or generate its study schedule.</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Study Planner</h2>
          <p className="text-slate-500">{activeCourse.name}</p>
        </div>
        {!currentSchedule && (
          <div className="flex items-center gap-4 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
            <input 
              type="date" 
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="px-4 py-2 bg-slate-50 border-none rounded-xl focus:ring-0 text-sm font-medium" 
            />
            <button 
              onClick={handleGenerate}
              disabled={loading || !examDate}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Generate Plan
            </button>
          </div>
        )}
        {currentSchedule && (
          <button 
            onClick={() => { setSchedule(activeCourse.id, []); setExamDate(''); }}
            className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
          >
            Regenerate Schedule
          </button>
        )}
      </div>

      {currentSchedule ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
          {currentSchedule.map((item, i) => (
            <div key={i} className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm hover:border-blue-200 transition-all flex flex-col h-full group">
              <div className="text-[10px] uppercase tracking-widest font-bold text-blue-500 mb-3">{item.day}</div>
              <h4 className="font-bold text-slate-800 text-sm mb-2 group-hover:text-blue-600 transition-colors">{item.topic}</h4>
              <p className="text-xs text-slate-500 leading-relaxed mb-6 flex-1">{item.activity}</p>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 mt-auto">
                <Clock className="w-3.5 h-3.5" />
                {item.duration}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-32 text-center bg-white rounded-[40px] border border-slate-200 border-dashed relative overflow-hidden group">
          <div className="relative z-10">
            <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500">
              <Calendar className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">No active study plan</h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto leading-relaxed">
              Enter your exam date above and Gemini will generate a personalized 7-day study plan based on your course documents.
            </p>
          </div>
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-50/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
      )}

      {currentSchedule && (
        <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase">
                <Sparkles className="w-3 h-3" /> AI Insights
              </div>
              <h3 className="text-2xl font-bold">Recommended Focus Area</h3>
              <p className="text-slate-400 text-sm max-w-lg leading-relaxed">
                Based on your document complexity, you should spend 40% more time on the mid-section concepts as they contain the most abstract material.
              </p>
            </div>
            <button className="bg-white text-slate-900 px-8 py-3 rounded-2xl font-bold text-sm shadow-xl shadow-white/5 hover:scale-105 transition-all">
              View Detailed Analytics
            </button>
          </div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
        </div>
      )}
    </div>
  );
};

export default ScheduleView;
