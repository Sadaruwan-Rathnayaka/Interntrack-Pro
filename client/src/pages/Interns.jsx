import React, { useState, useEffect } from 'react';
import { Users, Mail, Award, Star, RefreshCw } from 'lucide-react';
import authService from '../services/authService';

export default function Interns() {
  const [interns, setInterns] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadInterns = async () => {
    try {
      setLoading(true);
      const data = await authService.getInterns();
      setInterns(data);
    } catch (error) {
      console.error('Error fetching interns directory:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInterns();
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-wide">Intern Directory</h2>
          <p className="text-xs text-slate-400 mt-1">Monitor cohort member allocations, academic background details, and performance summaries</p>
        </div>
        <button 
          onClick={loadInterns}
          className="glass-card hover:bg-white/5 border border-white/10 p-2.5 rounded-xl text-xs text-white transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading && interns.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-xs font-semibold">
          Fetching intern directory...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {interns.map(intern => (
            <div key={intern._id} className="glass-panel p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between h-[280px] group hover:border-primary-500/30 transition-all duration-300">
              {/* Top right performance rating */}
              <div className="absolute top-4 right-4 flex items-center gap-1 bg-slate-900/60 border border-white/5 px-2 py-0.5 rounded-full text-[10px] font-bold text-warning-400">
                <Star className="w-3.5 h-3.5 fill-warning-400 text-warning-400" />
                <span>4.8</span>
              </div>

              {/* Profile Info */}
              <div className="flex gap-4">
                <img 
                  src={intern.avatar} 
                  alt={intern.name} 
                  className="w-14 h-14 rounded-2xl object-cover border border-primary-500/20"
                />
                <div className="min-w-0">
                  <h3 className="font-extrabold text-white text-sm tracking-wide group-hover:text-primary-400 transition-colors">
                    {intern.name}
                  </h3>
                  <p className="text-[10px] text-primary-400 font-bold uppercase tracking-wider mt-0.5">Data Analyst</p>
                  <p className="text-xs text-slate-400 mt-1 truncate">{intern.university || 'DIMO PLC'}</p>
                </div>
              </div>

              {/* Skills placeholder */}
              <div className="flex flex-wrap gap-1.5 my-4">
                {['Node.js', 'React.js', 'Express', 'JWT'].map(skill => (
                  <span key={skill} className="text-[9px] bg-slate-900 border border-white/5 text-slate-400 px-2 py-0.5 rounded">
                    {skill}
                  </span>
                ))}
              </div>

              {/* Performance Metric Footer */}
              <div className="border-t border-white/5 pt-3.5 flex justify-between items-center text-[10px] font-semibold text-slate-400">
                <span className="flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-primary-400" />
                  <span>MERN Cohort</span>
                </span>
                <a 
                  href={`mailto:${intern.email}`}
                  className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{intern.email}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
