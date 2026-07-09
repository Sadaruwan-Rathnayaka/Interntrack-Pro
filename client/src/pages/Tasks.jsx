import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Clock, 
  Calendar, 
  AlertTriangle, 
  FileText, 
  Trash2, 
  RefreshCw, 
  Upload, 
  Download,
  CheckCircle,
  XCircle,
  MessageSquare,
  Send,
  UserCheck
} from 'lucide-react';
import logService from '../services/logService';
import projectService from '../services/projectService';

export default function Tasks({ currentUser, showToast }) {
  const [logs, setLogs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Daily Log Form states
  const [projectId, setProjectId] = useState('');
  const [tasksDescription, setTasksDescription] = useState('');
  const [hoursSpent, setHoursSpent] = useState('4');
  const [blockages, setBlockages] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attachment, setAttachment] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [formError, setFormError] = useState('');

  // Comment & Review states (indexed by Log ID)
  const [reviewComments, setReviewComments] = useState({});
  const [generalComments, setGeneralComments] = useState({});

  const loadData = async () => {
    try {
      setLoading(true);
      const logList = await logService.getDailyLogs();
      setLogs(logList);

      const projList = await projectService.getProjects();
      setProjects(projList);
      
      if (projList.length > 0) {
        setProjectId(projList[0]._id);
      }
    } catch (error) {
      console.error('Error loading daily logs data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('File size exceeds 5MB limit.', 'danger');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAttachment(reader.result);
      setAttachmentName(file.name);
      showToast('File attached successfully', 'success');
    };
    reader.onerror = () => {
      showToast('Failed to parse file.', 'danger');
    };
    reader.readAsDataURL(file);
  };

  const handleAddLog = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!projectId || !tasksDescription || !hoursSpent) {
      setFormError('Please enter all required fields.');
      return;
    }

    try {
      await logService.createDailyLog({
        project: projectId,
        tasksDescription,
        hoursSpent: Number(hoursSpent),
        blockages,
        date,
        attachment,
        attachmentName
      });

      await loadData();
      showToast('Work activity log filed successfully!', 'success');
      
      // Clear Form
      setTasksDescription('');
      setBlockages('');
      setAttachment('');
      setAttachmentName('');
      setShowAddForm(false);
    } catch (error) {
      setFormError(error.message || 'Error saving daily log.');
      showToast('Failed to save log entry', 'danger');
    }
  };

  const handleDeleteLog = async (id) => {
    if (!window.confirm('Are you sure you want to delete this log entry?')) return;
    try {
      await logService.deleteDailyLog(id);
      showToast('Log entry deleted.', 'success');
      loadData();
    } catch (error) {
      showToast(`Delete error: ${error.message}`, 'danger');
    }
  };

  // Supervisor Review: Approve or Reject
  const handleReviewLog = async (logId, status) => {
    const commentText = reviewComments[logId] || '';
    try {
      await logService.reviewDailyLog(logId, status, commentText);
      showToast(`Work log successfully ${status.toLowerCase()}`, 'success');
      
      // Reset review comment box
      setReviewComments(prev => ({ ...prev, [logId]: '' }));
      loadData();
    } catch (error) {
      showToast(`Review failed: ${error.message}`, 'danger');
    }
  };

  // General comments thread addition
  const handleAddComment = async (logId) => {
    const text = generalComments[logId] || '';
    if (!text.trim()) return;

    try {
      await logService.addLogComment(logId, text);
      showToast('Comment posted', 'success');
      
      // Clear comment text box
      setGeneralComments(prev => ({ ...prev, [logId]: '' }));
      loadData();
    } catch (error) {
      showToast(`Comment failed: ${error.message}`, 'danger');
    }
  };

  const downloadFile = (base64String, fileName) => {
    const link = document.createElement('a');
    link.href = base64String;
    link.download = fileName || 'attachment';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Approved': return 'bg-success-500/10 text-emerald-400 border-emerald-500/20';
      case 'Rejected': return 'bg-danger-500/10 text-rose-400 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-wide">Daily Logs & Deliverables Manager</h2>
          <p className="text-xs text-slate-400 mt-1">
            {currentUser?.role === 'intern' 
              ? 'Log daily hours, upload deliverable screenshots, and write logs.'
              : 'Review progress, approve/reject updates, and leave feedback comments.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={loadData}
            className="glass-card hover:bg-white/5 border border-white/10 p-2.5 rounded-xl text-xs text-white transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          {currentUser?.role === 'intern' && (
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-primary-600 hover:bg-primary-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-lg hover:shadow-primary-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>{showAddForm ? 'Hide Form' : 'Log Daily Task'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Slide down Add Daily Log Form (Intern only) */}
      {showAddForm && currentUser?.role === 'intern' && (
        <div className="glass-panel p-5 rounded-2xl border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary-600/10 rounded-full blur-2xl pointer-events-none"></div>
          
          <h3 className="text-sm font-bold text-white mb-4">File Work Activity Log</h3>
          
          {formError && (
            <div className="mb-4 bg-danger-500/10 border border-danger-500/20 rounded-xl p-3 text-rose-400 text-xs font-semibold">
              {formError}
            </div>
          )}

          <form onSubmit={handleAddLog} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Project Selection */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Target Project</label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white bg-dark-900 border border-white/5 focus:outline-none"
                >
                  {projects.length > 0 ? (
                    projects.map(p => (
                      <option key={p._id} value={p._id}>{p.name}</option>
                    ))
                  ) : (
                    <option value="">No Projects Assigned</option>
                  )}
                </select>
              </div>

              {/* Hours logged */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Hours Invested</label>
                <input
                  type="number"
                  min="1"
                  max="24"
                  value={hoursSpent}
                  onChange={(e) => setHoursSpent(e.target.value)}
                  required
                  className="w-full glass-input px-3.5 py-1.5 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>

              {/* Log Date */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Activity Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full glass-input px-3 py-1.5 rounded-xl text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Tasks Completed</label>
              <textarea
                rows="2"
                placeholder="Describe details of the sub-tasks or code updates completed today..."
                value={tasksDescription}
                onChange={(e) => setTasksDescription(e.target.value)}
                required
                className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none resize-none"
              ></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Blockages */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Current Blockages (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Waiting for AWS credentials approval..."
                  value={blockages}
                  onChange={(e) => setBlockages(e.target.value)}
                  className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              {/* File Attachment */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Attach Deliverable (Image/PDF)</label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                    id="log-file-input"
                  />
                  <label
                    htmlFor="log-file-input"
                    className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-slate-400 hover:text-white flex items-center gap-2 cursor-pointer border border-dashed border-white/10 hover:border-primary-500/30 transition-all justify-center"
                  >
                    <Upload className="w-4 h-4 text-primary-400" />
                    <span>{attachmentName ? `Attached: ${attachmentName}` : 'Upload Screenshot / Report PDF'}</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button 
                type="button" 
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-white/10 hover:bg-white/5 rounded-xl text-xs text-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="bg-primary-600 hover:bg-primary-500 text-white font-medium text-xs px-4 py-2 rounded-xl transition-all shadow-lg hover:shadow-primary-500/20"
              >
                File Activity Log
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Daily Logs Timeline List */}
      {loading && logs.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-xs font-semibold">
          Fetching logs database...
        </div>
      ) : (
        <div className="space-y-6">
          {logs.length > 0 ? (
            logs.map(log => (
              <div 
                key={log._id} 
                className="glass-panel p-5 rounded-2xl border border-white/5 relative overflow-hidden hover:border-white/10 transition-colors group flex flex-col gap-4"
              >
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  {/* Left Section: Details */}
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-[9px] bg-slate-900 border border-white/5 text-primary-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider font-mono">
                        {log.project?.category || 'General'}
                      </span>
                      <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        {new Date(log.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </span>
                      <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        {log.hoursSpent} hrs spent
                      </span>
                      {/* Review Status Badge */}
                      <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase ${getStatusBadgeClass(log.status)}`}>
                        {log.status || 'Pending'}
                      </span>
                    </div>

                    <h4 className="text-sm font-semibold text-white tracking-wide leading-relaxed">
                      {log.tasksDescription}
                    </h4>

                    {log.blockages && (
                      <div className="bg-warning-500/5 border border-warning-500/10 p-2.5 rounded-xl flex items-start gap-2 text-warning-400 text-[10px] font-semibold">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <div>
                          <span className="text-slate-500 mr-1 block uppercase text-[8px] font-bold tracking-wider">Blockage alert</span>
                          {log.blockages}
                        </div>
                      </div>
                    )}

                    {/* Attachment Previews */}
                    {log.attachment && (
                      <div className="mt-3 pt-2">
                        <span className="text-[8px] font-bold uppercase tracking-wider text-slate-500 block mb-2">Attached Deliverable</span>
                        
                        {log.attachment.startsWith('data:image/') ? (
                          <div className="relative w-44 rounded-xl overflow-hidden border border-white/5 group-hover:border-primary-500/20 cursor-pointer">
                            <img 
                              src={log.attachment} 
                              alt={log.attachmentName}
                              onClick={() => downloadFile(log.attachment, log.attachmentName)}
                              className="w-full h-24 object-cover hover:scale-105 transition-transform"
                            />
                          </div>
                        ) : (
                          <button 
                            onClick={() => downloadFile(log.attachment, log.attachmentName)}
                            className="flex items-center gap-2 bg-slate-900 border border-white/5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white transition-colors"
                          >
                            <FileText className="w-4 h-4 text-primary-400" />
                            <span className="truncate max-w-[150px] font-medium">{log.attachmentName}</span>
                            <Download className="w-3.5 h-3.5 text-slate-500" />
                          </button>
                        )}
                      </div>
                    )}

                    {/* Logged user metadata */}
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 border-t border-white/5 pt-2 mt-2">
                      <img 
                        src={log.intern?.avatar} 
                        alt={log.intern?.name}
                        className="w-5 h-5 rounded-full object-cover border border-white/10"
                      />
                      <span>Logged by: <span className="font-semibold text-slate-300">{log.intern?.name}</span> ({log.intern?.university})</span>
                    </div>
                  </div>

                  {/* Right Section: Deletion (interns own only) */}
                  <div className="flex items-start justify-end gap-2 shrink-0">
                    {currentUser?.role === 'intern' && log.status === 'Pending' && (
                      <button 
                        onClick={() => handleDeleteLog(log._id)}
                        className="p-2 text-slate-500 hover:text-danger-500 hover:bg-danger-500/10 rounded-xl transition-all border border-transparent hover:border-danger-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Supervisor Review Action Box (visible to coordinators/supervisors when status is Pending) */}
                {(currentUser?.role === 'supervisor' || currentUser?.role === 'coordinator') && log.status === 'Pending' && (
                  <div className="mt-2.5 bg-slate-950/40 p-4 rounded-2xl border border-white/5 space-y-3.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
                      <UserCheck className="w-4 h-4 text-primary-400" />
                      <span>Review Deliverable Log Update</span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <input 
                        type="text" 
                        placeholder="Add review feedback comment (optional)..."
                        value={reviewComments[log._id] || ''}
                        onChange={(e) => setReviewComments({ ...reviewComments, [log._id]: e.target.value })}
                        className="flex-1 glass-input px-3.5 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                      />

                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => handleReviewLog(log._id, 'Approved')}
                          className="bg-success-500 hover:bg-success-400 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-lg hover:shadow-success-500/10"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleReviewLog(log._id, 'Rejected')}
                          className="bg-danger-500 hover:bg-danger-400 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-lg hover:shadow-danger-500/10"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Comments Thread Section */}
                <div className="mt-3.5 border-t border-white/5 pt-3.5 space-y-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <MessageSquare className="w-3.5 h-3.5 text-primary-400" />
                    <span>Feedback Comments ({log.comments?.length || 0})</span>
                  </div>

                  {/* Comments lists */}
                  {log.comments && log.comments.length > 0 && (
                    <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                      {log.comments.map((comment) => (
                        <div key={comment._id} className="bg-slate-950/20 border border-white/5 p-3 rounded-xl space-y-1">
                          <div className="flex justify-between items-center text-[9px] text-slate-400">
                            <span className="font-bold text-slate-200">{comment.authorName}</span>
                            <span>{new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-normal">{comment.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add comment Form */}
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Write feedback or reply..."
                      value={generalComments[log._id] || ''}
                      onChange={(e) => setGeneralComments({ ...generalComments, [log._id]: e.target.value })}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddComment(log._id)}
                      className="flex-1 glass-input px-3.5 py-1.5 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                    />
                    <button
                      onClick={() => handleAddComment(log._id)}
                      className="p-2 bg-primary-600 hover:bg-primary-500 rounded-xl text-white transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            ))
          ) : (
            <div className="glass-panel p-12 text-center text-slate-500 text-xs font-semibold rounded-2xl border border-white/5">
              <FileText className="w-10 h-10 mx-auto text-slate-700 mb-3" />
              <span>No daily work logs</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
