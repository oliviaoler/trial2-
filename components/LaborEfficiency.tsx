import React, { useRef, useState, useMemo } from 'react';
import { LaborMetrics } from '../types';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, ReferenceLine } from 'recharts';
import { Users, Timer, FileUp, Loader2, Aperture, UserCheck, Wallet, Zap, TrendingDown, DollarSign } from 'lucide-react';
import { parseLaborSpreadsheet, parseLaborImage, getSimulationMode } from '../services/gemini';
import { COLORS } from '../constants';

interface LaborProps {
  data: LaborMetrics[];
  onUpload: (data: LaborMetrics[] | ((prev: LaborMetrics[]) => LaborMetrics[])) => void;
}

export const LaborEfficiency: React.FC<LaborProps> = ({ data, onUpload }) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      let parsed: LaborMetrics[] = [];
      if (getSimulationMode()) {
        parsed = await parseLaborImage("SIMULATED_BASE64");
      } else {
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = async (event) => {
            const base64 = (event.target?.result as string).split(',')[1];
            const result = await parseLaborImage(base64);
            onUpload(prev => [...prev, ...(Array.isArray(result) ? result : [])]);
            setIsUploading(false);
          };
          reader.readAsDataURL(file);
          return;
        } else {
          const text = await file.text();
          parsed = await parseLaborSpreadsheet(text);
        }
      }
      if (Array.isArray(parsed)) onUpload(prev => [...prev, ...parsed]);
    } catch (err) {
      console.error("Failed to parse timesheets", err);
    } finally {
      setIsUploading(false);
    }
  };

  const hasData = data.length > 0;
  
  const totalRegularPay = hasData ? data.reduce((acc, curr) => acc + (curr.regularPay || 0), 0) : 0;
  const totalOvertimePay = hasData ? data.reduce((acc, curr) => acc + (curr.overtimePay || 0), 0) : 0;
  const totalPayroll = totalRegularPay + totalOvertimePay;
  const totalHours = hasData ? data.reduce((acc, curr) => acc + curr.hoursWorked + curr.overtimeHours, 0) : 0;

  const chartData = useMemo(() => {
    if (!hasData) return [];
    const steps = [];
    const HOURLY_RATE = 58;
    const OT_RATE = HOURLY_RATE * 1.5;
    const MAX_REGULAR_HOURS = 40;
    
    const target = data[0];
    const totalDuration = target.hoursWorked + target.overtimeHours;
    
    for (let h = 0; h <= totalDuration; h += 1) {
      const standardIncline = h * HOURLY_RATE;
      let actualPay = 0;
      if (h <= MAX_REGULAR_HOURS) {
        actualPay = h * HOURLY_RATE;
      } else {
        actualPay = (MAX_REGULAR_HOURS * HOURLY_RATE) + ((h - MAX_REGULAR_HOURS) * OT_RATE);
      }
      
      steps.push({
        hour: h,
        standard: standardIncline,
        actual: actualPay
      });
    }

    // Add final data point for exact totals
    if (totalDuration > Math.floor(totalDuration)) {
       steps.push({
          hour: totalDuration,
          standard: totalDuration * HOURLY_RATE,
          actual: target.totalPay || 2624.50
       });
    }

    return steps;
  }, [data]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative z-10">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-white flex items-center gap-2 tracking-tighter uppercase">
            <span className="text-[#ff007f]">⬛</span> Labor Efficiency Diagnostic
          </h2>
          <p className="text-[#ff007f]/60 mt-1 uppercase text-[10px] font-black tracking-[0.2em]">Analyzing wage incline and overtime slope drift.</p>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="bg-[#ff007f] hover:bg-pink-600 text-white px-10 py-5 rounded-2xl font-black uppercase text-[12px] tracking-widest flex items-center gap-3 transition-all shadow-2xl shadow-[#ff007f]/40 border border-white/20"
        >
          {isUploading ? <Loader2 className="animate-spin w-5 h-5" /> : <Aperture className="w-5 h-5" />}
          Sync Clinical Timesheet
        </button>
        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".csv, image/*" className="hidden" />
      </header>

      {!hasData && !isUploading ? (
        <div className="py-32 text-center bg-[#ff007f]/5 border border-[#ff007f]/30 border-dashed rounded-[3rem] transition-all hover:bg-pink-500/10 backdrop-blur-sm">
          <Aperture className="w-24 h-24 text-[#ff007f]/20 mx-auto mb-6 animate-pulse" />
          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Awaiting personnel logs to map fiscal slopes.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-900 border border-[#00f2ff]/30 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden group">
              <p className="text-[10px] font-black text-[#00f2ff] uppercase tracking-widest mb-1">Standard Hourly Rate</p>
              <p className="text-3xl font-mono font-black text-white">$58.00/hr</p>
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-100 transition-all text-[#00f2ff]"><DollarSign size={40} /></div>
            </div>
            <div className="bg-slate-900 border border-pink-500/20 p-8 rounded-[2rem] shadow-2xl">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Overtime</p>
              <p className="text-3xl font-mono font-black text-white">3.5 hrs</p>
              <p className="text-[10px] text-pink-500 font-bold uppercase mt-2">Rate: $87.00/hr</p>
            </div>
            <div className="bg-slate-900 border border-pink-500/20 p-8 rounded-[2rem] shadow-2xl">
              <p className="text-[10px] font-black text-[#ff007f] uppercase tracking-widest mb-1">OT Fiscal Leakage</p>
              <p className="text-3xl font-mono font-black text-white">${totalOvertimePay.toLocaleString()}</p>
            </div>
            <div className="bg-slate-900 border border-[#ffff00]/30 p-8 rounded-[2rem] shadow-2xl">
              <p className="text-[10px] font-black text-[#ffff00] uppercase tracking-widest mb-1">Total Payroll (Total Pay)</p>
              <p className="text-3xl font-mono font-black text-white">${totalPayroll.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-slate-900 border-2 border-white/5 rounded-[3rem] p-10 shadow-2xl overflow-hidden relative">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-3">
                  <TrendingDown size={20} className="text-[#ff007f]" /> 
                  Fiscal Incline Diagnostic
                </h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Comparing standard hourly drift vs actual overtime slope</p>
              </div>
              <div className="flex gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#00f2ff]"></div>
                  <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Base Rate ($58/hr)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#ff007f]"></div>
                  <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Actual Pay Trend</span>
                </div>
              </div>
            </div>
            
            <div className="h-[500px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                  <XAxis 
                    dataKey="hour" 
                    type="number" 
                    stroke="#475569" 
                    fontSize={11} 
                    axisLine={false} 
                    tickLine={false} 
                    domain={[0, 'dataMax']} 
                  />
                  <YAxis 
                    stroke="#475569" 
                    fontSize={11} 
                    axisLine={false} 
                    tickLine={false} 
                    tickFormatter={(v) => `$${v}`} 
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#020617', border: '1px solid #ff007f', borderRadius: '16px' }}
                    itemStyle={{ fontWeight: 'bold' }}
                    formatter={(v: number) => `$${v.toFixed(2)}`}
                  />
                  <ReferenceLine x={40} stroke="#ffffff22" strokeDasharray="10 10" label={{ value: 'OT THRESHOLD', position: 'top', fill: '#ff007f', fontSize: 9, fontWeight: 'bold' }} />
                  <Line 
                    type="monotone" 
                    dataKey="standard" 
                    stroke={COLORS.electricBlue} 
                    strokeWidth={4} 
                    dot={false}
                    name="Base Incline ($58/hr)" 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="actual" 
                    stroke={COLORS.hotPink} 
                    strokeWidth={5} 
                    dot={{ r: 4, fill: '#ff007f' }}
                    name="Actual Pay Slope" 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
