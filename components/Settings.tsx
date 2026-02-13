
import React from 'react';
import { Settings as SettingsIcon, Bell, Database, Ruler, Users } from 'lucide-react';

const Settings: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-industrial-900 p-8 overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full">
        <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-industrial-500" />
          System Configuration
        </h2>

        <div className="space-y-6">
          
          {/* Gauge Section */}
          <div className="bg-industrial-800 rounded-2xl border border-industrial-700 p-6">
             <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Ruler className="w-5 h-5 text-industrial-accent" /> Gauge & Calibration
             </h3>
             <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-industrial-900 rounded-lg">
                   <div>
                      <div className="text-sm font-bold text-white">Input Source</div>
                      <div className="text-xs text-industrial-500">Select physical connection</div>
                   </div>
                   <select className="bg-industrial-800 text-white text-sm border border-industrial-600 rounded p-2 outline-none">
                      <option>Bluetooth Smart Gauge (BLE)</option>
                      <option>USB Serial Port (COM3)</option>
                      <option>Manual Entry Only</option>
                   </select>
                </div>
                <div className="flex justify-between items-center p-3 bg-industrial-900 rounded-lg">
                   <div>
                      <div className="text-sm font-bold text-white">Auto-Zero Offset</div>
                      <div className="text-xs text-industrial-500">Calibrate null point</div>
                   </div>
                   <button className="px-4 py-2 bg-industrial-700 hover:bg-industrial-600 text-white text-xs font-bold rounded">CALIBRATE ZERO</button>
                </div>
             </div>
          </div>

          {/* SPC Rules */}
          <div className="bg-industrial-800 rounded-2xl border border-industrial-700 p-6">
             <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Bell className="w-5 h-5 text-yellow-500" /> SPC Alarm Rules
             </h3>
             <div className="space-y-4">
                <label className="flex items-center justify-between p-3 bg-industrial-900 rounded-lg cursor-pointer">
                   <div>
                      <div className="text-sm font-bold text-white">Western Electric Rules</div>
                      <div className="text-xs text-industrial-500">Enable advanced run rules (7 points trend)</div>
                   </div>
                   <input type="checkbox" defaultChecked className="w-5 h-5 accent-industrial-accent" />
                </label>
                <label className="flex items-center justify-between p-3 bg-industrial-900 rounded-lg cursor-pointer">
                   <div>
                      <div className="text-sm font-bold text-white">Cpk Critical Alert</div>
                      <div className="text-xs text-industrial-500">Trigger red alert if Cpk &lt; 1.0</div>
                   </div>
                   <input type="checkbox" defaultChecked className="w-5 h-5 accent-industrial-accent" />
                </label>
             </div>
          </div>

          {/* Data Management */}
          <div className="bg-industrial-800 rounded-2xl border border-industrial-700 p-6">
             <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Database className="w-5 h-5 text-purple-500" /> Data Management
             </h3>
             <div className="grid grid-cols-2 gap-4">
                <button className="p-4 bg-industrial-900 border border-industrial-700 hover:border-industrial-500 rounded-lg text-left transition-colors">
                   <div className="text-sm font-bold text-white">Cloud Sync</div>
                   <div className="text-xs text-green-400 mt-1">● Connected</div>
                </button>
                <button className="p-4 bg-industrial-900 border border-industrial-700 hover:border-red-500 rounded-lg text-left transition-colors group">
                   <div className="text-sm font-bold text-white group-hover:text-red-400">Purge Local History</div>
                   <div className="text-xs text-industrial-500 mt-1">Free up device storage</div>
                </button>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Settings;
