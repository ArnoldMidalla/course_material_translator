
import React from 'react';
import { useStore } from '../store';
import { AppView } from '../types';
import { Folder, FileText, ChevronRight, BookOpen, Plus } from 'lucide-react';

const CoursesView: React.FC = () => {
  const { courses, documents, setView, setActiveCourse, setActiveDocument } = useStore();

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">My Courses</h2>
          <p className="text-slate-500">Manage and browse your subject-specific materials.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {courses.map(course => (
          <div key={course.id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all group">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50 group-hover:bg-blue-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <Folder className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">{course.name}</h3>
                  <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
                    {course.documentIds.length} Documents
                  </p>
                </div>
              </div>
              <button 
                onClick={() => { setActiveCourse(course.id); setView(AppView.SCHEDULE); }}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-white px-3 py-1.5 rounded-full border border-blue-100 shadow-sm transition-all"
              >
                Schedule
              </button>
            </div>
            <div className="p-4 space-y-2">
              {documents.filter(d => d.courseId === course.id).map(doc => (
                <div 
                  key={doc.id}
                  onClick={() => {
                    setActiveCourse(course.id);
                    setActiveDocument(doc.id);
                    setView(AppView.STUDY);
                  }}
                  className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 cursor-pointer transition-all group/item"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 text-slate-400 group-hover/item:text-blue-500" />
                    <span className="text-sm font-medium text-slate-700 truncate max-w-[200px]">{doc.filename}</span>
                    {doc.isMastered && (
                      <span className="w-2 h-2 bg-green-500 rounded-full" title="Mastered"></span>
                    )}
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover/item:text-blue-500 translate-x-0 group-hover/item:translate-x-1 transition-all" />
                </div>
              ))}
              {course.documentIds.length === 0 && (
                <p className="text-center py-8 text-slate-400 text-sm">No documents in this course yet.</p>
              )}
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-slate-200">
             <BookOpen className="w-12 h-12 text-slate-200 mx-auto mb-4" />
             <p className="text-slate-500 font-medium">No courses created. Upload a PDF to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursesView;
