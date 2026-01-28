
import React, { useState } from 'react';
import { ViewType, UserRole } from '../types';
import { PROVIDER_NAVIGATION, PERSONAL_NAVIGATION, COLORS } from '../constants';
import { Aperture, Settings2, UserCircle, BriefcaseMedical, X, Globe, Cpu, ShieldCheck } from 'lucide-react';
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
  const [unlimitedMode, setUnlimitedMode] = useState(getSimulationMode());

  const toggleUnlimited = () => {
    const newVal = !unlimitedMode;
    setUnlimitedMode(newVal);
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

        <div className="pt-4 space-y-4 border-t border-[#ff007f]/50">
          <div className="p-4 bg-[#ff007f]/10 rounded-xl border border-[#ff007f]/30">
            <p className="text-[10px] text-[#ff007f] font-bold uppercase tracking-widest mb-1.5">Engine Sync</p>
            <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full animate-pulse shadow-[0_0_10px_currentColor] ${unlimitedMode ? 'text-[#ffff00]' : 'text-[#ff007f]'} bg-current`}></div>
              <span className={`text-[9px] font-black uppercase tracking-tighter ${unlimitedMode ? 'text-[#ffff00]' : 'text-[#ff007f]'}`}>
                {unlimitedMode ? 'SIMULATION MODE - ACTIVE' : 'GROUNDED AI SYNC'}
              </span>
            </div>
          </div>

          <button 
            onClick={toggleUnlimited}
            className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors group ${unlimitedMode ? 'text-[#ffff00]' : 'text-slate-500'}`}
          >
            <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest">
              <Cpu size={12} className="group-hover:rotate-90 transition-all duration-500" />
              API Config
            </div>
            <div className={`w-8 h-4 rounded-full relative transition-all duration-300 ${unlimitedMode ? 'bg-[#ffff00]/20' : 'bg-slate-700'}`}>
              <div className={`absolute top-0.5 w-3 h-3 rounded-full transition-all duration-300 ${unlimitedMode ? 'left-4 bg-[#ffff00]' : 'left-0.5 bg-slate-400'}`} />
            </div>
          </button>
        </div>
      </div>
    </>
  );
};
