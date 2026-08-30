import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Files, Clock, Loader, CircleCheck, FileCode2, Plus, Search, MessageCircle, Pencil, Trash2, Ship } from 'lucide-react';
import { getModule, STATUS_META, crewInitials } from '../mock';
import { useRecords } from '../context/RecordsContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import RecordModal from '../components/RecordModal';
import { useToast } from '../hooks/use-toast';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '../components/ui/alert-dialog';

const MiniStat = ({ icon: Icon, label, value, tint }) => (
  <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: tint.bg, color: tint.fg }}><Icon size={18} /></div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
    <div className="font-display text-3xl font-extrabold text-slate-900 mt-3">{value}</div>
  </div>
);

function StatusBadge({ status }) {
  const s = STATUS_META[status] || STATUS_META.Pending;
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[13px] font-medium" style={{ background: s.bg, color: s.text }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} /> {s.label}
    </span>
  );
}

export default function ModuleView() {
  const { moduleId } = useParams();
  const module = getModule(moduleId);
  const { getRecords, stats, addRecord, updateRecord, deleteRecord } = useRecords();
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const records = getRecords(moduleId);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      const q = query.toLowerCase();
      const matchQuery = !q || (r.crew && r.crew.toLowerCase().includes(q)) || (r.notes && r.notes.toLowerCase().includes(q));
      return matchStatus && matchQuery;
    });
  }, [records, query, statusFilter]);

  const openWA = (r) => {
    const msg = module.waTemplate(r);
    const num = (r.wa || '').replace(/\D/g, '');
    if (!num) { toast({ title: 'Nomor WA kosong', description: 'Record ini belum punya nomor WA.', variant: 'destructive' }); return; }
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleSave = async (form) => {
    try {
      if (editing) {
        await updateRecord(moduleId, editing.id, form);
        toast({ title: 'Record diperbarui', description: `${form.crew} berhasil disimpan.` });
      } else {
        await addRecord(moduleId, form);
        toast({ title: 'Record ditambahkan', description: `${form.crew} masuk ke ${module.name}.` });
      }
    } catch (e) {
      toast({ title: 'Gagal menyimpan', description: 'Coba lagi beberapa saat.', variant: 'destructive' });
    }
    setEditing(null);
  };

  const confirmDelete = async () => {
    try {
      await deleteRecord(moduleId, deleteId);
      toast({ title: 'Record dihapus' });
    } catch (e) {
      toast({ title: 'Gagal menghapus', description: 'Coba lagi beberapa saat.', variant: 'destructive' });
    }
    setDeleteId(null);
  };

  const renderCell = (col, r) => {
    switch (col.type) {
      case 'crew':
        return (
          <div className="flex items-center gap-3 min-w-[180px]">
            <span className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0" style={{ background: module.accent }}>{crewInitials(r.crew)}</span>
            <div>
              <div className="font-semibold text-slate-900">{r.crew}</div>
              <div className="text-[12px] text-slate-400">Updated today</div>
            </div>
          </div>
        );
      case 'status': return <StatusBadge status={r.status} />;
      case 'wa': return <span className="text-slate-600 tabular-nums">{r.wa}</span>;
      case 'daterange':
        return (<div><div className="font-medium text-slate-800">{r.leave}</div><div className="text-[12px] text-slate-400">{r.leaveTo}</div></div>);
      case 'vessel':
        return (<div><div className="font-medium text-slate-800">{r.vessel}</div><div className="text-[12px] text-slate-400">{r.rank}</div></div>);
      case 'ship':
        return (
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 whitespace-nowrap">
            <Ship size={15} className="text-slate-400" /> {r.ship || '—'}
          </span>
        );
      case 'actions':
        return (
          <div className="flex items-center gap-2">
            <button onClick={() => openWA(r)} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors">
              <MessageCircle size={15} /> WA
            </button>
            <button onClick={() => { setEditing(r); setModalOpen(true); }} className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"><Pencil size={16} /></button>
            <button onClick={() => setDeleteId(r.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 size={16} /></button>
          </div>
        );
      default: return <span className="text-slate-600">{r[col.key]}</span>;
    }
  };

  return (
    <div className="animate-fade-up">
      <div className="text-[12px] font-semibold tracking-[0.2em] text-slate-400">OPERATIONS / {module.name.toUpperCase()}</div>
      <div className="flex items-start justify-between flex-wrap gap-4 mt-1">
        <div>
          <h1 className="font-display text-4xl font-extrabold text-slate-900">{module.name}</h1>
          <p className="text-slate-500 mt-2 max-w-2xl">{module.description}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-11 gap-2 border-slate-200" onClick={() => toast({ title: 'Import CSV', description: 'Fitur import akan aktif pada tahap backend.' })}>
            <FileCode2 size={17} /> Import CSV
          </Button>
          <Button className="h-11 gap-2 bg-blue-600 hover:bg-blue-700" onClick={() => { setEditing(null); setModalOpen(true); }}>
            <Plus size={18} /> Add record
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-8">
        <MiniStat icon={Files} label="All records" value={stats.total} tint={{ bg: '#eef2ff', fg: '#4f46e5' }} />
        <MiniStat icon={Clock} label="Pending" value={stats.pending} tint={{ bg: '#fef3c7', fg: '#d97706' }} />
        <MiniStat icon={Loader} label="In process" value={stats.process} tint={{ bg: '#dbeafe', fg: '#2563eb' }} />
        <MiniStat icon={CircleCheck} label="Completed" value={stats.completed} tint={{ bg: '#dcfce7', fg: '#16a34a' }} />
      </div>

      <div className="flex items-end justify-between flex-wrap gap-4 mt-10">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">{module.name} records</h2>
          <p className="text-slate-500 text-sm mt-1">{filtered.length} record{filtered.length !== 1 ? 's' : ''} in this module</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search crew or notes..." className="pl-10 h-11 w-[260px] bg-white" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-11 w-[160px] bg-white"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Process">Process</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-5 bg-white rounded-2xl border border-slate-100 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px]">
            <thead>
              <tr className="border-b border-slate-100">
                {module.columns.map((c) => (
                  <th key={c.key} className="text-left text-[12px] font-semibold tracking-wider text-slate-400 px-4 py-4 whitespace-nowrap">{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60 transition-colors">
                  {module.columns.map((c) => (
                    <td key={c.key} className="px-4 py-4 text-[14px] whitespace-nowrap align-middle">{renderCell(c, r)}</td>
                  ))}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={module.columns.length} className="px-4 py-16 text-center text-slate-400">Belum ada record. Klik “Add record” untuk menambah.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <RecordModal open={modalOpen} onClose={() => setModalOpen(false)} module={module} record={editing} onSave={handleSave} />

      <AlertDialog open={Boolean(deleteId)} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus record ini?</AlertDialogTitle>
            <AlertDialogDescription>Tindakan ini tidak dapat dibatalkan. Record akan dihapus dari modul {module.name}.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
