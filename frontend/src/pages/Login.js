import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ship, Mail, Lock, User, Loader2, Anchor, LifeBuoy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useToast } from '../hooks/use-toast';

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      toast({ title: 'Berhasil masuk', description: 'Selamat datang di Maritime Ops.' });
      navigate('/app/overview');
    } catch (err) {
      toast({ title: 'Gagal', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex">
      {/* Left brand panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden text-white flex-col justify-between p-12"
           style={{ background: 'linear-gradient(160deg, #0b1220 0%, #12213f 55%, #16305c 100%)' }}>
        <div className="absolute -right-16 -top-16 w-96 h-96 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #3b82f6, transparent 70%)' }} />
        <div className="absolute right-24 bottom-24 opacity-[0.06]">
          <Anchor size={340} strokeWidth={1} />
        </div>
        <div className="relative flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #2563eb, #38bdf8)' }}>
            <Ship size={26} className="text-white" />
          </div>
          <div>
            <div className="font-display font-bold text-lg leading-none">MARITIME OPS</div>
            <div className="text-[11px] tracking-[0.3em] text-blue-200/70 mt-1">CREW CONTROL</div>
          </div>
        </div>
        <div className="relative">
          <h1 className="font-display text-4xl font-extrabold leading-tight">Kelola seluruh<br />administrasi crew<br />dalam satu layar.</h1>
          <p className="mt-5 text-blue-100/70 max-w-md leading-relaxed">BPJS, follow-up rekrutmen, cuti, hingga distribusi APD. Semua tercatat rapi dan siap di-follow up langsung lewat WhatsApp.</p>
          <div className="mt-8 flex items-center gap-6 text-blue-100/60 text-sm">
            <div className="flex items-center gap-2"><LifeBuoy size={18} /> 5 modul operasional</div>
            <div className="flex items-center gap-2"><Ship size={18} /> Klik-to-Chat WA</div>
          </div>
        </div>
        <div className="relative text-xs text-blue-200/40">© 2025 Maritime Ops · Demo workspace</div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-[#f3f5f9]">
        <div className="w-full max-w-md animate-fade-up">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #2563eb, #38bdf8)' }}>
              <Ship size={24} className="text-white" />
            </div>
            <div className="font-display font-bold text-slate-900">MARITIME OPS</div>
          </div>
          <div className="bg-white rounded-2xl shadow-[0_10px_40px_-12px_rgba(15,23,42,0.15)] border border-slate-100 p-8">
            <h2 className="font-display text-2xl font-bold text-slate-900">{mode === 'login' ? 'Masuk ke akun Anda' : 'Buat akun baru'}</h2>
            <p className="text-slate-500 text-sm mt-1">{mode === 'login' ? 'Gunakan email & password untuk melanjutkan.' : 'Isi data untuk mendaftar akun operator.'}</p>

            <form onSubmit={submit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <div className="space-y-1.5">
                  <Label htmlFor="name">Nama lengkap</Label>
                  <div className="relative">
                    <User size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama operator" className="pl-10 h-11" />
                  </div>
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@perusahaan.com" className="pl-10 h-11" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="pl-10 h-11" />
                </div>
              </div>
              <Button type="submit" disabled={loading} className="w-full h-11 text-[15px] font-semibold bg-blue-600 hover:bg-blue-700">
                {loading && <Loader2 size={18} className="animate-spin mr-2" />}
                {mode === 'login' ? 'Masuk' : 'Daftar'}
              </Button>
            </form>

            <div className="mt-5 text-center text-sm text-slate-500">
              {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
              <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="text-blue-600 font-semibold hover:underline">
                {mode === 'login' ? 'Daftar sekarang' : 'Masuk di sini'}
              </button>
            </div>
          </div>
          <p className="text-center text-xs text-slate-400 mt-5">Demo: masukkan email & password apa saja (min 4 karakter).</p>
        </div>
      </div>
    </div>
  );
}
