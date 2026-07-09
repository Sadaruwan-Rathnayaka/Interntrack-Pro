import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Search, 
  Plus, 
  Calendar, 
  User, 
  RefreshCw, 
  Edit, 
  Trash2, 
  LayoutGrid, 
  Kanban,
  Download,
  Printer,
  ChevronRight,
  ChevronLeft,
  MessageSquare,
  ClipboardList,
  CheckCircle,
  FileCheck
} from 'lucide-react';
import projectService from '../services/projectService';

export default function Projects({ onOpenAddProject, onOpenEditProject, onOpenViewProject, onDeleteProject, currentUser, reloadFlag }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'grid'
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [techFilter, setTechFilter] = useState('All');

  // Review states
  const [reviewingProjectId, setReviewingProjectId] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('Approved');
  const [reviewComments, setReviewComments] = useState('');

  const columns = ['Planning', 'Development', 'Testing', 'Completed'];

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await projectService.getProjects();
      setProjects(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading projects list:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [reloadFlag]);

  const handleStatusChange = async (projectId, newStatus) => {
    try {
      const proj = projects.find(p => p._id === projectId);
      if (!proj) return;
      
      await projectService.updateProject(projectId, {
        ...proj,
        intern: proj.intern?._id || proj.intern || null,
        supervisor: proj.supervisor?._id || proj.supervisor || null,
        status: newStatus
      });
      loadProjects();
    } catch (error) {
      console.error('Error updating project status in Kanban:', error);
    }
  };

  const handleProjectReviewSubmit = async (e, projectId) => {
    e.preventDefault();
    try {
      await projectService.reviewProject(projectId, reviewStatus, reviewComments);
      setReviewingProjectId(null);
      setReviewComments('');
      loadProjects();
    } catch (error) {
      console.error('Error submitting project review:', error);
    }
  };

  const exportToCSV = () => {
    const headers = ['Project Name', 'Category', 'Assigned Intern', 'Department', 'Supervisor', 'Status', 'Progress (%)', 'Priority', 'Approval Status', 'Supervisor Comments', 'Review Date', 'Deadline'];
    const rows = projects.map(p => [
      p.name,
      p.category,
      p.intern?.name || 'Unassigned',
      p.department || 'Engineering',
      p.supervisor?.name || 'Unassigned',
      p.status,
      p.progress,
      p.priority,
      p.approvalStatus || 'Pending',
      p.supervisorComments || '',
      p.reviewDate ? new Date(p.reviewDate).toLocaleDateString() : 'N/A',
      new Date(p.deadline).toLocaleDateString()
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "interntrack_pro_personalized_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const triggerPDFExport = () => {
    window.print();
  };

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

  const allTechnologies = Array.from(new Set((projects || []).flatMap(p => p.technologies || []))).sort();

  const filtered = (projects || []).filter(p => {
    if (!p) return false;
    const matchesSearch = (p.name || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (p.category || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (p.department && p.department.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    const matchesTech = techFilter === 'All' || (p.technologies && p.technologies.includes(techFilter));

    return matchesSearch && matchesCategory && matchesTech;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-wide">Project Hub & Kanban Board</h2>
          <p className="text-xs text-slate-400 mt-1">Review active project specifications, objectives, and assign developers</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Export controls */}
          <button 
            onClick={exportToCSV}
            className="bg-slate-900 border border-white/5 text-slate-300 hover:text-white px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-colors font-medium"
            title="Export Excel (CSV)"
          >
            <Download className="w-4 h-4" />
            <span>Excel</span>
          </button>
          
          <button 
            onClick={triggerPDFExport}
            className="bg-slate-900 border border-white/5 text-slate-300 hover:text-white px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-colors font-medium"
            title="Export PDF (Print)"
          >
            <Printer className="w-4 h-4" />
            <span>PDF Print</span>
          </button>

          {/* Toggle View Mode */}
          <div className="bg-slate-900 border border-white/5 p-1 rounded-xl flex gap-1">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'kanban' ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Kanban className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'grid' ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <button 
            onClick={loadProjects}
            className="glass-card hover:bg-white/5 border border-white/10 p-2.5 rounded-xl text-xs text-white transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          {(currentUser?.role === 'coordinator' || currentUser?.role === 'intern') && (
            <button 
              onClick={onOpenAddProject}
              className="bg-primary-600 hover:bg-primary-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-lg hover:shadow-primary-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>New Project</span>
            </button>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="glass-panel p-4 rounded-xl flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input 
            type="text" 
            placeholder="Search projects by title, category, department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full glass-input pl-10 pr-4 py-2.5 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
          />
        </div>
        
        <div className="flex gap-3">
          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="glass-input py-2.5 px-3 rounded-xl text-xs text-slate-300 focus:outline-none cursor-pointer border border-white/5 bg-[#0f172a]"
          >
            <option value="All">All Categories</option>
            <option value="Call Center">Call Center</option>
            <option value="Complaint Governance Unit">Complaint Governance Unit</option>
            <option value="CX Governance">CX Governance</option>
            <option value="Call Quality">Call Quality</option>
            <option value="Data Analytics">Data Analytics</option>
          </select>

          <select 
            value={techFilter}
            onChange={(e) => setTechFilter(e.target.value)}
            className="glass-input py-2.5 px-3 rounded-xl text-xs text-slate-300 focus:outline-none cursor-pointer border border-white/5 bg-[#0f172a]"
          >
            <option value="All">All Technologies</option>
            {allTechnologies.map(tech => (
              <option key={tech} value={tech}>{tech}</option>
            ))}
          </select>
        </div>
      </div>

      {loading && projects.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-xs font-semibold">
          Loading projects data...
        </div>
      ) : viewMode === 'kanban' ? (
        /* Kanban Columns View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {columns.map(col => {
            const colProjects = filtered.filter(p => p.status === col);
            return (
              <div key={col} className="glass-panel rounded-2xl border border-white/5 p-4 flex flex-col min-h-[500px]">
                {/* Column Header */}
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      col === 'To Do' ? 'bg-slate-400' :
                      col === 'In Progress' ? 'bg-primary-500' :
                      col === 'Testing' ? 'bg-purple-500' :
                      'bg-success-500'
                    }`}></span>
                    <span className="text-xs font-bold text-white uppercase tracking-wider">{col}</span>
                  </div>
                  <span className="bg-slate-900 border border-white/5 text-[10px] text-slate-400 px-2 py-0.5 rounded-full font-bold">
                    {colProjects.length}
                  </span>
                </div>

                {/* Cards List */}
                <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                  {colProjects.map(proj => (
                    <div key={proj._id} className="glass-card p-4 rounded-xl relative group border border-white/5 flex flex-col justify-between min-h-[220px] hover:border-primary-500/30 transition-all">
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-[8px] bg-slate-900 border border-white/5 text-slate-400 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                            {proj.category}
                          </span>
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${getPriorityColor(proj.priority)}`}>
                            {proj.priority}
                          </span>
                        </div>
                        
                        <div className="flex justify-between items-start gap-1">
                          <h4 
                            onClick={() => onOpenViewProject(proj)}
                            className="text-xs font-bold text-white leading-normal line-clamp-2 cursor-pointer hover:text-primary-400 transition-colors"
                          >
                            {proj.name}
                          </h4>
                          {(currentUser?.role === 'coordinator' || currentUser?.role === 'intern') && (
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => onOpenEditProject(proj)}
                                className="p-0.5 text-slate-400 hover:text-primary-400"
                              >
                                <Edit className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Tech Chips */}
                        {proj.technologies && proj.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {proj.technologies.slice(0, 3).map(tech => (
                              <span key={tech} className="text-[7px] font-bold uppercase tracking-wide bg-primary-500/10 text-primary-400 border border-primary-500/20 px-1 py-0.5 rounded">
                                {tech}
                              </span>
                            ))}
                            {proj.technologies.length > 3 && (
                              <span className="text-[7px] font-bold uppercase tracking-wide bg-slate-800 text-slate-400 border border-white/5 px-1 py-0.5 rounded">
                                +{proj.technologies.length - 3}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Progress Bar inside Kanban Card */}
                        <div className="mt-2">
                          <div className="flex justify-between text-[8px] font-semibold text-slate-400 mb-0.5">
                            <span>Progress</span>
                            <span className="text-white">{proj.progress}%</span>
                          </div>
                          <div className="w-full bg-slate-950/40 rounded-full h-1 border border-white/5 overflow-hidden">
                            <div className="bg-primary-500 h-full rounded-full" style={{ width: `${proj.progress}%` }}></div>
                          </div>
                        </div>

                        {/* Approval Status Badge & Comments summary */}
                        <div className="mt-2 flex flex-wrap gap-1 items-center justify-between">
                          <span className={`px-1.5 py-0.5 rounded border text-[8px] font-bold uppercase ${getApprovalBadgeClass(proj.approvalStatus)}`}>
                            {proj.approvalStatus || 'Pending'}
                          </span>
                          {proj.reviewDate && (
                            <span className="text-[7.5px] text-slate-500">
                              Reviewed: {new Date(proj.reviewDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </span>
                          )}
                        </div>

                        {proj.supervisorComments && (
                          <div className="mt-2 bg-slate-950/40 p-2 rounded-lg border border-white/5 text-[9px] text-slate-400 italic">
                            "{proj.supervisorComments}"
                          </div>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="border-t border-white/5 pt-2 mt-2 text-[9px] font-semibold text-slate-400">
                        {/* Supervisor details */}
                        <div className="flex justify-between items-center text-slate-300">
                          <span className="flex items-center gap-1">
                            {proj.supervisor ? (
                              <img 
                                src={proj.supervisor.avatar} 
                                alt={proj.supervisor.name} 
                                className="w-4.5 h-4.5 rounded-full object-cover border border-white/10"
                              />
                            ) : (
                              <User className="w-4 h-4 text-slate-500" />
                            )}
                            <span className="truncate max-w-[80px] text-[8.5px]">{proj.supervisor?.name || 'Unassigned'}</span>
                          </span>
                          <span className="text-[8px] text-slate-500">
                            {new Date(proj.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        </div>

                        {/* Review Action form toggle (Supervisor only) */}
                        {(currentUser?.role === 'supervisor' || currentUser?.role === 'coordinator') && (
                          <div className="mt-2 border-t border-white/5 pt-2 flex flex-col gap-1.5">
                            {reviewingProjectId === proj._id ? (
                              <form onSubmit={(e) => handleProjectReviewSubmit(e, proj._id)} className="space-y-1.5">
                                <div className="flex gap-1.5">
                                  <select 
                                    value={reviewStatus}
                                    onChange={(e) => setReviewStatus(e.target.value)}
                                    className="bg-[#0f172a] border border-white/15 text-[8.5px] text-slate-300 rounded p-1 flex-1 focus:outline-none"
                                  >
                                    <option value="Pending">Pending</option>
                                    <option value="Approved">Approved</option>
                                    <option value="Revisions Required">Revisions Required</option>
                                  </select>
                                  <button 
                                    type="submit"
                                    className="bg-primary-600 hover:bg-primary-500 text-white font-bold text-[8px] px-2 py-1 rounded"
                                  >
                                    Submit
                                  </button>
                                </div>
                                <input 
                                  type="text" 
                                  placeholder="Review comments..."
                                  value={reviewComments}
                                  onChange={(e) => setReviewComments(e.target.value)}
                                  className="w-full bg-slate-950/60 border border-white/10 rounded p-1 text-[8.5px] text-white focus:outline-none"
                                />
                                <button 
                                  type="button" 
                                  onClick={() => setReviewingProjectId(null)}
                                  className="text-[8px] text-slate-500 block text-right hover:text-slate-300"
                                >
                                  Cancel
                                </button>
                              </form>
                            ) : (
                              <div className="flex gap-1">
                                <button
                                  onClick={() => {
                                    setReviewingProjectId(proj._id);
                                    setReviewStatus(proj.approvalStatus || 'Approved');
                                    setReviewComments(proj.supervisorComments || '');
                                  }}
                                  className="flex-1 bg-slate-900 border border-white/10 hover:bg-white/5 text-[8.5px] text-slate-300 py-1 rounded flex items-center justify-center gap-1"
                                >
                                  <FileCheck className="w-3 h-3 text-primary-400" />
                                  <span>Review</span>
                                </button>
                                <button
                                  onClick={() => onOpenViewProject(proj)}
                                  className="bg-slate-900 border border-white/10 hover:bg-white/5 text-[8.5px] text-slate-300 p-1 rounded"
                                  title="View Specifications"
                                >
                                  Specs
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Shift Status Selector */}
                        {(currentUser?.role === 'coordinator' || currentUser?.role === 'intern') && (
                          <div className="flex justify-end gap-1 mt-2">
                            <select
                              value={proj.status}
                              onChange={(e) => handleStatusChange(proj._id, e.target.value)}
                              className="bg-[#0f172a] border border-white/10 text-[8px] text-slate-300 rounded p-0.5 focus:outline-none cursor-pointer"
                            >
                              {columns.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {colProjects.length === 0 && (
                    <div className="h-32 rounded-xl border border-dashed border-white/5 flex items-center justify-center text-slate-600 text-[10px] uppercase font-bold tracking-wider">
                      Empty Column
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Regular Specs Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(proj => (
            <div key={proj._id} className="glass-panel p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between h-[340px] group hover:border-primary-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary-500/5 to-transparent rounded-full blur-xl pointer-events-none"></div>
              
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-white/5 font-semibold">
                      {proj.category}
                    </span>
                    <span className="text-[9px] bg-slate-900 text-primary-400 px-1.5 py-0.5 rounded border border-primary-500/15 font-semibold">
                      {proj.department || 'Engineering'}
                    </span>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border ${
                    proj.status === 'Completed' ? 'bg-success-500/10 text-emerald-400 border-emerald-500/20' :
                    proj.status === 'Testing' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                    proj.status === 'In Progress' ? 'bg-primary-500/10 text-indigo-400 border-indigo-500/20' :
                    'bg-slate-500/10 text-slate-400 border-slate-500/20'
                  }`}>
                    {proj.status}
                  </span>
                </div>
                
                <div className="flex justify-between items-start gap-2">
                  <h3 
                    onClick={() => onOpenViewProject(proj)}
                    className="font-bold text-white text-sm group-hover:text-primary-400 transition-colors line-clamp-1 cursor-pointer"
                  >
                    {proj.name}
                  </h3>
                  
                  {(currentUser?.role === 'coordinator' || currentUser?.role === 'intern') && (
                    <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => onOpenEditProject(proj)}
                        className="p-1 text-slate-400 hover:text-primary-400 hover:bg-white/5 rounded transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => onDeleteProject(proj._id)}
                        className="p-1 text-slate-400 hover:text-danger-500 hover:bg-white/5 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                  {proj.description || 'No additional project specifications description available.'}
                </p>

                {/* Tech Chips */}
                {proj.technologies && proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {proj.technologies.slice(0, 4).map(tech => (
                      <span key={tech} className="text-[8px] font-bold uppercase tracking-wide bg-primary-500/10 text-primary-400 border border-primary-500/20 px-1.5 py-0.5 rounded">
                        {tech}
                      </span>
                    ))}
                    {proj.technologies.length > 4 && (
                      <span className="text-[8px] font-bold uppercase tracking-wide bg-slate-800 text-slate-400 border border-white/5 px-1.5 py-0.5 rounded">
                        +{proj.technologies.length - 4}
                      </span>
                    )}
                  </div>
                )}

                {/* Review status and date */}
                <div className="mt-3 flex items-center justify-between text-[10px]">
                  <span className={`px-2 py-0.5 rounded border font-bold uppercase ${getApprovalBadgeClass(proj.approvalStatus)}`}>
                    Review: {proj.approvalStatus || 'Pending'}
                  </span>
                  {proj.reviewDate && (
                    <span className="text-slate-500 font-semibold">
                      Reviewed on: {new Date(proj.reviewDate).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {proj.supervisorComments && (
                  <div className="mt-2.5 bg-slate-950/40 p-2.5 border border-white/5 rounded-xl text-slate-400 text-xs italic flex gap-1.5">
                    <MessageSquare className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
                    <span>"{proj.supervisorComments}"</span>
                  </div>
                )}
              </div>

              {/* Card Footer */}
              <div className="border-t border-white/5 pt-3 mt-3">
                <div className="mb-3">
                  <div className="flex justify-between text-[10px] font-semibold text-slate-400 mb-1">
                    <span>Milestone Completion</span>
                    <span className="text-white">{proj.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-950/40 rounded-full h-1 border border-white/5 overflow-hidden">
                    <div className="bg-primary-500 h-full rounded-full" style={{ width: `${proj.progress}%` }}></div>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold">
                  <span className="flex items-center gap-1.5">
                    {proj.supervisor ? (
                      <img 
                        src={proj.supervisor.avatar} 
                        alt={proj.supervisor.name} 
                        className="w-5 h-5 rounded-full border border-white/10 object-cover"
                      />
                    ) : (
                      <User className="w-4 h-4 text-slate-500" />
                    )}
                    <span className="text-slate-300">Supervisor: {proj.supervisor?.name || 'Unassigned'}</span>
                  </span>

                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>{new Date(proj.deadline).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                  </span>
                </div>

                {/* Review Form (Supervisor view in Grid Mode) */}
                {(currentUser?.role === 'supervisor' || currentUser?.role === 'coordinator') && (
                  <div className="mt-3.5 border-t border-white/5 pt-3.5">
                    {reviewingProjectId === proj._id ? (
                      <form onSubmit={(e) => handleProjectReviewSubmit(e, proj._id)} className="space-y-2">
                        <div className="flex gap-2">
                          <select 
                            value={reviewStatus}
                            onChange={(e) => setReviewStatus(e.target.value)}
                            className="bg-[#0f172a] border border-white/15 text-[10px] text-slate-300 rounded p-1.5 flex-1 focus:outline-none"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Revisions Required">Revisions Required</option>
                          </select>
                          <button 
                            type="submit"
                            className="bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs px-3 py-1 rounded-xl transition-all"
                          >
                            Submit
                          </button>
                        </div>
                        <input 
                          type="text" 
                          placeholder="Feedback comments..."
                          value={reviewComments}
                          onChange={(e) => setReviewComments(e.target.value)}
                          className="w-full bg-slate-950/60 border border-white/10 rounded-xl p-2 text-xs text-white focus:outline-none"
                        />
                        <button 
                          type="button" 
                          onClick={() => setReviewingProjectId(null)}
                          className="text-[10px] text-slate-500 block text-right hover:text-slate-300 w-full"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setReviewingProjectId(proj._id);
                            setReviewStatus(proj.approvalStatus || 'Approved');
                            setReviewComments(proj.supervisorComments || '');
                          }}
                          className="flex-1 bg-slate-900 border border-white/10 hover:bg-white/5 text-xs text-slate-300 py-1.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <FileCheck className="w-4 h-4 text-primary-400" />
                          <span>Review Specs</span>
                        </button>
                        <button
                          onClick={() => onOpenViewProject(proj)}
                          className="bg-slate-900 border border-white/10 hover:bg-white/5 text-xs text-slate-300 p-1.5 rounded-xl transition-colors"
                          title="View Details"
                        >
                          Specs Details
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}
