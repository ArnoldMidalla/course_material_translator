
import React from 'react';
import { useStore } from '../store';
import { AppView } from '../types';
import { 
  LayoutDashboard, 
  BookOpen, 
  Calendar,
  Settings, 
  ChevronLeft, 
  ChevronRight,
  GraduationCap
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const { currentView, setView, isSidebarOpen, setSidebar } = useStore();

  const navItems = [
    { view: AppView.DASHBOARD, icon: LayoutDashboard, label: 'Dashboard' },
    { view: AppView.COURSES, icon: BookOpen, label: 'Courses' },
    { view: AppView.SCHEDULE, icon: Calendar, label: 'Schedule' },
    { view: AppView.SETTINGS, icon: Settings, label: 'Settings' },
  ];

  return (
    <aside 
      className={`fixed left-0 top-0 h-full bg-white border-r border-slate-200 transition-all duration-300 z-50 flex flex-col ${
        isSidebarOpen ? 'w-64' : 'w-20'
      }`}
    >
      <div className="p-6 flex items-center gap-3">
        <div className="bg-blue-600 p-2 rounded-xl">
          <GraduationCap className="w-6 h-6 text-white" />
        </div>
        {isSidebarOpen && <h1 className="font-bold text-xl text-slate-800">StudyFlow</h1>}
      </div>

      <nav className="flex-1 px-4 mt-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.view}
            onClick={() => setView(item.view)}
            className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all ${
              currentView === item.view 
                ? 'bg-blue-50 text-blue-600 font-medium' 
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {isSidebarOpen && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      <button
        onClick={() => setSidebar(!isSidebarOpen)}
        className="absolute -right-3 top-20 bg-white border border-slate-200 rounded-full p-1 text-slate-400 hover:text-slate-600 shadow-sm"
      >
        {isSidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>

      {isSidebarOpen && (
        <div className="p-4 mx-4 mb-6 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
          <p className="text-xs font-medium opacity-80 mb-2 uppercase">Study Streak</p>
          <p className="text-sm font-semibold mb-4">You're on a 3-day streak! 🔥</p>
          <button className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-sm font-medium py-2 rounded-lg transition-colors">
            Share Progress
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
