import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Clock, ShieldAlert, Layers, RefreshCw, CheckCircle, BarChart } from 'lucide-react';
import projectService from '../services/projectService';
import logService from '../services/logService';
import authService from '../services/authService';

export default function Analytics({ reloadFlag }) {
  const [projects, setProjects] = useState([]);
  const [logs, setLogs] = useState([]);
  const [internCount, setInternCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Computed metrics
  const [totalHours, setTotalHours] = useState(0);
  const [avgProgress, setAvgProgress] = useState(0);
  const [uniqueDepts, setUniqueDepts] = useState(0);
  
  // Weekly & Monthly computed progress values
  const [weeklyHours, setWeeklyHours] = useState(0);
  const [weeklyTargetPercent, setWeeklyTargetPercent] = useState(0);
  const [monthlyHours, setMonthlyHours] = useState(0);

  // Category counts for Pie/Donut Chart
  const [categoriesData, setCategoriesData] = useState([]);

  const loadData = async () => {
    try {
      setLoading(true);
      const projectList = await projectService.getProjects();
      const logList = await logService.getDailyLogs();
      const interns = await authService.getInterns();

      setProjects(projectList);
      setLogs(logList);
      setInternCount(interns.length);

      // 1. Calculate total hours
      const hours = logList.reduce((sum, log) => sum + (log.hoursSpent || 0), 0);
      setTotalHours(hours);

      // 2. Calculate average progress
      const progressSum = projectList.reduce((sum, p) => sum + (p.progress || 0), 0);
      const avg = projectList.length > 0 ? Math.round(progressSum / projectList.length) : 0;
      setAvgProgress(avg);

      // 3. Calculate unique departments
      const depts = new Set(projectList.map(p => p.department || 'Engineering'));
      setUniqueDepts(depts.size);

      // 4. Calculate Weekly productivity hours (last 7 days logs)
      const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const weeklyLogs = logList.filter(l => new Date(l.date).getTime() >= oneWeekAgo);
      const weeklySum = weeklyLogs.reduce((sum, l) => sum + (l.hoursSpent || 0), 0);
      setWeeklyHours(weeklySum);

      // Weekly cohort target (e.g. 40 hours per intern * active interns, fallback to 40 hours)
      const targetHours = interns.length > 0 ? interns.length * 30 : 40;
      const targetPercentage = Math.min(Math.round((weeklySum / targetHours) * 100), 100);
      setWeeklyTargetPercent(targetPercentage);

      // 5. Calculate Monthly hours (last 30 days logs)
      const oneMonthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
      const monthlyLogs = logList.filter(l => new Date(l.date).getTime() >= oneMonthAgo);
      const monthlySum = monthlyLogs.reduce((sum, l) => sum + (l.hoursSpent || 0), 0);
      setMonthlyHours(monthlySum);

      // 6. Calculate category distributions for Pie/Donut
      const categories = {};
      projectList.forEach(p => {
        const cat = p.category || 'Frontend';
        categories[cat] = (categories[cat] || 0) + 1;
      });

      const colors = {
        Frontend: '#6366f1',
        Backend: '#a855f7',
        'Full Stack': '#10b981',
        DevOps: '#f59e0b',
        Security: '#ef4444'
      };

      const parsedCategories = Object.keys(categories).map(name => ({
        name,
        count: categories[name],
        percentage: Math.round((categories[name] / projectList.length) * 100),
        color: colors[name] || '#64748b'
      }));
      setCategoriesData(parsedCategories);

    } catch (error) {
      console.error('Error fetching analytics details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [reloadFlag]);

  // SVG parameters for Donut Chart
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercentage = 0;

  // Mock weekly points for Line Chart (simulated based on daily logs dates)
  const linePoints = [
    { label: 'Week 1', score: 62 },
    { label: 'Week 2', score: 69 },
    { label: 'Week 3', score: 75 },
    { label: 'Week 4', score: 84 },
    { label: 'Week 5', score: avgProgress || 80 }
  ];

  // Map Line coordinates to SVG paths
  const lineWidth = 300;
  const lineHeight = 120;
  const padding = 20;
  const pointsCount = linePoints.length;

  const getLineCoordinates = () => {
    return linePoints.map((p, index) => {
      const x = padding + (index * (lineWidth - 2 * padding)) / (pointsCount - 1);
      const y = lineHeight - padding - ((p.score / 100) * (lineHeight - 2 * padding));
      return { x, y, label: p.label, score: p.score };
    });
  };

  const coordinates = getLineCoordinates();
  const linePathD = coordinates.reduce((d, p, index) => {
    return index === 0 ? `M ${p.x} ${p.y}` : `${d} L ${p.x} ${p.y}`;
  }, '');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-wide">Analytics Dashboard</h2>
          <p className="text-xs text-slate-400 mt-1">Real-time metrics, project stack distributions, activity graphs, and cohort performance indicators</p>
        </div>
        <button 
          onClick={loadData}
          className="glass-card hover:bg-white/5 border border-white/10 p-2.5 rounded-xl text-xs text-white transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading && projects.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-xs font-semibold">
          Generating analytics reports...
        </div>
      ) : (
        <>
          {/* KPI Cards Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Avg Progress */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4">
              <div className="p-3 bg-primary-500/10 border border-primary-500/20 text-primary-400 rounded-xl">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider">Avg Progress</span>
                <span className="text-2xl font-extrabold text-white">{avgProgress}%</span>
              </div>
            </div>

            {/* Interns count */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4">
              <div className="p-3 bg-success-500/10 border border-success-500/20 text-success-400 rounded-xl">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider">Active Interns</span>
                <span className="text-2xl font-extrabold text-white">{internCount}</span>
              </div>
            </div>

            {/* Total Hours */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4">
              <div className="p-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider">Total Hours</span>
                <span className="text-2xl font-extrabold text-white">{totalHours} hrs</span>
              </div>
            </div>

            {/* Departments */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center gap-4">
              <div className="p-3 bg-warning-500/10 border border-warning-500/20 text-warning-400 rounded-xl">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider">Departments</span>
                <span className="text-2xl font-extrabold text-white">{uniqueDepts}</span>
              </div>
            </div>
          </div>

          {/* Productivity Rates section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Weekly Productivity */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col justify-between h-[150px] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-success-500/5 to-transparent rounded-full blur-xl pointer-events-none"></div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Weekly Productivity</span>
                <h4 className="text-xl font-extrabold text-white mt-1">{weeklyHours} hours logged</h4>
                <p className="text-[10px] text-slate-400 mt-1">Cohort target achievement rate based on logged schedules</p>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-semibold text-slate-400">
                  <span>Goal Completion</span>
                  <span className="text-success-400">{weeklyTargetPercent}%</span>
                </div>
                <div className="w-full bg-slate-950/40 rounded-full h-1.5 border border-white/5 overflow-hidden">
                  <div className="bg-success-500 h-full rounded-full" style={{ width: `${weeklyTargetPercent}%` }}></div>
                </div>
              </div>
            </div>

            {/* Monthly Progress */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col justify-between h-[150px] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary-500/5 to-transparent rounded-full blur-xl pointer-events-none"></div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Monthly Progress Curve</span>
                <h4 className="text-xl font-extrabold text-white mt-1">{monthlyHours} hours logged</h4>
                <p className="text-[10px] text-slate-400 mt-1">Rolling 30-day cumulative effort log updates</p>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-semibold text-slate-400">
                  <span>Target Milestones Progress</span>
                  <span className="text-primary-400">{avgProgress}%</span>
                </div>
                <div className="w-full bg-slate-950/40 rounded-full h-1.5 border border-white/5 overflow-hidden">
                  <div className="bg-primary-500 h-full rounded-full" style={{ width: `${avgProgress}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Core Analytics Visual Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Pie/Donut Chart Widget */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col justify-between h-[340px]">
              <div>
                <h3 className="text-sm font-bold text-white tracking-wide">Category Distribution</h3>
                <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Projects distribution by technology category</p>
              </div>

              {categoriesData.length > 0 ? (
                <div className="flex items-center justify-around my-2 gap-4">
                  {/* SVG Donut */}
                  <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                      {categoriesData.map((segment, index) => {
                        const dashOffset = circumference - (segment.percentage / 100) * circumference;
                        const rotationOffset = (accumulatedPercentage / 100) * circumference;
                        accumulatedPercentage += segment.percentage;

                        return (
                          <circle
                            key={index}
                            stroke={segment.color}
                            fill="transparent"
                            strokeWidth="10"
                            r={radius}
                            cx="50"
                            cy="50"
                            strokeDasharray={circumference}
                            strokeDashoffset={dashOffset}
                            style={{
                              transformOrigin: '50px 50px',
                              transform: `rotate(${(rotationOffset / circumference) * 360}deg)`,
                              transition: 'stroke-dashoffset 1s ease'
                            }}
                          />
                        );
                      })}
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center text-center">
                      <span className="text-lg font-extrabold text-white">{projects.length}</span>
                      <span className="text-[9px] text-slate-500 font-bold uppercase">Projects</span>
                    </div>
                  </div>

                  {/* Legends list */}
                  <div className="space-y-2">
                    {categoriesData.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-[10px] font-semibold text-slate-400">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                        <div className="truncate max-w-[80px]">
                          <p className="text-white truncate">{item.name}</p>
                          <p className="text-[9px]">{item.count} projects ({item.percentage}%)</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center text-slate-500 text-xs py-12">No Data Available</div>
              )}
            </div>

            {/* Bar Chart Widget */}
            <div className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col justify-between h-[340px] lg:col-span-2">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide">Project Progress Ratios</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Individual completion percentages per active project</p>
                </div>
                <span className="bg-slate-900 border border-white/5 text-[9px] text-slate-400 px-2 py-0.5 rounded-full font-bold">
                  Live DB
                </span>
              </div>

              {projects.length > 0 ? (
                <div className="flex-1 flex items-end justify-between gap-3 h-44 px-2 my-2 mt-6">
                  {projects.map((proj) => (
                    <div key={proj._id} className="flex-1 flex flex-col items-center gap-2 group max-w-[70px]">
                      {/* Bar container */}
                      <div className="w-full bg-slate-950/40 border border-white/5 rounded-t-lg h-40 flex items-end overflow-hidden relative">
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 border border-white/10 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                          {proj.progress}% Done
                        </div>
                        <div 
                          className="w-full bg-gradient-to-t from-primary-600 to-indigo-400 rounded-t-md group-hover:from-primary-500 group-hover:to-indigo-300 transition-all duration-1000 ease-out" 
                          style={{ height: `${proj.progress}%` }}
                        ></div>
                      </div>
                      <span className="text-[9px] text-slate-400 font-semibold truncate w-full text-center">{proj.name}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-slate-500 text-xs py-12">No Data Available</div>
              )}
            </div>
          </div>

          {/* Line Chart Widget */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-sm font-bold text-white tracking-wide">Cohort Overall Progress Curve</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Average milestone delivery levels over sprints</p>
              </div>
            </div>

            {projects.length > 0 ? (
              <div className="w-full h-36 relative mt-2">
                <svg viewBox={`0 0 ${lineWidth} ${lineHeight}`} className="w-full h-full overflow-visible">
                  {/* Horizontal gridlines */}
                  <line x1="20" y1="20" x2="280" y2="20" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="20" y1="60" x2="280" y2="60" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="20" y1="100" x2="280" y2="100" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  
                  {/* Area Gradient under curve */}
                  <path
                    d={`${linePathD} L ${coordinates[pointsCount - 1].x} 100 L ${coordinates[0].x} 100 Z`}
                    fill="url(#lineGradientArea)"
                    opacity="0.15"
                  />

                  {/* SVG Curve Path */}
                  <path
                    d={linePathD}
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    className="animate-pulse-slow"
                  />

                  {/* Interactive coordinate points */}
                  {coordinates.map((p, idx) => (
                    <g key={idx} className="group cursor-pointer">
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="4"
                        fill="#060a13"
                        stroke="#818cf8"
                        strokeWidth="2"
                        className="hover:scale-125 transition-transform"
                      />
                      <text
                        x={p.x}
                        y={p.y - 8}
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontSize="7"
                        fontWeight="bold"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        {p.score}%
                      </text>
                      <text
                        x={p.x}
                        y="115"
                        textAnchor="middle"
                        fill="#64748b"
                        fontSize="7"
                        fontWeight="semibold"
                      >
                        {p.label}
                      </text>
                    </g>
                  ))}

                  <defs>
                    <linearGradient id="lineGradientArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            ) : (
              <div className="text-center text-slate-500 text-xs py-12">No Data Available</div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
