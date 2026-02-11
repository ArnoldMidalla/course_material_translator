
import React from 'react';
import { useStore } from './store';
import { AppView } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import StudyView from './components/StudyView';
import CoursesView from './components/CoursesView';
import ScheduleView from './components/ScheduleView';

const App: React.FC = () => {
  const { currentView, isSidebarOpen } = useStore();

  const renderContent = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard />;
      case AppView.STUDY:
        return <StudyView />;
      case AppView.COURSES:
        return <CoursesView />;
      case AppView.SCHEDULE:
        return <ScheduleView />;
      case AppView.SETTINGS:
        return <div className="p-12 text-center text-slate-400">Settings panel coming soon...</div>;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50">
      <Sidebar />
      <div className={`flex flex-col flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <Header />
        <main className="flex-1 overflow-y-auto relative bg-slate-50 custom-scrollbar">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
