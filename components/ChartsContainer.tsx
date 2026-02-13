
import React, { useState, useMemo } from 'react';
import { Subgroup, Measurement, Part } from '../types';
import { generateHistogramData, generateParetoData, calculateNPStats, calculateCStats } from '../utils/spcMath';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
  BarChart, Bar, Cell, ComposedChart, Area, Legend
} from 'recharts';
import { BarChart3, Activity, PieChart, ArrowRight, Table2, ZoomIn, ZoomOut } from 'lucide-react';

interface ChartsContainerProps {
  subgroups: Subgroup[];
  measurements: Measurement[];
  currentPart: Part | null;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-industrial-800 p-3 border border-industrial-600 rounded shadow-xl text-xs font-mono z-50">
        <p className="text-industrial-400 mb-1 border-b border-industrial-700 pb-1">{label}</p>
        {payload.map((p: any) => (
           <p key={p.name} style={{ color: p.color }} className="flex justify-between gap-4">
             <span>{p.name}:</span>
             <span className="font-bold">{Number(p.value).toFixed(3)}</span>
           </p>
        ))}
      </div>
    );
  }
  return null;
};

const ChartsContainer: React.FC<ChartsContainerProps> = ({ subgroups, measurements, currentPart }) => {
  const [activeTab, setActiveTab] = useState<'CONTROL' | 'CAPABILITY' | 'PARETO' | 'ATTRIBUTE'>('CONTROL');
  const [windowSize, setWindowSize] = useState<number>(50); // Show last 50 points by default for performance

  if (!currentPart) {
    return <div className="h-full flex items-center justify-center text-industrial-500 font-bold">Select a part to view analytics</div>;
  }

  // OPTIMIZATION: Slice data for rendering charts to maintain 60FPS
  // We only render the "visible" window for line charts
  const visibleSubgroups = useMemo(() => {
    if (subgroups.length <= windowSize) return subgroups;
    return subgroups.slice(-windowSize);
  }, [subgroups, windowSize]);

  const visibleMeasurements = useMemo(() => {
      // Approximate visible measurements based on subgroup size
      const limit = windowSize * currentPart.subgroupSize;
      if (measurements.length <= limit) return measurements;
      return measurements.slice(-limit);
  }, [measurements, windowSize, currentPart]);


  // Data Generation (Histogram uses ALL data for accuracy, but is static so performant)
  const { bins, normalCurve, minX, maxX } = useMemo(() => 
    generateHistogramData(measurements, currentPart), 
  [measurements, currentPart]);

  const paretoData = useMemo(() => 
    generateParetoData(measurements), 
  [measurements]);
  
  // Attribute Data
  const npStats = useMemo(() => calculateNPStats(subgroups, currentPart.subgroupSize), [subgroups, currentPart]);
  const cStats = useMemo(() => calculateCStats(measurements), [measurements]);
  
  // Transform bins
  const histogramData = bins.map(b => ({ ...b, x: b.mid }));

  // X-Bar Center Line
  const { average: overallMean } = subgroups.length > 0 
     ? { average: subgroups.reduce((acc, sg) => acc + sg.average, 0) / subgroups.length }
     : { average: currentPart.nominal };

  const xBarCL = currentPart.targetMean !== undefined ? currentPart.targetMean : overallMean;

  return (
    <div className="flex flex-col h-full bg-industrial-900 rounded-2xl border border-industrial-800 shadow-2xl overflow-hidden" id="charts-panel">
      
      {/* Tabs Header */}
      <div className="flex border-b border-industrial-800 bg-industrial-950 shrink-0 overflow-x-auto justify-between pr-4">
         <div className="flex">
            <button 
                onClick={() => setActiveTab('CONTROL')}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${activeTab === 'CONTROL' ? 'border-industrial-accent text-white bg-industrial-800/50' : 'border-transparent text-industrial-500 hover:text-white'}`}
            >
                <Activity className="w-4 h-4" /> Variable Charts
            </button>
            <button 
                onClick={() => setActiveTab('ATTRIBUTE')}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${activeTab === 'ATTRIBUTE' ? 'border-industrial-accent text-white bg-industrial-800/50' : 'border-transparent text-industrial-500 hover:text-white'}`}
            >
                <Table2 className="w-4 h-4" /> Attribute Charts
            </button>
            <button 
                onClick={() => setActiveTab('CAPABILITY')}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${activeTab === 'CAPABILITY' ? 'border-industrial-accent text-white bg-industrial-800/50' : 'border-transparent text-industrial-500 hover:text-white'}`}
            >
                <BarChart3 className="w-4 h-4" /> Histogram
            </button>
            <button 
                onClick={() => setActiveTab('PARETO')}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${activeTab === 'PARETO' ? 'border-industrial-accent text-white bg-industrial-800/50' : 'border-transparent text-industrial-500 hover:text-white'}`}
            >
                <PieChart className="w-4 h-4" /> Pareto
            </button>
         </div>

         {/* Window Controls */}
         {(activeTab === 'CONTROL' || activeTab === 'ATTRIBUTE') && (
            <div className="flex items-center gap-2">
                <button onClick={() => setWindowSize(Math.max(10, windowSize - 20))} className="p-2 text-industrial-400 hover:text-white" title="Zoom In"><ZoomIn className="w-4 h-4"/></button>
                <span className="text-[10px] font-mono text-industrial-500">View: {visibleSubgroups.length}pts</span>
                <button onClick={() => setWindowSize(windowSize + 20)} className="p-2 text-industrial-400 hover:text-white" title="Zoom Out"><ZoomOut className="w-4 h-4"/></button>
            </div>
         )}
      </div>

      <div className="flex-1 overflow-hidden relative bg-industrial-900/50">
        
        {/* --- CONTROL CHARTS (Variable) --- */}
        {activeTab === 'CONTROL' && (
          <div className="flex flex-col h-full p-4 gap-4 overflow-hidden">
             
             {/* Chart Container */}
             <div className="flex-1 bg-industrial-800 rounded-xl border border-industrial-700 p-2 overflow-hidden">
                <div className="flex flex-col h-full gap-4">
                    
                    {/* X-BAR CHART */}
                    <div className="flex-1 relative">
                        <div className="absolute top-0 left-2 text-xs font-bold text-industrial-400 z-10">X-Bar (Mean) - CL: {xBarCL.toFixed(3)}</div>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={visibleSubgroups} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="id" stroke="#64748b" tick={{fontSize: 10}} interval="preserveStartEnd" />
                                <YAxis 
                                    domain={['auto', 'auto']} 
                                    stroke="#64748b" 
                                    tickFormatter={(v) => v.toFixed(3)} 
                                    width={60}
                                    tick={{fontSize: 10}}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <ReferenceLine y={currentPart.usl} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'USL', fill: '#ef4444', fontSize: 10, position: 'right' }} />
                                <ReferenceLine y={currentPart.lsl} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'LSL', fill: '#ef4444', fontSize: 10, position: 'right' }} />
                                <ReferenceLine y={xBarCL} stroke="#22c55e" strokeDasharray="5 5" label={{ value: 'CL', fill: '#22c55e', fontSize: 10, position: 'insideRight' }} />
                                <Line type="monotone" dataKey="average" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3, fill: '#3b82f6' }} activeDot={{ r: 5 }} isAnimationActive={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* R CHART */}
                    <div className="h-[35%] relative border-t border-industrial-700 pt-2">
                        <div className="absolute top-2 left-2 text-xs font-bold text-industrial-400 z-10">Range (R)</div>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={visibleSubgroups} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="id" stroke="#64748b" tick={{fontSize: 10}} interval="preserveStartEnd" />
                                <YAxis stroke="#64748b" tickFormatter={(v) => v.toFixed(4)} width={60} tick={{fontSize: 10}} />
                                <Tooltip content={<CustomTooltip />} />
                                <Line type="monotone" dataKey="range" stroke="#eab308" strokeWidth={2} dot={{ r: 3, fill: '#eab308' }} isAnimationActive={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
             </div>
          </div>
        )}

        {/* --- ATTRIBUTE CHARTS (Hybrid) --- */}
        {activeTab === 'ATTRIBUTE' && (
           <div className="flex flex-col h-full p-4 gap-4 overflow-y-auto">
              
              {/* np-Chart */}
              <div className="h-[300px] shrink-0 bg-industrial-800 rounded-xl border border-industrial-700 p-2 overflow-x-auto">
                 <div className="flex items-center justify-between mb-2 px-2">
                    <span className="text-xs font-bold text-industrial-400 uppercase">np-Chart (Defectives per Subgroup)</span>
                    <span className="text-[10px] text-industrial-600">Sample Size (n) = {currentPart.subgroupSize}</span>
                 </div>
                 <div style={{ width: '100%', height: '90%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={visibleSubgroups} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="id" stroke="#64748b" tick={{fontSize: 10}} />
                            <YAxis stroke="#64748b" allowDecimals={false} width={40} tick={{fontSize: 10}} />
                            <Tooltip content={<CustomTooltip />} />
                            <ReferenceLine y={npStats.ucl} stroke="#ef4444" label={{ value: 'UCL', fill: '#ef4444', fontSize: 10 }} />
                            <ReferenceLine y={npStats.cl} stroke="#22c55e" strokeDasharray="5 5" label={{ value: 'CL', fill: '#22c55e', fontSize: 10 }} />
                            <Line type="step" dataKey="defectTotal" stroke="#a855f7" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
                        </LineChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              {/* c-Chart (and u-chart visual is identical if n=1) */}
              <div className="h-[300px] shrink-0 bg-industrial-800 rounded-xl border border-industrial-700 p-2 overflow-x-auto">
                 <div className="flex items-center justify-between mb-2 px-2">
                    <span className="text-xs font-bold text-industrial-400 uppercase">c-Chart (Total Defects per Unit)</span>
                    <span className="text-[10px] text-industrial-600">Sample Size = 1</span>
                 </div>
                 <div style={{ width: '100%', height: '90%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={visibleMeasurements} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="id" stroke="#64748b" tick={{fontSize: 10}} />
                            <YAxis stroke="#64748b" allowDecimals={false} width={40} tick={{fontSize: 10}} />
                            <Tooltip content={<CustomTooltip />} />
                            <ReferenceLine y={cStats.ucl} stroke="#ef4444" label={{ value: 'UCL', fill: '#ef4444', fontSize: 10 }} />
                            <ReferenceLine y={cStats.cl} stroke="#22c55e" strokeDasharray="5 5" label={{ value: 'CL', fill: '#22c55e', fontSize: 10 }} />
                            <Line type="monotone" dataKey="defectCount" stroke="#ec4899" strokeWidth={2} dot={{ r: 2 }} isAnimationActive={false} />
                        </LineChart>
                    </ResponsiveContainer>
                 </div>
              </div>

           </div>
        )}

        {/* --- HISTOGRAM --- */}
        {activeTab === 'CAPABILITY' && (
          <div className="h-full bg-industrial-800 p-6 rounded-xl border border-industrial-700 m-4">
             <div className="flex justify-between mb-4">
                <h4 className="text-xs font-bold text-industrial-400 uppercase">Process Capability</h4>
                <div className="flex gap-4 text-xs">
                    <div className="flex items-center gap-2"><span className="w-3 h-3 bg-blue-500 opacity-80 rounded-sm"></span> Measured</div>
                    <div className="flex items-center gap-2"><span className="w-3 h-1 bg-purple-500"></span> Normal Curve</div>
                </div>
             </div>
             <div className="h-[90%] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={histogramData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis 
                      dataKey="x" 
                      type="number" 
                      domain={[minX, maxX]} 
                      allowDataOverflow 
                      stroke="#64748b" 
                      tickCount={7}
                      tickFormatter={(v) => v.toFixed(3)}
                    />
                    <YAxis yAxisId="left" stroke="#64748b" />
                    <YAxis yAxisId="right" orientation="right" hide />
                    <Tooltip content={<CustomTooltip />} />
                    
                    {/* Render Bars manually based on bins data because X-Axis is numeric type now for the curve */}
                    {bins.map((bin, i) => (
                      <Area 
                        key={i}
                        type="step"
                        dataKey="count"
                        data={[{x: Number(bin.range) - 0.001, count: 0}, {x: Number(bin.range), count: bin.count}, {x: Number(bin.range) + 0.001, count: 0}]} 
                        yAxisId="left"
                        fill="#3b82f6"
                        stroke="none"
                        fillOpacity={0.6}
                      />
                    ))}
                    
                    {/* Standard Bar Approach matching bins to axis */}
                    <Bar 
                      dataKey="count" 
                      barSize={40} 
                      fill="#3b82f6" 
                      opacity={0.6}
                      yAxisId="left"
                      isAnimationActive={false}
                    >
                       {bins.map((entry, index) => {
                         const isFail = entry.mid > currentPart.usl || entry.mid < currentPart.lsl;
                         return <Cell key={`cell-${index}`} fill={isFail ? '#ef4444' : '#3b82f6'} />;
                       })}
                    </Bar>

                    {/* Normal Curve */}
                    <Area 
                      type="monotone" 
                      data={normalCurve} 
                      dataKey="y" 
                      yAxisId="left" 
                      stroke="#a855f7" 
                      fill="url(#colorCurve)" 
                      fillOpacity={0.2} 
                      strokeWidth={2} 
                      dot={false}
                      isAnimationActive={false}
                    />
                    
                    <defs>
                      <linearGradient id="colorCurve" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                      </linearGradient>
                    </defs>

                    <ReferenceLine x={currentPart.usl} stroke="#ef4444" label={{ value: 'USL', fill: '#ef4444', fontSize: 12 }} yAxisId="left" />
                    <ReferenceLine x={currentPart.lsl} stroke="#ef4444" label={{ value: 'LSL', fill: '#ef4444', fontSize: 12 }} yAxisId="left" />
                    <ReferenceLine x={currentPart.nominal} stroke="#22c55e" strokeDasharray="3 3" yAxisId="left" />
                  </ComposedChart>
               </ResponsiveContainer>
             </div>
          </div>
        )}

        {/* --- PARETO --- */}
        {activeTab === 'PARETO' && (
          <div className="h-full bg-industrial-800 p-6 rounded-xl border border-industrial-700 m-4 flex flex-col">
              <div className="flex justify-between items-center mb-6">
                 <div>
                   <h4 className="text-xs font-bold text-industrial-400 uppercase">Pareto Analysis</h4>
                   <p className="text-[10px] text-industrial-500">Root cause frequency vs Cumulative %</p>
                 </div>
                 <div className="flex gap-4 text-xs">
                     <div className="flex items-center gap-2"><span className="w-3 h-3 bg-red-500 rounded-sm"></span> Count</div>
                     <div className="flex items-center gap-2"><span className="w-3 h-1 bg-yellow-400"></span> Cumulative %</div>
                 </div>
              </div>
              
              {paretoData.length > 0 ? (
                  <div className="flex-1 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={paretoData} margin={{top: 20, right: 20, bottom: 20, left: 20}}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                          <XAxis dataKey="name" stroke="#94a3b8" tick={{fontSize: 11}} dy={10} />
                          <YAxis yAxisId="left" stroke="#94a3b8" label={{ value: 'Defect Count', angle: -90, position: 'insideLeft', fill: '#64748b' }} />
                          <YAxis yAxisId="right" orientation="right" stroke="#eab308" domain={[0, 100]} unit="%" />
                          <Tooltip content={<CustomTooltip />} />
                          
                          <Bar yAxisId="left" dataKey="count" fill="#ef4444" barSize={50} radius={[4, 4, 0, 0]}>
                            {paretoData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fillOpacity={0.8} />
                            ))}
                          </Bar>
                          <Line yAxisId="right" type="monotone" dataKey="cumulative" stroke="#eab308" strokeWidth={3} dot={{r: 4, fill: '#1e293b', strokeWidth: 2}} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
              ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-industrial-600 font-mono gap-4 border-2 border-dashed border-industrial-700 rounded-xl bg-industrial-900/30">
                      <div className="p-4 bg-industrial-800 rounded-full">
                        <Activity className="w-8 h-8 text-industrial-success" />
                      </div>
                      <p>No defects recorded. Process is stable.</p>
                  </div>
              )}
          </div>
        )}

      </div>
    </div>
  );
};

export default ChartsContainer;
