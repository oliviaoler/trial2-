import React, { useState, useRef } from 'react';
import { ExpenseReceipt } from '../types';
import { analyzeReceipt, getSimulationMode } from '../services/gemini';
import { Aperture, ShieldCheck, ShieldAlert, Loader2, Receipt as ReceiptIcon, ExternalLink, Globe, Sparkles, Info } from 'lucide-react';

interface ExpenseAnalyzerProps {
  receipts: ExpenseReceipt[];
  setReceipts: React.Dispatch<React.SetStateAction<ExpenseReceipt[]>>;
}

export const ExpenseAnalyzer: React.FC<ExpenseAnalyzerProps> = ({ receipts, setReceipts }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = (e.target?.result as string).split(',')[1];
        const mimeType = file.type;
        try {
          const analysisResult = await analyzeReceipt(base64, mimeType);
          if (Array.isArray(analysisResult)) {
            const newItems: ExpenseReceipt[] = analysisResult.map((item: any) => ({
              id: Math.random().toString(36).substring(2, 11),
              fileName: item.category || "Scanned Receipt",
              ...item
            }));
            setReceipts(prev => [...newItems, ...prev]);
          } else {
            const newItem: ExpenseReceipt = {
              id: Math.random().toString(36).substring(2, 11),
              fileName: analysisResult.category || "Scanned Receipt",
              ...analysisResult
            };
            setReceipts(prev => [newItem, ...prev]);
          }
        } catch (err) {
          console.error("Analysis failed", err);
        } finally {
          setIsAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("Expense upload failed", err);
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative z-10">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-white flex items-center gap-2 tracking-tighter uppercase">
            <span className="text-[#ff007f]">⬛</span> Receipt Diagnostics
          </h2>
          <p className="text-[#ff007f]/60 mt-1 uppercase text-[10px] font-black tracking-[0.2em]">AI-driven categorization and IRS compliance verification.</p>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={isAnalyzing}
          className="bg-[#ff007f] hover:bg-pink-600 text-white px-10 py-5 rounded-2xl font-black uppercase text-[12px] tracking-widest flex items-center gap-3 transition-all disabled:opacity-50 shadow-2xl shadow-[#ff007f]/40 border border-white/20 hover:scale-105 active:scale-95"
        >
          {isAnalyzing ? <Loader2 className="animate-spin w-5 h-5" /> : <Aperture className="w-5 h-5" />}
          Capture Clinical Receipt
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileUpload} 
          accept=".csv, image/*" 
          className="hidden" 
        />
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {receipts.length === 0 && !isAnalyzing && (
          <div className="col-span-full py-32 text-center bg-[#ff007f]/5 border-2 border-[#ff007f]/20 border-dashed rounded-[3rem] transition-all hover:bg-pink-500/10 backdrop-blur-sm">
            <Aperture className="w-24 h-24 text-[#ff007f]/20 mx-auto mb-6 animate-pulse" />
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">No clinical expenditures logged.</p>
            <p className="text-slate-600 italic text-sm mt-2">Capture or upload to trigger AI surveillance mapping.</p>
          </div>
        )}

        {isAnalyzing && (
          <div className="bg-slate-900 border-2 border-[#ff007f]/40 rounded-[2.5rem] p-12 flex flex-col items-center justify-center text-center animate-pulse">
            <Loader2 className="w-16 h-16 text-[#ff007f] animate-spin mb-6" />
            <p className="text-white font-black uppercase tracking-widest text-xs">Engine Sync Active</p>
            <p className="text-[#ff007f] font-mono text-[10px] uppercase mt-2">Auditing 2026 IRS Thresholds...</p>
          </div>
        )}

        {receipts.map((receipt) => (
          <div key={receipt.id} className="bg-slate-900 border-2 border-white/5 rounded-[2.5rem] overflow-hidden flex flex-col group hover:border-[#ff007f]/40 transition-all backdrop-blur-xl shadow-2xl relative">
            <div className="h-48 overflow-hidden bg-slate-950 flex items-center justify-center relative border-b border-white/5">
              <img 
                src={receipt.image} 
                alt={receipt.category} 
                className="object-cover w-full h-full opacity-80 group-hover:opacity-100 transition-all duration-700 group-hover:scale-110" 
              />
              <div className="absolute top-4 right-4">
                <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border backdrop-blur-md ${receipt.isDeductible ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-[#ff007f]/20 text-[#ff007f] border-[#ff007f]/40'}`}>
                  {receipt.isDeductible ? 'Deductible' : 'Non-Deductible'}
                </div>
              </div>
            </div>
            <div className="p-8 space-y-5 flex-1 flex flex-col">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] text-[#ff007f] font-black uppercase tracking-widest mb-1">{receipt.category}</p>
                  <h3 className="text-3xl font-black text-white font-mono tracking-tighter">${receipt.amount?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
                </div>
                <div className={`p-3 rounded-xl border ${receipt.isDeductible ? 'border-emerald-500/20 text-emerald-500' : 'border-[#ff007f]/20 text-[#ff007f]'}`}>
                  {receipt.isDeductible ? <ShieldCheck size={20} /> : <ShieldAlert size={20} />}
                </div>
              </div>
              
              <p className="text-slate-400 text-xs leading-relaxed italic border-l-2 border-white/10 pl-4 py-1">
                {receipt.reasoning}
              </p>

              <div className="pt-4 mt-auto border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Info size={14} className="text-slate-600" />
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{receipt.irsReference || 'IRS CODE 2026'}</span>
                </div>
                <a 
                  href={receipt.irsLink || "#"} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[#ff007f] hover:text-white transition-colors p-2 hover:bg-[#ff007f]/10 rounded-lg"
                >
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};