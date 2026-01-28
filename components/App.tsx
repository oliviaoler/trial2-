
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
import { Menu, Aperture } from 'lucide-react';
import { COLORS } from './constants';

const App: React.FC = () => {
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
    typicalUsage: 'Medium',
    currentPremium: 400,
    currentDeductible: 1000,
    isSelfEmployed: false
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

  const renderView = () => {
    if (role === 'PERSONAL') {
      if (view === 'PERSONAL_EXPENSES') return <PersonalExpenses />;
      if (view === 'TAX_DEDUCTIBLES') return <TaxDeductibles survey={personalSurvey} />;
      return <PersonalOptimizer survey={personalSurvey} setSurvey={setPersonalSurvey} />;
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

  return (
    <div className={`flex min-h-screen ${role === 'PROVIDER' ? 'bg-slate-950' : 'bg-[#020817]'} text-slate-200 font-sans transition-colors duration-500 overflow-x-hidden relative`}>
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
        <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between px-6 py-5 bg-slate-900/90 backdrop-blur-xl border-b border-white/5">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-slate-400 hover:text-white transition-colors">
            <Menu size={28} />
          </button>
          
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl border border-white/20 shadow-2xl`} style={{ backgroundColor: currentMainColor }}>
              <Aperture className={role === 'PROVIDER' ? 'text-white' : 'text-slate-950'} size={18} />
            </div>
            <span className="font-black text-lg tracking-tighter uppercase">MediSnap</span>
          </div>

          <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border transition-all`} style={{ backgroundColor: `${currentMainColor}1a`, color: currentMainColor, borderColor: `${currentMainColor}4d` }}>
            {role}
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-10 lg:p-14 overflow-y-auto w-full">
          <div className="max-w-7xl mx-auto w-full">
            <div className="hidden lg:flex mb-12 justify-end">
              <div className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.3em] border transition-all flex items-center gap-3`} style={{ backgroundColor: `${COLORS.hotPink}1a`, color: COLORS.hotPink, borderColor: `${COLORS.hotPink}4d`, boxShadow: `0 0 20px ${COLORS.hotPink}1a` }}>
                <div className="w-2 h-2 rounded-full bg-current animate-pulse shadow-[0_0_8px_currentColor]"></div>
                <span className="opacity-50">PulsePoint Surveillance:</span> {role} INTERFACE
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
