
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ChevronRight, ChevronLeft, X, CheckCircle, MousePointer2 } from 'lucide-react';
import { AppView } from '../types';

interface Step {
  targetId: string;
  title: string;
  content: string;
  view?: AppView;
  action?: () => void;
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  disableInteraction?: boolean;
}

interface TutorialProps {
  isActive: boolean;
  onClose: () => void;
  setView: (view: AppView) => void;
  setCurrentPartId: (id: string) => void;
  partsExists: boolean;
}

const Tutorial: React.FC<TutorialProps> = ({ isActive, onClose, setView, setCurrentPartId, partsExists }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [windowSize, setWindowSize] = useState({ w: window.innerWidth, h: window.innerHeight });

  // Tour Steps Configuration
  const steps: Step[] = useMemo(() => [
    {
      targetId: 'root-center-point', // Virtual ID
      title: "Welcome to BrakeSpec SPC",
      content: "This interactive tour will guide you through the core workflow: Selecting parts, measuring data, and analyzing quality trends.",
      position: 'center',
      view: AppView.LIBRARY,
      disableInteraction: true
    },
    {
      targetId: 'sidebar-nav',
      title: "Navigation Sidebar",
      content: "Use this menu to switch between the Live Monitor, Part Library, and Reports. Admin features like Settings appear here for supervisors.",
      position: 'right',
      view: AppView.LIBRARY
    },
    {
      targetId: 'part-card-0',
      title: "Select a Project",
      content: "Production starts here. The app highlights your available projects. Click a Part Card to load its specifications and begin.",
      position: 'bottom',
      view: AppView.LIBRARY,
      action: () => {
         const firstCard = document.getElementById('part-card-0');
         if(firstCard) firstCard.click(); 
      }
    },
    {
      targetId: 'header-status',
      title: "Live Status Bar",
      content: "This sticky header shows real-time health. The 'Traffic Light' gives you instant feedback on process capability (Cpk).",
      position: 'bottom',
      view: AppView.DASHBOARD
    },
    {
      targetId: 'gauge-input-panel',
      title: "Data Entry & Stream",
      content: "Enter measurements manually or use 'Auto' mode to simulate Bluetooth gauge data. The app validates inputs against tolerances instantly.",
      position: 'right',
      view: AppView.DASHBOARD
    },
    {
      targetId: 'charts-panel',
      title: "Real-time Analytics",
      content: "Visualize trends with X-Bar, R-Charts, and Histograms. Toggle between 'Variable' and 'Attribute' tabs to see different defect types.",
      position: 'left',
      view: AppView.DASHBOARD
    },
    {
      targetId: 'ai-assistant',
      title: "SPC-Pulse AI Assistant",
      content: "Your AI co-pilot is always monitoring. Open this to ask questions like 'Why is Cpk dropping?' or 'Analyze recent trends'.",
      position: 'top',
      view: AppView.DASHBOARD
    }
  ], []);

  const currentStep = steps[currentStepIndex];

  // Window Resize Listener
  useEffect(() => {
    const handleResize = () => setWindowSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update Spotlight Position
  const updatePosition = useCallback(() => {
    if (!isActive) return;

    if (currentStep.view) {
        setView(currentStep.view);
    }
    
    // Slight delay to allow DOM to render new view
    setTimeout(() => {
        if (currentStep.position === 'center') {
            // Virtual center rect for the "Welcome" step
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2;
            setTargetRect({ top: cy, bottom: cy, left: cx, right: cx, width: 0, height: 0 } as DOMRect);
            return;
        }

        const el = document.getElementById(currentStep.targetId);
        if (el) {
            const rect = el.getBoundingClientRect();
            // Add padding
            const padding = 8;
            setTargetRect({
                top: rect.top - padding,
                bottom: rect.bottom + padding,
                left: rect.left - padding,
                right: rect.right + padding,
                width: rect.width + (padding * 2),
                height: rect.height + (padding * 2),
                x: rect.x - padding,
                y: rect.y - padding,
                toJSON: () => {}
            } as DOMRect);
        } else {
            // Fallback if element not found
             const cx = window.innerWidth / 2;
             const cy = window.innerHeight / 2;
             setTargetRect({ top: cy, bottom: cy, left: cx, right: cx, width: 0, height: 0 } as DOMRect);
        }
    }, 200);

  }, [currentStep, isActive, setView]);

  useEffect(() => {
    updatePosition();
  }, [currentStepIndex, isActive, updatePosition, windowSize]);


  const handleNext = () => {
    if (currentStep.action) currentStep.action();
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      onClose();
      setCurrentStepIndex(0);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  if (!isActive || !targetRect) return null;

  // Mask Panel Styles (The 4 divs around the hole)
  const maskCommonClass = "absolute bg-black/60 backdrop-blur-sm transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] pointer-events-auto z-[90]";
  
  // Calculate specific positions
  // Top Panel
  const topStyle = { top: 0, left: 0, right: 0, height: Math.max(0, targetRect.top) };
  // Bottom Panel
  const bottomStyle = { top: targetRect.bottom, left: 0, right: 0, bottom: 0 };
  // Left Panel (between top and bottom)
  const leftStyle = { top: targetRect.top, bottom: windowSize.h - targetRect.bottom, left: 0, width: Math.max(0, targetRect.left) };
  // Right Panel (between top and bottom)
  const rightStyle = { top: targetRect.top, bottom: windowSize.h - targetRect.bottom, left: targetRect.right, right: 0 };


  // Tooltip Positioning Logic
  const getTooltipPosition = () => {
     const margin = 20;
     const tooltipW = 340;
     const tooltipH = 200; // approx

     if (currentStep.position === 'center') {
         return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
     }

     let top = 0; 
     let left = 0;

     // Simple alignment logic
     if (currentStep.position === 'right') {
         top = targetRect.top;
         left = targetRect.right + margin;
         if (left + tooltipW > windowSize.w) left = targetRect.left - tooltipW - margin; // Flip if overflow
     } else if (currentStep.position === 'left') {
         top = targetRect.top;
         left = targetRect.left - tooltipW - margin;
     } else if (currentStep.position === 'bottom') {
         top = targetRect.bottom + margin;
         left = targetRect.left + (targetRect.width/2) - (tooltipW/2);
     } else { // top
         top = targetRect.top - tooltipH - margin; // Note: might need dynamic height calc, but basic offset is safer
         left = targetRect.left + (targetRect.width/2) - (tooltipW/2);
     }
     
     // Screen Boundary Clamping
     if (left < margin) left = margin;
     if (left + tooltipW > windowSize.w - margin) left = windowSize.w - tooltipW - margin;
     if (top < margin) top = margin;
     if (top > windowSize.h - 100) top = windowSize.h - 250; 

     return { top, left };
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden pointer-events-none">
      
      {/* 4-Panel Masking System */}
      {/* Top */}
      <div className={maskCommonClass} style={topStyle}></div>
      {/* Bottom */}
      <div className={maskCommonClass} style={bottomStyle}></div>
      {/* Left */}
      <div className={maskCommonClass} style={leftStyle}></div>
      {/* Right */}
      <div className={maskCommonClass} style={rightStyle}></div>

      {/* Target Highlight Border (The "Frame") */}
      {currentStep.position !== 'center' && (
          <div 
            className="absolute z-[95] border-2 border-industrial-accent shadow-[0_0_20px_rgba(59,130,246,0.6)] rounded-lg pointer-events-none transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)]"
            style={{
                top: targetRect.top,
                left: targetRect.left,
                width: targetRect.width,
                height: targetRect.height,
            }}
          >
             {/* Corner Accents */}
             <div className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-white rounded-tl"></div>
             <div className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-white rounded-tr"></div>
             <div className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-white rounded-bl"></div>
             <div className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-white rounded-br"></div>
             
             {/* Interaction Blocker (Optional per step) */}
             {currentStep.disableInteraction && <div className="absolute inset-0 z-[96] pointer-events-auto"></div>}
          </div>
      )}

      {/* Tooltip Card */}
      <div 
        className="absolute z-[100] w-[340px] bg-industrial-900 border border-industrial-700 rounded-xl shadow-2xl flex flex-col pointer-events-auto transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)]"
        style={getTooltipPosition() as React.CSSProperties}
      >
        <div className="relative overflow-hidden p-6">
            {/* Background decoration */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-industrial-accent via-purple-500 to-industrial-accent"></div>
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-industrial-accent/10 rounded-full blur-2xl"></div>

            {/* Header */}
            <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-industrial-800 border border-industrial-700 text-[10px] font-bold text-white">
                        {currentStepIndex + 1}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-industrial-500 font-bold">
                        / {steps.length}
                    </span>
                </div>
                <button 
                  onClick={onClose} 
                  className="text-industrial-500 hover:text-white transition-colors p-1 hover:bg-industrial-800 rounded"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
            
            {/* Content */}
            <h3 className="text-xl font-bold text-white mb-3 relative z-10">
                {currentStep.title}
            </h3>
            <p className="text-sm text-industrial-400 leading-relaxed mb-8 relative z-10 border-l-2 border-industrial-700 pl-3">
                {currentStep.content}
            </p>

            {/* Footer / Controls */}
            <div className="flex items-center justify-between mt-auto relative z-10">
                <button 
                    onClick={handleBack}
                    disabled={currentStepIndex === 0}
                    className="flex items-center gap-2 text-xs font-bold text-industrial-500 hover:text-white disabled:opacity-30 transition-colors px-2 py-2"
                >
                    <ChevronLeft className="w-4 h-4" /> Back
                </button>

                <div className="flex gap-1.5">
                    {steps.map((_, i) => (
                        <div key={i} className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentStepIndex ? 'bg-industrial-accent scale-125' : 'bg-industrial-800'}`}></div>
                    ))}
                </div>

                <button 
                    onClick={handleNext}
                    className="flex items-center gap-2 px-5 py-2.5 bg-industrial-accent hover:bg-blue-600 text-white text-xs font-bold rounded-lg transition-all shadow-lg hover:shadow-blue-900/20 active:scale-95 group"
                >
                    {currentStepIndex === steps.length - 1 ? "Finish" : "Next"}
                    {currentStepIndex === steps.length - 1 ? (
                        <CheckCircle className="w-3 h-3" />
                    ) : (
                        <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    )}
                </button>
            </div>
        </div>
      </div>

    </div>
  );
};

export default Tutorial;
