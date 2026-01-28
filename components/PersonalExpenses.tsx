
import React, { useState, useRef, useMemo } from 'react';
import { PersonalExpense } from '../types';
import { parsePersonalExpenseCSV, parsePersonalExpenseImage, getSimulationMode } from '../services/gemini';
import { WalletCards, TrendingUp, Plus, Upload, Aperture, Loader2, Activity, CreditCard, Calendar, Stethoscope, Pill, ShieldCheck, Search } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { COLORS } from '../constants';

export const PersonalExpenses: React.FC = () => {
  const [expenses, setExpenses] = useState<PersonalExpense[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const result = await parsePersonalExpenseImage("SIMULATED_BASE64");
      setExpenses(prev => [...prev, ...result]);
    } catch (err) {
      console.error("Personal expense upload failed", err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative z-10">
      <header className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-black text-white flex items-center gap-2 tracking-tighter uppercase">
            <span className="text-[#00f2ff]">⬛</span> Healthcare Ledger
          </h2>
          <p className="text-[#00f2ff]/60 mt-1 uppercase text-[10px] font-black tracking-[0.2em]">Personal clinical expenditure surveillance.</p>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()} 
          className="bg-[#00f2ff] hover:bg-[#00d4ff] text-slate-950 px-10 py-5 rounded-2xl font-black uppercase text-[12px] tracking-widest flex items-center gap-3 transition-all shadow-2xl shadow-[#00f2ff]/40 hover:scale-105"
        >
          {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Add Expenditure
        </button>
        <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv,image/*" className="hidden" />
      </header>

      {expenses.length === 0 && !isUploading && (
        <div className="h-[400px] flex flex-col items-center justify-center p-12 bg-[#00f2ff]/5 border-2 border-dashed border-[#00f2ff]/20 rounded-[3rem] text-center">
          <Aperture className="w-20 h-20 text-[#00f2ff]/20 mb-6 animate-pulse" />
          <p className="text-slate-500 italic max-w-sm">No expenses logged. Initiate upload to sync ledger.</p>
        </div>
      )}
    </div>
  );
};
