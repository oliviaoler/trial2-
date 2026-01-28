import React, { useState, useMemo, useRef } from 'react';
import { ExpenseReceipt, LaborMetrics } from '../types';
import { 
  FileText, ExternalLink, ShieldCheck, ShieldAlert, 
  DollarSign, ListFilter, Users, TrendingDown, Wallet, Activity, Camera, Aperture, Loader2
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, 
  ResponsiveContainer, CartesianGrid, Legend 
} from 'recharts';
import { COLORS } from '../constants';
import { parseLaborImage } from '../services/gemini';

interface ExpenseSummaryProps {
  receipts: ExpenseReceipt[];
  laborData?: LaborMetrics[];
  onLaborUpdate?: (data: LaborMetrics[]) => void;
}

type SummaryTab = 'EXPENDITURES' | 'PAYROLL_TAX';

export const ExpenseSummary: React.FC<ExpenseSummaryProps> = ({ receipts, laborData = [], onLaborUpdate }) => {
  const [activeTab, setActiveTab] = useState<SummaryTab>('EXPENDITURES');
  const [isUploadingPayroll, setIsUploadingPayroll] = useState(false);
  const payrollInputRef = useRef<HTMLInputElement>(null);

  const totalDeductible = receipts
    .filter(r => r.isDeductible)
    .reduce((sum, r) => sum + (r.amount || 0), 0);

  const totalNonDeductible = receipts
    .filter(r => !r.isDeductible)
    .reduce((sum, r) => sum + (r.amount || 0), 0);

  // Unified FICA Calculation: 15.3% Total
  // Employer: 7.65% (6.2% SS + 1.45% Medicare)
  // Employee: 7.65% (6.2% SS + 1.45% Medicare)
  const payrollTaxData = useMemo(() => {
    return laborData.map(staff => {
      const gross = staff.totalPay || 0;
      const ssEmployer = gross * 0.062;
      const ssEmployee = gross * 0.062;
      const medEmployer = gross * 0.0145;
      const medEmployee = gross * 0.0145;
      
      return {
        name: staff.employeeName || 'Clinical Personnel',
        gross,
        ssEmployer,
        ssEmployee,
        medEmployer,
        medEmployee,
        totalEmployerTax: ssEmployer + medEmployer, // 7.65%
        totalEmployeeTax: ssEmployee + medEmployee, // 7.65%
        totalFICA: (ssEmployer + medEmployer) + (ssEmployee + medEmployee) // 15.3%
      };
    });
  }, [laborData]);

  const totalEmployerFICA = payrollTaxData.reduce((s, c) => s + c.totalEmployerTax, 0);
  const totalEmployeeFICA = payrollTaxData.reduce((s, c) => s + c.totalEmployeeTax, 0);

  const handlePayrollUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPayroll(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        const result = await parseLaborImage(base64);
        if (onLaborUpdate) onLaborUpdate(result);
        setIsUploadingPayroll(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("Payroll upload failed", err);
      setIsUploadingPayroll(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative z-10">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-white flex items-center gap-2 uppercase tracking-tighter">
            <span className="text-[#ff007f]">⬛</span> Tax Surveillance
          </h2>
          <p className="text-[#ff007f]/60 mt-1 uppercase text-[10px] font-black tracking-[0.2em]">Comprehensive fiscal audit of clinical liabilities.</p>
        </div>
        
        <div className="flex bg-slate-900 p-1.5 rounded-2xl border border-white/5 shadow-xl">
          <button 
            onClick={() => setActiveTab('EXPENDITURES')}
            className={`px-6 py-3 rounded-xl transition-all font-black uppercase text-[10px] tracking-widest flex items-center gap-2 ${activeTab === 'EXPENDITURES' ? 'bg-[#ff007f] text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
          >
            <ListFilter size={14} /> Expense Audit
          </button>
          <button 
            onClick={() => setActiveTab('PAYROLL_TAX')}
            className={`px-6 py-3 rounded-xl transition-all font-black uppercase text-[10px] tracking-widest flex items-center gap-2 ${activeTab === 'PAYROLL_TAX' ? 'bg-[#ff007f] text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
          >
            <Users size={14} /> Payroll Diagnostics
          </button>
        </div>
      </header>

      {activeTab === 'EXPENDITURES' ? (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-pink-500/20 p-8 rounded-[2rem] backdrop-blur-sm shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-all text-[#ff007f]"><FileText size={50} /></div>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2">Inventory Surveillance</p>
              <p className="text-3xl font-black text-white font-mono">{receipts.length} Scanned</p>
            </div>

            <div className="bg-slate-900 border border-emerald-500/20 p-8 rounded-[2rem] backdrop-blur-sm shadow-2xl relative group">
              <p className="text-emerald-500 text-[10px] font-black uppercase tracking-widest mb-2">IRS Compliant Assets</p>
              <p className="text-3xl font-black text-emerald-500 font-mono">${totalDeductible.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
              <div className="mt-4 flex items-center gap-2 text-emerald-500/60 text-[10px] font-bold uppercase">
                <ShieldCheck size={14} /> Fully Deductible
              </div>
            </div>

            <div className="bg-slate-900 border border-pink-500/30 p-8 rounded-[2rem] backdrop-blur-sm shadow-2xl relative group">
              <p className="text-pink-500 text-[10px] font-black uppercase tracking-widest mb-2">Non-Deductible Risk</p>
              <p className="text-3xl font-black text-pink-500 font-mono">${totalNonDeductible.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
              <div className="mt-4 flex items-center gap-2 text-pink-500/60 text-[10px] font-bold uppercase">
                <ShieldAlert size={14} /> Personal / Fringe
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/80 border-b border-white/5">
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Diagnostic Node</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Value</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest">Determination</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">IRS Publication</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {receipts.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-8 py-20 text-center text-slate-600 font-mono uppercase text-xs tracking-widest">Clinical Standby: Awaiting Expenditure Data.</td>
                  </tr>
                ) : (
                  receipts.map((receipt) => (
                    <tr key={receipt.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-8 py-5">
                        <p className="text-white font-black uppercase tracking-tight text-sm">{receipt.category}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{receipt.category}</p>
                      </td>
                      <td className="px-8 py-5 text-right font-mono text-white font-black">
                        ${receipt.amount?.toFixed(2)}
                      </td>
                      <td className="px-8 py-5">
                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${receipt.isDeductible ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-pink-500/10 text-pink-500 border-pink-500/20'}`}>
                          {receipt.isDeductible ? <ShieldCheck size={12} /> : <ShieldAlert size={12} />}
                          {receipt.isDeductible ? 'Verified Deductible' : 'Non-Deductible'}
                        </div>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <a 
                          href={receipt.irsLink || "https://www.irs.gov/publications/p535"} 
                          target="_blank" 
                          className="text-[#ff007f] hover:text-white transition-all text-[10px] font-black uppercase tracking-widest underline decoration-dotted underline-offset-4"
                        >
                          {receipt.irsReference || 'IRS PUB 535'}
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-end">
            <button 
              onClick={() => payrollInputRef.current?.click()}
              disabled={isUploadingPayroll}
              className="bg-[#ff007f] hover:bg-pink-600 text-white px-8 py-4 rounded-2xl font-black uppercase text-[11px] tracking-widest flex items-center gap-3 transition-all shadow-xl shadow-[#ff007f]/20 border border-white/20 hover:scale-105"
            >
              {isUploadingPayroll ? <Loader2 size={16} className="animate-spin" /> : <Camera size={16} />}
              Upload Payroll Log
            </button>
            <input type="file" ref={payrollInputRef} onChange={handlePayrollUpload} accept="image/*" className="hidden" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-900 border border-pink-500/30 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-all text-[#ff007f]"><Wallet size={80} /></div>
              <div className="flex justify-between items-center mb-6">
                <p className="text-[10px] font-black text-[#ff007f] uppercase tracking-widest">Unified FICA Liability (15.3%)</p>
                <span className="px-3 py-1 bg-[#ff007f]/10 text-[#ff007f] rounded-lg text-[9px] font-black uppercase tracking-widest">Status: Accurate Mapping</span>
              </div>
              <p className="text-5xl font-black text-white font-mono tracking-tighter mb-4">
                ${(totalEmployerFICA + totalEmployeeFICA).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
              <div className="flex gap-10 border-t border-white/5 pt-6">
                <div>
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-1">Co. Paid (7.65%)</p>
                  <p className="text-xl font-mono font-black text-white">${totalEmployerFICA.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-1">EE. Paid (7.65%)</p>
                  <p className="text-xl font-mono font-black text-[#00f2ff]">${totalEmployeeFICA.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-[#00f2ff]/30 p-10 rounded-[3rem] shadow-2xl">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-[#00f2ff]/10 text-[#00f2ff] rounded-2xl flex items-center justify-center border border-[#00f2ff]/30">
                  <Activity size={24} />
                </div>
                <div>
                  <h4 className="text-white font-black uppercase tracking-tighter text-xl leading-none">FICA Disaggregation</h4>
                  <p className="text-[9px] text-[#00f2ff] font-black uppercase tracking-widest mt-1">Audit of SS and Medicare Composition</p>
                </div>
              </div>
              <div className="space-y-4">
                 <div className="flex justify-between items-center p-5 bg-slate-950 rounded-2xl border border-white/5">
                   <div>
                     <p className="text-[9px] text-slate-500 font-black uppercase mb-1">Social Security (12.4% Combined)</p>
                     <p className="text-xs text-white font-bold italic">6.2% Employer + 6.2% Employee</p>
                   </div>
                   <p className="text-lg font-mono font-black text-[#ff007f]">
                     ${(payrollTaxData.reduce((s, c) => s + c.ssEmployer + c.ssEmployee, 0)).toFixed(2)}
                   </p>
                 </div>
                 <div className="flex justify-between items-center p-5 bg-slate-950 rounded-2xl border border-white/5">
                   <div>
                     <p className="text-[9px] text-slate-500 font-black uppercase mb-1">Medicare (2.9% Combined)</p>
                     <p className="text-xs text-white font-bold italic">1.45% Employer + 1.45% Employee</p>
                   </div>
                   <p className="text-lg font-mono font-black text-[#00f2ff]">
                     ${(payrollTaxData.reduce((s, c) => s + c.medEmployer + c.medEmployee, 0)).toFixed(2)}
                   </p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
