import React, { useState, useEffect } from 'react';
import { 
  Folder, 
  CheckCircle2, 
  Activity, 
  Clock, 
  TrendingUp,
  Search,
  ExternalLink,
  Plus,
  RefreshCw,
  Edit,
  Trash2,
  Calendar,
  AlertTriangle,
  UserCheck,
  Briefcase,
  FileText
} from 'lucide-react';
import StatCard from '../components/StatCard';
import ProgressCard from '../components/ProgressCard';
import ActivityCard from '../components/ActivityCard';
import projectService from '../services/projectService';
import activityService from '../services/activityService';
import logService from '../services/logService';
import authService from '../services/authService';

export default function Dashboard({ onOpenAddProject, onOpenEditProject, onOpenViewProject, onDeleteProject, currentUser, reloadFlag, showToast }) {
  const [projects, setProjects] = useState([]);
  const [activities, setActivities] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [stats, setStats] = useState([
    { id: 1, title: 'Internship Progress', value: '0%', icon: TrendingUp, color: 'indigo', trend: 'Average', trendType: 'up' },
    { id: 2, title: 'Active Projects', value: 0, icon: Folder, color: 'purple', trend: 'Ongoing', trendType: 'up' },
    { id: 3, title: 'Completed Projects', value: 0, icon: CheckCircle2, color: 'emerald', trend: 'Completed', trendType: 'up' },
    { id: 4, title: 'Daily Work Logs', value: 0, icon: FileText, color: 'amber', trend: 'Logs filed', trendType: 'up' },
  ]);
  const [overallProgress, setOverallProgress] = useState(0);
  const [completedTasksCount, setCompletedTasksCount] = useState(0);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      
      const rawProjects = await projectService.getProjects();
      const projectList = Array.isArray(rawProjects) ? rawProjects : [];

      const rawActivities = await activityService.getActivities();
      const activityList = Array.isArray(rawActivities) ? rawActivities : [];

      const rawLogs = await logService.getDailyLogs();
      const dailyLogs = Array.isArray(rawLogs) ? rawLogs : [];

      const rawSupervisors = await authService.getSupervisors();
      const supervisorList = Array.isArray(rawSupervisors) ? rawSupervisors : [];

      setProjects(projectList);
      setActivities(activityList);
      setSupervisors(supervisorList);

      const total = projectList.length;
      const completed = projectList.filter(p => p && p.status === 'Completed').length;
      const ongoing = projectList.filter(p => p && (p.status === 'Development' || p.status === 'Testing')).length;
      const totalLogs = dailyLogs.length;

      let progressSum = 0;
      projectList.forEach(p => {
        if (p && typeof p.progress === 'number') {
          progressSum += p.progress;
        }
      });
      const avgProgress = total > 0 ? Math.round(progressSum / total) : 0;

      setOverallProgress(avgProgress);
      setCompletedTasksCount(completed);

      // Filter and sort deadlines (upcoming only)
      const sortedDeadlines = projectList
        .filter(p => p && p.status !== 'Completed' && p.deadline)
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 2);
      setUpcomingDeadlines(sortedDeadlines);

      setStats([
        { id: 1, title: 'Internship Progress', value: `${avgProgress}%`, icon: TrendingUp, color: 'indigo', trend: 'Average', trendType: 'up' },
        { id: 2, title: 'Active Projects', value: ongoing, icon: Folder, color: 'purple', trend: 'Ongoing', trendType: 'up' },
        { id: 3, title: 'Completed Projects', value: completed, icon: CheckCircle2, color: 'emerald', trend: 'Completed', trendType: 'up' },
        { id: 4, title: 'Daily Work Logs', value: totalLogs, icon: FileText, color: 'amber', trend: 'Logs filed', trendType: 'up' },
      ]);
    } catch (error) {
      console.error('Error fetching dashboard statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [reloadFlag]);

  const techStats = React.useMemo(() => {
    const stats = {};
    (projects || []).forEach(p => {
      (p.technologies || []).forEach(tech => {
        if (!stats[tech]) stats[tech] = { name: tech, count: 0 };
        stats[tech].count++;
      });
    });
    return Object.values(stats).sort((a, b) => b.count - a.count);
  }, [projects]);

  const filteredProjects = (projects || []).filter(project => {
    if (!project) return false;
    const matchesSearch = (project.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (project.category || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filter === 'All') return matchesSearch;
    return project.category === filter && matchesSearch;
  });

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-danger-500/10 text-rose-400 border-rose-500/20';
      case 'Medium': return 'bg-warning-500/10 text-amber-400 border-amber-500/20';
      case 'Low': return 'bg-primary-500/10 text-indigo-400 border-indigo-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'bg-success-500/10 text-emerald-400 border-emerald-500/20';
      case 'Testing': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'Development': return 'bg-primary-500/10 text-indigo-400 border-indigo-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const getApprovalBadgeClass = (status) => {
    switch (status) {
      case 'Approved': return 'bg-success-500/10 text-emerald-400 border-emerald-500/20';
      case 'Revisions Required': return 'bg-warning-500/10 text-amber-400 border-warning-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Welcome Panel */}
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary-600/10 to-transparent rounded-full blur-3xl pointer-events-none -mr-16 -mt-16"></div>
        
        <div className="flex items-center gap-5">
          <div className="hidden sm:flex relative">
            {currentUser?.avatar ? (
              <img 
                src={currentUser.avatar} 
                alt={currentUser?.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-primary-500/30 shadow-lg shadow-primary-500/10"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-slate-800 border-2 border-primary-500/30 flex items-center justify-center shadow-lg shadow-primary-500/10">
                <span className="text-primary-400 font-bold text-2xl">
                  {currentUser?.name ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'U'}
                </span>
              </div>
            )}
            <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-success-500 border-[3px] border-dark-900 rounded-full"></span>
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
              Welcome, {currentUser?.name || 'Chamoda Sadaruwan'} 👋
            </h2>
            <p className="text-sm text-slate-400 mt-1 flex flex-col">
              <span>{currentUser?.designation || 'Data Analyst'}</span>
              <span>DIMO PLC</span>
            </p>
          </div>
        </div>
        <div>
          {(projects || []).length === 0 && (
            <span className="inline-block mt-2 bg-warning-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide">
              Internship not started yet
            </span>
          )}
        </div>

        <div className="flex gap-3">
          <button 
            onClick={loadData}
            className="glass-card hover:bg-white/5 border border-white/10 p-2.5 rounded-xl text-xs text-white transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          {(currentUser?.role === 'coordinator' || currentUser?.role === 'intern') && (
            <button 
              onClick={onOpenAddProject}
              className="bg-primary-600 hover:bg-primary-500 text-white font-medium text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-lg hover:shadow-primary-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>New Project</span>
            </button>
          )}
        </div>
      </div>

      {loading && projects.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-xs font-semibold">
          Fetching dashboard metrics...
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(stats || []).map((stat) => (
              <StatCard
                key={stat.id}
                title={stat.title}
                value={stat.value}
                icon={stat.icon}
                color={stat.color}
                trend={stat.trend}
                trendType={stat.trendType}
              />
            ))}
          </div>

          {/* Technical Skills Section */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5">
            <h3 className="text-base font-bold text-white tracking-wide mb-1">Technical Skills Demonstrated</h3>
            <p className="text-xs text-slate-400 mb-4">Technologies utilized across your DIMO PLC projects</p>
            {techStats.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {techStats.map(skill => (
                  <div key={skill.name} className="bg-slate-900/50 border border-white/5 p-3 rounded-xl flex flex-col justify-between">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-md bg-primary-500/20 text-primary-400 flex items-center justify-center font-bold text-[10px]">
                        {skill.name.substring(0, 1).toUpperCase()}
                      </div>
                      <span className="text-xs font-semibold text-slate-200 truncate" title={skill.name}>{skill.name}</span>
                    </div>
                    <div>
                      <div className="flex justify-between items-end mb-1">
                        <span className="text-[10px] text-slate-400">{skill.count} {skill.count === 1 ? 'Project' : 'Projects'}</span>
                        <span className="text-[9px] text-primary-400 font-bold">1 Yr Exp</span>
                      </div>
                      <div className="w-full bg-slate-950/40 rounded-full h-1 border border-white/5 overflow-hidden">
                        <div className="bg-primary-500 h-full rounded-full" style={{ width: `${Math.min(100, skill.count * 20)}%` }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-slate-500 text-xs py-4">No technologies tracked yet. Add technologies to your projects.</div>
            )}
          </div>

          {/* Middle Analytics & Deadlines & Supervisors */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <ProgressCard percentage={overallProgress} totalTasks={(projects || []).length * 5} completedTasks={completedTasksCount * 5} />

            {/* Assigned Supervisors & Upcoming Deadlines combined widget */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col justify-between h-[300px]">
              <div>
                <h3 className="text-sm font-bold text-white tracking-wide">Assigned Supervisors</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">DIMO PLC engineering review team</p>
              </div>

              {/* Supervisors list */}
              <div className="space-y-3 my-2 overflow-y-auto pr-1">
                {(supervisors || []).length > 0 ? (
                  (supervisors || []).map((sup) => (
                    <div key={sup._id} className="flex items-center gap-3">
                      <img 
                        src={sup.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=128&auto=format&fit=crop'} 
                        alt={sup.name}
                        className="w-9 h-9 rounded-full border border-white/10 object-cover"
                      />
                      <div>
                        <p className="text-xs font-bold text-white leading-normal">{sup.name}</p>
                        <p className="text-[9px] text-slate-400">{sup.email} | DIMO</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-slate-500 text-xs py-4">No supervisors loaded.</div>
                )}
              </div>

              {/* Upcoming Deadlines */}
              <div className="border-t border-white/5 pt-3">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Upcoming Targets</h4>
                <div className="space-y-2">
                  {(upcomingDeadlines || []).length > 0 ? (
                    (upcomingDeadlines || []).map((proj) => (
                      <div key={proj._id} className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-300 font-medium truncate max-w-[150px]">{proj.name}</span>
                        <span className="text-[9px] text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded font-bold uppercase">
                          {new Date(proj.deadline).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-[10px] text-slate-500">No active project deadlines.</div>
                  )}
                </div>
              </div>
            </div>

            <ActivityCard activities={activities || []} />
          </div>

          {/* Project List Table */}
          <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
            <div className="p-5 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-950/20">
              <div>
                <h3 className="text-base font-bold text-white tracking-wide">Internship Project Tracking</h3>
                <p className="text-xs text-slate-400 mt-1">Manage project allocations, milestones, department, supervisor approvals, and deadlines</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <div className="relative w-full sm:w-48">
                  <span className="absolute inset-y-0 left-2.5 flex items-center pointer-events-none text-slate-500">
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  <input 
                    type="text" 
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full glass-input pl-8 pr-3 py-1.5 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>

                <div className="flex bg-slate-900 border border-white/5 p-1 rounded-xl">
                  {['All', 'Call Center', 'Complaint Governance Unit', 'CX Governance', 'Call Quality', 'Data Analytics'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setFilter(tab)}
                      className={`px-3 py-1 rounded-lg text-[10px] font-bold tracking-wide uppercase transition-all ${
                        filter === tab
                          ? 'bg-primary-600 text-white shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tab === 'Complaint Governance Unit' ? 'CGU' : tab}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-slate-950/10 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                    <th className="py-4 px-6">Project Name</th>
                    <th className="py-4 px-6">Supervisor Review</th>
                    <th className="py-4 px-6">Milestone Progress</th>
                    <th className="py-4 px-6">Priority</th>
                    <th className="py-4 px-6">Target Deadline</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {filteredProjects.length > 0 ? (
                    filteredProjects.map((project) => (
                      <tr key={project._id} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="py-4 px-6">
                          <div className="font-semibold text-white group-hover:text-primary-400 transition-colors text-sm">
                            {project.name}
                          </div>
                          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                            <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded border border-white/5 font-semibold">
                              {project.category}
                            </span>
                            <span className="text-[9px] bg-slate-900 text-primary-400 px-1.5 py-0.5 rounded border border-primary-500/15 font-semibold">
                              Dept: {project.department || 'Engineering'}
                            </span>
                          </div>
                        </td>

                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            {project.supervisor ? (
                              <img 
                                src={project.supervisor.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=128&auto=format&fit=crop'} 
                                alt={project.supervisor.name}
                                className="w-6 h-6 rounded-full border border-white/10 object-cover"
                                title={project.supervisor.name}
                              />
                            ) : (
                              <span className="w-6 h-6 bg-slate-800 border border-white/5 rounded-full block"></span>
                            )}
                            <div className="flex flex-col gap-0.5">
                              <span className="text-xs text-slate-200 font-medium">
                                {project.supervisor?.name || 'Unassigned'}
                              </span>
                              <span className={`px-1.5 py-0.5 rounded border text-[8px] font-bold uppercase w-fit ${getApprovalBadgeClass(project.approvalStatus)}`}>
                                {project.approvalStatus || 'Pending'}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-6">
                          <div className="w-40">
                            <div className="flex justify-between items-center text-[10px] font-semibold text-slate-400 mb-1">
                              <span className={`px-1.5 py-0.5 rounded-md border text-[9px] ${getStatusColor(project.status)}`}>
                                {project.status}
                              </span>
                              <span className="text-slate-200">{project.progress}%</span>
                            </div>
                            <div className="w-full bg-slate-950/40 rounded-full h-1.5 border border-white/5 overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-500 ${
                                  project.status === 'Completed' 
                                    ? 'bg-success-500' 
                                    : project.status === 'Testing'
                                    ? 'bg-purple-500'
                                    : 'bg-primary-500'
                                }`}
                                style={{ width: `${project.progress}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${getPriorityColor(project.priority)}`}>
                            {project.priority}
                          </span>
                        </td>

                        <td className="py-4 px-6 text-xs text-slate-400 font-medium">
                          {new Date(project.deadline).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </td>

                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {(currentUser?.role === 'coordinator' || currentUser?.role === 'intern') && (
                              <>
                                <button 
                                  onClick={() => onOpenEditProject(project)}
                                  className="p-1.5 hover:text-primary-400 rounded-lg hover:bg-white/5 text-slate-400 transition-colors"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => onDeleteProject(project._id)}
                                  className="p-1.5 hover:text-danger-500 rounded-lg hover:bg-white/5 text-slate-400 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            <button 
                              onClick={() => onOpenViewProject(project)}
                              className="p-1.5 hover:text-white rounded-lg hover:bg-white/5 text-slate-400 transition-colors"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-slate-500 text-xs font-medium">
                        No projects available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
