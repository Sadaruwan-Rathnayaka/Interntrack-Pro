import React, { useState, useRef } from 'react';
import { Settings, Shield, Server, User, Bell, Save, Key, LogOut, Camera, Loader2, Trash2 } from 'lucide-react';
import { compressImage } from '../utils/imageCompressor';
import authService from '../services/authService';

export default function SettingsPage({ handleLogout, toggleTheme, theme, currentUser, setCurrentUser }) {
  const [dbUri, setDbUri] = useState('mongodb://localhost:27017/interntrack');
  const [jwtSecret, setJwtSecret] = useState('••••••••••••••••••••••••••••••••');
  const [jwtExpiry, setJwtExpiry] = useState('7d');
  const [port, setPort] = useState('5000');

  const [activeSubTab, setActiveSubTab] = useState('server');
  
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(currentUser?.avatar || '');

  const handleAvatarSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('File size exceeds 5MB limit.');
      return;
    }

    try {
      setIsUploading(true);
      const compressedFile = await compressImage(file, 500, 500, 0.8);
      
      const previewUrl = URL.createObjectURL(compressedFile);
      setAvatarPreview(previewUrl);

      const response = await authService.uploadAvatar(compressedFile);
      if (response.success && setCurrentUser) {
        let finalAvatarUrl = response.avatarUrl;
        if (!finalAvatarUrl.startsWith('http')) {
          const backendBase = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
          finalAvatarUrl = `${backendBase}${finalAvatarUrl}`;
        }
        setCurrentUser(prev => ({ ...prev, avatar: finalAvatarUrl }));
      }
    } catch (error) {
      console.error('Avatar upload failed:', error);
      alert('Failed to upload avatar: ' + error.message);
      setAvatarPreview(currentUser?.avatar || '');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    if (!window.confirm('Are you sure you want to remove your profile photo?')) return;
    try {
      setIsUploading(true);
      const response = await authService.removeAvatar();
      if (response.success) {
        setAvatarPreview('');
        if (setCurrentUser) {
          setCurrentUser(prev => ({ ...prev, avatar: '' }));
        }
      }
    } catch (error) {
      console.error('Failed to remove avatar:', error);
      alert('Failed to remove avatar: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  const handleSave = (e) => {
    e.preventDefault();
    alert('Settings configurations saved successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-wide">System Settings</h2>
        <p className="text-xs text-slate-400 mt-1">Configure database endpoints, system authentication secrets, user profile configurations, and portal metrics</p>
      </div>

      {/* Sub tabs container */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left tabs selector */}
        <div className="glass-panel p-4 rounded-xl border border-white/5 space-y-1.5 h-fit lg:col-span-1">
          <button 
            onClick={() => setActiveSubTab('server')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
              activeSubTab === 'server' ? 'bg-primary-600/20 text-white border border-primary-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Server className="w-4 h-4" />
            <span>MERN Server</span>
          </button>
          <button 
            onClick={() => setActiveSubTab('security')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
              activeSubTab === 'security' ? 'bg-primary-600/20 text-white border border-primary-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>JWT Security</span>
          </button>
          <button 
            onClick={() => setActiveSubTab('profile')}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-colors ${
              activeSubTab === 'profile' ? 'bg-primary-600/20 text-white border border-primary-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <User className="w-4 h-4" />
            <span>My Profile</span>
          </button>
          <button 
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-colors text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/15"
          >
            <LogOut className="w-4 h-4 text-rose-500" />
            <span>Sign Out Session</span>
          </button>
        </div>

        {/* Right Tab Content form panels */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 lg:col-span-3">
          {activeSubTab === 'server' && (
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white mb-1">MERN Backend Connection</h3>
                <p className="text-xs text-slate-400">Configure core endpoints to link with MongoDB and Node.js REST API listener</p>
              </div>

              {/* Server Port */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Server Port</label>
                <input 
                  type="text" 
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                  className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              {/* DB Connection URI */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">MongoDB Connection Connection URI</label>
                <input 
                  type="text" 
                  value={dbUri}
                  onChange={(e) => setDbUri(e.target.value)}
                  className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none font-mono"
                />
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-white/5 flex justify-end">
                <button 
                  type="submit"
                  className="bg-primary-600 hover:bg-primary-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-lg hover:shadow-primary-500/20"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Connection API Settings</span>
                </button>
              </div>
            </form>
          )}

          {activeSubTab === 'security' && (
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white mb-1">JWT Security Configuration</h3>
                <p className="text-xs text-slate-400">Modify authorization tokens secrets keys and session expiration policies</p>
              </div>

              {/* Security Key */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">JWT Secret Token Key</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-500">
                    <Key className="w-4 h-4" />
                  </span>
                  <input 
                    type="password" 
                    value={jwtSecret}
                    onChange={(e) => setJwtSecret(e.target.value)}
                    className="w-full glass-input pl-10 pr-4 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Session Expiry */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Expiration limit (jwt_expire)</label>
                <input 
                  type="text" 
                  value={jwtExpiry}
                  onChange={(e) => setJwtExpiry(e.target.value)}
                  className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-white/5 flex justify-end">
                <button 
                  type="submit"
                  className="bg-primary-600 hover:bg-primary-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-lg hover:shadow-primary-500/20"
                >
                  <Save className="w-4 h-4" />
                  <span>Update Cryptography Keys</span>
                </button>
              </div>
            </form>
          )}

          {activeSubTab === 'profile' && (
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white mb-1">My Profile</h3>
                <p className="text-xs text-slate-400">Update display details and notifications email logs</p>
              </div>

              {/* Avatar Section */}
              <div className="flex items-center gap-6 pb-6 border-b border-white/5">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary-500/30 bg-slate-800 flex items-center justify-center relative">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-3xl font-bold text-primary-400">{getInitials(currentUser?.name)}</span>
                    )}
                    
                    {/* Hover Overlay */}
                    <div 
                      onClick={() => !isUploading && fileInputRef.current?.click()}
                      className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      {isUploading ? (
                        <Loader2 className="w-6 h-6 text-white animate-spin" />
                      ) : (
                        <Camera className="w-6 h-6 text-white" />
                      )}
                    </div>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleAvatarSelect} 
                    accept="image/jpeg, image/png, image/webp, image/jpg" 
                    className="hidden" 
                  />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Profile Picture</h4>
                  <p className="text-[10px] text-slate-400 mt-1 mb-3">JPG, PNG or WEBP. Max size 5MB.</p>
                  <div className="flex gap-2">
                    <button 
                      type="button"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-primary-600/20 hover:bg-primary-600/30 text-primary-400 border border-primary-500/20 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      Change Photo
                    </button>
                    {(avatarPreview || currentUser?.avatar) && (
                      <button 
                        type="button"
                        disabled={isUploading}
                        onClick={handleRemoveAvatar}
                        className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 p-1.5 rounded-lg transition-colors disabled:opacity-50"
                        title="Remove Photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Display Name</label>
                  <input 
                    type="text" 
                    defaultValue={currentUser?.name || "Chamoda Sadaruwan"}
                    className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Role Title</label>
                  <input 
                    type="text" 
                    defaultValue={currentUser?.designation || (currentUser?.role === 'intern' ? 'Data Analyst' : (currentUser?.role || 'Data Analyst'))}
                    className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Notification Alert Email</label>
                <input 
                  type="email" 
                  defaultValue={currentUser?.email || "Chamoda.Sadaruwan@dimolanka.com"}
                  className="w-full glass-input px-3.5 py-2 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              {/* Theme Settings Toggle Row */}
              <div className="flex justify-between items-center py-4 border-t border-white/5">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Visual Interface Mode</h4>
                  <p className="text-[10px] text-slate-400 mt-1">Configure layout visual theme (Light / Dark styles)</p>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="bg-slate-900 border border-white/5 text-[10px] text-slate-300 hover:text-white px-3.5 py-1.5 rounded-xl font-bold uppercase transition-colors"
                >
                  Switch to {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </button>
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-white/5 flex justify-end">
                <button 
                  type="submit"
                  className="bg-primary-600 hover:bg-primary-500 text-white font-medium text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-lg hover:shadow-primary-500/20"
                >
                  <Save className="w-4 h-4" />
                  <span>Update Profile Data</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
