import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Briefcase, 
  CheckSquare, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  GraduationCap
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, currentUser, onLogout }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', name: 'Projects', icon: Briefcase },
    { id: 'tasks', name: 'Tasks', icon: CheckSquare },
    { id: 'interns', name: 'Interns', icon: Users },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  return (
    <aside 
      className={`glass-panel border-r border-white/5 min-h-screen flex flex-col transition-all duration-300 relative z-20 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Sidebar Header / Logo */}
      <div className="p-5 flex items-center gap-3 border-b border-white/5 h-16 justify-between">
        {!isCollapsed && (
          <div className="flex items-center gap-2.5">
            <div className="bg-primary-600/20 p-2 rounded-xl border border-primary-500/30">
              <GraduationCap className="w-6 h-6 text-primary-400" />
            </div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-primary-400 bg-clip-text text-transparent">
              InternTrack <span className="text-primary-400 font-semibold">Pro</span>
            </span>
          </div>
        )}
        {isCollapsed && (
          <div className="bg-primary-600/20 p-2 rounded-xl border border-primary-500/30 mx-auto">
            <GraduationCap className="w-6 h-6 text-primary-400" />
          </div>
        )}
        
        {/* Collapse Button */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-20 bg-[#0f172a] border border-white/10 text-slate-400 hover:text-white rounded-full p-1 shadow-md hover:bg-slate-800 transition-colors hidden md:block"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative ${
                isActive 
                  ? 'bg-primary-600/20 text-white font-medium border-l-4 border-primary-500 shadow-[inset_0_0_12px_rgba(99,102,241,0.15)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border-l-4 border-transparent'
              }`}
            >
              <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
                isActive ? 'text-primary-400' : 'text-slate-400 group-hover:text-slate-300'
              }`} />
              
              {!isCollapsed && (
                <span className="text-sm tracking-wide">{item.name}</span>
              )}

              {/* Collapsed Tooltip */}
              {isCollapsed && (
                <div className="absolute left-16 bg-dark-900 border border-white/10 text-white text-xs px-2.5 py-1.5 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 whitespace-nowrap shadow-xl">
                  {item.name}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer User Section */}
      <div className="p-4 border-t border-white/5 bg-slate-950/20">
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="relative">
            {currentUser?.avatar ? (
              <img 
                src={currentUser.avatar} 
                alt={currentUser?.name}
                className="w-10 h-10 rounded-xl object-cover border border-primary-500/30"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-primary-500/30 flex items-center justify-center">
                <span className="text-primary-400 font-bold text-sm">
                  {currentUser?.name ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'U'}
                </span>
              </div>
            )}
            <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-success-500 border-2 border-dark-900 rounded-full"></span>
          </div>

          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{currentUser?.name}</p>
              <p className="text-[10px] text-slate-400 truncate capitalize">
                {currentUser?.designation || (currentUser?.role === 'intern' ? 'Data Analyst' : currentUser?.role)}
              </p>
            </div>
          )}

          {!isCollapsed && (
            <button 
              onClick={onLogout}
              className="text-slate-400 hover:text-danger-500 transition-colors p-1.5 rounded-lg hover:bg-white/5"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
