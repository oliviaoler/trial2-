import React, { useState, useMemo, useEffect } from 'react';
import { ViewType, HealthSignals, FinancialData, LaborMetrics, ExpenseReceipt, UserRole, PersonalSurvey } from './types';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { VarianceAnalysis } from './components/VarianceAnalysis';
import { LaborEfficiency } from './components/LaborEfficiency';
import { ExpenseAnalyzer } from './components/ExpenseAnalyzer';
import { ExpenseSummary } from './components/ExpenseSummary';
import { BillingSpecialist } from './components/BillingSpecialist';
import { PersonalOptimizer } from './components/PersonalOptimizer';
import { PersonalExpenses } from './components/PersonalExpenses';
import { TaxDeductibles } from './components/TaxDeductibles';
import { OtherInsurancePlans } from './components/OtherInsurancePlans';
import { Menu, Aperture, ArrowRight, BriefcaseMedical, UserCircle } from 'lucide-react';
import { COLORS } from './constants';

type AppStage = 'LANDING' | 'ROLE_SELECTION' | 'MAIN_APP';

const App: React.FC = () => {
  const [stage, setStage] = useState<AppStage>('LANDING');
  const [role, setRole] = useState<UserRole>('PROVIDER');
  const [view, setView] = useState<ViewType>('DASHBOARD');
  const [receipts, setReceipts] = useState<ExpenseReceipt[]>([]);
  const [financials, setFinancials] = useState<FinancialData[]>([]);
  const [laborMetrics, setLaborMetrics] = useState<LaborMetrics[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [personalSurvey, setPersonalSurvey] = useState<PersonalSurvey>({
    age: '30',
    familySize: '1',
    chronicConditions: 'None',
    selectedConditions: [],
    typicalUsage: 'Medium',
    currentPremium: 550,
    currentDeductible: 1400,
    isSelfEmployed: false,
    pcpVisits: 3,
    specialistVisits: 1,
    prescriptions: 12,
    erVisits: 0,
    monthlyPremiumInput: 550,
    selectedPlanId: 'uhc-gold',
    isAnalyzed: false
  });

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [view, role]);

  const healthSignals = useMemo((): HealthSignals => {
    const hasFin = financials.length > 0;
    const hasLabor = laborMetrics.length > 0;
    const highVar = financials.some(f => Math.abs((f.actual - (f.budget||1)) / (f.budget||1)) > 0.15);
    const highOT = laborMetrics.some(l => l.overtimeHours > 20);
    return {
      financialStress: hasFin && highVar,
      operationalInstability: hasLabor && highOT,
      cashFlowFragility: hasFin && financials.reduce((a,c)=>a+c.actual,0) > financials.reduce((a,c)=>a+c.budget,0),
      details: [
        ...(highVar ? ['Significant budgetary drift detected'] : []),
        ...(highOT ? ['Abnormal overtime spikes detected'] : [])
      ]
    };
  }, [financials, laborMetrics]);

  const handleRoleSelection = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setView(selectedRole === 'PROVIDER' ? 'DASHBOARD' : 'PERSONAL_OPTIMIZER');
    setStage('MAIN_APP');
  };

  const renderView = () => {
    if (role === 'PERSONAL') {
      if (view === 'PERSONAL_EXPENSES') return <PersonalExpenses />;
      if (view === 'TAX_DEDUCTIBLES') return <TaxDeductibles survey={personalSurvey} />;
      if (view === 'OTHER_PLANS') return <OtherInsurancePlans survey={personalSurvey} setView={setView} />;
      return <PersonalOptimizer survey={personalSurvey} setSurvey={setPersonalSurvey} setView={setView} />;
    }

    switch (view) {
      case 'DASHBOARD': return <Dashboard signals={healthSignals} dataPresent={financials.length > 0 || laborMetrics.length > 0} onDataUpdate={setFinancials} data={financials} />;
      case 'VARIANCE': return <VarianceAnalysis data={financials} onUpload={setFinancials} />;
      case 'LABOR': return <LaborEfficiency data={laborMetrics} onUpload={setLaborMetrics} />;
      case 'EXPENSES': return <ExpenseAnalyzer receipts={receipts} setReceipts={setReceipts} />;
      case 'BILLING': return <BillingSpecialist />;
      case 'SUMMARY': return <ExpenseSummary receipts={receipts} laborData={laborMetrics} onLaborUpdate={setLaborMetrics} />;
      default: return <Dashboard signals={healthSignals} dataPresent={financials.length > 0} onDataUpdate={setFinancials} data={financials} />;
    }
  };

  const currentMainColor = role === 'PROVIDER' ? COLORS.hotPink : COLORS.electricBlue;

  if (stage === 'LANDING') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-1000 relative overflow-hidden">
        <div className="absolute inset-0 bg-[#ff007f]/5 pointer-events-none"></div>
        <div className="relative mb-12">
          <div className="absolute inset-0 bg-[#ff007f] blur-[120px] opacity-20 animate-pulse"></div>
          <Aperture size={240} className="text-[#ff007f] relative z-10 animate-spin-slow" strokeWidth={1} />
        </div>
        <h1 className="text-6xl lg:text-8xl font-black text-white tracking-tighter mb-4 uppercase italic leading-none">MediSnap</h1>
        <p className="text-[#ff007f] font-black uppercase tracking-[0.5em] text-sm mb-12 opacity-80">PulsePoint AI Surveillance</p>
        <button 
          onClick={() => setStage('ROLE_SELECTION')}
          className="group relative px-16 py-6 bg-[#ff007f] text-white rounded-2xl font-black uppercase tracking-[0.3em] overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-[#ff007f]/40"
        >
          <span className="relative z-10 flex items-center gap-4 text-lg">
            CONTINUE TO SYSTEM <ArrowRight className="group-hover:translate-x-2 transition-transform" />
          </span>
          <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500"></div>
        </button>
      </div>
    );
  }

  if (stage === 'ROLE_SELECTION') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 animate-in zoom-in-95 duration-500 relative">
        <Aperture size={60} className="text-[#ff007f] mb-12 relative z-10 opacity-50" />
        <h2 className="text-4xl font-black text-white tracking-tighter mb-16 uppercase text-center relative z-10 leading-none">Select Access Protocol</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl relative z-10">
          <button 
            onClick={() => handleRoleSelection('PROVIDER')}
            className="group p-12 bg-slate-900 border-2 border-[#ff007f]/20 rounded-[4rem] text-left transition-all hover:border-[#ff007f] hover:bg-[#ff007f]/5 hover:-translate-y-2 shadow-2xl"
          >
            <div className="p-5 bg-[#ff007f] text-white rounded-2xl w-fit mb-8 shadow-lg shadow-[#ff007f]/30 group-hover:scale-110 transition-transform">
              <BriefcaseMedical size={40} />
            </div>
            <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-3 leading-none">Provider Node</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-10">Clinical surveillance of revenue, labor slopes, and practice tax deductions.</p>
            <div className="flex items-center gap-2 text-[#ff007f] font-black uppercase tracking-widest text-[11px]">
              Access Surveillance Engine <ArrowRight size={14} />
            </div>
          </button>

          <button 
            onClick={() => handleRoleSelection('PERSONAL')}
            className="group p-12 bg-slate-900 border-2 border-[#00f2ff]/20 rounded-[4rem] text-left transition-all hover:border-[#00f2ff] hover:bg-[#00f2ff]/5 hover:-translate-y-2 shadow-2xl"
          >
            <div className="p-5 bg-[#00f2ff] text-slate-950 rounded-2xl w-fit mb-8 shadow-lg shadow-[#00f2ff]/30 group-hover:scale-110 transition-transform">
              <UserCircle size={40} />
            </div>
            <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-3 leading-none">Personal Node</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-10">Premium optimization, clinical expense audit, and carrier comparison logic.</p>
            <div className="flex items-center gap-2 text-[#00f2ff] font-black uppercase tracking-widest text-[11px]">
              Initiate Optimizer Protocol <ArrowRight size={14} />
            </div>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex min-h-screen ${role === 'PROVIDER' ? 'bg-slate-950' : 'bg-[#020817]'} text-slate-200 font-sans transition-colors duration-500 overflow-x-hidden relative animate-in fade-in duration-500`}>
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0 select-none overflow-hidden opacity-[0.03]">
        <Aperture size={800} strokeWidth={0.5} className={role === 'PROVIDER' ? 'text-[#ff007f]' : 'text-[#00f2ff]'} />
      </div>

      <Sidebar 
        currentView={view} 
        setView={setView} 
        role={role} 
        setRole={setRole} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isSelfEmployed={personalSurvey.isSelfEmployed}
      />
      
      <div className="flex-1 flex flex-col w-full min-w-0 z-10">
        <header className="lg:hidden sticky top-0 z-40 grid grid-cols-3 items-center px-6 py-5 bg-slate-900/95 backdrop-blur-2xl border-b border-white/5">
          <button onClick={() => setIsSidebarOpen(true)} className="justify-self-start p-2 -ml-2 text-slate-400 hover:text-white transition-colors">
            <Menu size={28} />
          </button>
          
          <div className="flex flex-col items-center justify-center gap-1">
            <div className={`p-2 rounded-xl border border-white/20 shadow-2xl transition-all`} style={{ backgroundColor: currentMainColor }}>
              <Aperture className={role === 'PROVIDER' ? 'text-white' : 'text-slate-950'} size={18} />
            </div>
            <span className="font-black text-[10px] tracking-tighter uppercase">MediSnap</span>
          </div>

          <div className="justify-self-end">
             <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border transition-all`} style={{ backgroundColor: `${currentMainColor}1a`, color: currentMainColor, borderColor: `${currentMainColor}4d` }}>
              {role}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-10 lg:p-14 overflow-y-auto w-full">
          <div className="max-w-7xl mx-auto w-full">
            <div className="hidden lg:flex mb-12 justify-end">
              <div className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.3em] border transition-all flex items-center gap-3 shadow-[0_0_20px_rgba(255,0,127,0.1)]`} style={{ backgroundColor: `${currentMainColor}1a`, color: currentMainColor, borderColor: `${currentMainColor}4d` }}>
                <div className="w-2 h-2 rounded-full bg-current animate-pulse shadow-[0_0_8px_currentColor]"></div>
                <span className="opacity-50">PulsePoint Surveillance:</span> {role} MODE
              </div>
            </div>
            
            <div className="w-full">
              {renderView()}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;