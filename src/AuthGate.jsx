import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Heart, LockKeyhole, LogIn, LogOut, Mail, ArrowLeft, KeyRound } from 'lucide-react';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = url && key ? createClient(url, key) : null;
const roleNames = { admin: 'Admin', accounting: 'Accounting', manager: 'Manager' };
const appRedirectUrl = () => window.location.origin + '/ACCOUNTING/';

export default function AuthGate({ children }) {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mode, setMode] = useState('login');
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSession(data.session);
      if (window.location.hash.includes('type=recovery')) setRecoveryMode(true);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        setMode('login');
        setError('');
        setNotice('Silakan buat password baru untuk akun Anda.');
      }
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!supabase || !session?.user || recoveryMode) { setRole(''); return; }
    let alive = true;
    supabase.from('profiles').select('role').eq('user_id', session.user.id).single()
      .then(({ data, error: profileError }) => {
        if (!alive) return;
        if (profileError) setError('Profil pengguna belum tersedia. Hubungi Admin untuk memeriksa profil akun.');
        else setRole(data?.role || 'accounting');
      });
    return () => { alive = false; };
  }, [session, recoveryMode]);

  const signIn = async (event) => {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError(''); setNotice('');
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError) setError('Gagal masuk. Periksa email dan password, atau pastikan akun sudah dibuat oleh Admin.');
    setBusy(false);
  };

  const sendResetEmail = async (event) => {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setError(''); setNotice('');
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: appRedirectUrl()
    });
    if (resetError) setError('Email pemulihan gagal dikirim: ' + resetError.message);
    else setNotice('Jika email terdaftar, tautan untuk membuat password baru sudah dikirim. Periksa Inbox dan folder Spam.');
    setBusy(false);
  };

  const updatePassword = async (event) => {
    event.preventDefault();
    if (newPassword.length < 8) { setError('Password baru minimal 8 karakter.'); return; }
    if (newPassword !== confirmPassword) { setError('Konfirmasi password belum sama.'); return; }
    setBusy(true); setError(''); setNotice('');
    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
    if (updateError) setError('Password gagal diperbarui: ' + updateError.message);
    else {
      setRecoveryMode(false);
      setMode('login');
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setNotice('Password berhasil diperbarui. Silakan masuk menggunakan password baru.');
      await supabase.auth.signOut();
    }
    setBusy(false);
  };

  const signOut = async () => { await supabase?.auth.signOut(); setPassword(''); setRecoveryMode(false); };
  const backToLogin = () => { setMode('login'); setError(''); setNotice(''); };

  if (loading) return <div className="auth-screen"><div className="auth-card">Memeriksa koneksi...</div></div>;
  if (!supabase) return <div className="auth-screen"><div className="auth-card"><Heart className="auth-heart"/><h1>Accounting</h1><p>Konfigurasi koneksi Supabase belum tersedia.</p><small>Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY pada environment aplikasi, lalu jalankan ulang.</small></div></div>;

  if (recoveryMode) return <div className="auth-screen"><form className="auth-card" onSubmit={updatePassword}>
    <div className="auth-logo"><KeyRound size={23}/></div><div className="auth-eyebrow">PEMULIHAN AKUN</div><h1>Buat password baru</h1><p>Masukkan password baru untuk akun Accounting Anda.</p>
    <label>Password baru<input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} minLength={8} required placeholder="Minimal 8 karakter"/></label>
    <label>Konfirmasi password<input type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} minLength={8} required placeholder="Ulangi password baru"/></label>
    {notice&&<div className="auth-success">{notice}</div>}{error&&<div className="auth-error">{error}</div>}
    <button className="auth-submit" disabled={busy}><KeyRound size={17}/>{busy?'Menyimpan...':'Simpan password baru'}</button>
  </form></div>;

  if (!session) return <div className="auth-screen"><form className="auth-card" onSubmit={mode === 'forgot' ? sendResetEmail : signIn}>
    <div className="auth-logo">{mode === 'forgot' ? <Mail size={23}/> : <Heart size={23} fill="currentColor"/>}</div>
    <div className="auth-eyebrow">PT. ABDI PUTRA PRATAMA</div>
    <h1>{mode === 'forgot' ? 'Lupa password?' : 'Selamat datang'}</h1>
    <p>{mode === 'forgot' ? 'Masukkan email akun Anda. Kami akan mengirim tautan pemulihan password ke email tersebut.' : 'Masuk untuk membuka aplikasi Accounting.'}</p>
    <label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="nama@perusahaan.com"/></label>
    {mode === 'login' && <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="Masukkan password"/></label>}
    {notice&&<div className="auth-success">{notice}</div>}{error&&<div className="auth-error">{error}</div>}
    <button className="auth-submit" disabled={busy}>{mode === 'forgot' ? <><Mail size={17}/>{busy?'Mengirim email...':'Kirim tautan pemulihan'}</> : <><LogIn size={17}/>{busy?'Memproses...':'Masuk'}</>}</button>
    {mode === 'login' ? <button type="button" className="auth-link" onClick={()=>{setMode('forgot');setError('');setNotice('');}}>Lupa password?</button> : <button type="button" className="auth-link" onClick={backToLogin}><ArrowLeft size={14}/> Kembali ke halaman masuk</button>}
    <small>Akun pengguna dibuat oleh Admin melalui Supabase Authentication. Email pemulihan dikirim ke alamat email akun.</small>
  </form></div>;

  if (!role) return <div className="auth-screen"><div className="auth-card"><LockKeyhole className="auth-heart"/><h1>Menyiapkan akun</h1><p>{error || 'Memuat hak akses pengguna...'}</p><button className="auth-submit" onClick={signOut}>Keluar</button></div></div>;
  return <><div className="auth-userbar"><span>{session.user.email} · {roleNames[role] || role}</span><button onClick={signOut}><LogOut size={14}/> Keluar</button></div>{children}</>;
}
