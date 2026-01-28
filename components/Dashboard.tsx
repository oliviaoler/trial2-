import React, { useState, useRef, useMemo } from 'react';
import { HealthSignals, FinancialData, BalanceSheetItem, ARAgingItem } from '../types';
import { 
  ShieldCheck, Zap, Activity, Loader2, DollarSign, BarChart3, 
  Aperture, Printer, TrendingDown, ArrowRight, ExternalLink, 
  AlertCircle, CheckCircle2, ChevronDown, Search, FileText, Download 
} from 'lucide-react';
import { processQuickBooksCSV, ReportType } from '../services/quickbooks';
import { jsPDF } from 'jspdf';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from 'recharts';
import { COLORS } from '../constants';

interface DashboardProps {
  signals: HealthSignals;
  dataPresent: boolean;
  data: FinancialData[];
  onDataUpdate: (data: FinancialData[]) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ signals, dataPresent, data, onDataUpdate }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeReport, setActiveReport] = useState<ReportType>('PL');
  const [bsData, setBsData] = useState<BalanceSheetItem[]>([]);
  const [arData, setArData] = useState<ARAgingItem[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      if (file.type.startsWith('image/')) {
        const result = await processQuickBooksCSV("IMAGE_SYNC_SIM");
        onDataUpdate(result.financials || []);
        setActiveReport('PL');
        setIsProcessing(false);
      } else {
        const text = await file.text();
        const result = await processQuickBooksCSV(text);
        setActiveReport(result.reportType);
        if (result.financials) onDataUpdate(result.financials);
        if (result.balanceSheet) setBsData(result.balanceSheet);
        if (result.arAging) setArData(result.arAging);
        setIsProcessing(false);
      }
    } catch (err) {
      console.error("Clinical data sync failed", err);
      setIsProcessing(false);
    }
  };

  const metrics = useMemo(() => {
    if (activeReport === 'PL') {
      const inc = data.filter(i => i.category.toLowerCase().includes('rev') || i.category.toLowerCase().includes('income')).reduce((s, c) => s + c.actual, 0);
      const exp = data.filter(i => !(i.category.toLowerCase().includes('rev') || i.category.toLowerCase().includes('income'))).reduce((s, c) => s + c.actual, 0);
      return { v1: inc, v2: exp, v3: inc - exp, label1: 'Gross Revenue', label2: 'Practice Expenses', label3: 'Net Margin' };
    } else if (activeReport === 'BALANCE_SHEET') {
      const assets = bsData.filter(d => d.type === 'Asset').reduce((s, c) => s + c.amount, 0);
      const liabs = bsData.filter(d => d.type === 'Liability').reduce((s, c) => s + c.amount, 0);
      return { v1: assets, v2: liabs, v3: assets - liabs, label1: 'Total Assets', label2: 'Total Liabilities', label3: 'Equity' };
    } else {
      const total = arData.reduce((s, c) => s + c.amount, 0);
      return { v1: total, v2: 0, v3: total, label1: 'Total AR', label2: 'Current AR', label3: 'Net AR' };
    }
  }, [data, bsData, arData, activeReport]);

  const chartData = useMemo(() => {
    if (activeReport === 'PL') {
      return data.map(d => ({ name: d.category.split(' ')[0], actual: d.actual, budget: d.budget }));
    } else if (activeReport === 'BALANCE_SHEET') {
      return bsData.map(d => ({ name: d.category.split(' ')[0], value: d.amount, color: d.type === 'Asset' ? COLORS.electricBlue : COLORS.hotPink }));
    } else {
      return arData.map(d => ({ name: d.bucket, value: d.amount, color: d.bucket.includes('90') ? COLORS.hotPink : COLORS.neonYellow }));
    }
  }, [data, bsData, arData, activeReport]);

  const exportToPDF = () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF();
      
      // Header Styling
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setFontSize(22);
      doc.setTextColor(255, 0, 127); // hotPink
      doc.text("MediSnap", 20, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.text("PULSEPOINT AI SURVEILLANCE ENGINE", 20, 28);
      
      doc.setFontSize(12);
      doc.setTextColor(255, 255, 255);
      doc.text(`REPORT: ${activeReport === 'PL' ? 'PROFIT & LOSS STATEMENT' : activeReport}`, 120, 25);

      let yPos = 55;
      
      // Summary Metrics Row
      doc.setFillColor(248, 250, 252); // slate-50
      doc.rect(20, yPos - 5, 170, 25, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(10);
      doc.text(`${metrics.label1}: $${metrics.v1.toLocaleString()}`, 25, yPos + 5);
      doc.text(`${metrics.label2}: $${metrics.v2.toLocaleString()}`, 85, yPos + 5);
      doc.text(`${metrics.label3}: $${metrics.v3.toLocaleString()}`, 145, yPos + 5);
      
      yPos += 35;

      // Table Header Row
      doc.setFillColor(15, 23, 42);
      doc.rect(20, yPos - 5, 170, 10, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.text("DIAGNOSTIC NODE", 25, yPos + 2);
      doc.text("ACTUAL", 90, yPos + 2);
      doc.text("BUDGET", 130, yPos + 2);
      doc.text("VARIANCE", 170, yPos + 2);
      
      yPos += 12;
      doc.setTextColor(15, 23, 42);

      if (activeReport === 'PL') {
        data.forEach((item, index) => {
          const variance = item.actual - item.budget;
          
          if (index % 2 === 1) {
            doc.setFillColor(241, 245, 249);
            doc.rect(20, yPos - 5, 170, 8, 'F');
          }

          doc.text(item.category, 25, yPos);
          doc.text(`$${item.actual.toLocaleString()}`, 90, yPos);
          doc.text(`$${item.budget.toLocaleString()}`, 130, yPos);
          
          const isIncome = item.category.toLowerCase().includes('rev') || item.category.toLowerCase().includes('income');
          const isBad = isIncome ? variance < 0 : variance > 0;
          
          if (isBad) doc.setTextColor(255, 0, 127);
          else doc.setTextColor(16, 185, 129); // emerald-500
          
          doc.text(`${variance > 0 ? '+' : ''}$${variance.toLocaleString()}`, 170, yPos);
          doc.setTextColor(15, 23, 42);
          
          yPos += 8;
          if (yPos > 270) { doc.addPage(); yPos = 20; }
        });
      }

      doc.save(`MediSnap_${activeReport}_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error("PDF Export failed", err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6 lg:space-y-8 animate-in fade-in duration-500 relative z-10">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white flex items-center gap-2 tracking-tighter uppercase">
            <span className="text-[#ff007f] drop-shadow-[0_0_8px_rgba(255,0,127,0.5)]">⬛</span> Clinical Overview
          </h2>
          <p className="text-[#ff007f] uppercase text-[10px] font-black tracking-[0.3em] opacity-80">Real-time surveillance of practice health.</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv, image/*" className="hidden" />
          <button 
            onClick={() => fileInputRef.current?.click()} 
            className="flex-1 sm:flex-none px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] bg-[#ff007f] hover:bg-pink-600 text-white shadow-2xl shadow-[#ff007f]/40 border border-white/10 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3"
          >
            {isProcessing ? <Loader2 size={18} className="animate-spin" /> : <Aperture size={18} />}
            Sync Clinical Data
          </button>
        </div>
      </header>

      {data.length > 0 && (
        <div className="space-y-8">
          {/* Top Level Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-8 rounded-[2rem] border border-pink-500/30 bg-slate-900/80 backdrop-blur shadow-2xl group hover:border-[#ffff00]/50 transition-all relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-100 group-hover:text-[#ffff00] transition-all"><DollarSign size={40} /></div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#ffff00] mb-2">{metrics.label1}</p>
              <p className="text-3xl sm:text-4xl font-mono font-black text-white">${metrics.v1.toLocaleString()}</p>
            </div>
            <div className="p-8 rounded-[2rem] border border-pink-500/30 bg-slate-900/80 backdrop-blur shadow-2xl group hover:border-[#00f2ff]/50 transition-all relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-100 group-hover:text-[#00f2ff] transition-all"><Activity size={40} /></div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#00f2ff] mb-2">{metrics.label2}</p>
              <p className="text-3xl sm:text-4xl font-mono font-black text-white">${metrics.v2.toLocaleString()}</p>
            </div>
            <div className="p-8 rounded-[2rem] border border-pink-500/30 bg-slate-900/80 backdrop-blur shadow-2xl group hover:border-[#ff007f]/50 transition-all relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-100 group-hover:text-[#ff007f] transition-all"><Zap size={40} /></div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#ff007f] mb-2">{metrics.label3}</p>
              <p className="text-3xl sm:text-4xl font-mono font-black text-white">${metrics.v3.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-slate-900 border-2 border-white/5 rounded-[3rem] p-6 sm:p-10 shadow-2xl relative overflow-hidden">
             <div className="flex justify-between items-center mb-10">
               <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-3">
                 <Aperture size={22} className="text-[#ff007f] animate-spin-slow" /> 
                 <span className="text-white">Fiscal Analytics:</span> 
                 <span className="text-[#ffff00]">{activeReport === 'PL' ? 'Profit & Loss Performance' : activeReport}</span> 
               </h3>
               {data.length > 0 && (
                 <button 
                  onClick={exportToPDF}
                  disabled={isExporting}
                  className="hidden sm:flex items-center gap-2 px-4 py-2 bg-[#ff007f]/10 border border-[#ff007f]/30 rounded-xl text-[#ff007f] text-[10px] font-black uppercase tracking-widest hover:bg-[#ff007f] hover:text-white transition-all shadow-lg"
                 >
                   {isExporting ? <Loader2 size={14} className="animate-spin" /> : <Printer size={14} />}
                   Export PDF
                 </button>
               )}
             </div>
             
             <div className="h-[400px] w-full mb-12">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={chartData}>
                   <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                   <XAxis dataKey="name" stroke="#475569" fontSize={11} axisLine={false} tickLine={false} />
                   <YAxis stroke="#475569" fontSize={11} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                   <Tooltip 
                     contentStyle={{ backgroundColor: '#020617', border: '1px solid #ff007f', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }} 
                     itemStyle={{ fontWeight: 'bold' }}
                   />
                   {activeReport === 'PL' ? (
                     <>
                      <Bar dataKey="actual" fill={COLORS.hotPink} radius={[6, 6, 0, 0]} barSize={40} name="Actual Spend" />
                      <Bar dataKey="budget" fill={COLORS.electricBlue} radius={[6, 6, 0, 0]} barSize={40} name="Budget Target" />
                     </>
                   ) : (
                     <Bar dataKey="value" radius={[8, 8, 8, 8]} barSize={50}>
                      {chartData.map((entry: any, index: number) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                     </Bar>
                   )}
                 </BarChart>
               </ResponsiveContainer>
             </div>

             {/* Live P&L Table (Downloadable Ledger) */}
             <div className="mt-12 border-t border-white/5 pt-12">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <div>
                    <h4 className="text-xl font-black text-white uppercase tracking-tighter">Clinical Profit &amp; Loss Ledger</h4>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Direct sync from pulse surveillance protocols</p>
                  </div>
                  <button 
                    onClick={exportToPDF}
                    className="flex items-center gap-2 px-6 py-3 bg-[#00f2ff]/10 border border-[#00f2ff]/30 rounded-xl text-[#00f2ff] text-[10px] font-black uppercase tracking-widest hover:bg-[#00f2ff] hover:text-slate-950 transition-all shadow-[0_0_20px_rgba(0,242,255,0.1)]"
                  >
                    <Download size={14} />
                    Download Official Ledger
                  </button>
                </div>

                <div className="overflow-x-auto rounded-[2rem] border border-white/5 bg-slate-950/50 backdrop-blur-xl shadow-inner">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="bg-slate-900/50 border-b border-white/5">
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Diagnostic Node</th>
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actual</th>
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Budget</th>
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Variance</th>
                        <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Audit Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {activeReport === 'PL' ? data.map((item, idx) => {
                        const variance = item.actual - item.budget;
                        const isIncome = item.category.toLowerCase().includes('rev') || item.category.toLowerCase().includes('income');
                        const isOverBudget = variance > 0;
                        const isActionRequired = isIncome ? !isOverBudget : isOverBudget;
                        
                        return (
                          <tr key={idx} className="hover:bg-white/[0.02] transition-colors group">
                            <td className="px-8 py-5">
                              <span className="text-white font-black uppercase tracking-tight text-sm group-hover:text-[#00f2ff] transition-colors">{item.category}</span>
                            </td>
                            <td className="px-8 py-5 text-right font-mono text-white text-sm">
                              ${item.actual.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                            <td className="px-8 py-5 text-right font-mono text-slate-500 text-sm">
                              ${item.budget.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                            <td className={`px-8 py-5 text-right font-mono text-sm font-bold ${isActionRequired ? 'text-[#ff007f]' : 'text-emerald-400'}`}>
                              {variance > 0 ? '+' : ''}${variance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                            <td className="px-8 py-5 text-center">
                              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${isActionRequired ? 'bg-[#ff007f]/10 text-[#ff007f] border-[#ff007f]/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                                {isActionRequired ? <AlertCircle size={10} /> : <CheckCircle2 size={10} />}
                                {isActionRequired ? 'Action Required' : 'Optimized'}
                              </div>
                            </td>
                          </tr>
                        );
                      }) : (
                        <tr>
                          <td colSpan={5} className="px-8 py-20 text-center text-slate-600 font-mono uppercase text-xs tracking-widest italic"> Ledger Mapping Standby: Sync Profit & Loss Data </td>
                        </tr>
                      )}
                    </tbody>
                    {activeReport === 'PL' && (
                      <tfoot className="bg-slate-900/40 backdrop-blur-xl border-t border-white/10">
                        <tr className="font-black">
                          <td className="px-8 py-6 text-white uppercase tracking-widest text-[11px]">Consolidated practice impact</td>
                          <td className="px-8 py-6 text-right text-white text-sm font-mono">${metrics.v1.toLocaleString()}</td>
                          <td className="px-8 py-6 text-right text-slate-500 text-sm font-mono">${data.reduce((s,c)=>s+c.budget,0).toLocaleString()}</td>
                          <td className={`px-8 py-6 text-right text-sm font-mono ${metrics.v3 > 0 ? 'text-emerald-400' : 'text-[#ff007f]'}`}>
                             ${(metrics.v1 - data.reduce((s,c)=>s+c.budget,0)).toLocaleString()}
                          </td>
                          <td className="px-8 py-6 text-center">
                             <span className="text-[10px] text-[#00f2ff] font-black uppercase tracking-widest animate-pulse">Audit Complete</span>
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
             </div>
          </div>
        </div>
      )}

      {!dataPresent && (
        <div className="h-[500px] flex flex-col items-center justify-center p-12 bg-[#ff007f]/5 border-2 border-dashed border-[#ff007f]/20 rounded-[3rem] text-center backdrop-blur-sm relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#ff007f]/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
          <Aperture className="w-32 h-32 text-[#ff007f]/30 mb-8 animate-pulse drop-shadow-[0_0_20px_rgba(255,0,127,0.2)]" />
          <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tight">Practice Surveillance Standby</h3>
          <p className="text-slate-500 italic max-w-sm mb-10">Upload your ledger to generate a <span className="text-[#ff007f] font-bold uppercase tracking-widest underline decoration-dotted decoration-2 underline-offset-4">downloadable P&L audit</span>.</p>
          <div className="flex gap-4">
             <button 
              onClick={() => fileInputRef.current?.click()} 
              className="px-10 py-5 bg-[#ff007f] text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-[#ff007f]/40 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 relative z-10"
            >
              <Aperture size={20} />
              Sync Practice Ledger
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
