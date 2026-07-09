import React, { useState, useEffect } from 'react';
import { X, Upload, Trash2, FileText, Image as ImageIcon } from 'lucide-react';
import authService from '../services/authService';
import MultiSelectDropdown from './MultiSelectDropdown';

export default function EditProjectModal({ isOpen, onClose, onUpdate, project }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [department, setDepartment] = useState('Data Analytics');
  const [category, setCategory] = useState('Call Center');
  const [technologies, setTechnologies] = useState([]);
  const [businessImpact, setBusinessImpact] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [keyFeatures, setKeyFeatures] = useState('');
  const [challenges, setChallenges] = useState('');
  const [startDate, setStartDate] = useState('');
  const [expectedEndDate, setExpectedEndDate] = useState('');
  const [internId, setInternId] = useState('');
  const [supervisorId, setSupervisorId] = useState('');
  const [status, setStatus] = useState('Planning');
  const [progress, setProgress] = useState(0);
  const [priority, setPriority] = useState('Medium');
  const [notes, setNotes] = useState('');
  
  // Base64 file attachments
  const [screenshots, setScreenshots] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [documentNames, setDocumentNames] = useState([]);

  const [interns, setInterns] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [loading, setLoading] = useState(false);

  // Populate data when modal opens and project changes
  useEffect(() => {
    if (isOpen && project) {
      setName(project.name || '');
      setDescription(project.description || '');
      setDepartment(project.department || 'Data Analytics');
      setCategory(project.category || 'Call Center');
      setTechnologies(project.technologies || []);
      setBusinessImpact(project.businessImpact || '');
      setResponsibilities(project.responsibilities || '');
      setKeyFeatures(project.keyFeatures || '');
      setChallenges(project.challenges || '');
      setInternId(project.intern?._id || project.intern || '');
      setSupervisorId(project.supervisor?._id || project.supervisor || '');
      setStatus(project.status || 'Planning');
      setProgress(project.progress || 0);
      setPriority(project.priority || 'Medium');
      setNotes(project.notes || '');
      setScreenshots(project.screenshots || []);
      setDocuments(project.documents || []);
      
      // If we don't have document names saved in DB, generate dummy indexes
      if (project.documents) {
        setDocumentNames(project.documents.map((_, i) => `document_attachment_${i + 1}.pdf`));
      } else {
        setDocumentNames([]);
      }

      if (project.startDate) {
        const d = new Date(project.startDate);
        setStartDate(d.toISOString().split('T')[0]);
      } else {
        setStartDate('');
      }

      if (project.expectedEndDate || project.deadline) {
        const d = new Date(project.expectedEndDate || project.deadline);
        setExpectedEndDate(d.toISOString().split('T')[0]);
      } else {
        setExpectedEndDate('');
      }

      // Load users list
      const loadUsers = async () => {
        try {
          setLoading(true);
          const internList = await authService.getInterns();
          setInterns(internList);

          const supervisorList = await authService.getSupervisors();
          setSupervisors(supervisorList);
        } catch (error) {
          console.error('Error fetching users in edit modal:', error);
        } finally {
          setLoading(false);
        }
      };
      loadUsers();
    }
  }, [isOpen, project]);

  if (!isOpen || !project) return null;

  const handleFileUpload = (e, type) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.size > 3 * 1024 * 1024) {
        alert('File size exceeds 3MB limit.');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'screenshot') {
          setScreenshots(prev => [...prev, reader.result]);
        } else {
          setDocuments(prev => [...prev, reader.result]);
          setDocumentNames(prev => [...prev, file.name]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFile = (index, type) => {
    if (type === 'screenshot') {
      setScreenshots(prev => prev.filter((_, i) => i !== index));
    } else {
      setDocuments(prev => prev.filter((_, i) => i !== index));
      setDocumentNames(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !expectedEndDate) {
      alert('Please fill out all required fields.');
      return;
    }

    const projectData = {
      name,
      description,
      department,
      category,
      technologies,
      businessImpact,
      responsibilities,
      keyFeatures,
      challenges,
      startDate,
      expectedEndDate,
      intern: internId || null,
      supervisor: supervisorId || null,
      status,
      progress: Number(progress),
      priority,
      notes,
      screenshots,
      documents
    };

    onUpdate(project._id, projectData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-[#020408]/85 backdrop-blur-sm" onClick={onClose}></div>

      {/* Modal content panel */}
      <div className="glass-panel w-full max-w-2xl rounded-2xl border border-white/10 shadow-2xl relative z-10 my-8 overflow-hidden animate-float">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-600/10 rounded-full blur-2xl pointer-events-none"></div>

        {/* Header */}
        <div className="p-5 border-b border-white/5 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white tracking-wide">Edit Project Specifications</h3>
            <p className="text-xs text-slate-400 mt-0.5">Modify parameters, progress tracking, and files metadata</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-white/5 border border-transparent hover:border-white/5 text-slate-400 hover:text-white rounded-xl transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto custom-scrollbar">
          
          {/* Row 1: Name */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Project Name *</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-white focus:outline-none"
            />
          </div>

          {/* Row 2: Description */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Project Description</label>
            <textarea 
              rows="2.5"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-white focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Department */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Department</label>
              <input 
                type="text" 
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
                className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-white focus:outline-none"
              />
            </div>

            {/* Product Category */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Product Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white bg-dark-900 border border-white/5 focus:outline-none"
              >
                <option value="Call Center">Call Center</option>
                <option value="Complaint Governance Unit">Complaint Governance Unit</option>
                <option value="CX Governance">CX Governance</option>
                <option value="Call Quality">Call Quality</option>
                <option value="Data Analytics">Data Analytics</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Tech Used */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Technologies Used</label>
              <MultiSelectDropdown 
                selected={technologies} 
                onChange={setTechnologies} 
                placeholder="Search and select technologies..."
              />
            </div>

            {/* Intern */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Assigned Intern</label>
              <select
                value={internId}
                onChange={(e) => setInternId(e.target.value)}
                className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white bg-dark-900 border border-white/5 focus:outline-none"
              >
                <option value="">Unassigned</option>
                {interns.map(i => (
                  <option key={i._id} value={i._id}>{i.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* New Text Areas */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Responsibilities</label>
              <textarea 
                rows="2"
                placeholder="My main tasks..."
                value={responsibilities}
                onChange={(e) => setResponsibilities(e.target.value)}
                className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none resize-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Business Impact</label>
              <textarea 
                rows="2"
                placeholder="How this helped the company..."
                value={businessImpact}
                onChange={(e) => setBusinessImpact(e.target.value)}
                className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none resize-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Key Features</label>
              <textarea 
                rows="2"
                placeholder="Key features built..."
                value={keyFeatures}
                onChange={(e) => setKeyFeatures(e.target.value)}
                className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none resize-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Challenges</label>
              <textarea 
                rows="2"
                placeholder="Technical challenges..."
                value={challenges}
                onChange={(e) => setChallenges(e.target.value)}
                className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none resize-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Start Date */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Start Date</label>
              <input 
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
              />
            </div>

            {/* Expected End Date */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Expected End Date *</label>
              <input 
                type="date"
                value={expectedEndDate}
                onChange={(e) => setExpectedEndDate(e.target.value)}
                required
                className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {/* Supervisor */}
            <div className="space-y-1 col-span-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Supervisor</label>
              <select
                value={supervisorId}
                onChange={(e) => setSupervisorId(e.target.value)}
                className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white bg-dark-900 border border-white/5 focus:outline-none"
              >
                <option value="">Unassigned</option>
                {supervisors.map(s => (
                  <option key={s._id} value={s._id}>{s.name}</option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div className="space-y-1 col-span-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white bg-dark-900 border border-white/5 focus:outline-none"
              >
                <option value="Planning">Planning</option>
                <option value="Development">Development</option>
                <option value="Testing">Testing</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {/* Priority */}
            <div className="space-y-1 col-span-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white bg-dark-900 border border-white/5 focus:outline-none"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          {/* Progress Slider */}
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>Progress Percentage</span>
              <span className="text-primary-400 text-xs font-semibold">{progress}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={progress}
              onChange={(e) => setProgress(e.target.value)}
              className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Notes / Remarks</label>
            <textarea 
              rows="2"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-white focus:outline-none resize-none"
            />
          </div>

          {/* File Uploads Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* Screenshots */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Screenshots</label>
              <div className="relative">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'screenshot')}
                  className="hidden"
                  id="edit-screenshot-input"
                />
                <label
                  htmlFor="edit-screenshot-input"
                  className="w-full glass-input px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white flex items-center gap-2 cursor-pointer border border-dashed border-white/10 hover:border-primary-500/30 transition-all justify-center"
                >
                  <Upload className="w-4 h-4 text-primary-400" />
                  <span>Attach Screenshots</span>
                </label>
              </div>

              {/* Thumbnails */}
              {screenshots.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1.5">
                  {screenshots.map((src, i) => (
                    <div key={i} className="relative w-14 h-14 rounded-lg overflow-hidden border border-white/5 group">
                      <img src={src} className="w-full h-full object-cover" alt="" />
                      <button
                        type="button"
                        onClick={() => removeFile(i, 'screenshot')}
                        className="absolute inset-0 bg-black/60 flex items-center justify-center text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Documents */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Documents</label>
              <div className="relative">
                <input
                  type="file"
                  multiple
                  accept="application/pdf,text/*"
                  onChange={(e) => handleFileUpload(e, 'document')}
                  className="hidden"
                  id="edit-document-input"
                />
                <label
                  htmlFor="edit-document-input"
                  className="w-full glass-input px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white flex items-center gap-2 cursor-pointer border border-dashed border-white/10 hover:border-primary-500/30 transition-all justify-center"
                >
                  <Upload className="w-4 h-4 text-primary-400" />
                  <span>Attach Documents (PDF/Txt)</span>
                </label>
              </div>

              {/* List */}
              {documentNames.length > 0 && (
                <div className="space-y-1 pt-1">
                  {documentNames.map((name, i) => (
                    <div key={i} className="flex justify-between items-center text-[10px] bg-slate-950/30 px-2 py-1 rounded-lg border border-white/5">
                      <span className="truncate max-w-[150px] text-slate-300 font-mono">{name}</span>
                      <button 
                        type="button" 
                        onClick={() => removeFile(i, 'document')}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer Controls */}
          <div className="p-4 bg-slate-950/20 rounded-xl border border-white/5 flex justify-end gap-3 mt-6">
            <button 
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-white/10 hover:bg-white/5 rounded-xl text-xs text-slate-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="bg-primary-600 hover:bg-primary-500 text-white font-medium text-xs px-4 py-2 rounded-xl transition-all shadow-lg hover:shadow-primary-500/20"
            >
              Update Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
