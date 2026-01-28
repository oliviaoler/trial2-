import React, { useState } from 'react';
import { ViewType, UserRole } from '../types';
import { PROVIDER_NAVIGATION, PERSONAL_NAVIGATION, COLORS } from '../constants';
import { Aperture, UserCircle, BriefcaseMedical, X, ShieldCheck, Cpu, Globe, Zap } from 'lucide-react';
import { setSimulationMode, getSimulationMode } from '../services/gemini';

interface SidebarProps {
  currentView: ViewType;
  setView: (view: ViewType) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  isOpen: boolean;
  onClose: () => void;
  isSelfEmployed?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, role, setRole, isOpen, onClose, isSelfEmployed }) => {
  const [isApiMode, setIsApiMode] = useState(getSimulationMode());

  const handleToggleMode = () => {
    const newVal = !isApiMode;
    setIsApiMode(newVal);
    setSimulationMode(newVal);
  };

  const navItems = [...(role === 'PROVIDER' ? PROVIDER_NAVIGATION : PERSONAL_NAVIGATION)];
  
  if (role === 'PERSONAL' && isSelfEmployed) {
    navItems.push({ id: 'TAX_DEDUCTIBLES', label: 'Tax Deductibles', icon: <ShieldCheck className="w-5 h-5" /> });
  }

  const handleNavClick = (viewId: ViewType) => {
    setView(viewId);
    if (window.innerWidth < 1024) onClose();
  };

  const accentColor = role === 'PROVIDER' ? '#ff007f' : '#00f2ff';

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <div className={`
        fixed lg:sticky top-0 left-0 h-screen bg-slate-950 border-r 
        ${role === 'PROVIDER' ? 'border-[#ff007f]/20' : 'border-[#00f2ff]/20'}
        flex flex-col p-6 z-50 transition-transform duration-300 ease-in-out w-64
        shadow-[4px_0_24px_rgba(0,0,0,0.8)]
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3 group cursor-default">
            <div className={`p-2.5 ${role === 'PROVIDER' ? 'bg-[#ff007f]' : 'bg-[#00f2ff]'} rounded-xl shadow-lg border border-white/20 group-hover:rotate-180 transition-all duration-700`}>
              <Aperture className={role === 'PROVIDER' ? 'text-white' : 'text-slate-950'} size={24} />
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tighter leading-none">MediSnap</h1>
              <p className={`text-[9px] ${role === 'PROVIDER' ? 'text-[#ff007f]' : 'text-[#00f2ff]'} font-black uppercase tracking-[0.3em] mt-1`}>PulsePoint AI</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-500 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="mb-6 space-y-2">
          <p className={`text-[10px] ${role === 'PROVIDER' ? 'text-[#ff007f]' : 'text-[#00f2ff]'} opacity-60 font-black uppercase tracking-widest px-4`}>Perspective</p>
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-900 rounded-xl border border-white/5">
            <button 
              onClick={() => { setRole('PROVIDER'); handleNavClick('DASHBOARD'); }}
              className={`flex flex-col items-center gap-1 py-2 rounded-lg transition-all ${role === 'PROVIDER' ? 'bg-[#ff007f] text-white shadow-lg shadow-[#ff007f]/20' : 'text-slate-500 hover:text-[#ff007f]'}`}
            >
              <BriefcaseMedical size={14} />
              <span className="text-[7px] font-black uppercase tracking-widest">Provider</span>
            </button>
            <button 
              onClick={() => { setRole('PERSONAL'); handleNavClick('PERSONAL_OPTIMIZER'); }}
              className={`flex flex-col items-center gap-1 py-2 rounded-lg transition-all ${role === 'PERSONAL' ? 'bg-[#00f2ff] text-slate-950 shadow-lg shadow-[#00f2ff]/20' : 'text-slate-500 hover:text-[#00f2ff]'}`}
            >
              <UserCircle size={14} />
              <span className="text-[7px] font-black uppercase tracking-widest">Personal</span>
            </button>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto">
          <p className={`text-[10px] ${role === 'PROVIDER' ? 'text-[#ff007f]' : 'text-[#00f2ff]'} opacity-60 font-black uppercase tracking-widest px-4 mb-2`}>Surveillance</p>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id as ViewType)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                currentView === item.id
                  ? `${role === 'PROVIDER' ? 'bg-[#ff007f] text-white' : 'bg-[#00f2ff] text-slate-950'} shadow-xl border border-white/20 scale-105`
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className={currentView === item.id ? (role === 'PROVIDER' ? 'text-white' : 'text-slate-950') : (role === 'PROVIDER' ? 'text-[#ff007f]' : 'text-[#00f2ff]')}>
                {item.icon}
              </span>
              <span className="font-bold tracking-tight text-xs">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Discrete Mode Switcher */}
        <div className="mt-auto pt-4 space-y-3">
          <div className={`p-4 rounded-xl border transition-all ${isApiMode ? 'bg-[#ffff00]/5 border-[#ffff00]/20' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[9px] font-black uppercase tracking-widest ${isApiMode ? 'text-[#ffff00]' : 'text-emerald-400'}`}>
                {isApiMode ? 'Standard API Mode' : 'Advanced AI Audit'}
              </span>
              <div className={`w-2 h-2 rounded-full animate-pulse ${isApiMode ? 'bg-[#ffff00]' : 'bg-emerald-400'}`} />
            </div>
            <p className="text-[8px] text-slate-500 font-bold uppercase tracking-tight leading-tight">
              {isApiMode ? 'Optimized clinical processing for small practice stability.' : 'Grounded neural auditing across financial ledger nodes.'}
            </p>
          </div>

          <button 
            onClick={handleToggleMode}
            className="w-full group flex items-center justify-between px-4 py-3 bg-slate-900/50 hover:bg-slate-900 border border-white/5 rounded-xl transition-all"
          >
            <div className="flex items-center gap-2">
              <Cpu size={14} className="text-slate-500 group-hover:text-white transition-colors" />
              <span className="text-[10px] font-black text-slate-400 group-hover:text-white uppercase tracking-widest">API Mode</span>
            </div>
            <div className={`w-8 h-4 rounded-full relative transition-all duration-500 ${isApiMode ? 'bg-[#ffff00]/20' : 'bg-emerald-500/20'}`}>
              <div className={`absolute top-0.5 w-3 h-3 rounded-full transition-all duration-500 ${isApiMode ? 'left-4.5 bg-[#ffff00]' : 'left-0.5 bg-emerald-400'}`} />
            </div>
          </button>

          <div className="text-center">
            <p className="text-[9px] text-slate-600 font-bold uppercase tracking-[0.2em]">MediSnap v2.5.4 Ready</p>
          </div>
        </div>
      </div>
    </>
  );
};
