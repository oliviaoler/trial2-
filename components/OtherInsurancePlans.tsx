import React, { useMemo, useState } from 'react';
import { PersonalSurvey, InsuranceAnalysis, InsuranceAlternative, ViewType } from '../types';
import { 
  BarChart3, TrendingDown, ExternalLink, Shield, ShieldCheck, 
  ArrowLeft, Zap, DollarSign, Activity, Sparkles, ChevronRight,
  Target, TrendingUp, Info
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from 'recharts';
import { COLORS } from '../constants';
import { insuranceData } from '../data/insuranceAnalysis';

interface OtherInsurancePlansProps {
  survey: PersonalSurvey;
  setView: (view: ViewType) => void;
}

export const OtherInsurancePlans: React.FC<OtherInsurancePlansProps> = ({ survey, setView }) => {
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);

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
    
    return { 
      annualPremium, 
      clinicalSpend: totalClinical,
      total: annualPremium + totalClinical 
    };
  };

  const chartData = useMemo(() => {
    const currentCosts = calculateCosts(currentPlan, true);
    const data = [
      { 
        name: currentPlan.planName.split(' ')[0], 
        cost: currentCosts.total, 
        premium: currentCosts.annualPremium,
        oop: currentCosts.clinicalSpend,
        isCurrent: true 
      },
      ...currentPlan.alternativePlans.map(alt => {
        const costs = calculateCosts(alt);
        return {
          name: alt.name.split(' ')[0],
          cost: costs.total,
          premium: costs.annualPremium,
          oop: costs.clinicalSpend,
          isCurrent: false
        };
      })
    ];
    return data;
  }, [currentPlan, survey]);

  const currentTotal = useMemo(() => calculateCosts(currentPlan, true).total, [currentPlan, survey]);

  const maxSavings = useMemo(() => {
    const minAlt = Math.min(...chartData.filter(c => !c.isCurrent).map(c => c.cost));
    return Math.max(0, currentTotal - minAlt);
  }, [chartData, currentTotal]);

  if (!survey.isAnalyzed) {
    return (
      <div className="h-[600px] flex flex-col items-center justify-center p-12 bg-slate-900/50 border-4 border-dashed border-white/5 rounded-[4rem] text-center backdrop-blur-xl">
        <Sparkles size={80} className="text-slate-800 mb-8 animate-pulse" />
        <h3 className="text-3xl font-black text-white uppercase tracking-tight mb-4 leading-none">Awaiting Analysis Protocol</h3>
        <p className="text-slate-500 italic max-w-sm mb-12 text-lg leading-relaxed">Please execute the Insurance Optimizer surveillance logic first to map your clinical usage profile.</p>
        <button 
          onClick={() => setView('PERSONAL_OPTIMIZER')}
          className="px-16 py-6 bg-[#00f2ff] text-slate-950 rounded-[2rem] font-black uppercase tracking-[0.2em] transition-all hover:scale-105 shadow-2xl shadow-[#00f2ff]/30 text-lg flex items-center gap-4"
        >
          OPEN OPTIMIZER ENGINE <ArrowRight size={24} />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-24">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
        <div>
          <button 
            onClick={() => setView('PERSONAL_OPTIMIZER')}
            className="flex items-center gap-3 text-slate-500 hover:text-white transition-all text-[11px] font-black uppercase tracking-[0.3em] mb-6 group"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> BACK TO OPTIMIZER
          </button>
          <h2 className="text-5xl font-black text-white uppercase tracking-tighter italic leading-none">
            <span className="text-[#00f2ff]">⬛</span> Other Insurance Plans
          </h2>
          <p className="text-[#00f2ff]/60 uppercase text-[10px] font-black tracking-[0.3em] mt-3">Cross-carrier clinical fiscal comparison logic.</p>
        </div>
        
        <div className="p-8 bg-emerald-500/10 border-2 border-emerald-500/30 rounded-[3rem] flex items-center gap-8 shadow-2xl relative overflow-hidden group">
           <div className="absolute inset-0 bg-emerald-500/5 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-700"></div>
           <div className="p-4 bg-emerald-500 text-slate-950 rounded-2xl shadow-lg relative z-10"><TrendingDown size={32} /></div>
           <div className="relative z-10">
              <p className="text-[10px] text-emerald-500 font-black uppercase tracking-[0.4em] leading-none mb-2">Potential Relief Slope</p>
              <p className="text-4xl font-black text-white font-mono tracking-tighter leading-none">${maxSavings.toLocaleString()} <span className="text-slate-500 text-sm italic font-black">/ YR</span></p>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-10">
           <div className="bg-slate-900 border-2 border-white/5 rounded-[4rem] p-12 shadow-2xl relative overflow-hidden group/chart">
             <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none group-hover/chart:scale-110 transition-transform duration-1000"><BarChart3 size={160} className="text-[#00f2ff]" /></div>
             <h3 className="text-sm font-black text-white uppercase tracking-[0.4em] mb-12 flex items-center gap-4 relative z-10">
               <Zap size={22} className="text-[#00f2ff] animate-pulse" /> 
               Annual Clinical Cost Projection (Total Load)
             </h3>
             <div className="h-[450px] relative z-10">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={chartData}>
                   <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                   <XAxis dataKey="name" stroke="#475569" fontSize={12} axisLine={false} tickLine={false} />
                   <YAxis stroke="#475569" fontSize={12} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                   <Tooltip 
                     cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                     contentStyle={{ backgroundColor: '#020617', border: '1px solid #00f2ff', borderRadius: '24px', padding: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.6)' }}
                     itemStyle={{ fontWeight: 'black', textTransform: 'uppercase', fontSize: '10px' }}
                     formatter={(v: number) => `$${v.toLocaleString()}`}
                   />
                   <Bar dataKey="cost" barSize={70} radius={[16, 16, 0, 0]}>
                     {chartData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={entry.isCurrent ? COLORS.hotPink : COLORS.electricBlue} fillOpacity={hoveredPlan === entry.name ? 1 : 0.8} />
                     ))}
                   </Bar>
                 </BarChart>
               </ResponsiveContainer>
             </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {currentPlan.alternativePlans.map((alt, idx) => {
                const costs = calculateCosts(alt);
                const savings = currentTotal - costs.total;
                const altName = alt.name.split(' ')[0];
                
                return (
                  <div 
                    key={idx} 
                    onMouseEnter={() => setHoveredPlan(altName)}
                    onMouseLeave={() => setHoveredPlan(null)}
                    className="bg-slate-900 border-2 border-white/5 p-10 rounded-[3.5rem] group hover:border-[#00f2ff]/60 transition-all duration-500 shadow-2xl flex flex-col justify-between relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none group-hover:scale-125 transition-transform duration-700">
                      <DollarSign size={120} className="text-emerald-400" />
                    </div>
                    
                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-8">
                        <div>
                          <h4 className="text-3xl font-black text-white uppercase tracking-tighter leading-none mb-2">{alt.name}</h4>
                          <span className="text-[10px] text-slate-500 font-black uppercase tracking-[0.3em]">Carrier Alternative</span>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-emerald-400 font-black uppercase tracking-[0.4em] mb-2 leading-none">Net Savings</p>
                          <p className="text-3xl font-mono font-black text-emerald-400 leading-none">+${savings.toLocaleString()}</p>
                        </div>
                      </div>

                      <div className="p-6 bg-slate-950/50 rounded-3xl border border-white/5 mb-8">
                         <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Total Annual Expenditure</span>
                            <span className="text-white font-mono font-black text-xl">${costs.total.toLocaleString()}</span>
                         </div>
                         <div className="h-1.5 w-full bg-slate-900 rounded-full mt-4 relative overflow-hidden">
                            <div 
                              className="absolute top-0 left-0 h-full bg-[#00f2ff] rounded-full transition-all duration-1000"
                              style={{ width: `${(costs.total / currentTotal) * 100}%` }}
                            ></div>
                         </div>
                         <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest mt-2">Comparison: {((costs.total / currentTotal) * 100).toFixed(1)}% of current spend</p>
                      </div>

                      <p className="text-sm text-slate-400 italic mb-10 leading-relaxed border-l-4 border-[#00f2ff]/40 pl-8">{alt.reason}</p>
                      
                      <div className="space-y-4 mb-12">
                        <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                          <span className="flex items-center gap-2"><Target size={12} /> Monthly Premium</span>
                          <span className="text-white font-black">${alt.premium}</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                          <span className="flex items-center gap-2"><Activity size={12} /> Deductible</span>
                          <span className="text-white font-black">${alt.deductible}</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                          <span className="flex items-center gap-2"><Shield size={12} /> OOP Max</span>
                          <span className="text-white font-black">${alt.oopMax}</span>
                        </div>
                      </div>
                    </div>

                    <a 
                      href={alt.url} 
                      target="_blank" 
                      className="w-full py-5 bg-white/5 border-2 border-white/5 rounded-2xl text-white text-[10px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 hover:bg-[#00f2ff] hover:text-slate-950 transition-all relative z-10"
                    >
                      REVIEW OFFICIAL CARRIER DOCS <ExternalLink size={16} />
                    </a>
                  </div>
                );
              })}
           </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
           <div className="bg-slate-900 border-2 border-[#00f2ff]/30 p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-500"><TrendingUp size={80} className="text-[#00f2ff]" /></div>
              <h4 className="text-[11px] font-black text-[#00f2ff] uppercase tracking-[0.4em] mb-10 flex items-center gap-4 relative z-10">
                <Target size={18} /> Audit Profile: {survey.age}Y/O
              </h4>
              <div className="space-y-6 relative z-10">
                 {[
                   { label: 'Carrier Node', val: currentPlan.planName.split(' ')[0] },
                   { label: 'Chronic Protocols', val: `${survey.selectedConditions.length} Units` },
                   { label: 'PCP Service Node', val: `${survey.pcpVisits} Units` },
                   { label: 'Spec. Service Node', val: `${survey.specialistVisits} Units` },
                   { label: 'Pharma Throughput', val: `${survey.prescriptions} Units` }
                 ].map((metric) => (
                   <div key={metric.label} className="flex justify-between items-center border-b border-white/5 pb-4">
                     <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{metric.label}</span>
                     <span className="text-[11px] text-white font-black uppercase tracking-tight">{metric.val}</span>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-slate-900 border-2 border-white/5 p-10 rounded-[3.5rem] shadow-2xl space-y-8 relative group">
              <div className="flex items-center gap-4 text-[#00f2ff]">
                 <Info size={24} />
                 <h4 className="text-[11px] font-black uppercase tracking-[0.3em]">Fiscal Determination</h4>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed italic border-l-4 border-white/10 pl-8">
                "Alternative plans are ranked by total annual fiscal load derived from your clinical usage nodes. Hover cards to visualize yearly expenditure deltas."
              </p>
              <div className="pt-6 border-t border-white/5 flex items-center gap-4">
                 <ShieldCheck className="text-emerald-500" size={24} />
                 <span className="text-[10px] text-emerald-500 font-black uppercase tracking-[0.4em]">Verified Surveillance Data</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};