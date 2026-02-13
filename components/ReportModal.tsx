
import React, { useState } from 'react';
import { Part, Measurement, SPCStats, Subgroup, User } from '../types';
import { X, FileText, Download, Printer, CalendarRange, Clock, TrendingUp } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPart: Part | null;
  stats: SPCStats;
  measurements: Measurement[];
  subgroups: Subgroup[];
  user: User;
}

const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose, currentPart, stats, measurements, subgroups, user }) => {
  const [reportType, setReportType] = useState<'SHIFT' | 'DAILY' | 'MONTHLY'>('SHIFT');
  const [includeRawData, setIncludeRawData] = useState(true);
  const [includePareto, setIncludePareto] = useState(true);

  if (!isOpen || !currentPart) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCSV = () => {
     const headers = "ID,Timestamp,Part,Value,Status,Defects(Visual),Reason\n";
     const rows = measurements.map(m => `${m.id},${new Date(m.timestamp).toISOString()},${currentPart.name},${m.value},${m.status},${m.defectCount},${m.defectReason || ''}`).join("\n");
     const csvContent = "data:text/csv;charset=utf-8," + headers + rows;
     const encodedUri = encodeURI(csvContent);
     const link = document.createElement("a");
     link.setAttribute("href", encodedUri);
     link.setAttribute("download", `${currentPart.name}_${reportType}_Report.csv`);
     document.body.appendChild(link);
     link.click();
     document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
      <div className="bg-industrial-900 border border-industrial-700 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        <div className="p-6 border-b border-industrial-800 flex justify-between items-center bg-industrial-950">
           <div>
             <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-industrial-accent" /> Advanced Report Generator
             </h2>
             <p className="text-sm text-industrial-500">Generate audit-ready documentation for {currentPart.name}</p>
           </div>
           <button onClick={onClose} className="text-industrial-500 hover:text-white"><X className="w-6 h-6" /></button>
        </div>

        <div className="flex flex-1 overflow-hidden">
            {/* Sidebar selection */}
            <div className="w-64 bg-industrial-950 border-r border-industrial-800 p-4 space-y-2">
                <button onClick={() => setReportType('SHIFT')} className={`w-full p-3 rounded-lg flex items-center gap-3 transition-colors ${reportType === 'SHIFT' ? 'bg-industrial-800 text-white border border-industrial-600' : 'text-industrial-500 hover:text-white hover:bg-industrial-800/50'}`}>
                    <Clock className="w-5 h-5" />
                    <div className="text-left">
                        <div className="text-sm font-bold">Shift Report</div>
                        <div className="text-[10px] opacity-70">Current 8-hour window</div>
                    </div>
                </button>
                <button onClick={() => setReportType('DAILY')} className={`w-full p-3 rounded-lg flex items-center gap-3 transition-colors ${reportType === 'DAILY' ? 'bg-industrial-800 text-white border border-industrial-600' : 'text-industrial-500 hover:text-white hover:bg-industrial-800/50'}`}>
                    <CalendarRange className="w-5 h-5" />
                    <div className="text-left">
                        <div className="text-sm font-bold">Daily Production</div>
                        <div className="text-[10px] opacity-70">Full day aggregation</div>
                    </div>
                </button>
                <button onClick={() => setReportType('MONTHLY')} className={`w-full p-3 rounded-lg flex items-center gap-3 transition-colors ${reportType === 'MONTHLY' ? 'bg-industrial-800 text-white border border-industrial-600' : 'text-industrial-500 hover:text-white hover:bg-industrial-800/50'}`}>
                    <TrendingUp className="w-5 h-5" />
                    <div className="text-left">
                        <div className="text-sm font-bold">Monthly Capability</div>
                        <div className="text-[10px] opacity-70">Long-term Cpk trends</div>
                    </div>
                </button>
            </div>

            <div className="flex-1 p-8 overflow-y-auto">
                <div className="bg-industrial-800 p-6 rounded-xl border border-industrial-700 mb-8">
                    <h3 className="font-bold text-white mb-4 uppercase text-xs tracking-wider flex items-center justify-between">
                        <span>Preview: {reportType} Report Summary</span>
                        <span className="text-industrial-500">{new Date().toLocaleDateString()}</span>
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-6 text-sm">
                        <div className="space-y-2">
                            <div className="flex justify-between border-b border-industrial-700 pb-2">
                                <span className="text-industrial-400">Total Samples</span>
                                <span className="text-white font-mono">{stats.totalSamples}</span>
                            </div>
                            <div className="flex justify-between border-b border-industrial-700 pb-2">
                                <span className="text-industrial-400">Defect Rate</span>
                                <span className="text-red-400 font-mono">{(100 - stats.yieldRate).toFixed(1)}%</span>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between border-b border-industrial-700 pb-2">
                                <span className="text-industrial-400">Cpk Index</span>
                                <span className="text-blue-400 font-mono">{stats.cpk.toFixed(3)}</span>
                            </div>
                             <div className="flex justify-between border-b border-industrial-700 pb-2">
                                <span className="text-industrial-400">Sigma</span>
                                <span className="text-white font-mono">{stats.sigma.toFixed(4)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-industrial-700">
                        <h4 className="text-xs font-bold text-industrial-400 uppercase mb-2">Sections Included</h4>
                        <div className="flex gap-2 flex-wrap">
                            <span className="px-2 py-1 bg-industrial-700 rounded text-xs text-white">Header & Meta</span>
                            <span className="px-2 py-1 bg-industrial-700 rounded text-xs text-white">X-Bar / R Charts</span>
                            {includeRawData && <span className="px-2 py-1 bg-industrial-700 rounded text-xs text-white">Raw Data Log</span>}
                            {includePareto && <span className="px-2 py-1 bg-industrial-700 rounded text-xs text-white">Pareto Analysis</span>}
                             {reportType === 'MONTHLY' && <span className="px-2 py-1 bg-industrial-700 rounded text-xs text-white">Trend Analysis</span>}
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <label className="flex items-center justify-between p-4 bg-industrial-800/50 rounded-lg cursor-pointer hover:bg-industrial-800 transition-colors border border-transparent hover:border-industrial-600">
                        <div className="flex flex-col">
                            <span className="font-bold text-white">Include Raw Data Table</span>
                            <span className="text-xs text-industrial-500">Appends a full list of all measurements</span>
                        </div>
                        <input type="checkbox" checked={includeRawData} onChange={e => setIncludeRawData(e.target.checked)} className="w-5 h-5 accent-industrial-accent" />
                    </label>

                    <label className="flex items-center justify-between p-4 bg-industrial-800/50 rounded-lg cursor-pointer hover:bg-industrial-800 transition-colors border border-transparent hover:border-industrial-600">
                        <div className="flex flex-col">
                            <span className="font-bold text-white">Include Pareto Analysis</span>
                            <span className="text-xs text-industrial-500">Adds defect breakdown chart</span>
                        </div>
                        <input type="checkbox" checked={includePareto} onChange={e => setIncludePareto(e.target.checked)} className="w-5 h-5 accent-industrial-accent" />
                    </label>
                </div>
            </div>
        </div>

        <div className="p-6 border-t border-industrial-800 bg-industrial-950 flex gap-4">
           <button onClick={handleCSV} className="flex-1 py-3 bg-industrial-800 text-industrial-400 font-bold rounded-lg hover:bg-industrial-700 hover:text-white transition-colors flex items-center justify-center gap-2">
              <Download className="w-4 h-4" /> Export CSV
           </button>
           <button onClick={handlePrint} className="flex-1 py-3 bg-industrial-accent text-white font-bold rounded-lg hover:bg-blue-600 transition-colors shadow-lg flex items-center justify-center gap-2">
              <Printer className="w-4 h-4" /> Print PDF
           </button>
        </div>
      </div>
    </div>
  );
};

export default ReportModal;
