import React, { useState, useRef } from 'react';
import { 
  CreditCard, Calculator, Info, ShieldCheck, Zap, Loader2, Aperture, 
  Search, FileSearch, Mail, Download, FileText, User, Hash, 
  Stethoscope, BarChart3, PieChart as PieIcon, ExternalLink, Printer,
  FileUp, CheckCircle2, AlertCircle
} from 'lucide-react';
import { getBillingInsight, analyzeInsuranceDoc, getSimulationMode } from '../services/gemini';
import { BillingResult, PlanDetails, Procedure } from '../types';
import { jsPDF } from 'jspdf';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell, CartesianGrid } from 'recharts';
import { COLORS } from '../constants';

export const BillingSpecialist: React.FC = () => {
  const [result, setResult] = useState<BillingResult | null>(null);
  const [insight, setInsight] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    // Simulate engine sync / AI analysis delay
    setTimeout(async () => {
      // Precise dummy data as requested by the user
      const procedures: Procedure[] = [
        { name: "Office Visit", charge: 245, allowed: 195, paid: 145 },
        { name: "Rapid Strep Test", charge: 85, allowed: 65, paid: 45 },
        { name: "Clinical Prescription", charge: 120, allowed: 95, paid: 70 }
      ];

      const newResult: BillingResult = {
        grossCharge: 450,
        negotiatedRate: 355,
        insuranceCoverage: 260,
        patientResponsibility: 95,
        breakdown: { deductible: 50, copay: 25, coinsurance: 20 },
        oopMaxReached: false,
        procedures: procedures
      };

      setResult(newResult);
      
      try {
        const aiInsight = await getBillingInsight(newResult, "PPO", false);
        setInsight(aiInsight || "");
      } catch (err) {
        console.error("Insight generation failed", err);
      } finally {
        setIsUploading(false);
      }
    }, 2000);
  };

  const connectToGmail = () => {
    if (!result) return;
    const subject = encodeURIComponent(`Invoice: Medical Service Audit - Patient Responsibility $${result.patientResponsibility}`);
    const body = encodeURIComponent(
      `Dear Patient,\n\nPlease find the details of your clinical service audit below:\n\n` +
      `Total Charges: $450.00\n` +
      `Insurance Benefit Paid: $260.00\n` +
      `Total Amount Due: $${result.patientResponsibility.toFixed(2)}\n\n` +
      `Breakdown:\n` +
      `- Deductible Applied: $50.00\n` +
      `- Copay: $25.00\n` +
      `- Coinsurance: $20.00\n\n` +
      `Thank you for choosing MediSnap Clinical Services.`
    );
    window.open(`https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`, '_blank');
  };

  const exportPDF = () => {
    if (!result) return;
    const doc = new jsPDF();
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255, 0, 127);
    doc.setFontSize(22);
    doc.text("MediSnap Billing Audit", 20, 20);
    doc.setFontSize(12);
    doc.setTextColor(0);
    let y = 50;
    doc.text(`Patient Responsibility: $${result.patientResponsibility}`, 20, y);
    y += 10;
    result.procedures?.forEach(p => {
      doc.text(`${p.name}: $${p.charge} (Allowed: $${p.allowed}, Paid: $${p.paid})`, 20, y);
      y += 8;
    });
    doc.save(`Clinical_Bill_${Date.now()}.pdf`);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative z-10">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-white flex items-center gap-2 uppercase tracking-tighter">
            <span className="text-[#ff007f]">⬛</span> Billing & Insurance Specialist
          </h2>
          <p className="text-[#ff007f]/60 mt-1 uppercase text-[10px] font-bold tracking-[0.2em] font-mono">Real-time Claims Surveillance Engine</p>
        </div>
        {!result && (
          <div className="flex gap-3 w-full sm:w-auto">
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-full sm:w-auto bg-[#ff007f] hover:bg-pink-600 text-white px-10 py-5 rounded-2xl font-black uppercase text-[12px] tracking-widest flex items-center justify-center gap-3 transition-all shadow-2xl shadow-[#ff007f]/40 border border-white/20 hover:scale-105 active:scale-95"
            >
              {isUploading ? <Loader2 className="animate-spin w-5 h-5" /> : <FileUp className="w-5 h-5" />}
              Upload Claims (PNG/CSV/PDF)
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              accept="image/*,.pdf,.csv" 
              className="hidden" 
            />
          </div>
        )}
        {result && (
          <div className="flex gap-3">
             <button 
              onClick={() => setResult(null)}
              className="px-6 py-4 rounded-xl border border-white/10 text-slate-400 text-[10px] font-black uppercase tracking-widest hover:text-white hover:bg-white/5 transition-all"
            >
              Reset Audit
            </button>
            <button 
              onClick={connectToGmail}
              className="bg-[#ffff00] hover:bg-yellow-400 text-slate-950 px-8 py-4 rounded-xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2 shadow-xl shadow-yellow-500/20 border border-white/20 transition-all hover:scale-105"
            >
              <Mail size={16} /> Send to Patient (Gmail)
            </button>
          </div>
        )}
      </header>

      {!result && !isUploading ? (
        <div className="h-[500px] flex flex-col items-center justify-center p-12 bg-[#ff007f]/5 border-2 border-dashed border-[#ff007f]/20 rounded-[3rem] text-center backdrop-blur-sm group">
          <Aperture className="w-24 h-24 text-[#ff007f]/20 mb-8 animate-pulse group-hover:scale-110 transition-transform" />
          <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tight">Awaiting Claims Sync</h3>
          <p className="text-slate-500 italic max-w-sm mb-10">Upload a carrier statement or ledger to trigger <span className="text-[#ff007f] font-black uppercase tracking-widest underline decoration-dotted underline-offset-4">surveillance mapping</span>.</p>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-12 py-5 bg-[#ff007f] text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-[#ff007f]/40 transition-all hover:scale-105 flex items-center gap-3"
          >
            <FileUp size={20} />
            Capture Insurance Doc
          </button>
        </div>
      ) : isUploading ? (
        <div className="h-[500px] flex flex-col items-center justify-center p-12 bg-slate-900 border border-[#ff007f]/30 rounded-[3rem] text-center backdrop-blur-sm animate-pulse">
          <Loader2 className="w-16 h-16 text-[#ff007f] animate-spin mb-6" />
          <p className="text-white font-black uppercase tracking-widest text-xs">Engine Syncing Clinical Nodes...</p>
          <p className="text-[#ff007f] font-mono text-[9px] uppercase mt-4 tracking-[0.3em]">Auditing negotiated rates vs gross charges</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in zoom-in-95 duration-700">
          <div className="lg:col-span-8 bg-slate-900 border border-[#ff007f]/30 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5"><Stethoscope size={100} className="text-[#ff007f]" /></div>
            
            <div className="mb-10">
               <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-2">Claim Disaggregation</h3>
               <div className="flex items-baseline gap-4">
                  <p className="text-6xl font-black text-white font-mono tracking-tighter">${result.patientResponsibility.toFixed(2)}</p>
                  <span className="text-pink-500 font-bold uppercase tracking-widest text-sm">Amount Owed to Provider</span>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
               <div className="p-6 bg-slate-950 rounded-2xl border border-white/5">
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Total Charges</p>
                  <p className="text-2xl font-mono font-black text-white">$450.00</p>
               </div>
               <div className={`p-6 bg-slate-950 rounded-2xl border border-emerald-500/20`}>
                  <p className="text-[10px] text-emerald-500 font-black uppercase tracking-widest mb-1">Insurance Benefit Paid</p>
                  <p className="text-2xl font-mono font-black text-emerald-500">$260.00</p>
               </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/5 bg-slate-950 mb-8">
               <table className="w-full text-left">
                  <thead className="bg-slate-900 border-b border-white/5">
                     <tr>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Diagnostic Node</th>
                        <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Charges</th>
                        <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Allowed</th>
                        <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Ins. Paid</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                     {result.procedures?.map((p, i) => (
                        <tr key={i} className="hover:bg-white/[0.02] group">
                           <td className="px-6 py-4 text-sm font-bold text-white group-hover:text-[#ff007f] transition-colors">{p.name}</td>
                           <td className="px-6 py-4 text-right font-mono text-white text-sm">${p.charge.toFixed(2)}</td>
                           <td className="px-6 py-4 text-right font-mono text-slate-400 text-sm">${p.allowed.toFixed(2)}</td>
                           <td className="px-6 py-4 text-right font-mono text-emerald-400 text-sm">${p.paid.toFixed(2)}</td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={exportPDF}
                className="px-10 py-5 bg-white/5 border border-white/10 rounded-2xl text-white font-black uppercase text-[10px] tracking-widest flex items-center gap-2 hover:bg-[#ff007f] transition-all"
              >
                <Printer size={16} /> Print Claim Audit
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="bg-slate-900 border border-[#ff007f]/20 p-8 rounded-[2rem] shadow-2xl">
              <h4 className="text-[10px] font-black text-[#ff007f] uppercase tracking-widest mb-6 flex items-center gap-2">
                <Zap size={14} /> AI Billing Insight
              </h4>
              <p className="text-slate-300 text-sm leading-relaxed italic border-l-2 border-[#ff007f]/40 pl-4">
                "{insight}"
              </p>
            </div>

            <div className="bg-slate-900 border border-white/5 p-8 rounded-[2rem] shadow-2xl">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Patient Responsibility Breakdown</h4>
              <div className="space-y-4">
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Deductible Applied</span>
                    <span className="text-white font-mono font-bold">$50.00</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Co-pay</span>
                    <span className="text-white font-mono font-bold">$25.00</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Co-insurance (20%)</span>
                    <span className="text-white font-mono font-bold">$20.00</span>
                 </div>
                 <div className="pt-4 border-t border-white/5 flex justify-between items-center text-base">
                    <span className="text-white font-black uppercase tracking-tight">Total Due</span>
                    <span className="text-[#ff007f] font-mono font-black text-xl">$95.00</span>
                 </div>
              </div>
              
              <div className="mt-8 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3">
                <CheckCircle2 size={18} className="text-emerald-500" />
                <p className="text-[10px] text-emerald-500 font-black uppercase tracking-widest leading-none">Negotiated Rate Confirmed</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
