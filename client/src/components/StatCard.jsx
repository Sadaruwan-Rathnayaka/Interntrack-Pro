import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ title, value, icon: Icon, color, trend, trendType }) {
  const getColorClasses = () => {
    switch (color) {
      case 'indigo':
        return {
          cardHover: 'glass-card',
          iconBg: 'bg-primary-500/10 border-primary-500/20 text-primary-400',
          bgGlow: 'from-primary-500/5 to-transparent',
        };
      case 'emerald':
        return {
          cardHover: 'glass-card glass-card-emerald',
          iconBg: 'bg-success-500/10 border-success-500/20 text-success-400',
          bgGlow: 'from-success-500/5 to-transparent',
        };
      case 'amber':
        return {
          cardHover: 'glass-card glass-card-amber',
          iconBg: 'bg-warning-500/10 border-warning-500/20 text-warning-400',
          bgGlow: 'from-warning-500/5 to-transparent',
        };
      case 'purple':
        return {
          cardHover: 'glass-card glass-card-purple',
          iconBg: 'bg-purple-500/10 border-purple-500/20 text-purple-400',
          bgGlow: 'from-purple-500/5 to-transparent',
        };
      default:
        return {
          cardHover: 'glass-card',
          iconBg: 'bg-slate-500/10 border-slate-500/20 text-slate-400',
          bgGlow: 'from-slate-500/5 to-transparent',
        };
    }
  };

  const style = getColorClasses();

  return (
    <div className={`p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between h-36 ${style.cardHover}`}>
      {/* Subtle bottom-corner ambient gradient glow */}
      <div className={`absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-br ${style.bgGlow} rounded-full blur-2xl -mr-8 -mb-8 pointer-events-none`}></div>
      
      {/* Top Header Row */}
      <div className="flex items-center justify-between z-10">
        <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">{title}</span>
        <div className={`p-2.5 rounded-xl border ${style.iconBg} transition-transform duration-300 group-hover:scale-110`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {/* Main Stats Row */}
      <div className="flex items-end justify-between mt-4 z-10">
        <div>
          <span className="text-3xl font-extrabold text-white tracking-tight leading-none">
            {value}
          </span>
        </div>

        {/* Trend Indicator */}
        {trend && (
          <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg border ${
            trendType === 'up' 
              ? 'bg-success-500/10 border-success-500/20 text-success-400' 
              : 'bg-danger-500/10 border-danger-500/20 text-danger-500'
          }`}>
            {trendType === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{trend}</span>
          </div>
        )}
      </div>
    </div>
  );
}
