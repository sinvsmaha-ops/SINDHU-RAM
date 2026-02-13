
import React, { useState } from 'react';
import { Part, UserRole } from '../types';
import { Plus, Trash2, CheckCircle, Lock } from 'lucide-react';

interface PartLibraryProps {
  parts: Part[];
  setParts: (parts: Part[]) => void;
  currentPartId: string | null;
  setCurrentPartId: (id: string) => void;
  role: UserRole;
}

const PartLibrary: React.FC<PartLibraryProps> = ({ parts, setParts, currentPartId, setCurrentPartId, role }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newPart, setNewPart] = useState<Omit<Part, 'id'>>({
    name: '',
    nominal: 10.0,
    usl: 10.1,
    lsl: 9.9,
    targetMean: 10.0,
    subgroupSize: 5,
    unit: 'mm',
    alertThreshold: 1.33,
    masteringHigh: 10.1,
    masteringLow: 9.9
  });

  const handleAddPart = () => {
    if (!newPart.name) return;
    const part: Part = {
      ...newPart,
      id: crypto.randomUUID()
    };
    setParts([...parts, part]);
    setIsAdding(false);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (role !== 'ADMIN') return;
    setParts(parts.filter(p => p.id !== id));
    if (currentPartId === id) setCurrentPartId('');
  };

  return (
    <div className="flex-1 p-8 bg-industrial-900 overflow-y-auto w-full">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8 border-b border-industrial-800 pb-6">
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Part Library</h2>
            <p className="text-industrial-500 mt-1">Select a project to begin inspection or manage specifications.</p>
          </div>
          
          {role === 'ADMIN' ? (
            <button 
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center gap-2 bg-industrial-accent hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg transition-colors shadow-lg font-medium"
            >
              <Plus className="w-5 h-5" />
              Add New SKU
            </button>
          ) : (
             <div className="flex items-center gap-2 px-4 py-2 bg-industrial-800 rounded-lg border border-industrial-700 text-industrial-500">
               <Lock className="w-4 h-4" />
               <span className="text-sm font-medium">Read-Only Access</span>
             </div>
          )}
        </div>

        {isAdding && role === 'ADMIN' && (
          <div className="bg-industrial-800 p-8 rounded-2xl border border-industrial-700 mb-8 animate-fade-in shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <span className="w-1 h-6 bg-industrial-accent rounded-full"></span>
              New Part Configuration
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-industrial-400 uppercase mb-2">Part Name / SKU</label>
                  <input 
                    type="text" 
                    value={newPart.name}
                    onChange={e => setNewPart({...newPart, name: e.target.value})}
                    className="w-full bg-industrial-900 border border-industrial-600 rounded-lg p-3 text-white focus:border-industrial-accent outline-none"
                    placeholder="e.g. Brake-Disc-V6"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-industrial-400 uppercase mb-2">Unit</label>
                    <select 
                      value={newPart.unit}
                      onChange={e => setNewPart({...newPart, unit: e.target.value})}
                      className="w-full bg-industrial-900 border border-industrial-600 rounded-lg p-3 text-white focus:border-industrial-accent outline-none"
                    >
                      <option value="mm">Millimeters (mm)</option>
                      <option value="in">Inches (in)</option>
                      <option value="psi">Pressure (PSI)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-industrial-400 uppercase mb-2">Subgroup Size</label>
                    <input 
                      type="number" 
                      value={newPart.subgroupSize}
                      onChange={e => setNewPart({...newPart, subgroupSize: parseInt(e.target.value)})}
                      className="w-full bg-industrial-900 border border-industrial-600 rounded-lg p-3 text-white focus:border-industrial-accent outline-none"
                    />
                  </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-blue-400 uppercase mb-2">Target Mean (Center Line)</label>
                    <input 
                      type="number" 
                      step="0.001"
                      value={newPart.targetMean}
                      onChange={e => setNewPart({...newPart, targetMean: parseFloat(e.target.value)})}
                      className="w-full bg-industrial-900 border border-blue-900/50 rounded-lg p-3 text-white focus:border-blue-500 outline-none"
                      placeholder="Optional override for Center Line"
                    />
                    <p className="text-[10px] text-industrial-500 mt-1">If set, this fixes the X-Bar Center Line.</p>
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-industrial-400 uppercase mb-2 text-center text-red-400">LSL</label>
                    <input 
                      type="number" 
                      step="0.001"
                      value={newPart.lsl}
                      onChange={e => setNewPart({...newPart, lsl: parseFloat(e.target.value)})}
                      className="w-full bg-industrial-900 border border-red-900/50 rounded-lg p-3 text-white text-center focus:border-red-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-industrial-400 uppercase mb-2 text-center text-green-400">Nominal</label>
                    <input 
                      type="number" 
                      step="0.001"
                      value={newPart.nominal}
                      onChange={e => setNewPart({...newPart, nominal: parseFloat(e.target.value)})}
                      className="w-full bg-industrial-900 border border-green-900/50 rounded-lg p-3 text-white text-center focus:border-green-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-industrial-400 uppercase mb-2 text-center text-red-400">USL</label>
                    <input 
                      type="number" 
                      step="0.001"
                      value={newPart.usl}
                      onChange={e => setNewPart({...newPart, usl: parseFloat(e.target.value)})}
                      className="w-full bg-industrial-900 border border-red-900/50 rounded-lg p-3 text-white text-center focus:border-red-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-industrial-700">
                    <div>
                        <label className="block text-xs font-bold text-industrial-500 uppercase mb-2">Master Low</label>
                        <input type="number" step="0.001" value={newPart.masteringLow} onChange={e => setNewPart({...newPart, masteringLow: parseFloat(e.target.value)})} className="w-full bg-industrial-900 border border-industrial-700 rounded-lg p-2 text-sm text-white focus:border-industrial-accent outline-none" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-industrial-500 uppercase mb-2">Master High</label>
                        <input type="number" step="0.001" value={newPart.masteringHigh} onChange={e => setNewPart({...newPart, masteringHigh: parseFloat(e.target.value)})} className="w-full bg-industrial-900 border border-industrial-700 rounded-lg p-2 text-sm text-white focus:border-industrial-accent outline-none" />
                    </div>
                </div>
                
                <div>
                    <label className="block text-xs font-bold text-yellow-500 uppercase mb-2">Cpk Alert Threshold</label>
                    <input type="number" step="0.01" value={newPart.alertThreshold} onChange={e => setNewPart({...newPart, alertThreshold: parseFloat(e.target.value)})} className="w-full bg-industrial-900 border border-yellow-900/50 rounded-lg p-3 text-white focus:border-yellow-500 outline-none" placeholder="e.g. 1.33" />
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-8 gap-4">
              <button 
                onClick={() => setIsAdding(false)}
                className="px-6 py-3 text-industrial-400 hover:text-white transition-colors font-medium"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddPart}
                className="px-8 py-3 bg-industrial-success text-white font-bold rounded-lg hover:bg-green-600 transition-colors shadow-lg"
              >
                Save Part Specs
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-4">
          {parts.map((part, index) => (
            <div 
              key={part.id}
              id={`part-card-${index}`} // Added ID for tutorial
              onClick={() => setCurrentPartId(part.id)}
              className={`p-6 rounded-2xl border cursor-pointer transition-all group relative overflow-hidden ${
                currentPartId === part.id 
                  ? 'bg-industrial-800 border-industrial-accent shadow-[0_0_20px_rgba(59,130,246,0.2)]' 
                  : 'bg-industrial-800 border-industrial-700 hover:border-industrial-500 hover:shadow-lg'
              }`}
            >
              {currentPartId === part.id && (
                <div className="absolute top-0 right-0 p-4 bg-gradient-to-bl from-industrial-accent/20 to-transparent">
                  <CheckCircle className="w-6 h-6 text-industrial-accent" />
                </div>
              )}

              <div className="flex justify-between items-center relative z-10">
                <div className="flex items-center gap-6">
                  <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold font-mono border ${
                    currentPartId === part.id ? 'bg-industrial-accent text-white border-transparent' : 'bg-industrial-900 text-industrial-600 border-industrial-700'
                  }`}>
                    {part.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-xl mb-2">{part.name}</h3>
                    <div className="flex gap-4 text-sm font-mono">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-industrial-500 uppercase">LSL</span>
                        <span className="text-industrial-danger">{part.lsl}</span>
                      </div>
                      <div className="w-px bg-industrial-700"></div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-industrial-500 uppercase">Target</span>
                        <span className="text-industrial-success">{part.nominal}</span>
                      </div>
                       <div className="w-px bg-industrial-700"></div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-industrial-500 uppercase">Mean Target</span>
                        <span className="text-blue-400">{part.targetMean || 'Auto'}</span>
                      </div>
                      <div className="w-px bg-industrial-700"></div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-industrial-500 uppercase">USL</span>
                        <span className="text-industrial-danger">{part.usl}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {role === 'ADMIN' && (
                  <button 
                    onClick={(e) => handleDelete(part.id, e)}
                    className="p-3 text-industrial-600 hover:text-red-400 hover:bg-industrial-900 rounded-xl transition-colors opacity-0 group-hover:opacity-100"
                    title="Delete Part"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PartLibrary;
