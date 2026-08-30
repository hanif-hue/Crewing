import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, UserPlus, Search, Filter, FileCode2, LogIn, ArrowRight, ShieldCheck } from 'lucide-react';

const steps = [
  { icon: LogIn, title: '1. Masuk / Daftar', desc: 'Login menggunakan email & password. Belum punya akun? Daftar dulu lewat tombol “Daftar sekarang” di halaman login.' },
  { icon: Search, title: '2. Pilih Modul', desc: 'Dari sidebar kiri, pilih modul yang ingin dikelola: BPJS TK, BPJS KES, Follow Up Crew, Crew Leave, atau Crew PPE.' },
  { icon: UserPlus, title: '3. Tambah Record', desc: 'Klik tombol “Add record” di kanan atas, isi data crew (nama, nomor WA, catatan, status), lalu simpan.' },
  { icon: Filter, title: '4. Cari & Filter', desc: 'Gunakan kolom pencarian untuk menemukan crew/catatan, dan filter status (Pending / Process / Completed).' },
  { icon: MessageCircle, title: '5. Follow-up via WhatsApp', desc: 'Klik tombol “WA” pada baris crew. WhatsApp/WA Web akan terbuka otomatis ke nomor crew dengan pesan template siap kirim.' },
  { icon: FileCode2, title: '6. Edit / Hapus', desc: 'Gunakan ikon pensil untuk mengedit dan ikon tempat sampah untuk menghapus record kapan saja.' },
];

export default function Guide() {
  const navigate = useNavigate();
  return (
    <div className="animate-fade-up max-w-4xl">
      <div className="text-[12px] font-semibold tracking-[0.2em] text-slate-400">GUIDE</div>
      <h1 className="font-display text-4xl font-extrabold text-slate-900 mt-1">Panduan Penggunaan</h1>
      <p className="text-slate-500 mt-2 max-w-2xl">Ikuti langkah-langkah berikut untuk mulai mengelola administrasi crew dan follow-up langsung lewat WhatsApp.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
        {steps.map((s) => (
          <div key={s.title} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-[0_10px_30px_-16px_rgba(15,23,42,0.25)] transition-shadow">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><s.icon size={20} /></div>
            <h3 className="font-display font-bold text-slate-900 mt-4">{s.title}</h3>
            <p className="text-slate-500 text-sm mt-2 leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl p-6 text-white relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0b1220, #16305c)' }}>
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0"><MessageCircle size={20} /></div>
          <div>
            <h3 className="font-display font-bold text-lg">Cara kerja koneksi WhatsApp</h3>
            <p className="text-blue-100/70 text-sm mt-2 leading-relaxed max-w-2xl">Tombol “WA” menggunakan metode <b className="text-white">Klik-to-Chat</b> resmi WhatsApp (wa.me). Saat diklik, sistem membuka chat ke nomor crew dengan pesan template otomatis — tanpa perlu API berbayar. Pastikan nomor crew ditulis dengan kode negara (mis. <span className="text-white">6281234567890</span>).</p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-2 text-slate-500 text-sm"><ShieldCheck size={16} className="text-emerald-500" /> Data saat ini masih dummy (mock) dan tersimpan di browser Anda.</div>

      <button onClick={() => navigate('/app/module/bpjs-tk')} className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors">
        Mulai kelola crew <ArrowRight size={18} />
      </button>
    </div>
  );
}
