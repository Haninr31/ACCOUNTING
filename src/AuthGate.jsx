import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Heart, LockKeyhole, LogIn, LogOut } from 'lucide-react';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = url && key ? createClient(url, key) : null;

const roleNames = { admin: 'Admin', accounting: 'Accounting', manager: 'Manager' };

export default function AuthGate({ children }) {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (alive) { setSession(data.session); setLoading(false); }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!supabase || !session?.user) { setRole(''); return; }
    let alive = true;
    supabase.from('profiles').select('role').eq('user_id', session.user.id).single()
      .then(({ data, error: profileError }) => {
        if (!alive) return;
        if (profileError) setError('Profil pengguna belum tersedia. Jalankan SQL terbaru pada folder supabase di Supabase SQL Editor.');
        else setRole(data?.role || 'accounting');
      });
    return () => { alive = false; };
  }, [session]);

  const signIn = async (event) => {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError('');
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError) setError('Gagal masuk. Periksa email dan password, atau pastikan akun sudah dibuat di Supabase Authentication.');
    setBusy(false);
  };

  const signOut = async () => { await supabase?.auth.signOut(); setPassword(''); };

  if (loading) return <div className="auth-screen"><div className="auth-card">Memeriksa koneksi...</div></div>;
  if (!supabase) return <div className="auth-screen"><div className="auth-card"><Heart className="auth-heart"/><h1>Accounting</h1><p>Konfigurasi koneksi Supabase belum tersedia.</p><small>Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY pada environment aplikasi, lalu jalankan ulang.</small></div></div>;
  if (!session) return <div className="auth-screen"><form className="auth-card" onSubmit={signIn}>
    <div className="auth-logo"><Heart size={23} fill="currentColor"/></div><div className="auth-eyebrow">PT. ABDI PUTRA PRATAMA</div><h1>Selamat datang</h1><p>Masuk untuk membuka aplikasi Accounting.</p>
    <label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="nama@perusahaan.com"/></label>
    <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="Masukkan password"/></label>
    {error&&<div className="auth-error">{error}</div>}
    <button className="auth-submit" disabled={busy}><LogIn size={17}/>{busy?'Memproses...':'Masuk'}</button>
    <small>Akun pengguna dibuat oleh Admin melalui Supabase Authentication.</small>
  </form></div>;

  if (!role) return <div className="auth-screen"><div className="auth-card"><LockKeyhole className="auth-heart"/><h1>Menyiapkan akun</h1><p>{error || 'Memuat hak akses pengguna...'}</p><button className="auth-submit" onClick={signOut}>Keluar</button></div></div>;

  return <><div className="auth-userbar"><span>{session.user.email} · {roleNames[role] || role}</span><button onClick={signOut}><LogOut size={14}/> Keluar</button></div>{children}</>;
}
