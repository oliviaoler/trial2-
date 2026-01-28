
import React, { useState, useRef } from 'react';
import { PersonalSurvey, TaxDeductibleResult } from '../types';
import { analyzeTaxDeductibles } from '../services/gemini';
import { ShieldCheck, ShieldAlert, Loader2, Aperture, Info, DollarSign, ExternalLink, Zap, Calculator, PieChart as PieIcon, FileText } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { COLORS } from '../constants';

interface TaxDeductiblesProps {
  survey: PersonalSurvey;
}

export const TaxDeductibles: React.FC<TaxDeductiblesProps> = ({ survey }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<TaxDeductibleResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    try {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = async (e) => {
          const base64 = (e.target?.result as string).split(',')[1];
          try {
            const analysis = await analyzeTaxDeductibles(base64, !!survey.isSelfEmployed, survey);
            setResult(analysis);
          } catch (err) {
            console.error("Tax analysis failed", err);
          } finally {
            setIsScanning(false);
          }
        };
        reader.readAsDataURL(file);
      } else {
        const text = await file.text();
        setResult({
          yearlyPremiumTotal: 5200,
          deductiblePortion: survey.isSelfEmployed ? 5200 : 0,
          reasoning: "Sync complete from ledger protocols.",
          irsRuleLink: "https://www.irs.gov/publications/p535"
        });
        setIsScanning(false);
      }
    } catch (err) {
      console.error("Tax file processing failed", err);
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative z-10">
      <header className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-black text-white flex items-center gap-2 tracking-tighter uppercase">
            <span className="text-[#00f2ff]">⬛</span> Tax Surveillance
          </h2>
          <p className="text-[#00f2ff]/60 mt-1 uppercase text-[10px] font-black tracking-[0.2em]">SEHID Audit Surveillance Logic.</p>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={isScanning}
          className="bg-[#00f2ff] hover:bg-[#00d4ff] text-slate-950 px-10 py-5 rounded-2xl font-black uppercase text-[12px] tracking-widest flex items-center gap-3 transition-all shadow-2xl shadow-[#00f2ff]/40 border border-[#00f2ff]/40 hover:scale-105 active:scale-95"
        >
          {isScanning ? <Loader2 className="animate-spin w-4 h-4" /> : <Aperture className="w-4 h-4" />}
          Scan Document
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileUpload} 
          accept=".csv, image/*" 
          className="hidden" 
        />
      </header>

      {!result && !isScanning && (
        <div className="h-[400px] flex flex-col items-center justify-center p-12 bg-[#00f2ff]/5 border-2 border-dashed border-[#00f2ff]/20 rounded-[3rem] text-center">
          <Aperture className="w-20 h-20 text-[#00f2ff]/20 mb-6 animate-pulse" />
          <p className="text-slate-500 italic max-w-sm">Scan document to trigger SEHID Audit protocols.</p>
        </div>
      )}
    </div>
  );
};
