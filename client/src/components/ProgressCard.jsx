import React from 'react';

export default function ProgressCard({ percentage = 74, totalTasks = 80, completedTasks = 59 }) {
  // SVG circular properties
  const radius = 60;
  const stroke = 10;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  // Calculate dash offset representing completion percentage
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="glass-panel border border-white/5 p-6 rounded-2xl relative overflow-hidden flex flex-col h-[340px] justify-between group">
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-primary-600/10 to-transparent rounded-full blur-3xl pointer-events-none -mr-10 -mt-10"></div>
      
      {/* Card Header */}
      <div>
        <h3 className="text-sm font-bold text-white tracking-wide">Overall Program Progress</h3>
        <p className="text-xs text-slate-400 mt-1">Status of tasks, deliverables, and evaluations</p>
      </div>

      {/* Circle Visualization Row */}
      <div className="flex items-center justify-around my-2">
        {/* SVG Circle chart */}
        <div className="relative flex items-center justify-center">
          <svg
            height={radius * 2}
            width={radius * 2}
            className="transform -rotate-90 transition-transform duration-1000 ease-out"
          >
            {/* Background Circle */}
            <circle
              stroke="rgba(255, 255, 255, 0.03)"
              fill="transparent"
              strokeWidth={stroke}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            {/* Foreground animated Circle */}
            <circle
              stroke="url(#progressGradient)"
              fill="transparent"
              strokeWidth={stroke}
              strokeDasharray={circumference + ' ' + circumference}
              style={{ strokeDashoffset }}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
              className="transition-all duration-1000 ease-in-out"
            />
            {/* Defs to support gradients */}
            <defs>
              <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#4f46e5" />
              </linearGradient>
            </defs>
          </svg>

          {/* Centered Percentage Label */}
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-2xl font-extrabold text-white leading-none">{percentage}%</span>
            <span className="text-[10px] text-slate-400 font-medium mt-1">Completed</span>
          </div>
        </div>

        {/* Short Summary Grid */}
        <div className="space-y-3.5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary-500"></span>
            <div>
              <p className="text-[10px] text-slate-400 font-medium">Completed</p>
              <p className="text-xs font-bold text-white">{completedTasks} Tasks</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <div>
              <p className="text-[10px] text-slate-400 font-medium">Ongoing</p>
              <p className="text-xs font-bold text-white">{totalTasks - completedTasks - 5} Tasks</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <div>
              <p className="text-[10px] text-slate-400 font-medium">Pending Review</p>
              <p className="text-xs font-bold text-white">5 Tasks</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bars & Footer Stats */}
      <div className="space-y-2.5 border-t border-white/5 pt-4">
        <div>
          <div className="flex justify-between text-[10px] font-semibold text-slate-400 mb-1">
            <span>Milestone Completion</span>
            <span className="text-slate-200">85%</span>
          </div>
          <div className="w-full bg-slate-950/40 rounded-full h-1.5 border border-white/5 overflow-hidden">
            <div className="bg-gradient-to-r from-primary-500 to-indigo-500 h-full rounded-full transition-all duration-700" style={{ width: '85%' }}></div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-[10px] font-semibold text-slate-400 mb-1">
            <span>Weekly Check-ins</span>
            <span className="text-slate-200">60%</span>
          </div>
          <div className="w-full bg-slate-950/40 rounded-full h-1.5 border border-white/5 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-700" style={{ width: '60%' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
