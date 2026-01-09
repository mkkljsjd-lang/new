
import React from 'react';
import { LuminaFile } from '../types';
import { LayoutDashboard, Database, FileText, File as FileIcon, Activity, ArrowLeft } from 'lucide-react';

interface AdminPageProps {
  files: LuminaFile[];
  onBack: () => void;
}

const AdminPage: React.FC<AdminPageProps> = ({ files, onBack }) => {
  const stats = {
    total: files.length,
    notes: files.filter(f => f.type === 'note').length,
    pdfs: files.filter(f => f.type === 'pdf').length,
    totalSize: files.reduce((acc, f) => acc + (f.type === 'pdf' ? (f as any).size || 0 : 0), 0)
  };

  return (
    <div className="h-full bg-slate-50 overflow-y-auto">
      <header className="bg-white border-b border-slate-200 px-8 py-6 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-all mr-2"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="p-2 bg-indigo-600 rounded-lg">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900">Admin Dashboard</h1>
              <p className="text-sm text-slate-500">Overview of your Ravi Ai Digital installation</p>
            </div>
          </div>
        </div>
      </header>

      <main className="p-8 max-w-7xl mx-auto space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 p-6 rounded-3xl text-white shadow-xl shadow-indigo-200">
            <div className="flex justify-between items-start mb-4">
              <Database className="w-8 h-8 opacity-80" />
              <span className="text-xs font-bold px-2 py-1 bg-white/20 rounded-full">DB Healthy</span>
            </div>
            <div className="text-4xl font-black mb-1">{stats.total}</div>
            <div className="text-sm font-medium opacity-80">Total Local Files</div>
          </div>

          <div className="bg-gradient-to-br from-amber-400 to-amber-600 p-6 rounded-3xl text-white shadow-xl shadow-amber-200">
            <div className="flex justify-between items-start mb-4">
              <FileText className="w-8 h-8 opacity-80" />
            </div>
            <div className="text-4xl font-black mb-1">{stats.notes}</div>
            <div className="text-sm font-medium opacity-80">Digital Notes</div>
          </div>

          <div className="bg-gradient-to-br from-red-500 to-red-700 p-6 rounded-3xl text-white shadow-xl shadow-red-200">
            <div className="flex justify-between items-start mb-4">
              <FileIcon className="w-8 h-8 opacity-80" />
            </div>
            <div className="text-4xl font-black mb-1">{stats.pdfs}</div>
            <div className="text-sm font-medium opacity-80">PDF Documents</div>
          </div>

          <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 p-6 rounded-3xl text-white shadow-xl shadow-emerald-200">
            <div className="flex justify-between items-start mb-4">
              <Activity className="w-8 h-8 opacity-80" />
            </div>
            <div className="text-4xl font-black mb-1">{(stats.totalSize / 1024 / 1024).toFixed(1)}</div>
            <div className="text-sm font-medium opacity-80">MB Total PDF Storage</div>
          </div>
        </div>

        {/* Details Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-800">Recent Documents</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {files.slice(0, 5).map(file => (
                <div key={file.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${file.type === 'note' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'}`}>
                      {file.type === 'note' ? <FileText className="w-5 h-5" /> : <FileIcon className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 text-sm line-clamp-1">{file.name}</p>
                      <p className="text-xs text-slate-500">{new Date(file.updatedAt).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-slate-400">ID: {file.id}</div>
                </div>
              ))}
              {files.length === 0 && (
                <div className="p-8 text-center text-slate-400 italic">No activity recorded.</div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-indigo-900 rounded-3xl p-8 text-white">
              <h3 className="text-xl font-bold mb-4">System Alerts</h3>
              <div className="space-y-4">
                <div className="flex gap-3 bg-white/10 p-3 rounded-xl border border-white/10">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <div>
                    <p className="text-xs font-bold">API STATUS: ONLINE</p>
                    <p className="text-[10px] opacity-70">Gemini operational.</p>
                  </div>
                </div>
                <div className="flex gap-3 bg-white/10 p-3 rounded-xl border border-white/10">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <div>
                    <p className="text-xs font-bold">STORAGE: LOCAL</p>
                    <p className="text-[10px] opacity-70">IndexedDB active.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminPage;
