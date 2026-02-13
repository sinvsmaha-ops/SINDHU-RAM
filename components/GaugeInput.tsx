
import React, { useState, useEffect, useRef } from 'react';
import { Part } from '../types';
import { Ruler, PlayCircle, StopCircle, Zap, Keyboard, RotateCcw, AlertTriangle, Eye, Minus, Plus, Loader2 } from 'lucide-react';

interface GaugeInputProps {
  currentPart: Part | null;
  onMeasure: (val: number, defectCount: number, reason?: string) => void;
  onUndo: () => void;
  subgroupSize: number;
  totalMeasurements: number;
}

const COMMON_DEFECTS = [
  "Oversized - Tool Wear",
  "Undersized - Offset",
  "Surface Roughness",
  "Taper / Out of Round",
  "Burrs / Debris",
  "Operator Error"
];

const GaugeInput: React.FC<GaugeInputProps> = ({ 
  currentPart, 
  onMeasure, 
  onUndo,
  subgroupSize,
  totalMeasurements 
}) => {
  const [mode, setMode] = useState<'AUTO' | 'MANUAL'>('MANUAL');
  const [simulatedValue, setSimulatedValue] = useState<number>(0);
  const [isAutoRunning, setIsAutoRunning] = useState(false);
  const [manualInputValue, setManualInputValue] = useState<string>('');
  const [defectCountInput, setDefectCountInput] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false); // Debounce lock
  
  // Defect Modal State
  const [pendingMeasurement, setPendingMeasurement] = useState<number | null>(null);
  const [showDefectModal, setShowDefectModal] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);

  // Calculate Subgroup Progress
  const currentSampleNumber = (totalMeasurements % subgroupSize) + 1;

  useEffect(() => {
    if (currentPart) {
      setSimulatedValue(currentPart.nominal);
    }
  }, [currentPart]);

  // Aggressive Focus Guard
  useEffect(() => {
    const focusInterval = setInterval(() => {
      if (mode === 'MANUAL' && currentPart && !showDefectModal && document.activeElement !== inputRef.current) {
         // Only force focus if user hasn't clicked something else intentional like a button?
         // For now, let's keep it aggressive on mount and updates, but use a lighter touch on interval
         // to avoid fighting the user.
      }
    }, 1000);

    // Initial focus
    if (mode === 'MANUAL' && currentPart && inputRef.current && !showDefectModal) {
      inputRef.current.focus();
    }
    
    return () => clearInterval(focusInterval);
  }, [mode, currentPart, showDefectModal, totalMeasurements]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isAutoRunning && currentPart && mode === 'AUTO') {
      interval = setInterval(() => {
        const noise = (Math.random() - 0.5) * (currentPart.usl - currentPart.lsl) * 0.25;
        const drift = Math.sin(Date.now() / 10000) * ((currentPart.usl - currentPart.lsl) * 0.1);
        const val = currentPart.nominal + noise + drift;
        
        setSimulatedValue(val);
        processValue(val);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isAutoRunning, currentPart, mode]);

  const processValue = (val: number) => {
    if (!currentPart || isProcessing) return;
    
    // Safety check for NaN
    if (isNaN(val) || !isFinite(val)) {
        return;
    }

    // Check Limits
    if (val > currentPart.usl || val < currentPart.lsl) {
        if (mode === 'AUTO') {
             onMeasure(val, 0, "Auto-Detected Failure");
        } else {
             setPendingMeasurement(val);
             setShowDefectModal(true);
        }
    } else {
        submitMeasure(val, defectCountInput);
    }
  };

  const submitMeasure = (val: number, defCount: number, reason?: string) => {
      setIsProcessing(true);
      onMeasure(val, defCount, reason);
      
      if (mode === 'MANUAL') {
        setDefectCountInput(0);
        setManualInputValue('');
        // Re-focus immediately after state update cycle
        setTimeout(() => {
            inputRef.current?.focus();
            setIsProcessing(false);
        }, 50);
      } else {
          setIsProcessing(false);
      }
  };

  const handleManualMeasure = () => {
    const noise = (Math.random() - 0.5) * 0.005; 
    processValue(simulatedValue + noise);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      const val = parseFloat(manualInputValue);
      if (!isNaN(val)) {
        processValue(val);
      }
    }
  };

  const handleDefectConfirm = (reason: string) => {
    if (pendingMeasurement !== null) {
        submitMeasure(pendingMeasurement, defectCountInput, reason);
        setPendingMeasurement(null);
        setShowDefectModal(false);
    }
  };

  if (!currentPart) {
    return (
      <div className="bg-industrial-800 p-6 rounded-xl border border-industrial-700 opacity-50">
        <h3 className="text-industrial-400 font-bold mb-4 flex items-center gap-2"><Ruler className="w-5 h-5"/> Gauge Input</h3>
        <p className="text-sm text-industrial-500">Select Part</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4" id="gauge-input-panel">
      
      {/* Defect Modal */}
      {showDefectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in">
           <div className="bg-industrial-800 border-2 border-industrial-danger p-8 rounded-2xl shadow-2xl max-w-md w-full animate-in zoom-in-95">
              <div className="flex flex-col items-center text-center mb-6">
                 <div className="w-16 h-16 bg-industrial-danger/20 rounded-full flex items-center justify-center mb-4">
                    <AlertTriangle className="w-8 h-8 text-industrial-danger" />
                 </div>
                 <h2 className="text-2xl font-bold text-white">Out of Spec Detected</h2>
                 <p className="text-industrial-danger font-mono text-xl font-bold mt-2">
                    Value: {pendingMeasurement?.toFixed(3)} {currentPart.unit}
                 </p>
                 <p className="text-industrial-400 text-sm mt-4">Please select a reason for this failure to continue.</p>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                 {COMMON_DEFECTS.map(reason => (
                    <button
                      key={reason}
                      onClick={() => handleDefectConfirm(reason)}
                      className="p-3 bg-industrial-900 border border-industrial-700 hover:bg-industrial-700 hover:border-white text-white text-xs font-bold rounded-lg transition-all"
                    >
                      {reason}
                    </button>
                 ))}
              </div>
              <button 
                onClick={() => { setShowDefectModal(false); setPendingMeasurement(null); setManualInputValue(''); }}
                className="w-full py-3 text-industrial-500 hover:text-white text-sm font-bold"
              >
                CANCEL ENTRY
              </button>
           </div>
        </div>
      )}

      {/* Main Input Panel */}
      <div className="bg-industrial-800 rounded-xl border border-industrial-700 shadow-lg overflow-hidden flex flex-col">
        {/* Tab Switcher */}
        <div className="flex border-b border-industrial-700 bg-industrial-900">
          <button 
            onClick={() => setMode('MANUAL')}
            className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-2 transition-colors ${mode === 'MANUAL' ? 'bg-industrial-800 text-white border-t-2 border-industrial-accent' : 'text-industrial-500 hover:text-white bg-industrial-900'}`}
          >
            <Keyboard className="w-4 h-4" /> MANUAL
          </button>
          <button 
            onClick={() => setMode('AUTO')}
            className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-2 transition-colors ${mode === 'AUTO' ? 'bg-industrial-800 text-white border-t-2 border-industrial-accent' : 'text-industrial-500 hover:text-white bg-industrial-900'}`}
          >
            <Zap className="w-4 h-4" /> AUTO
          </button>
        </div>

        <div className="p-6 flex flex-col gap-6">
          {mode === 'AUTO' ? (
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                 <span className="text-xs font-bold text-industrial-400 uppercase">Bluetooth Gauge</span>
                 <div className={`w-2 h-2 rounded-full ${isAutoRunning ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></div>
              </div>
              
              <div className="text-center py-4 bg-industrial-900 rounded-xl border border-industrial-600">
                 <div className="text-4xl font-mono text-white font-bold tracking-tighter">
                   {simulatedValue.toFixed(3)}
                 </div>
                 <div className="text-xs text-industrial-500 mt-1">{currentPart.unit}</div>
              </div>

              <button
                onClick={() => setIsAutoRunning(!isAutoRunning)}
                className={`flex items-center justify-center gap-2 text-xs font-bold px-4 py-3 rounded-lg transition-all shadow-lg ${
                  isAutoRunning ? 'bg-industrial-danger text-white' : 'bg-industrial-success text-white'
                }`}
              >
                {isAutoRunning ? <><StopCircle className="w-4 h-4"/> STOP STREAM</> : <><PlayCircle className="w-4 h-4"/> START STREAM</>}
              </button>
              
              <button
                 onClick={handleManualMeasure}
                 disabled={isAutoRunning}
                 className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-bold text-xs bg-industrial-700 text-white hover:bg-industrial-600 disabled:opacity-50"
               >
                 <Zap className="w-4 h-4" /> TRIGGER ONCE
               </button>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
               <div className="relative">
                  <label className="block text-xs font-bold text-industrial-400 uppercase mb-2">Value ({currentPart.unit})</label>
                  <input
                    ref={inputRef}
                    autoFocus
                    type="number"
                    step="0.001"
                    value={manualInputValue}
                    onChange={(e) => setManualInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isProcessing}
                    placeholder="0.000"
                    className="w-full bg-industrial-900 border-2 border-industrial-600 rounded-xl px-4 py-4 text-3xl font-mono font-bold text-white focus:border-industrial-accent outline-none transition-all placeholder:text-industrial-800 disabled:opacity-50"
                  />
                  {isProcessing && (
                      <div className="absolute right-4 bottom-4">
                          <Loader2 className="w-6 h-6 animate-spin text-industrial-500" />
                      </div>
                  )}
               </div>

               {/* Visual Defect Counter */}
               <div>
                  <label className="block text-xs font-bold text-industrial-400 uppercase mb-2 flex items-center gap-2">
                     <Eye className="w-3 h-3" /> Visual Defects (c-chart)
                  </label>
                  <div className="flex items-center gap-2 bg-industrial-900 p-2 rounded-lg border border-industrial-600">
                     <button onClick={() => setDefectCountInput(Math.max(0, defectCountInput - 1))} className="p-2 text-industrial-400 hover:text-white hover:bg-industrial-800 rounded-md">
                        <Minus className="w-4 h-4" />
                     </button>
                     <div className="flex-1 text-center font-mono font-bold text-xl text-white">
                        {defectCountInput}
                     </div>
                     <button onClick={() => setDefectCountInput(defectCountInput + 1)} className="p-2 text-industrial-400 hover:text-white hover:bg-industrial-800 rounded-md">
                        <Plus className="w-4 h-4" />
                     </button>
                  </div>
               </div>

               <button
                  onClick={() => {
                      const val = parseFloat(manualInputValue);
                      if (!isNaN(val)) {
                         processValue(val);
                      }
                  }}
                  disabled={isProcessing}
                  className="w-full py-3 bg-industrial-accent hover:bg-blue-600 text-white font-bold rounded-lg transition-colors shadow-lg disabled:opacity-50"
               >
                  SUBMIT ENTRY
               </button>
            </div>
          )}
        </div>
      </div>

      {/* Subgroup Visualizer */}
      <div className="bg-industrial-800 p-4 rounded-xl border border-industrial-700">
         <div className="flex justify-between items-center mb-3">
           <span className="text-xs text-industrial-400 font-bold uppercase">Subgroup</span>
           <span className="text-sm font-mono text-white font-bold">{currentSampleNumber} / {subgroupSize}</span>
         </div>
         <div className="flex gap-1">
           {Array.from({ length: subgroupSize }).map((_, i) => (
             <div 
               key={i} 
               className={`h-2 flex-1 rounded-sm transition-all duration-300 ${
                 i < currentSampleNumber - 1 ? 'bg-industrial-success' : 
                 i === currentSampleNumber - 1 ? 'bg-industrial-accent animate-pulse' : 
                 'bg-industrial-800 border border-industrial-600'
               }`}
             />
           ))}
         </div>
         <button 
           onClick={onUndo}
           disabled={totalMeasurements === 0}
           className="mt-4 w-full py-2 bg-industrial-900 border border-industrial-700 hover:border-white text-industrial-400 hover:text-white rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
         >
           <RotateCcw className="w-3 h-3" />
           <span className="text-[10px] font-bold uppercase">Undo Last</span>
         </button>
      </div>

    </div>
  );
};

export default GaugeInput;
