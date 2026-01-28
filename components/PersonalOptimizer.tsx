import React, { useState, useRef, useMemo } from 'react';
import { PersonalSurvey, InsuranceAnalysis, InsuranceAlternative, ViewType } from '../types';
import { 
  Sparkles, Activity, Loader2, TrendingDown, Camera, Zap, 
  ChevronRight, Shield, ExternalLink, Users, Calendar, 
  Pill, AlertCircle, FileUp, ShieldCheck, DollarSign,
  ArrowRight, CheckSquare, Square, Info
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { COLORS } from '../constants';
import { insuranceData } from '../data/insuranceAnalysis';

interface PersonalOptimizerProps {
  survey: PersonalSurvey;
  setSurvey: React.Dispatch<React.SetStateAction<PersonalSurvey>>;
  setView: (view: ViewType) => void;
}

type Step = 'UPLOAD' | 'SELECT_PROVIDER' | 'CONDITIONS' | 'SLIDERS' | 'RESULT';

const GENERIC_HEALTH_ISSUES = [
  'Asthma', 'Diabetes (Type 2)', 'Hypertension', 'Arthritis', 'Chronic Back Pain', 'Thyroid Disorder', 'Heart Condition'
];

export const PersonalOptimizer: React.FC<PersonalOptimizerProps> = ({ survey, setSurvey, setView }) => {
  const [step, setStep] = useState<Step>('UPLOAD');
  const [isScanning, setIsScanning] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentPlan = useMemo(() => 
    insuranceData.find(d => d.cardId === survey.selectedPlanId) || insuranceData[0]
  , [survey.selectedPlanId]);

  const calculateCosts = (plan: InsuranceAnalysis | InsuranceAlternative, isCurrent: boolean = false) => {
    const monthlyPrem = isCurrent ? survey.monthlyPremiumInput : (plan as InsuranceAlternative).premium;
    const annualPremium = monthlyPrem * 12;
    const ER_COST = 1200;
    const RX_AVG_COST = 45;
    
    const pcpCopay = 'pcpCopayValue' in plan ? plan.pcpCopayValue : (plan as any).pcpCopay;
    const specCopay = 'specCopayValue' in plan ? plan.specCopayValue : (plan as any).specCopay;
    
    let clinicalCosts = 
      (survey.pcpVisits * pcpCopay) + 
      (survey.specialistVisits * specCopay) + 
      (survey.erVisits * ER_COST) + 
      (survey.prescriptions * RX_AVG_COST);

    if (survey.selectedConditions.length > 0) {
      clinicalCosts += (survey.selectedConditions.length * 800);
    }

    const oopLimit = 'oopMax' in plan ? plan.oopMax : (plan as any).oopMax;
    const totalClinical = Math.min(clinicalCosts, oopLimit);
    
    return { annualPremium, clinicalSpend: totalClinical, total: annualPremium + totalClinical };
  };

  const analysisResults = useMemo(() => {
    const currentCosts = calculateCosts(currentPlan, true);
    
    // Calculate for alternatives too for quick result summaries
    const comparisons = currentPlan.alternativePlans.map(alt => {
      const altCosts = calculateCosts(alt);
      return {
        name: alt.name,
        total: altCosts.total,
        savings: currentCosts.total - altCosts.total
      };
    });

    return { 
      currentTotal: currentCosts.total,
      bestAlternative: comparisons.sort((a,b) => b.savings - a.savings)[0]
    };
  }, [currentPlan, survey]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setStep('SELECT_PROVIDER');
    }, 2000);
  };

  const handleProviderSelect = (planId: string) => {
    const plan = insuranceData.find(p => p.cardId === planId);
    setSurvey(prev => ({ 
      ...prev, 
      selectedPlanId: planId,
      monthlyPremiumInput: plan ? plan.currentPremium : prev.monthlyPremiumInput
    }));
    setStep('CONDITIONS');
  };

  const toggleCondition = (condition: string) => {
    setSurvey(prev => ({
      ...prev,
      selectedConditions: prev.selectedConditions.includes(condition)
        ? prev.selectedConditions.filter(c => c !== condition)
        : [...prev.selectedConditions, condition]
    }));
  };

  const runAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setSurvey(prev => ({ ...prev, isAnalyzed: true }));
      setStep('RESULT');
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <header className="text-center">
        <h2 className="text-4xl font-black text-white uppercase tracking-tighter italic leading-none">
          <span className="text-[#00f2ff]">⬛</span> Insurance Optimizer
        </h2>
        <p className="text-[#00f2ff]/60 uppercase text-[10px] font-black tracking-[0.2em] mt-2">Step-by-step fiscal clinical mapping.</p>
      </header>

      <div className="bg-slate-900/50 border border-white/5 rounded-[4rem] p-12 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        {step === 'UPLOAD' && (
          <div className="py-20 text-center space-y-10 animate-in zoom-in-95">
            <div className="relative inline-block">
               <div className="absolute inset-0 bg-[#00f2ff] blur-[120px] opacity-10 animate-pulse"></div>
               <div className="relative p-12 bg-slate-950 border-4 border-dashed border-[#00f2ff]/20 rounded-[4rem] group hover:border-[#00f2ff] transition-all cursor-pointer shadow-inner" onClick={() => fileInputRef.current?.click()}>
                 {isScanning ? <Loader2 className="w-24 h-24 text-[#00f2ff] animate-spin" /> : <Camera className="w-24 h-24 text-slate-800 group-hover:text-[#00f2ff] transition-colors" />}
               </div>
            </div>
            <div>
              <h3 className="text-3xl font-black text-white uppercase tracking-tight mb-3">Sync Insurance Card</h3>
              <p className="text-slate-500 italic max-w-sm mx-auto text-lg">Upload card image to baseline your current practice-provided carrier benefits.</p>
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*,.pdf" className="hidden" />
            </div>
          </div>
        )}

        {step === 'SELECT_PROVIDER' && (
          <div className="space-y-12 animate-in slide-in-from-right-12">
            <div className="text-center">
              <h3 className="text-3xl font-black text-white uppercase tracking-tight mb-2">Identify Scanned Carrier</h3>
              <p className="text-slate-500 italic">Select which insurance provider matches your uploaded documentation.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {insuranceData.map(plan => (
                <button
                  key={plan.cardId}
                  onClick={() => handleProviderSelect(plan.cardId)}
                  className="group relative p-8 bg-slate-950 border-2 border-white/5 rounded-[2.5rem] text-left transition-all hover:border-[#00f2ff] hover:bg-[#00f2ff]/5 hover:-translate-y-2 shadow-xl"
                >
                  <div className="p-3 bg-white/5 rounded-xl w-fit mb-6 text-slate-400 group-hover:text-[#00f2ff] group-hover:bg-[#00f2ff]/10 transition-all">
                    <ShieldCheck size={32} />
                  </div>
                  <h4 className="text-xl font-black text-white uppercase tracking-tight leading-none mb-2">{plan.planName.split(' ')[0]}</h4>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Clinical Standard</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'CONDITIONS' && (
          <div className="space-y-12 animate-in slide-in-from-right-12">
            <div className="text-center">
              <h3 className="text-3xl font-black text-white uppercase tracking-tight mb-2">Clinical Protocol: Conditions</h3>
              <p className="text-slate-500 italic">Identify active chronic condition protocols to refine expenditure estimates.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {GENERIC_HEALTH_ISSUES.map(condition => (
                <button
                  key={condition}
                  onClick={() => toggleCondition(condition)}
                  className={`p-6 rounded-[2rem] border-2 text-left flex items-center justify-between transition-all ${
                    survey.selectedConditions.includes(condition)
                      ? 'bg-[#00f2ff]/10 border-[#00f2ff] text-white shadow-xl'
                      : 'bg-slate-950/50 border-white/5 text-slate-500 hover:border-white/20'
                  }`}
                >
                  <span className="font-bold text-sm uppercase tracking-tight">{condition}</span>
                  {survey.selectedConditions.includes(condition) ? <CheckSquare size={20} className="text-[#00f2ff]" /> : <Square size={20} className="opacity-20" />}
                </button>
              ))}
            </div>
            <button 
              onClick={() => setStep('SLIDERS')}
              className="w-full py-6 bg-[#00f2ff] text-slate-950 rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-2xl transition-all hover:scale-[1.02] flex items-center justify-center gap-4 text-lg"
            >
              CONTINUE TO USAGE MAPPING <ArrowRight size={20} />
            </button>
          </div>
        )}

        {step === 'SLIDERS' && (
          <div className="space-y-12 animate-in slide-in-from-right-12">
            <div className="text-center">
              <h3 className="text-3xl font-black text-white uppercase tracking-tight mb-2">Adjust Clinical Usage Sliders</h3>
              <p className="text-slate-500 italic">Map your annual medical service utilization nodes.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-12">
              {[
                { label: 'PCP Visits / yr', key: 'pcpVisits', max: 20 },
                { label: 'Specialist Visits / yr', key: 'specialistVisits', max: 15 },
                { label: 'Prescriptions / yr', key: 'prescriptions', max: 50 },
                { label: 'Monthly Premium ($)', key: 'monthlyPremiumInput', max: 3500, step: 10, prefix: '$' }
              ].map((item) => (
                <div key={item.key} className="space-y-5">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] text-slate-400 font-black uppercase tracking-widest">{item.label}</label>
                    <span className="text-white font-mono font-black text-lg">{(item as any).prefix || ''}{(survey as any)[item.key]}</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max={item.max} 
                    step={item.step || 1}
                    value={(survey as any)[item.key]} 
                    onChange={e => setSurvey({...survey, [item.key]: parseInt(e.target.value)})} 
                    className="w-full h-2 bg-slate-800 rounded-full appearance-none cursor-pointer accent-[#00f2ff] shadow-inner" 
                  />
                </div>
              ))}
            </div>
            
            <button 
              onClick={runAnalysis}
              disabled={isAnalyzing}
              className="w-full py-6 bg-[#00f2ff] text-slate-950 rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-2xl flex items-center justify-center gap-4 transition-all hover:scale-[1.02] text-lg"
            >
              {isAnalyzing ? <Loader2 className="animate-spin" size={24} /> : <Zap size={24} />}
              RUN FISCAL ANALYSIS ENGINE
            </button>
          </div>
        )}

        {step === 'RESULT' && (
          <div className="animate-in fade-in zoom-in-95 duration-700 text-center space-y-12 py-6">
            <div className="inline-block p-10 bg-emerald-500/10 border-2 border-emerald-500/30 rounded-[3rem] shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none group-hover:scale-110 transition-transform"><ShieldCheck size={120} className="text-emerald-500" /></div>
               <h4 className="text-[11px] font-black text-emerald-500 uppercase tracking-[0.4em] mb-6">Fiscal Audit Complete</h4>
               <p className="text-7xl font-black text-white font-mono tracking-tighter mb-4 leading-none">
                 ${analysisResults.currentTotal.toLocaleString()}
                 <span className="text-slate-600 text-2xl ml-2 font-black italic">/ YR</span>
               </p>
               <p className="text-slate-400 text-lg italic max-w-sm mx-auto">Projected total annual clinical expenditure on your current plan.</p>
            </div>

            <div className="p-12 bg-slate-950/50 rounded-[4rem] border-2 border-white/5 space-y-10 shadow-inner">
              <div className="flex flex-col items-center gap-2">
                <h5 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-3">
                  <Activity size={20} className="text-[#00f2ff]" /> 
                  Audit Insight: {currentPlan.planName}
                </h5>
                <div className="h-1 w-20 bg-[#00f2ff]/20 rounded-full"></div>
              </div>
              
              <p className="text-slate-300 text-xl leading-relaxed italic border-l-4 border-[#00f2ff]/40 pl-10 text-left">
                "{currentPlan.recommendation}"
              </p>
              
              <div className="pt-10 border-t border-white/5 flex flex-col gap-6">
                 {analysisResults.bestAlternative && (
                   <div className="p-6 bg-[#00f2ff]/5 border border-[#00f2ff]/20 rounded-3xl flex items-center justify-between">
                     <div className="text-left">
                       <p className="text-[10px] text-[#00f2ff] font-black uppercase tracking-widest mb-1">Max Optimization Opportunity</p>
                       <p className="text-2xl font-black text-white uppercase tracking-tighter">Switch to {analysisResults.bestAlternative.name}</p>
                     </div>
                     <div className="text-right">
                        <p className="text-[10px] text-emerald-400 font-black uppercase tracking-widest mb-1">Projected Savings</p>
                        <p className="text-3xl font-mono font-black text-emerald-400">+${analysisResults.bestAlternative.savings.toLocaleString()}</p>
                     </div>
                   </div>
                 )}

                 <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                   <button 
                     onClick={() => setView('OTHER_PLANS')}
                     className="px-12 py-6 bg-[#00f2ff] text-slate-950 rounded-2xl font-black uppercase text-sm tracking-widest shadow-2xl transition-all hover:scale-105 flex items-center gap-3"
                   >
                     COMPARE ALL CARRIER OPTIONS <ChevronRight size={20} />
                   </button>
                   <button 
                     onClick={() => setStep('SLIDERS')}
                     className="px-8 py-6 text-slate-500 font-black uppercase text-[11px] tracking-widest hover:text-white transition-all flex items-center gap-2"
                   >
                     RE-MAP USAGE DATA <Activity size={16} />
                   </button>
                 </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};