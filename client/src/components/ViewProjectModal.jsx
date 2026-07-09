import React from 'react';
import { X, Calendar, User, Code, Layers, FileText, Download, CheckSquare } from 'lucide-react';

export default function ViewProjectModal({ isOpen, onClose, project }) {
  if (!isOpen || !project) return null;

  const downloadFile = (base64String, fileName) => {
    const link = document.createElement('a');
    link.href = base64String;
    link.download = fileName || 'attachment';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-[#020408]/85 backdrop-blur-sm" onClick={onClose}></div>

      {/* Modal content panel */}
      <div className="glass-panel w-full max-w-xl rounded-2xl border border-white/10 shadow-2xl relative z-10 overflow-hidden animate-float">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-600/10 rounded-full blur-2xl pointer-events-none"></div>

        {/* Header */}
        <div className="p-5 border-b border-white/5 flex items-center justify-between">
          <div>
            <span className="text-[9px] bg-slate-900 border border-white/5 text-slate-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
              {project.category || 'Data Analytics'}
            </span>
            <h3 className="text-base font-bold text-white tracking-wide mt-1">{project.name}</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-white/5 border border-transparent hover:border-white/5 text-slate-400 hover:text-white rounded-xl transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
          
          {/* Progress and Badges */}
          <div className="flex flex-wrap items-center gap-3 border-b border-white/5 pb-3">
            <span className={`px-2 py-0.5 rounded border text-[9px] font-bold uppercase ${getStatusColor(project.status)}`}>
              Status: {project.status}
            </span>
            <span className={`px-2 py-0.5 rounded border text-[9px] font-bold uppercase ${getPriorityColor(project.priority)}`}>
              Priority: {project.priority}
            </span>
            <span className="text-[10px] text-slate-400 font-semibold ml-auto">
              Progress: <span className="text-white">{project.progress}%</span>
            </span>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description</h4>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/20 p-3 rounded-xl border border-white/5">
              {project.description || 'No project description provided.'}
            </p>
          </div>

          {/* Details Row */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department</h4>
              <p className="text-slate-300 font-semibold">{project.department || 'Data Analytics'}</p>
            </div>
            <div className="space-y-1">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Technologies Used</h4>
              {project.technologies && project.technologies.length > 0 ? (
                <div className="flex flex-wrap gap-1 mt-1">
                  {project.technologies.map((tech, idx) => (
                    <span key={idx} className="bg-primary-500/20 text-primary-400 border border-primary-500/30 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider">
                      {tech}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 font-medium text-[10px]">None listed</p>
              )}
            </div>
          </div>

          {project.skills && project.skills.length > 0 && (
            <div className="space-y-1">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Skills Demonstrated</h4>
              <div className="flex flex-wrap gap-1 mt-1">
                {project.skills.map((skill, idx) => (
                  <span key={idx} className="bg-purple-500/20 text-purple-400 border border-purple-500/30 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Extended Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.responsibilities && (
              <div className="space-y-1 bg-slate-900/40 p-3 rounded-xl border border-white/5">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5"><CheckSquare className="w-3.5 h-3.5 text-primary-400" /> Responsibilities</h4>
                <p className="text-xs text-slate-300 whitespace-pre-wrap">{project.responsibilities}</p>
              </div>
            )}
            {project.businessImpact && (
              <div className="space-y-1 bg-slate-900/40 p-3 rounded-xl border border-white/5">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-success-400" /> Business Impact</h4>
                <p className="text-xs text-slate-300 whitespace-pre-wrap">{project.businessImpact}</p>
              </div>
            )}
            {project.keyFeatures && (
              <div className="space-y-1 bg-slate-900/40 p-3 rounded-xl border border-white/5">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5"><Code className="w-3.5 h-3.5 text-purple-400" /> Key Features</h4>
                <p className="text-xs text-slate-300 whitespace-pre-wrap">{project.keyFeatures}</p>
              </div>
            )}
            {project.challenges && (
              <div className="space-y-1 bg-slate-900/40 p-3 rounded-xl border border-white/5">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5"><FileText className="w-3.5 h-3.5 text-warning-400" /> Challenges</h4>
                <p className="text-xs text-slate-300 whitespace-pre-wrap">{project.challenges}</p>
              </div>
            )}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Start Date</h4>
              <p className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                {project.startDate ? new Date(project.startDate).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div className="space-y-1">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Expected End Date</h4>
              <p className="text-rose-400 font-semibold flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                {project.expectedEndDate ? new Date(project.expectedEndDate).toLocaleDateString() : (project.deadline ? new Date(project.deadline).toLocaleDateString() : 'N/A')}
              </p>
            </div>
          </div>

          {/* Assigned Intern / Supervisor */}
          <div className="grid grid-cols-2 gap-4 border-t border-b border-white/5 py-3">
            <div>
              <span className="text-[9px] font-bold uppercase text-slate-500 block mb-1">Intern</span>
              <div className="flex items-center gap-2">
                <img 
                  src={project.intern?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=128&auto=format&fit=crop'} 
                  alt="" 
                  className="w-7 h-7 rounded-full object-cover border border-white/10"
                />
                <span className="text-xs text-white font-medium">{project.intern?.name || 'Unassigned'}</span>
              </div>
            </div>

            <div>
              <span className="text-[9px] font-bold uppercase text-slate-500 block mb-1">Supervisor</span>
              <div className="flex items-center gap-2">
                <img 
                  src={project.supervisor?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=128&auto=format&fit=crop'} 
                  alt="" 
                  className="w-7 h-7 rounded-full object-cover border border-white/10"
                />
                <span className="text-xs text-white font-medium">{project.supervisor?.name || 'Unassigned'}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {project.notes && (
            <div className="space-y-1">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Project Notes</h4>
              <p className="text-xs text-slate-300 italic bg-slate-950/40 p-3 rounded-xl border border-white/5">
                "{project.notes}"
              </p>
            </div>
          )}

          {/* Supervisor comments */}
          {project.supervisorComments && (
            <div className="space-y-1 bg-primary-600/5 p-3 rounded-xl border border-primary-500/10">
              <h4 className="text-[10px] font-bold text-primary-400 uppercase tracking-wider">Supervisor Feedback</h4>
              <p className="text-xs text-slate-300 font-medium">
                "{project.supervisorComments}"
              </p>
              {project.reviewDate && (
                <span className="text-[9px] text-slate-500 block text-right">
                  Reviewed on: {new Date(project.reviewDate).toLocaleDateString()}
                </span>
              )}
            </div>
          )}

          {/* Attachments Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Screenshots */}
            {project.screenshots && project.screenshots.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Attached Screenshots</h4>
                <div className="flex flex-wrap gap-2">
                  {project.screenshots.map((src, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => downloadFile(src, `screenshot_${idx + 1}.png`)}
                      className="relative w-16 h-16 rounded-xl overflow-hidden border border-white/5 cursor-pointer hover:border-primary-500/30 group"
                    >
                      <img src={src} className="w-full h-full object-cover group-hover:scale-105 transition-transform" alt="" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Download className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Documents */}
            {project.documents && project.documents.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Attached Documents</h4>
                <div className="space-y-1.5">
                  {project.documents.map((doc, idx) => (
                    <button 
                      key={idx}
                      onClick={() => downloadFile(doc, `project_document_${idx + 1}.pdf`)}
                      className="w-full flex items-center gap-2 bg-slate-900 hover:bg-white/5 border border-white/5 px-2.5 py-1.5 rounded-xl text-[10px] text-slate-300 hover:text-white transition-all text-left truncate"
                    >
                      <FileText className="w-3.5 h-3.5 text-primary-400 shrink-0" />
                      <span className="truncate flex-1">Document Attachment {idx + 1}</span>
                      <Download className="w-3 h-3 text-slate-500 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Footer controls */}
        <div className="p-4 bg-slate-950/20 rounded-xl border border-white/5 flex justify-end">
          <button 
            onClick={onClose}
            className="bg-primary-600 hover:bg-primary-500 text-white font-medium text-xs px-4 py-2 rounded-xl transition-all shadow-lg hover:shadow-primary-500/20"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}
