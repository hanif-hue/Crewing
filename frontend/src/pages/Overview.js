import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Files, Clock, Loader, CircleCheck, ArrowRight, Ship } from 'lucide-react';
import { MODULES, WORKSPACE } from '../mock';
import { useRecords } from '../context/RecordsContext';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ icon: Icon, label, value, tint }) => (
  <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-[0_8px_24px_-12px_rgba(15,23,42,0.18)] transition-shadow">
    <div className="flex items-start justify-between">
      <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: tint.bg, color: tint.fg }}>
        <Icon size={20} />
      </div>
    </div>
    <div className="mt-4 text-sm text-slate-500">{label}</div>
    <div className="font-display text-3xl font-extrabold text-slate-900 mt-1">{value}</div>
  </div>
);

export default function Overview() {
  const { stats, getRecords } = useRecords();
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="animate-fade-up">
      <div className="text-[12px] font-semibold tracking-[0.2em] text-slate-400">WORKSPACE</div>
      <div className="flex items-start justify-between flex-wrap gap-4 mt-1">
        <div>
          <h1 className="font-display text-4xl font-extrabold text-slate-900">Overview</h1>
          <p className="text-slate-500 mt-2 max-w-xl">Selamat datang{user ? `, ${user.name}` : ''}. Ringkasan seluruh aktivitas crew Anda dalam satu tampilan.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-sm font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Demo mode
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-8">
        <StatCard icon={Files} label="All records" value={stats.total} tint={{ bg: '#eef2ff', fg: '#4f46e5' }} />
        <StatCard icon={Clock} label="Pending" value={stats.pending} tint={{ bg: '#fef3c7', fg: '#d97706' }} />
        <StatCard icon={Loader} label="In process" value={stats.process} tint={{ bg: '#dbeafe', fg: '#2563eb' }} />
        <StatCard icon={CircleCheck} label="Completed" value={stats.completed} tint={{ bg: '#dcfce7', fg: '#16a34a' }} />
      </div>

      <h2 className="font-display text-xl font-bold text-slate-900 mt-10">Modules</h2>
      <p className="text-slate-500 text-sm mt-1">Pilih modul untuk mengelola record dan follow-up crew.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-5">
        {MODULES.map((m) => {
          const count = getRecords(m.id).length;
          return (
            <button key={m.id} onClick={() => navigate(`/app/module/${m.id}`)}
              className="group text-left bg-white rounded-2xl border border-slate-100 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-[0_10px_30px_-14px_rgba(15,23,42,0.25)] hover:-translate-y-0.5 transition-all">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl flex items-center justify-center text-sm font-bold text-white" style={{ background: m.accent }}>{m.code}</span>
                <div>
                  <div className="font-semibold text-slate-900">{m.name}</div>
                  <div className="text-[13px] text-slate-500">{m.subtitle}</div>
                </div>
              </div>
              <div className="flex items-center justify-between mt-5">
                <span className="text-sm text-slate-500">{count} record{count !== 1 ? 's' : ''}</span>
                <span className="flex items-center gap-1 text-sm font-medium text-blue-600 group-hover:gap-2 transition-all">Buka <ArrowRight size={16} /></span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
