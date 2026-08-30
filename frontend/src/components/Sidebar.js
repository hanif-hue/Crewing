import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutGrid, ChevronDown, Ship, BookOpen, LogOut } from 'lucide-react';
import { MODULES, WORKSPACE } from '../mock';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-[272px] shrink-0 h-screen sticky top-0 flex flex-col text-slate-200 sidebar-scroll overflow-y-auto"
           style={{ background: 'linear-gradient(180deg, #0b1220 0%, #0e1830 100%)' }}>
      {/* Brand */}
      <div className="px-6 pt-6 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #2563eb, #38bdf8)' }}>
            <Ship size={24} className="text-white" />
          </div>
          <div>
            <div className="font-display font-bold leading-tight text-white">MARITIME<br />OPS</div>
            <div className="text-[10px] tracking-[0.28em] text-blue-200/50 mt-1">CREW CONTROL</div>
          </div>
        </div>
      </div>

      <nav className="px-4 flex-1">
        <div className="text-[11px] font-semibold tracking-[0.18em] text-slate-500 px-2 mt-2 mb-2">WORKSPACE</div>
        <NavLink to="/app/overview" className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5'}`
        }>
          <LayoutGrid size={18} /> Overview
        </NavLink>

        <div className="text-[11px] font-semibold tracking-[0.18em] text-slate-500 px-2 mt-6 mb-2">MODULES</div>
        <div className="space-y-1">
          {MODULES.map((m) => (
            <NavLink key={m.id} to={`/app/module/${m.id}`} className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${isActive ? 'bg-white/10' : 'hover:bg-white/5'}`
            }>
              {({ isActive }) => (
                <>
                  <span className="w-9 h-9 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0" style={{ background: m.accent }}>
                    {m.code}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold text-white truncate">{m.name}</span>
                    <span className="block text-[12px] text-slate-400 truncate">{m.subtitle}</span>
                  </span>
                  <ChevronDown size={16} className={`text-slate-500 transition-transform ${isActive ? 'rotate-180 text-slate-300' : ''}`} />
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="text-[11px] font-semibold tracking-[0.18em] text-slate-500 px-2 mt-6 mb-2">GUIDE</div>
        <NavLink to="/app/guide" className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5'}`
        }>
          <BookOpen size={18} /> Panduan Penggunaan
        </NavLink>
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-white/5">
        <div className="flex items-center gap-2 px-2 mb-3">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <div>
            <div className="text-[13px] text-slate-200">Google Sheets sync</div>
            <div className="text-[11px] text-slate-500">{WORKSPACE.workspaceLabel}</div>
          </div>
        </div>
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/5">
          <span className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">{user?.initials || 'MS'}</span>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] text-slate-100 truncate">{user?.name || 'Operator'}</div>
            <div className="text-[11px] text-slate-500 truncate">{user?.email || 'demo@maritime.ops'}</div>
          </div>
          <button onClick={handleLogout} title="Keluar" className="text-slate-400 hover:text-white transition-colors">
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </aside>
  );
}
