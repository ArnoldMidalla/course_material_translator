
import React, { useState } from 'react';
import { useStore } from '../store';
import { AppView, Document } from '../types';
import { 
  Plus, 
  Upload, 
  FileText, 
  Clock, 
  CheckCircle, 
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { extractTextFromPdf } from '../services/pdfService';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

const data = [
  { name: 'Mon', hours: 2.5 },
  { name: 'Tue', hours: 4 },
  { name: 'Wed', hours: 1.5 },
  { name: 'Thu', hours: 5 },
  { name: 'Fri', hours: 3.2 },
  { name: 'Sat', hours: 2 },
  { name: 'Sun', hours: 0.5 },
];

const Dashboard: React.FC = () => {
  const { courses, documents, setView, setActiveCourse, setActiveDocument, addDocument, addCourse } = useStore();
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { text, chunks, pageCount } = await extractTextFromPdf(file);
      
      // Auto-detect course name (simple simulation)
      const courseName = prompt("Which course is this for?", "Introduction to Computer Science") || "Untitled Course";
      
      let course = courses.find(c => c.name === courseName);
      if (!course) {
        course = {
          id: `course-${Date.now()}`,
          name: courseName,
          documentIds: [],
          createdAt: new Date().toISOString()
        };
        addCourse(course);
      }

      const doc: Document = {
        id: `doc-${Date.now()}`,
        courseId: course.id,
        filename: file.name,
        category: 'lecture',
        content: text,
        chunks: chunks,
        uploadedAt: new Date().toISOString(),
        pageCount
      };

      addDocument(doc);
      setActiveCourse(course.id);
      setActiveDocument(doc.id);
      setView(AppView.STUDY);
    } catch (err) {
      alert("Error processing PDF: " + err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Welcome back!</h2>
          <p className="text-slate-500 mt-1">Ready to dive into your studies today?</p>
        </div>
        <label className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20 transition-all active:scale-95">
          <Plus className="w-5 h-5" />
          <span>Upload PDF</span>
          <input type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: BookOpen, label: 'Documents', value: documents.length, color: 'text-blue-600', bg: 'bg-blue-50' },
          { icon: Clock, label: 'Study Hours', value: '18.7', color: 'text-orange-600', bg: 'bg-orange-50' },
          { icon: CheckCircle, label: 'Completed Quizzes', value: '12', color: 'text-green-600', bg: 'bg-green-50' },
          { icon: FileText, label: 'Active Courses', value: courses.length, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-6">Study Activity</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="hours" fill="#2563eb" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Recent Documents</h3>
              <button className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {documents.slice(0, 4).map((doc) => (
                <div 
                  key={doc.id}
                  onClick={() => {
                    setActiveCourse(doc.courseId);
                    setActiveDocument(doc.id);
                    setView(AppView.STUDY);
                  }}
                  className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-200 hover:shadow-sm transition-all cursor-pointer flex items-center gap-4 group"
                >
                  <div className="bg-slate-50 p-3 rounded-lg group-hover:bg-blue-50 transition-colors">
                    <FileText className="w-6 h-6 text-slate-400 group-hover:text-blue-500" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-semibold text-slate-800 truncate">{doc.filename}</p>
                    <p className="text-xs text-slate-500 uppercase tracking-tight">
                      {courses.find(c => c.id === doc.courseId)?.name || 'Course'}
                    </p>
                  </div>
                </div>
              ))}
              {documents.length === 0 && (
                <div className="col-span-full py-12 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  <div className="bg-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-slate-500">No documents yet. Upload your first PDF to get started!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-4">Study Streak</h3>
            <div className="flex items-end gap-2 h-20 mb-4">
              {[...Array(7)].map((_, i) => (
                <div 
                  key={i} 
                  className={`flex-1 rounded-full ${i < 3 ? 'bg-orange-500 h-full' : 'bg-slate-100 h-8'}`}
                ></div>
              ))}
            </div>
            <p className="text-slate-600 text-sm">You've studied 3 days in a row! Keep going to hit your goal.</p>
          </div>

          <div className="bg-slate-900 p-6 rounded-2xl text-white overflow-hidden relative">
            <div className="relative z-10">
              <h3 className="font-bold mb-2">Upcoming Exam</h3>
              <p className="text-slate-400 text-sm mb-4">CompSci 101 Midterm</p>
              <div className="flex items-center gap-2 text-2xl font-bold mb-1">
                <span>04</span>
                <span className="text-slate-500 text-sm font-normal uppercase">Days</span>
                <span>12</span>
                <span className="text-slate-500 text-sm font-normal uppercase">Hours</span>
              </div>
              <button className="mt-4 w-full bg-blue-600 hover:bg-blue-700 py-2 rounded-lg text-sm font-medium transition-colors">
                Practice Now
              </button>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl -translate-y-12 translate-x-12"></div>
          </div>
        </div>
      </div>

      {isUploading && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] flex items-center justify-center">
          <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center space-y-4">
            <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
            <h3 className="text-xl font-bold text-slate-800">Processing Document</h3>
            <p className="text-slate-500">Extracting content and preparing your AI study assistant...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
