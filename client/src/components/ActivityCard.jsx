import React from 'react';
import { 
  FileText, 
  CheckCircle2, 
  MessageSquare, 
  UserPlus, 
  AlertTriangle 
} from 'lucide-react';

export default function ActivityCard({ activities }) {
  // Map activity type to appropriate icon and styling
  const getActivityMeta = (type) => {
    switch (type) {
      case 'project_create':
        return {
          icon: FileText,
          bg: 'bg-primary-500/10 border-primary-500/20 text-primary-400',
        };
      case 'task_complete':
        return {
          icon: CheckCircle2,
          bg: 'bg-success-500/10 border-success-500/20 text-success-400',
        };
      case 'comment_add':
        return {
          icon: MessageSquare,
          bg: 'bg-purple-500/10 border-purple-500/20 text-purple-400',
        };
      case 'intern_join':
        return {
          icon: UserPlus,
          bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
        };
      default:
        return {
          icon: AlertTriangle,
          bg: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
        };
    }
  };

  return (
    <div className="glass-panel border border-white/5 p-6 rounded-2xl flex flex-col h-[340px] relative overflow-hidden">
      {/* Glow effect */}
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-purple-600/5 to-transparent rounded-full blur-2xl pointer-events-none"></div>
      
      {/* Header */}
      <div className="mb-4">
        <h3 className="text-sm font-bold text-white tracking-wide">Recent Program Activities</h3>
        <p className="text-xs text-slate-400 mt-1">Real-time action logs from interns and coordinators</p>
      </div>

      {/* Activities list */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 custom-scrollbar">
        {activities && activities.length > 0 ? (
          activities.map((activity) => {
            const meta = getActivityMeta(activity.type);
            const Icon = meta.icon;
            return (
              <div 
                key={activity.id} 
                className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5 group"
              >
                {/* Activity Icon Badge */}
                <div className={`p-2 rounded-xl border shrink-0 ${meta.bg}`}>
                  <Icon className="w-4 h-4" />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-300 leading-normal">
                    <span className="font-semibold text-white group-hover:text-primary-400 transition-colors">
                      {activity.userName}
                    </span>{' '}
                    {activity.action}{' '}
                    <span className="font-semibold text-slate-200">
                      {activity.target}
                    </span>
                  </p>
                  <span className="text-[10px] text-slate-500 block mt-1">
                    {activity.time}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-500">
            <p className="text-xs">No activities yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
