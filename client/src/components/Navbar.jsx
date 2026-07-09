import React from 'react';
import { 
  Search, 
  Bell, 
  Plus, 
  Calendar,
  ChevronDown,
  Sparkles,
  Sun,
  Moon
} from 'lucide-react';

export default function Navbar({ activeTab, onOpenAddProject, currentUser, toggleTheme, theme }) {
  // Format current date nicely
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard Overview';
      case 'projects': return 'Project Hub';
      case 'tasks': return 'Task Manager';
      case 'interns': return 'Intern Directory';
      case 'analytics': return 'Performance Analytics';
      case 'settings': return 'System Settings';
      default: return 'InternTrack Pro';
    }
  };

  return (
    <header className="glass-panel border-b border-white/5 h-16 px-6 flex items-center justify-between sticky top-0 z-10 backdrop-blur-md">
      {/* Page Title & Context */}
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-bold text-white tracking-wide">{getPageTitle()}</h1>
        <div className="hidden md:flex items-center gap-1.5 bg-primary-500/10 text-primary-400 border border-primary-500/20 px-2 py-0.5 rounded-full text-[10px] font-semibold">
          <Sparkles className="w-3 h-3" />
          <span className="capitalize">{currentUser?.designation || (currentUser?.role === 'intern' ? 'Data Analyst' : (currentUser?.role || 'Guest'))}</span>
        </div>
      </div>

      {/* Global Controls */}
      <div className="flex items-center gap-4">
        {/* Search Input */}
        <div className="relative hidden md:block w-64">
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input 
            type="text" 
            placeholder="Search projects, interns, tasks..."
            className="w-full glass-input pl-10 pr-4 py-1.5 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none"
          />
        </div>

        {/* Date Display */}
        <div className="hidden lg:flex items-center gap-2 text-slate-400 text-xs bg-slate-950/20 px-3 py-1.5 rounded-xl border border-white/5">
          <Calendar className="w-3.5 h-3.5 text-primary-400" />
          <span>{currentDate}</span>
        </div>

        {/* Action Button (only for coordinators) */}
        {currentUser?.role === 'coordinator' && (
          <button 
            onClick={onOpenAddProject}
            className="bg-primary-600 hover:bg-primary-500 text-white font-medium text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-lg hover:shadow-primary-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Project</span>
          </button>
        )}

        {/* Theme Toggler Button */}
        <button 
          onClick={toggleTheme}
          className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5"
        >
          {theme === 'dark' ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5 text-indigo-400" />}
        </button>

        {/* Notifications Icon with Indicator */}
        <button className="relative p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5">
          <Bell className="w-4.5 h-4.5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger-500 rounded-full border border-dark-900"></span>
        </button>

        {/* Divider */}
        <span className="h-6 w-px bg-white/10 hidden md:block"></span>

        {/* Current Active User Selection dropdown */}
        <div className="flex items-center gap-2 cursor-pointer hover:bg-white/5 p-1 rounded-lg transition-colors">
          <div className="relative">
            {currentUser?.avatar ? (
              <img 
                src={currentUser.avatar} 
                alt={currentUser?.name}
                className="w-7 h-7 rounded-lg object-cover border border-primary-500/30"
              />
            ) : (
              <div className="w-7 h-7 rounded-lg bg-slate-800 border border-primary-500/30 flex items-center justify-center">
                <span className="text-primary-400 font-bold text-[10px]">
                  {currentUser?.name ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'U'}
                </span>
              </div>
            )}
          </div>
          <span className="text-xs text-slate-300 font-medium hidden sm:inline-block">
            {currentUser?.name || 'User'}
          </span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </div>
      </div>
    </header>
  );
}
