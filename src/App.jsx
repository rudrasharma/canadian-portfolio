import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DollarSign, Percent, Calendar, TrendingUp, AlertCircle, Settings, ArrowUpRight, ArrowDownRight, ShieldCheck, Shield, Zap } from 'lucide-react';

// --- DATASETS ---

// Annual Total Returns (CAD)
// 2019-2024: Actual ETF Performance (XEQT/VEQT/VBAL/VCNS)
// 1984-2018: Synthetic Model Data (Proxies: ~30% TSX / ~70% Global for Equity, Universe Bonds for Fixed Income)

const HISTORICAL_RETURNS_CAD = [
  { year: 1984, xeqt: 2.1, veqt: 2.0, vbal: 6.5, vcns: 8.9 }, // Est: High rates favored bonds
  { year: 1985, xeqt: 22.4, veqt: 22.3, vbal: 18.5, vcns: 15.2 },
  { year: 1986, xeqt: 14.2, veqt: 14.1, vbal: 12.8, vcns: 11.5 },
  { year: 1987, xeqt: 2.5, veqt: 2.4, vbal: 3.1, vcns: 4.2 }, // Crash year, bonds helped
  { year: 1988, xeqt: 11.8, veqt: 11.7, vbal: 10.5, vcns: 9.8 },
  { year: 1989, xeqt: 16.5, veqt: 16.4, vbal: 14.2, vcns: 12.5 },
  { year: 1990, xeqt: -12.5, veqt: -12.6, vbal: -4.5, vcns: 1.2 }, // Recession
  { year: 1991, xeqt: 14.5, veqt: 14.4, vbal: 15.8, vcns: 16.5 }, // Bond rally
  { year: 1992, xeqt: 3.2, veqt: 3.1, vbal: 6.5, vcns: 8.2 },
  { year: 1993, xeqt: 20.5, veqt: 20.4, vbal: 17.2, vcns: 14.5 },
  { year: 1994, xeqt: -1.5, veqt: -1.6, vbal: -3.2, vcns: -4.1 }, // Bond massacre
  { year: 1995, xeqt: 19.2, veqt: 19.1, vbal: 18.5, vcns: 17.8 },
  { year: 1996, xeqt: 18.5, veqt: 18.4, vbal: 16.2, vcns: 14.1 },
  { year: 1997, xeqt: 17.8, veqt: 17.7, vbal: 13.5, vcns: 10.2 },
  { year: 1998, xeqt: 15.2, veqt: 15.1, vbal: 11.2, vcns: 8.5 },
  { year: 1999, xeqt: 18.5, veqt: 18.4, vbal: 9.5, vcns: 4.2 }, // Tech boom, bonds lagged
  { year: 2000, xeqt: -5.5, veqt: -5.6, vbal: 2.5, vcns: 6.8 }, // Tech bust, bonds hedged
  { year: 2001, xeqt: -10.2, veqt: -10.3, vbal: -1.5, vcns: 4.2 },
  { year: 2002, xeqt: -12.5, veqt: -12.6, vbal: -4.2, vcns: 2.1 },
  { year: 2003, xeqt: 21.5, veqt: 21.4, vbal: 15.2, vcns: 10.5 },
  { year: 2004, xeqt: 13.2, veqt: 13.1, vbal: 10.5, vcns: 8.2 },
  { year: 2005, xeqt: 15.8, veqt: 15.7, vbal: 11.2, vcns: 8.5 }, // CAD resources boom
  { year: 2006, xeqt: 16.5, veqt: 16.4, vbal: 10.8, vcns: 7.2 },
  { year: 2007, xeqt: 2.5, veqt: 2.4, vbal: 3.5, vcns: 4.8 },
  { year: 2008, xeqt: -28.5, veqt: -28.6, vbal: -16.5, vcns: -8.5 }, // GFC
  { year: 2009, xeqt: 24.5, veqt: 24.4, vbal: 17.2, vcns: 11.5 },
  { year: 2010, xeqt: 11.2, veqt: 11.1, vbal: 9.5, vcns: 7.2 },
  { year: 2011, xeqt: -6.5, veqt: -6.6, vbal: 2.5, vcns: 6.8 },
  { year: 2012, xeqt: 10.5, veqt: 10.4, vbal: 7.2, vcns: 5.5 },
  { year: 2013, xeqt: 21.5, veqt: 21.4, vbal: 12.5, vcns: 6.5 },
  { year: 2014, xeqt: 12.5, veqt: 12.4, vbal: 10.2, vcns: 8.5 },
  { year: 2015, xeqt: 6.5, veqt: 6.4, vbal: 5.2, vcns: 4.1 },
  { year: 2016, xeqt: 12.5, veqt: 12.4, vbal: 8.5, vcns: 5.5 },
  { year: 2017, xeqt: 13.2, veqt: 13.1, vbal: 8.2, vcns: 4.8 },
  { year: 2018, xeqt: -5.5, veqt: -5.6, vbal: -2.5, vcns: 0.5 },
  // Actual ETF Data (Inception ~2019)
  { year: 2019, xeqt: 18.8, veqt: 18.7, vbal: 14.9, vcns: 10.5 }, 
  { year: 2020, xeqt: 11.8, veqt: 11.4, vbal: 10.2, vcns: 8.5 },
  { year: 2021, xeqt: 19.7, veqt: 19.6, vbal: 10.2, vcns: 5.5 },
  { year: 2022, xeqt: -11.0, veqt: -10.8, vbal: -11.4, vcns: -11.5 }, // Bonds dropped
  { year: 2023, xeqt: 17.3, veqt: 16.7, vbal: 12.5, vcns: 9.5 },
  { year: 2024, xeqt: 19.0, veqt: 19.0, vbal: 14.0, vcns: 11.0 }, // YTD Est
];

