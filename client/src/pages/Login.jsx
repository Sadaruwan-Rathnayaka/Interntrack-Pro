import React, { useState } from 'react';
import authService from '../services/authService';
import { Mail, Lock, User, Sparkles, Key } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('Chamoda.Sadaruwan@dimolanka.com');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('');
  const [role, setRole] = useState('intern');
  const [university, setUniversity] = useState('DIMO PLC');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        await authService.register({ name, email, password, role, university });
      } else {
        await authService.login(email, password);
      }
      onLoginSuccess();
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (testEmail, testRole) => {
    setEmail(testEmail);
    setPassword('password123');
    setRole(testRole);
    setIsRegister(false);
  };

  return (
    <div className="min-h-screen bg-[#060a13] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full blur-[160px] ambient-glow-1 opacity-70 pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full blur-[160px] ambient-glow-2 opacity-60 pointer-events-none"></div>

      <div className="w-full max-w-md z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-primary-600/10 border border-primary-500/25 rounded-2xl text-primary-400 animate-float">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-wide">InternTrack Pro</h1>
          <p className="text-xs text-slate-400">Enterprise Internship Portal | DIMO PLC</p>
        </div>

        {/* Auth Glass Panel Card */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full blur-2xl pointer-events-none"></div>
          
          <h2 className="text-base font-bold text-white tracking-wide mb-5 uppercase text-center">
            {isRegister ? 'Register Internship Account' : 'Secure Member Login'}
          </h2>

          {error && (
            <div className="mb-4 p-3 bg-danger-500/10 border border-danger-500/20 text-rose-400 text-xs font-semibold rounded-xl text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Full Name</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-500">
                      <User className="w-4 h-4" />
                    </span>
                    <input 
                      type="text" 
                      placeholder="Chamoda Sadaruwan"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full glass-input pl-10 pr-4 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Portal Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white bg-dark-900 border border-white/5 focus:outline-none"
                    >
                      <option value="intern">Intern</option>
                      <option value="supervisor">Supervisor</option>
                      <option value="coordinator">Coordinator</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Affiliation</label>
                    <input 
                      type="text" 
                      placeholder="DIMO PLC"
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      required
                      className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input 
                  type="email" 
                  placeholder="name@dimo.lk"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full glass-input pl-10 pr-4 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input 
                  type="password" 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full glass-input pl-10 pr-4 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-primary-600 hover:bg-primary-500 text-white font-medium text-xs py-2.5 rounded-xl transition-all shadow-lg hover:shadow-primary-500/20 flex items-center justify-center gap-1.5"
            >
              {loading ? 'Processing session...' : isRegister ? 'Register Account' : 'Authenticate Session'}
            </button>
          </form>

          {/* Quick recommendations credentials tips */}
          <div className="mt-6 pt-5 border-t border-white/5 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
              <Key className="w-3.5 h-3.5 text-primary-400" />
              <span>DIMO PLC Demo Credentials</span>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-[9px] font-medium text-slate-400">
              <button 
                onClick={() => handleQuickFill('Chamoda.Sadaruwan@dimolanka.com', 'intern')}
                className="bg-slate-900/60 border border-white/5 p-2 rounded-xl text-left hover:border-primary-500/30 hover:text-white transition-all truncate flex items-center gap-2"
              >
                <div className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center shrink-0">
                  <span className="text-primary-400 font-bold">CS</span>
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-200 truncate">C. Sadaruwan</p>
                  <p className="text-[8px] text-slate-500 truncate">Data Analyst</p>
                </div>
              </button>
              
              <button 
                onClick={() => handleQuickFill('Piyal.Wimalarathna@dimolanka.com', 'supervisor')}
                className="bg-slate-900/60 border border-white/5 p-2 rounded-xl text-left hover:border-primary-500/30 hover:text-white transition-all truncate flex items-center gap-2"
              >
                <div className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center shrink-0">
                  <span className="text-primary-400 font-bold">PW</span>
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-200 truncate">Piyal Wimalarathna</p>
                  <p className="text-[8px] text-slate-500 truncate">Senior Manager - CGU</p>
                </div>
              </button>

              <button 
                onClick={() => handleQuickFill('Nishadini.Perera@dimolanka.com', 'supervisor')}
                className="bg-slate-900/60 border border-white/5 p-2 rounded-xl text-left hover:border-primary-500/30 hover:text-white transition-all truncate flex items-center gap-2"
              >
                <div className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center shrink-0">
                  <span className="text-primary-400 font-bold">NP</span>
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-200 truncate">Nishadini Perera</p>
                  <p className="text-[8px] text-slate-500 truncate">Head of Customer Experience</p>
                </div>
              </button>

              <button 
                onClick={() => handleQuickFill('mohamad.fazil@dimolanka.com', 'supervisor')}
                className="bg-slate-900/60 border border-white/5 p-2 rounded-xl text-left hover:border-primary-500/30 hover:text-white transition-all truncate flex items-center gap-2"
              >
                <div className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center shrink-0">
                  <span className="text-primary-400 font-bold">MF</span>
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-200 truncate">Mohamad Fazil</p>
                  <p className="text-[8px] text-slate-500 truncate">Senior Manager - Contact Center</p>
                </div>
              </button>
            </div>
          </div>

          {/* Toggle buttons */}
          <div className="mt-4 text-center">
            <button 
              onClick={() => setIsRegister(!isRegister)}
              className="text-[10px] text-primary-400 hover:text-primary-300 font-semibold"
            >
              {isRegister ? 'Already registered? Log in here' : 'Need a new account? Register here'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
