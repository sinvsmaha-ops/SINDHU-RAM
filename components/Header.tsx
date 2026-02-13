
import React from 'react';
import { Part, SPCStats, User } from '../types';
import { Activity, LogOut, Hexagon } from 'lucide-react';

interface HeaderProps {
  currentPart: Part | null;
  stats: SPCStats;
  user: User;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentPart, stats, user, onLogout }) => {
  
  const getTrafficLightColor = () => {
    if (!currentPart || stats.totalSamples < 2) return 'bg-industrial-600';
    if (stats.cpk >= 1.33) return 'bg-industrial-success';
    if (stats.cpk >= 1.0) return 'bg-industrial-warning';
    return 'bg-industrial-danger animate-pulse';
  };

  const getStatusText = () => {
     if (!currentPart || stats.totalSamples < 2) return 'WAITING';
     if (stats.cpk >= 1.33) return 'OPTIMAL';
     if (stats.cpk >= 1.0) return 'DRIFTING';
     return 'CRITICAL';
  };

  const getStatusTextColor = () => {
     if (!currentPart || stats.totalSamples < 2) return 'text-industrial-500';
     if (stats.cpk >= 1.33) return 'text-industrial-success';
     if (stats.cpk >= 1.0) return 'text-industrial-warning';
     return 'text-industrial-danger';
  };

  return (
    <header className="h-20 bg-industrial-950 border-b border-industrial-800 flex items-center justify-between px-6 shrink-0 z-30 shadow-2xl relative">
      
      {/* 1. Identity Column */}
      <div className="flex items-center gap-4 min-w-[200px]">
        <div className="bg-industrial-800 p-2.5 rounded-xl border border-industrial-700 shadow-inner">
          <Activity className="w-6 h-6 text-industrial-accent" />
        </div>
        <div>
          <h1 className="text-white font-bold tracking-tight text-lg">BrakeSpec</h1>
          <div className="flex items-center gap-2 text-xs text-industrial-500 font-mono">
             <span className={`w-2 h-2 rounded-full ${user.role === 'ADMIN' ? 'bg-purple-500' : 'bg-blue-500'}`}></span>
             {user.role} ID: {user.id}
          </div>
        </div>
      </div>

      {/* 2. The Health Bar (Sticky Stats) */}
      <div id="header-status" className="flex-1 mx-8 bg-industrial-900/50 border border-industrial-800 rounded-xl px-6 py-2 flex items-center justify-between backdrop-blur-sm">
         
         {/* Part ID */}
         <div className="flex flex-col">
            <span className="text-[10px] uppercase text-industrial-500 font-bold tracking-widest">Active Part</span>
            <span className="text-white font-mono font-bold text-lg truncate max-w-[150px]">
              {currentPart ? currentPart.name : '--'}
            </span>
         </div>

         <div className="h-8 w-px bg-industrial-800"></div>

         {/* Traffic Light */}
         <div className="flex items-center gap-3">
            <div className={`w-4 h-4 rounded-full shadow-[0_0_10px_currentColor] transition-colors duration-500 ${getTrafficLightColor()}`}></div>
            <div className="flex flex-col">
               <span className="text-[10px] uppercase text-industrial-500 font-bold tracking-widest">Status</span>
               <span className={`font-bold text-sm ${getStatusTextColor()}`}>
                 {getStatusText()} ({stats.cpk.toFixed(2)})
               </span>
            </div>
         </div>

         <div className="h-8 w-px bg-industrial-800"></div>

         {/* Success Index */}
         <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase text-industrial-500 font-bold tracking-widest">Success</span>
            <span className="text-industrial-success font-mono font-bold text-xl">{stats.successCount}</span>
         </div>

         {/* Defect Counter */}
         <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase text-industrial-500 font-bold tracking-widest">Defects</span>
            <span className="text-industrial-danger font-mono font-bold text-xl">{stats.defectCount}</span>
         </div>

         {/* Yield Rate */}
         <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase text-industrial-500 font-bold tracking-widest">Yield %</span>
            <span className="text-white font-mono font-bold text-xl">{stats.yieldRate.toFixed(1)}%</span>
         </div>
      </div>

      {/* 3. Actions */}
      <button 
        onClick={onLogout}
        className="p-3 rounded-lg text-industrial-500 hover:text-white hover:bg-industrial-800 transition-colors border border-transparent hover:border-industrial-700"
        title="Logout"
      >
        <LogOut className="w-5 h-5" />
      </button>
    </header>
  );
};

export default Header;
