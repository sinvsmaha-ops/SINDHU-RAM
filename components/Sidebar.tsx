
import React from 'react';
import { AppView, UserRole } from '../types';
import { LayoutGrid, Database, FileText, Settings, ShieldAlert, TableProperties, HelpCircle } from 'lucide-react';

interface SidebarProps {
  view: AppView;
  setView: (view: AppView) => void;
  role: UserRole;
  onStartTutorial: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ view, setView, role, onStartTutorial }) => {
  
  const NavItem = ({ target, icon: Icon, label, id }: { target: AppView, icon: any, label: string, id?: string }) => (
    <button
      id={id}
      onClick={() => setView(target)}
      className={`w-full p-4 flex flex-col items-center gap-2 transition-all duration-200 border-l-4 ${
        view === target 
          ? 'bg-industrial-800 border-industrial-accent text-white shadow-[inset_0_0_20px_rgba(0,0,0,0.2)]' 
          : 'border-transparent text-industrial-500 hover:text-white hover:bg-industrial-800/50'
      }`}
    >
      <Icon className={`w-6 h-6 ${view === target ? 'text-industrial-accent' : 'text-currentColor'}`} />
      <span className="text-[10px] font-bold uppercase tracking-widest text-center">{label}</span>
    </button>
  );

  return (
    <aside id="sidebar-nav" className="w-24 bg-industrial-950 border-r border-industrial-800 flex flex-col shrink-0 z-20">
      
      <div className="flex-1 flex flex-col py-4 gap-2">
        <NavItem id="nav-monitor" target={AppView.DASHBOARD} icon={LayoutGrid} label="Monitor" />
        <NavItem id="nav-library" target={AppView.LIBRARY} icon={Database} label="Library" />
        <NavItem id="nav-reports" target={AppView.REPORTS} icon={FileText} label="Reports" />
        
        {role === 'ADMIN' && (
          <>
            <div className="h-px bg-industrial-800 w-1/2 mx-auto my-2"></div>
            <NavItem target={AppView.ADMIN_DB} icon={TableProperties} label="Master Log" />
            <NavItem target={AppView.SETTINGS} icon={Settings} label="Config" />
          </>
        )}
      </div>

      <div className="p-4 flex flex-col items-center gap-4">
        <button 
          onClick={onStartTutorial}
          className="w-10 h-10 rounded-full bg-industrial-900 border border-industrial-700 text-industrial-400 hover:text-white hover:border-industrial-500 flex items-center justify-center transition-all shadow-lg group"
          title="Start Tutorial"
        >
           <HelpCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
        </button>

        <div className="text-center">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-industrial-900 border border-industrial-800 text-industrial-600">
             <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="mt-2 text-[10px] text-industrial-600">v1.1.0 Pro</div>
        </div>
      </div>

    </aside>
  );
};

export default Sidebar;
