
import React, { useState } from 'react';
import { Measurement, Part } from '../types';
import { Search, Filter, AlertTriangle, CheckCircle, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';

interface AdminDatabaseProps {
  allMeasurements: Measurement[];
  parts: Part[];
}

const ITEMS_PER_PAGE = 50;

const AdminDatabase: React.FC<AdminDatabaseProps> = ({ allMeasurements, parts }) => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'FAIL' | 'PASS'>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  // Filter Data
  const filtered = allMeasurements
    .filter(m => filterType === 'ALL' || (filterType === 'PASS' && m.status === 'PASS') || (filterType === 'FAIL' && m.status !== 'PASS'))
    .filter(m => 
       m.id.toLowerCase().includes(search.toLowerCase()) || 
       (m.partName || '').toLowerCase().includes(search.toLowerCase()) ||
       (m.defectReason || '').toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => b.timestamp - a.timestamp);

  // Pagination Logic
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedData = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
        setCurrentPage(newPage);
    }
  };

  return (
    <div className="flex flex-col h-full bg-industrial-900 p-6 overflow-hidden">
       <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Master Data Log</h2>
            <p className="text-industrial-500 text-sm">Full traceability of all production records across all parts.</p>
          </div>
          
          <div className="flex gap-4">
             <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-industrial-500" />
                <input 
                  type="text" 
                  value={search} 
                  onChange={e => { setSearch(e.target.value); setCurrentPage(1); }} 
                  placeholder="Search ID, SKU..." 
                  className="bg-industrial-800 border border-industrial-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:border-industrial-accent outline-none w-64"
                />
             </div>
             <div className="bg-industrial-800 border border-industrial-700 rounded-lg flex p-1">
                <button 
                  onClick={() => { setFilterType('ALL'); setCurrentPage(1); }} 
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${filterType === 'ALL' ? 'bg-industrial-600 text-white' : 'text-industrial-400 hover:text-white'}`}
                >
                  ALL
                </button>
                <button 
                  onClick={() => { setFilterType('FAIL'); setCurrentPage(1); }} 
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${filterType === 'FAIL' ? 'bg-industrial-600 text-white' : 'text-industrial-400 hover:text-white'}`}
                >
                  FAILURES
                </button>
             </div>
          </div>
       </div>

       <div className="flex-1 bg-industrial-800 rounded-xl border border-industrial-700 shadow-xl overflow-hidden flex flex-col">
          <div className="grid grid-cols-7 bg-industrial-950 p-4 border-b border-industrial-700 text-xs font-bold text-industrial-400 uppercase tracking-wider">
             <div className="col-span-1">Timestamp</div>
             <div className="col-span-1">Measurement ID</div>
             <div className="col-span-1">Product SKU</div>
             <div className="col-span-1 text-right">Value</div>
             <div className="col-span-1 text-center">Defects (Visual)</div>
             <div className="col-span-1">Status</div>
             <div className="col-span-1">Reason Code</div>
          </div>

          <div className="flex-1 overflow-y-auto">
             {paginatedData.length === 0 ? (
                <div className="p-8 text-center text-industrial-500">No records found matching query.</div>
             ) : (
                paginatedData.map(m => (
                   <div key={m.id} className="grid grid-cols-7 p-4 border-b border-industrial-700/50 text-sm hover:bg-industrial-700/50 transition-colors items-center">
                      <div className="col-span-1 text-industrial-300 font-mono text-xs">
                        {new Date(m.timestamp).toLocaleString()}
                      </div>
                      <div className="col-span-1 text-industrial-500 font-mono text-xs">{m.id.substring(0, 8)}...</div>
                      <div className="col-span-1 text-white font-bold">{m.partName || 'Unknown'}</div>
                      <div className="col-span-1 text-right font-mono pr-4 text-white">{m.value.toFixed(3)}</div>
                      <div className="col-span-1 text-center font-mono text-industrial-400">{m.defectCount}</div>
                      <div className="col-span-1">
                         <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold border ${
                            m.status === 'PASS' 
                             ? 'bg-green-900/20 text-green-400 border-green-900/50' 
                             : 'bg-red-900/20 text-red-400 border-red-900/50'
                         }`}>
                            {m.status === 'PASS' ? <CheckCircle className="w-3 h-3"/> : <XCircle className="w-3 h-3"/>}
                            {m.status}
                         </span>
                      </div>
                      <div className="col-span-1 text-industrial-400 text-xs truncate" title={m.defectReason}>
                         {m.defectReason || '-'}
                      </div>
                   </div>
                ))
             )}
          </div>
          
          {/* Pagination Controls */}
          <div className="p-3 bg-industrial-950 border-t border-industrial-700 flex items-center justify-between">
             <div className="text-xs text-industrial-500">
                Showing {startIndex + 1}-{Math.min(startIndex + ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
             </div>
             
             <div className="flex items-center gap-2">
                 <button 
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-1 rounded bg-industrial-800 text-industrial-400 disabled:opacity-30 hover:text-white"
                 >
                    <ChevronLeft className="w-4 h-4" />
                 </button>
                 <span className="text-sm font-mono text-white px-2">Page {currentPage} of {Math.max(1, totalPages)}</span>
                 <button 
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="p-1 rounded bg-industrial-800 text-industrial-400 disabled:opacity-30 hover:text-white"
                 >
                    <ChevronRight className="w-4 h-4" />
                 </button>
             </div>
          </div>
       </div>
    </div>
  );
};

export default AdminDatabase;
