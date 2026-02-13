
import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import GaugeInput from './components/GaugeInput';
import ChartsContainer from './components/ChartsContainer';
import PartLibrary from './components/PartLibrary';
import SPCPulse from './components/SPCPulse';
import LoginScreen from './components/LoginScreen';
import ReportModal from './components/ReportModal';
import AdminDatabase from './components/AdminDatabase';
import Settings from './components/Settings';
import Tutorial from './components/Tutorial'; // Import Tutorial
import { Part, Measurement, Subgroup, AppView, SPCStats, User, Alert } from './types';
import { calculateSubgroupStats, calculateProcessStats, checkRunRules } from './utils/spcMath';
import { StorageService } from './services/storageService'; 
import { AlertTriangle, FileText } from 'lucide-react';
import { Cell, Pie, PieChart as RechartsPie, ResponsiveContainer } from 'recharts';

const App: React.FC = () => {
  // Initialize from Storage (Auto-Load)
  const [user, setUser] = useState<User | null>(() => StorageService.getSession());
  
  // View State
  const [view, setView] = useState<AppView>(() => {
      // If user is already logged in, default to library, else waiting for login
      return AppView.LIBRARY;
  });

  const [showReportModal, setShowReportModal] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isTutorialActive, setIsTutorialActive] = useState(false); // Tutorial State
  
  // Data State - Initialized from Storage
  const [parts, setParts] = useState<Part[]>(() => StorageService.getParts());
  const [allMeasurements, setAllMeasurements] = useState<Measurement[]>(() => StorageService.getMeasurements());
  const [currentPartId, setCurrentPartId] = useState<string>('');

  // --- AUTO SAVE EFFECTS ---
  
  // Auto-save Parts whenever they change (added, edited, deleted)
  useEffect(() => {
    StorageService.saveParts(parts);
  }, [parts]);

  // Auto-save Measurements whenever a new one is added
  useEffect(() => {
    StorageService.saveMeasurements(allMeasurements);
  }, [allMeasurements]);

  // --- END AUTO SAVE ---

  // Filtered Measurements for current session
  const measurements = useMemo(() => {
     return allMeasurements.filter(m => m.partId === currentPartId);
  }, [allMeasurements, currentPartId]);

  const [subgroups, setSubgroups] = useState<Subgroup[]>([]);

  const currentPart = useMemo(() => parts.find(p => p.id === currentPartId) || null, [parts, currentPartId]);

  // Derived Stats
  const stats: SPCStats = useMemo(() => {
    if (!currentPart) return { mean: 0, sigma: 0, cp: 0, cpk: 0, totalSamples: 0, defectCount: 0, successCount: 0, yieldRate: 100 };
    return calculateProcessStats(measurements, currentPart);
  }, [measurements, currentPart]);

  // Alert Checking Effect
  useEffect(() => {
     if (!currentPart) return;
     
     // 1. CPK Check
     if (stats.totalSamples > 10 && stats.cpk < (currentPart.alertThreshold || 1.33)) {
         addAlert('CPK_CRITICAL', `Process Capability Critical: Cpk ${stats.cpk.toFixed(2)} is below target.`);
     }

     // 2. Run Rules (OOC)
     const ruleViolation = checkRunRules(subgroups, stats.mean, stats.sigma);
     if (ruleViolation) {
         addAlert('OOC', ruleViolation);
     }

  }, [stats.cpk, subgroups, currentPart]);

  const addAlert = (type: Alert['type'], message: string) => {
      setAlerts(prev => {
          // Avoid dupe alerts of same type in last 10 seconds
          const recent = prev.find(a => a.type === type && Date.now() - a.timestamp < 10000);
          if (recent) return prev;
          return [...prev, { id: crypto.randomUUID(), type, message, timestamp: Date.now(), acknowledged: false }];
      });
  };

  const handleMeasure = (value: number, defectCount: number, reason?: string) => {
    if (!currentPart) return;

    const isFailHigh = value > currentPart.usl;
    const isFailLow = value < currentPart.lsl;
    const status = isFailHigh ? 'FAIL_HIGH' : isFailLow ? 'FAIL_LOW' : 'PASS';

    const newMeasurement: Measurement = {
      id: crypto.randomUUID(),
      partId: currentPart.id,
      partName: currentPart.name,
      value,
      timestamp: Date.now(),
      isDefect: status !== 'PASS',
      status,
      defectReason: reason,
      defectCount: defectCount
    };

    setAllMeasurements(prev => [...prev, newMeasurement]);
  };

  const handleUndo = () => {
    // Remove last measurement for CURRENT part
    setAllMeasurements(prev => {
       const partMeasurements = prev.filter(m => m.partId === currentPartId);
       if (partMeasurements.length === 0) return prev;
       
       const lastId = partMeasurements[partMeasurements.length - 1].id;
       return prev.filter(m => m.id !== lastId);
    });
  };

  // Group into Subgroups automatically
  useEffect(() => {
    if (!currentPart || measurements.length === 0) {
      setSubgroups([]);
      return;
    }

    const newSubgroups: Subgroup[] = [];
    const size = currentPart.subgroupSize;
    
    // Process measurements in chunks
    for (let i = 0; i < measurements.length; i += size) {
      const chunk = measurements.slice(i, i + size);
      if (chunk.length === size) {
         const { average, range, defectTotal } = calculateSubgroupStats(chunk);
         newSubgroups.push({
           id: (newSubgroups.length + 1).toString(),
           measurements: chunk,
           average,
           range,
           defectTotal,
           timestamp: chunk[chunk.length - 1].timestamp
         });
      }
    }
    setSubgroups(newSubgroups);
  }, [measurements, currentPart]);

  // View Switcher logic
  useEffect(() => {
    if (currentPartId) {
       setView(AppView.DASHBOARD);
    }
  }, [currentPartId]);

  const handleLogout = () => {
      StorageService.setSession(null);
      setUser(null);
  };

  if (!user) {
    return <LoginScreen onLogin={setUser} />;
  }

  // --- Donut Data ---
  const pieData = [
    { name: 'Success', value: stats.successCount, color: '#22c55e' },
    { name: 'Defect', value: stats.defectCount, color: '#ef4444' }
  ];

  return (
    <div className="flex flex-col h-screen bg-industrial-900 text-slate-100 font-sans overflow-hidden">
      
      {/* Tutorial Overlay */}
      <Tutorial 
        isActive={isTutorialActive} 
        onClose={() => setIsTutorialActive(false)} 
        setView={setView}
        setCurrentPartId={setCurrentPartId}
        partsExists={parts.length > 0}
      />

      {/* Alert Toasts */}
      <div className="fixed top-24 right-6 flex flex-col gap-2 z-50 pointer-events-none">
          {alerts.filter(a => !a.acknowledged).map(alert => (
             <div key={alert.id} className="pointer-events-auto bg-industrial-800 border-l-4 border-yellow-500 p-4 rounded shadow-2xl flex items-start gap-3 w-80 animate-in slide-in-from-right">
                <AlertTriangle className="w-5 h-5 text-yellow-500 shrink-0" />
                <div className="flex-1">
                    <h4 className="font-bold text-sm text-white mb-1">{alert.type === 'OOC' ? 'Process Instability' : 'Alert'}</h4>
                    <p className="text-xs text-industrial-400">{alert.message}</p>
                </div>
                <button onClick={() => setAlerts(prev => prev.map(a => a.id === alert.id ? {...a, acknowledged: true} : a))} className="text-industrial-600 hover:text-white">×</button>
             </div>
          ))}
      </div>

      <Header 
        currentPart={currentPart} 
        stats={stats} 
        user={user}
        onLogout={handleLogout}
      />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
            view={view} 
            setView={setView} 
            role={user.role} 
            onStartTutorial={() => setIsTutorialActive(true)}
        />
        
        <main className="flex-1 flex flex-col bg-industrial-950 relative overflow-hidden">
          
          {view === AppView.LIBRARY ? (
            <PartLibrary 
              parts={parts} 
              setParts={setParts} 
              currentPartId={currentPartId} 
              setCurrentPartId={setCurrentPartId} 
              role={user.role}
            />
          ) : view === AppView.DASHBOARD ? (
             <div className="flex flex-1 p-6 gap-6 h-full overflow-hidden">
               
               {/* --- LEFT SIDEBAR (LIVE COUNTER) --- */}
               <div className="w-[380px] flex flex-col gap-6 shrink-0 h-full overflow-y-auto pr-2">
                  {/* Gauge Input */}
                  <GaugeInput 
                    currentPart={currentPart} 
                    onMeasure={handleMeasure} 
                    onUndo={handleUndo}
                    subgroupSize={currentPart?.subgroupSize || 5}
                    totalMeasurements={measurements.length}
                  />

                  {/* Success Rate Donut */}
                  <div className="bg-industrial-800 p-6 rounded-xl border border-industrial-700 shadow-lg flex flex-col items-center">
                      <h4 className="text-xs font-bold text-industrial-400 uppercase w-full text-left mb-2">Yield Rate</h4>
                      <div className="relative w-40 h-40">
                         <ResponsiveContainer width="100%" height="100%">
                             <RechartsPie>
                                <Pie 
                                  data={pieData} 
                                  innerRadius={55} 
                                  outerRadius={70} 
                                  paddingAngle={5} 
                                  dataKey="value"
                                  stroke="none"
                                >
                                  {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                  ))}
                                </Pie>
                             </RechartsPie>
                         </ResponsiveContainer>
                         <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                            <span className="text-2xl font-bold text-white font-mono">{stats.yieldRate.toFixed(1)}%</span>
                            <span className="text-[10px] text-industrial-500 uppercase">Yield</span>
                         </div>
                      </div>
                  </div>

                  {/* Defect Tally */}
                  <div className="bg-red-900/10 p-6 rounded-xl border border-red-900/30 shadow-lg flex items-center justify-between">
                      <div>
                          <h4 className="text-xs font-bold text-red-400 uppercase">Total Defects</h4>
                          <p className="text-[10px] text-red-500/60 mt-1">Require reason codes</p>
                      </div>
                      <div className="text-4xl font-mono font-bold text-red-500">{stats.defectCount}</div>
                  </div>

                  {/* Quick Report Button */}
                  <button 
                    onClick={() => setShowReportModal(true)}
                    className="mt-auto w-full py-4 bg-industrial-800 border border-industrial-700 hover:border-industrial-500 text-industrial-400 hover:text-white rounded-xl flex items-center justify-center gap-2 transition-all font-bold"
                  >
                     <FileText className="w-5 h-5" /> Generate Report
                  </button>
               </div>

               {/* --- MAIN CONTENT (CHARTS) --- */}
               <div className="flex-1 h-full overflow-hidden">
                  <ChartsContainer 
                      subgroups={subgroups} 
                      measurements={measurements} 
                      currentPart={currentPart} 
                  />
               </div>

             </div>
          ) : view === AppView.REPORTS ? (
             <div className="flex items-center justify-center h-full text-industrial-500 flex-col gap-4">
                 <FileText className="w-16 h-16 text-industrial-800" />
                 <p>Select "Generate Report" from the Dashboard to create specific output.</p>
                 <button onClick={() => { if(currentPartId) { setView(AppView.DASHBOARD); setShowReportModal(true); } else { setView(AppView.LIBRARY); } }} className="px-6 py-2 bg-industrial-800 rounded-lg text-white">
                    {currentPartId ? 'Go to Report Generator' : 'Select a Part first'}
                 </button>
             </div>
          ) : view === AppView.ADMIN_DB ? (
             <AdminDatabase allMeasurements={allMeasurements} parts={parts} />
          ) : (
            <Settings />
          )}
        </main>
      </div>

      {/* AI Assistant Overlay */}
      <SPCPulse currentPart={currentPart} stats={stats} recentMeasurements={measurements} />
      
      {/* Report Modal */}
      {showReportModal && (
          <ReportModal 
             isOpen={showReportModal} 
             onClose={() => setShowReportModal(false)} 
             currentPart={currentPart}
             stats={stats}
             measurements={measurements}
             subgroups={subgroups}
             user={user}
          />
      )}
    </div>
  );
};

export default App;