// Canadian CPI Inflation Rates
const CAD_INFLATION = {
  1984: 4.4, 1985: 4.0, 1986: 4.2, 1987: 4.4, 1988: 4.0, 1989: 5.0,
  1990: 4.8, 1991: 5.6, 1992: 1.5, 1993: 1.9, 1994: 0.2, 1995: 2.1,
  1996: 1.6, 1997: 1.6, 1998: 1.0, 1999: 1.7, 2000: 2.7, 2001: 2.5,
  2002: 2.2, 2003: 2.8, 2004: 1.8, 2005: 2.2, 2006: 2.0, 2007: 2.2,
  2008: 2.3, 2009: 0.3, 2010: 1.8, 2011: 2.9, 2012: 1.5, 2013: 0.9,
  2014: 2.0, 2015: 1.1, 2016: 1.4, 2017: 1.6, 2018: 2.3, 2019: 1.9,
  2020: 0.7, 2021: 3.4, 2022: 6.8, 2023: 3.9, 2024: 2.5
};

// --- COMPONENTS ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 ${className}`}>
    {children}
  </div>
);

const ToggleButton = ({ label, active, onClick, color, icon: Icon }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 border flex items-center gap-2 ${
      active
        ? `bg-${color}-50 text-${color}-700 border-${color}-200 shadow-sm`
        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
    }`}
  >
    {active ? <div className={`w-2 h-2 rounded-full bg-${color}-500`} /> : Icon && <Icon className="w-3 h-3 text-slate-400" />}
    {label}
  </button>
);

const NumberInput = ({ label, value, onChange, prefix = "", suffix = "" }) => (
  <div className="flex flex-col gap-1">
    <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</label>
    <div className="relative">
      {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">{prefix}</span>}
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`w-full bg-slate-50 border border-slate-200 rounded-lg py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all ${prefix ? 'pl-8' : 'pl-3'} ${suffix ? 'pr-8' : 'pr-3'}`}
      />
      {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">{suffix}</span>}
    </div>
  </div>
);

const SelectInput = ({ label, value, onChange, options }) => (
  <div className="flex flex-col gap-1">
    <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all cursor-pointer"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  </div>
);

const Currency = ({ value, className = "", sign = false }) => {
  if (value === null || value === undefined) return <span className="text-slate-300">-</span>;
  const formatted = new Intl.NumberFormat('en-CA', { 
    style: 'currency', 
    currency: 'CAD',
    maximumFractionDigits: 0,
    signDisplay: sign ? 'always' : 'auto'
  }).format(value);
  return <span className={className}>{formatted}</span>;
}

const Percentage = ({ value, className = "" }) => {
  if (value === null || value === undefined) return null;
  const formatted = new Intl.NumberFormat('en-CA', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    signDisplay: 'always'
  }).format(value / 100);
  return <span className={className}>{formatted}</span>;
}

// --- MAIN APP ---

const App = () => {
  // --- STATE ---
  const [activeAssets, setActiveAssets] = useState({
    xeqt: true,
    veqt: false,
    vbal: false,
    vcns: false,
  });

  const [startValue, setStartValue] = useState(1000000);
  const [withdrawalRate, setWithdrawalRate] = useState(4.0);
  const [startYear, setStartYear] = useState(1984);
  const [withdrawalMode, setWithdrawalMode] = useState('initial'); // 'initial' or 'current'
  const [returnType, setReturnType] = useState('nominal'); // 'nominal' or 'real'

  // --- CALCULATIONS ---
  const simulationData = useMemo(() => {
    const assets = Object.keys(activeAssets).filter(k => activeAssets[k]);
    if (assets.length === 0) return [];

    const relevantYears = HISTORICAL_RETURNS_CAD.filter(d => d.year >= startYear);
    
    const results = [];
    let currentValues = {};
    assets.forEach(a => currentValues[a] = startValue);

    relevantYears.forEach((data) => {
      const row = { year: data.year };
      
      assets.forEach(asset => {
        const nominalReturnPct = data[asset];
        let val = currentValues[asset];

        if (nominalReturnPct === null) {
             val = 0; 
             row[asset] = null;
             row[`${asset}_growth`] = null;
             row[`${asset}_growthPct`] = null;
             row[`${asset}_withdrawal`] = null;
             row[`${asset}_withdrawalPct`] = null;
        } else {
             if (row[asset] === undefined && (results.length === 0 || results[results.length-1][asset] === null)) {
                val = startValue; 
             } else {
                val = currentValues[asset];
             }

             // Calculate Inflation-Adjusted Return if selected
             let effectiveReturnPct = nominalReturnPct;
             if (returnType === 'real') {
                const inflation = CAD_INFLATION[data.year] || 2.0;
                // Geometric Real Return: (1+Nominal)/(1+Inflation) - 1
                effectiveReturnPct = ((1 + nominalReturnPct / 100) / (1 + inflation / 100) - 1) * 100;
             }

             // Calculate Withdrawal
             let withdrawalAmount = 0;
             if (withdrawalMode === 'initial') {
                // If Real Return is selected, we should probably assume the "Fixed Initial" withdrawal implies purchasing power
                // But traditionally, "4% Rule" adjusts withdrawal amount by inflation. 
                // In this simplified "Initial" mode, we keep nominal dollars constant unless we want to get fancy.
                // For simplicity in this toggle: "Initial" = Fixed $ amount based on Start Value.
                withdrawalAmount = startValue * (withdrawalRate / 100);
             } else {
                withdrawalAmount = val * (withdrawalRate / 100);
             }

             const effectiveWithdrawalRate = val > 0 ? (withdrawalAmount / val) * 100 : 0;

             // Apply Return (Growth)
             const growthAmount = val * (effectiveReturnPct / 100);
             val = val + growthAmount - withdrawalAmount;
             
             if (val < 0) val = 0;

             currentValues[asset] = val;
             row[asset] = Math.round(val);
             row[`${asset}_growth`] = Math.round(growthAmount);
             row[`${asset}_growthPct`] = effectiveReturnPct;
             row[`${asset}_withdrawal`] = Math.round(withdrawalAmount);
             row[`${asset}_withdrawalPct`] = -effectiveWithdrawalRate; 
        }
      });
      results.push(row);
    });

    return results;
  }, [activeAssets, startValue, withdrawalRate, startYear, withdrawalMode, returnType]);

  // --- COLORS ---
  const colors = {
    xeqt: "#ef4444", // Red (iShares style)
    veqt: "#b91c1c", // Dark Red (Vanguard style)
    vbal: "#f59e0b", // Amber (Balanced)
    vcns: "#10b981", // Emerald (Safe)
  };

  const assetLabels = {
    xeqt: "XEQT (100% Equity)",
    veqt: "VEQT (100% Equity)",
    vbal: "VBAL (Balanced 60/40)",
    vcns: "VCNS (Low Risk 40/60)",
  };

  const activeKeys = Object.keys(activeAssets).filter(k => activeAssets[k]);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <TrendingUp className="w-8 h-8 text-red-600" />
              Canadian Portfolio Tracker
            </h1>
            <p className="text-slate-500 mt-1">
              Simulate historical returns for popular Canadian Asset Allocation ETFs.
              <br />
              <span className="text-xs text-slate-400 italic">* Data prior to 2019 uses synthetic model proxies (e.g., TSX/Global Index blends) to simulate strategy.</span>
            </p>
          </div>
        </header>

        {/* Controls Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Configuration */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-6 space-y-6">
              <div className="flex items-center gap-2 text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">
                <Settings className="w-5 h-5 text-slate-400" />
                Configuration
              </div>

              {/* Assets Toggle */}
              <div className="space-y-3">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Select ETF Portfolios</label>
                <div className="flex flex-wrap gap-2">
                  <ToggleButton 
                    label="XEQT" 
                    active={activeAssets.xeqt} 
                    onClick={() => setActiveAssets(p => ({...p, xeqt: !p.xeqt}))}
                    color="red"
                    icon={Zap}
                  />
                  <ToggleButton 
                    label="VEQT" 
                    active={activeAssets.veqt} 
                    onClick={() => setActiveAssets(p => ({...p, veqt: !p.veqt}))}
                    color="red"
                    icon={Zap}
                  />
                  <ToggleButton 
                    label="VBAL (Bal)" 
                    active={activeAssets.vbal} 
                    onClick={() => setActiveAssets(p => ({...p, vbal: !p.vbal}))}
                    color="amber"
                    icon={Shield}
                  />
                  <ToggleButton 
                    label="VCNS (Cons)" 
                    active={activeAssets.vcns} 
                    onClick={() => setActiveAssets(p => ({...p, vcns: !p.vcns}))}
                    color="emerald"
                    icon={ShieldCheck}
                  />
                </div>
              </div>

              {/* Numerical Inputs */}
              <div className="space-y-4">
                <NumberInput 
                  label="Starting Portfolio Value (CAD)" 
                  value={startValue} 
                  onChange={setStartValue} 
                  prefix="$"
                />

                <div className="grid grid-cols-2 gap-4">
                  <SelectInput 
                    label="Start Year" 
                    value={startYear} 
                    onChange={setStartYear}
                    options={Array.from({length: 2022 - 1984}, (_, i) => 1984 + i)}
                  />
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Withdrawal Rate</label>
                    <div className="flex items-center gap-2">
                       <input
                        type="range"
                        min="0"
                        max="10"
                        step="0.5"
                        value={withdrawalRate}
                        onChange={(e) => setWithdrawalRate(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                      />
                      <span className="text-sm font-semibold w-12 text-right">{withdrawalRate}%</span>
                    </div>
                  </div>
                </div>

                {/* Return Type Toggle (Nominal vs Real) */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Return Type</label>
                  <div className="flex bg-slate-100 p-1 rounded-lg">
                    <button
                      onClick={() => setReturnType('nominal')}
                      className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${returnType === 'nominal' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      Nominal
                    </button>
                    <button
                      onClick={() => setReturnType('real')}
                      className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${returnType === 'real' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      Real (Inf. Adj)
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {returnType === 'nominal' 
                      ? "Standard returns. Does not account for inflation." 
                      : "Returns adjusted for Canadian CPI (Purchasing Power)."}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Withdrawal Method</label>
                  <div className="flex bg-slate-100 p-1 rounded-lg">
                    <button
                      onClick={() => setWithdrawalMode('initial')}
                      className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${withdrawalMode === 'initial' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      % of Initial (Fixed)
                    </button>
                    <button
                      onClick={() => setWithdrawalMode('current')}
                      className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${withdrawalMode === 'current' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      % of Current (Var)
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: Visualization */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Chart Card */}
            <Card className="p-6 min-h-[400px]">
              <div className="flex justify-between items-center mb-6">
                 <h2 className="text-lg font-bold text-slate-800">Portfolio Growth ({returnType === 'real' ? 'Real' : 'Nominal'})</h2>
                 <div className="flex gap-4 text-sm text-slate-500">
                    {activeAssets.xeqt && <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500"></div> XEQT</span>}
                 </div>
              </div>
              
              <div className="h-[350px] w-full">
                {activeKeys.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-400 italic">
                    Select an ETF to view performance
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={simulationData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis 
                        dataKey="year" 
                        stroke="#64748b" 
                        tick={{fontSize: 12}} 
                        tickLine={false} 
                        axisLine={false}
                      />
                      <YAxis 
                        stroke="#64748b" 
                        tickFormatter={(val) => `$${(val/1000000).toFixed(1)}M`}
                        tick={{fontSize: 12}}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        formatter={(value) => [`$${new Intl.NumberFormat('en-CA').format(value)}`, '']}
                        labelStyle={{ color: '#64748b', marginBottom: '0.5rem' }}
                      />
                      <Legend />
                      {activeAssets.xeqt && (
                        <Line type="monotone" dataKey="xeqt" name="XEQT" stroke={colors.xeqt} strokeWidth={2} dot={false} activeDot={{r: 6}} />
                      )}
                      {activeAssets.veqt && (
                        <Line type="monotone" dataKey="veqt" name="VEQT" stroke={colors.veqt} strokeDasharray="5 5" strokeWidth={2} dot={false} activeDot={{r: 6}} />
                      )}
                      {activeAssets.vbal && (
                        <Line type="monotone" dataKey="vbal" name="VBAL" stroke={colors.vbal} strokeWidth={2} dot={false} activeDot={{r: 6}} connectNulls />
                      )}
                      {activeAssets.vcns && (
                        <Line type="monotone" dataKey="vcns" name="VCNS" stroke={colors.vcns} strokeWidth={2} dot={false} activeDot={{r: 6}} connectNulls />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

            {/* Data Table */}
            <Card className="overflow-hidden">
               <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                  <h3 className="font-bold text-slate-700">Yearly Breakdown</h3>
                  <div className="flex gap-4 text-xs font-medium text-slate-500">
                     <span className="flex items-center gap-1"><ArrowUpRight className="w-3 h-3 text-green-600" /> Growth</span>
                     <span className="flex items-center gap-1"><ArrowDownRight className="w-3 h-3 text-red-500" /> Withdrawal</span>
                  </div>
               </div>
               <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                 <table className="w-full text-sm text-left">
                   <thead className="text-xs text-slate-500 uppercase bg-slate-50 sticky top-0 z-10 shadow-sm">
                     <tr>
                       <th className="px-6 py-3 font-medium border-b">Year</th>
                       {activeKeys.map(key => (
                         <th key={key} className="px-6 py-3 font-medium text-right border-b min-w-[180px]">{assetLabels[key]}</th>
                       ))}
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                     {[...simulationData].reverse().map((row) => (
                       <tr key={row.year} className="hover:bg-slate-50 transition-colors">
                         <td className="px-6 py-4 font-medium text-slate-900 align-top">{row.year}</td>
                         {activeKeys.map(key => {
                           const growthValue = row[`${key}_growth`];
                           const isNegativeGrowth = growthValue < 0;
                           const growthColor = isNegativeGrowth ? 'text-red-600' : 'text-green-600';
                           
                           return (
                           <td key={key} className="px-6 py-3 text-right align-top">
                             {row[key] !== null ? (
                               <div className="flex flex-col gap-1">
                                 <span className={`text-base font-bold font-mono ${row[key] === 0 ? 'text-red-500' : 'text-slate-800'}`}>
                                   <Currency value={row[key]} />
                                 </span>
                                 <div className="flex justify-end gap-3 text-xs font-mono">
                                   <div className="flex items-center gap-1">
                                      <span className={growthColor} title="Growth Amount">
                                        {isNegativeGrowth ? '' : '+'}<Currency value={growthValue} />
                                      </span>
                                      <span className={`${growthColor} opacity-70 text-[10px]`}>(<Percentage value={row[`${key}_growthPct`]} />)</span>
                                   </div>
                                   <div className="flex items-center gap-1">
                                      <span className="text-red-500" title="Withdrawal Amount">-<Currency value={row[`${key}_withdrawal`]} /></span>
                                      <span className="text-red-500/70 text-[10px]">(<Percentage value={row[`${key}_withdrawalPct`]} />)</span>
                                   </div>
                                 </div>
                               </div>
                             ) : (
                               <span className="text-slate-300">-</span>
                             )}
                           </td>
                         )})}
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
