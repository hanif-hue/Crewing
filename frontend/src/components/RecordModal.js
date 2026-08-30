import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

// Fields per module editing (excludes computed/action columns)
function fieldsFor(module) {
  return module.columns
    .filter((c) => !['actions'].includes(c.type))
    .map((c) => {
      if (c.type === 'crew') return { key: 'crew', label: 'Nama Crew', type: 'text' };
      if (c.type === 'status') return { key: 'status', label: 'Status', type: 'status' };
      if (c.type === 'wa') return { key: 'wa', label: c.label + ' (mis. 6281234567890)', type: 'text' };
      if (c.type === 'daterange') return { key: c.key, label: c.label, type: 'text', extra: 'leaveTo' };
      if (c.type === 'vessel') return { key: c.key, label: c.label, type: 'text', extra: 'rank' };
      return { key: c.key, label: c.label, type: 'text' };
    });
}

export default function RecordModal({ open, onClose, module, record, onSave }) {
  const [form, setForm] = useState({});
  const isEdit = Boolean(record);

  useEffect(() => {
    if (open) {
      setForm(record ? { ...record } : { status: 'Pending' });
    }
  }, [open, record]);

  const fields = fieldsFor(module);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = () => {
    if (!form.crew || !form.crew.trim()) return;
    onSave(form);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{isEdit ? 'Edit Record' : 'Tambah Record'} · {module.name}</DialogTitle>
          <DialogDescription>Isi data crew di bawah ini, lalu simpan.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 py-2 max-h-[60vh] overflow-y-auto pr-1">
          {fields.map((f) => (
            <div key={f.key} className="space-y-1.5">
              <Label htmlFor={f.key}>{f.label}</Label>
              {f.type === 'status' ? (
                <Select value={form.status || 'Pending'} onValueChange={(v) => set('status', v)}>
                  <SelectTrigger id={f.key} className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Process">Process</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <>
                  <Input id={f.key} value={form[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} className="h-11" placeholder={f.label} />
                  {f.extra === 'leaveTo' && (
                    <Input value={form.leaveTo || ''} onChange={(e) => set('leaveTo', e.target.value)} className="h-11 mt-2" placeholder="Contoh: to 04 Jul 2024" />
                  )}
                  {f.extra === 'rank' && (
                    <Input value={form.rank || ''} onChange={(e) => set('rank', e.target.value)} className="h-11 mt-2" placeholder="Rank / Jabatan (mis. AB)" />
                  )}
                </>
              )}
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={save} className="bg-blue-600 hover:bg-blue-700">{isEdit ? 'Simpan Perubahan' : 'Tambah'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
