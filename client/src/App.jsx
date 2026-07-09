import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import Interns from './pages/Interns';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Login from './pages/Login';
import AddProjectModal from './components/AddProjectModal';
import EditProjectModal from './components/EditProjectModal';
import ViewProjectModal from './components/ViewProjectModal';
import authService from './services/authService';
import projectService from './services/projectService';
import { X, CheckCircle, AlertCircle, Info, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentEditingProject, setCurrentEditingProject] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentViewingProject, setCurrentViewingProject] = useState(null);
  const [reloadFlag, setReloadFlag] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Theme & Notifications state
  const [theme, setTheme] = useState('dark');
  const [toasts, setToasts] = useState([]);

  // Validate session token on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
    setAuthLoading(false);
  }, []);

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const handleLoginSuccess = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
      showToast(`Welcome back, ${JSON.parse(storedUser).name}!`, 'success');
    }
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setActiveTab('dashboard');
    showToast('Logged out successfully', 'info');
  };

  const handleAddProject = async (projectData) => {
    try {
      await projectService.createProject(projectData);
      setReloadFlag(prev => prev + 1);
      showToast('Project created successfully!', 'success');
    } catch (error) {
      showToast(`Error creating project: ${error.message}`, 'danger');
    }
  };

  const handleOpenEditModal = (project) => {
    setCurrentEditingProject(project);
    setIsEditModalOpen(true);
  };

  const handleOpenViewModal = (project) => {
    setCurrentViewingProject(project);
    setIsViewModalOpen(true);
  };

  const handleUpdateProject = async (id, projectData) => {
    try {
      await projectService.updateProject(id, projectData);
      setReloadFlag(prev => prev + 1);
      showToast('Project updated successfully!', 'success');
    } catch (error) {
      showToast(`Error updating project: ${error.message}`, 'danger');
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await projectService.deleteProject(id);
      setReloadFlag(prev => prev + 1);
      showToast('Project deleted successfully!', 'success');
    } catch (error) {
      showToast(`Error deleting project: ${error.message}`, 'danger');
    }
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    showToast(`Switched to ${theme === 'dark' ? 'Light' : 'Dark'} mode`, 'info');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#060a13] flex items-center justify-center text-slate-400 text-xs font-semibold">
        Verifying Session...
      </div>
    );
  }

  // Render Login page if not authenticated
  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // Render Page module dynamically
  const renderView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            onOpenAddProject={() => setIsAddModalOpen(true)} 
            onOpenEditProject={handleOpenEditModal}
            onOpenViewProject={handleOpenViewModal}
            onDeleteProject={handleDeleteProject}
            currentUser={currentUser} 
            reloadFlag={reloadFlag} 
            showToast={showToast}
          />
        );
      case 'projects':
        return (
          <Projects 
            onOpenAddProject={() => setIsAddModalOpen(true)} 
            onOpenEditProject={handleOpenEditModal}
            onOpenViewProject={handleOpenViewModal}
            onDeleteProject={handleDeleteProject}
            currentUser={currentUser} 
            reloadFlag={reloadFlag} 
          />
        );
      case 'tasks':
        return <Tasks currentUser={currentUser} showToast={showToast} />;
      case 'interns':
        return <Interns />;
      case 'analytics':
        return <Analytics reloadFlag={reloadFlag} />;
      case 'settings':
        return <Settings handleLogout={handleLogout} toggleTheme={toggleTheme} theme={theme} currentUser={currentUser} />;
      default:
        return (
          <Dashboard 
            onOpenAddProject={() => setIsAddModalOpen(true)} 
            onOpenEditProject={handleOpenEditModal}
            onOpenViewProject={handleOpenViewModal}
            onDeleteProject={handleDeleteProject}
            currentUser={currentUser} 
            reloadFlag={reloadFlag} 
            showToast={showToast}
          />
        );
    }
  };

  return (
    <div className={`relative min-h-screen bg-[#060a13] text-slate-100 flex overflow-hidden transition-colors duration-300 ${theme === 'light' ? 'light-theme' : ''}`}>
      {/* Background Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full blur-[150px] ambient-glow-1 opacity-60 pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[150px] ambient-glow-2 opacity-50 pointer-events-none z-0"></div>
      <div className="absolute top-[30%] right-[15%] w-[40%] h-[40%] rounded-full blur-[150px] ambient-glow-3 opacity-30 pointer-events-none z-0"></div>

      {/* Collapsible Left Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} currentUser={currentUser} onLogout={handleLogout} />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative z-10">
        {/* Top Navbar Header */}
        <Navbar activeTab={activeTab} onOpenAddProject={() => setIsAddModalOpen(true)} currentUser={currentUser} toggleTheme={toggleTheme} theme={theme} />

        {/* Viewport Scroll Area */}
        <main className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <div className="max-w-7xl mx-auto animate-fade-in">
            {renderView()}
          </div>
        </main>
      </div>

      {/* Add Project Form Modal overlay */}
      <AddProjectModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={handleAddProject} 
      />

      {/* Edit Project Form Modal overlay */}
      <EditProjectModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        onUpdate={handleUpdateProject} 
        project={currentEditingProject}
      />

      {/* View Project Details Modal overlay */}
      <ViewProjectModal 
        isOpen={isViewModalOpen} 
        onClose={() => setIsViewModalOpen(false)} 
        project={currentViewingProject}
      />

      {/* Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`p-4 rounded-2xl glass-panel border shadow-2xl flex items-center justify-between gap-3 animate-float transition-all ${
              toast.type === 'success' ? 'border-success-500/25 bg-success-500/5 text-success-400' :
              toast.type === 'warning' ? 'border-warning-500/25 bg-warning-500/5 text-warning-400' :
              toast.type === 'danger' ? 'border-danger-500/25 bg-danger-500/5 text-rose-400' :
              'border-primary-500/25 bg-primary-500/5 text-primary-400'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === 'success' && <CheckCircle className="w-5 h-5 shrink-0" />}
              {toast.type === 'warning' && <AlertCircle className="w-5 h-5 shrink-0" />}
              {toast.type === 'danger' && <AlertCircle className="w-5 h-5 shrink-0" />}
              {toast.type === 'info' && <Info className="w-5 h-5 shrink-0" />}
              <span className="text-xs font-semibold leading-normal">{toast.message}</span>
            </div>
            <button
              onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
              className="p-1 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
