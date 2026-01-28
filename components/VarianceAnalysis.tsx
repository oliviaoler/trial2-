import React, { useRef, useState } from 'react';
import { FinancialData } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import { AlertTriangle, CheckCircle2, FileUp, Loader2, Aperture, Zap } from 'lucide-react';
import { parseFinancialSpreadsheet, parseFinancialImage, getSimulationMode } from '../services/gemini';
import { COLORS } from '../constants';

interface VarianceAnalysisProps {
  data: FinancialData[];
  onUpload: (data: FinancialData[]) => void;
}

export const VarianceAnalysis: React.FC<VarianceAnalysisProps> = ({ data, onUpload }) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      if (getSimulationMode()) {
        const parsed = await parseFinancialImage("SIMULATED_BASE64");
        onUpload(parsed);
      } else {
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = async (event) => {
            const base64 = (event.target?.result as string).split(',')[1];
            const parsed = await parseFinancialImage(base64);
            onUpload(parsed);
          };
          reader.readAsDataURL(file);
        } else {
          const text = await file.text();
          const parsed = await parseFinancialSpreadsheet(text);
          onUpload(parsed);
        }
      }
    } catch (err) {
      console.error("Failed to parse ledger", err);
    } finally {
      setIsUploading(false);
    }
  };

  const processedData = data.map(item => ({
    ...item,
    variance: item.actual - item.budget,
    variancePercent: ((item.actual - item.budget) / (item.budget || 1)) * 100
  }));

  const totalActual = processedData.reduce((acc, curr) => acc + curr.actual, 0);
  const totalBudget = processedData.reduce((acc, curr) => acc + curr.budget, 0);
  const totalVariance = totalActual - totalBudget;

  const hasData = data.length > 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-white flex items-center gap-2 tracking-tighter uppercase">
            <span className="text-[#ff2d55]">⬛</span> Variance Diagnostic Report
          </h2>
          <p className="text-[#ff2d55]/80 mt-1 uppercase text-[10px] font-black tracking-[0.2em]">Audit-ready fiscal surveillance for clinical profitability.</p>
        </div>
        <div className="w-full sm:w-auto">
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full sm:w-auto bg-[#ff2d55] hover:bg-pink-600 text-white px-8 py-4 rounded-2xl font-black uppercase text-[11px] tracking-widest flex items-center justify-center gap-3 transition-all disabled:opacity-50 shadow-xl shadow-[#ff2d55]/40 border border-white/20"
          >
            {isUploading ? <Loader2 className="animate-spin w-5 h-5" /> : <Aperture className="w-5 h-5" />}
            Upload Ledger (PNG/CSV)
          </button>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".csv, image/*" className="hidden" />
        </div>
      </header>

      {!hasData && !isUploading ? (
        <div className="py-24 text-center bg-pink-500/5 border border-pink-500/30 border-dashed rounded-[3rem] transition-all hover:bg-pink-500/10 backdrop-blur-sm">
          <div className="inline-block p-6 bg-pink-500/20 border border-pink-500/40 rounded-full mb-8 text-pink-500 shadow-2xl shadow-pink-500/20">
            <Aperture className="w-12 h-12" />
          </div>
          <p className="text-slate-300 font-bold text-xl mb-2">No fiscal data detected.</p>
          <p className="text-pink-500 font-black uppercase tracking-widest text-xs">Upload any ledger PNG or CSV to trigger AI Audit.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-900 border border-pink-500/20 p-8 rounded-[2rem] shadow-2xl relative group hover:border-[#ffff00]/50 transition-all">
              <p className="text-[10px] font-black text-[#ffff00] uppercase tracking-widest mb-1">Total Actual Spend</p>
              <p className="text-4xl font-mono font-black text-white">${totalActual.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity"><Zap className="w-12 h-12 text-[#ffff00]" /></div>
            </div>
            <div className="bg-slate-900 border border-pink-500/20 p-8 rounded-[2rem] shadow-2xl relative group hover:border-[#00f2ff]/50 transition-all">
              <p className="text-[10px] font-black text-[#00f2ff] uppercase tracking-widest mb-1">Budget Target</p>
              <p className="text-4xl font-mono font-black text-slate-300">${totalBudget.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="bg-slate-900 border border-pink-500/20 p-8 rounded-[2rem] shadow-2xl relative group hover:border-[#ff2d55]/50 transition-all">
              <p className="text-[10px] font-black text-[#ff2d55] uppercase tracking-widest mb-1">Variance Delta</p>
              <p className={`text-4xl font-mono font-black ${totalVariance > 0 ? 'text-[#ff2d55]' : 'text-emerald-400'}`}>
                {totalVariance > 0 ? '+' : ''}${totalVariance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-slate-900 border border-pink-500/20 rounded-[3rem] p-10 shadow-2xl">
              <h3 className="text-xs font-black text-[#00f2ff] uppercase tracking-[0.3em] mb-10">Fiscal Delta Visualization</h3>
              <div className="h-[450px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={processedData} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ff2d5511" horizontal={false} />
                    <XAxis type="number" stroke="#475569" fontSize={11} axisLine={false} tickLine={false} />
                    <YAxis dataKey="category" type="category" stroke="#475569" width={110} fontSize={10} axisLine={false} tickLine={false} />
                    <Tooltip 
                      formatter={(value: number) => `$${value.toLocaleString()}`}
                      contentStyle={{ backgroundColor: '#020617', border: '1px solid #ff2d55', borderRadius: '12px' }} 
                    />
                    <Bar dataKey="actual" fill={COLORS.hotPink} radius={[0, 6, 6, 0]} name="Actual Spend" barSize={30} />
                    <Bar dataKey="budget" fill={COLORS.electricBlue} radius={[0, 6, 6, 0]} name="Budget Target" barSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-4 overflow-y-auto max-h-[550px] pr-4 custom-scrollbar">
              <h3 className="text-xs font-black text-[#ffff00] uppercase tracking-[0.3em] mb-6 sticky top-0 bg-slate-950/90 backdrop-blur py-2">Diagnostic Surveillance Nodes</h3>
              {processedData.map((item) => {
                const isHigh = Math.abs(item.variancePercent) > 5; // Tighter tolerance for new clinical items
                return (
                  <div key={item.category} className={`p-6 rounded-[1.5rem] border flex items-center justify-between transition-all backdrop-blur-sm ${isHigh ? 'border-[#ff2d55] bg-[#ff2d55]/10 shadow-2xl shadow-[#ff2d55]/10' : 'border-pink-500/10 bg-slate-900/50 hover:border-[#00f2ff]/30'}`}>
                    <div className="flex items-center gap-5">
                      {isHigh ? (
                        <div className="p-3 bg-[#ff2d55] rounded-xl shadow-lg shadow-[#ff2d55]/40 animate-pulse"><AlertTriangle className="text-white w-6 h-6" /></div>
                      ) : (
                        <div className="p-3 bg-slate-800 rounded-xl border border-pink-500/10"><CheckCircle2 className="text-[#00f2ff] w-6 h-6" /></div>
                      )}
                      <div>
                        <h4 className="font-bold text-white text-base tracking-tight">{item.category}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`${isHigh ? 'text-[#ff2d55]' : 'text-[#00f2ff]'} text-[10px] font-black uppercase tracking-widest`}>
                            {isHigh ? `🚨 OVER BUDGET: ${item.variancePercent.toFixed(1)}%` : `STABLE NODE: ${item.variancePercent.toFixed(1)}%`}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-mono text-lg font-black ${item.variance > 0 ? 'text-[#ff2d55]' : 'text-emerald-400'}`}>
                        {item.variance > 0 ? '+' : ''}${Math.abs(item.variance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
