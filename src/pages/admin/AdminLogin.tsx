import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import SEO from '../../components/SEO';
import { useAuth } from '../../contexts/AuthContext';
import supabase from '../../lib/supabase';
import { Emblem } from '../../components/Logo';

export default function AdminLogin() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [triedAuth, setTriedAuth] = useState(false);

  // Redirect once admin status is confirmed after sign-in.
  useEffect(() => {
    if (!loading && user && isAdmin) navigate('/admin', { replace: true });
  }, [user, isAdmin, loading, navigate]);

  // If sign-in succeeded but this account is not an admin, surface a message.
  useEffect(() => {
    if (triedAuth && !loading && user && !isAdmin) {
      setError('This account does not have owner admin access.');
      setSubmitting(false);
    }
  }, [triedAuth, loading, user, isAdmin]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Enter your email and password.'); return; }
    setSubmitting(true);
    setTriedAuth(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) throw new Error(signInError.message);
      // AuthContext picks up the session and verifies admin; the effect above redirects.
    } catch (err: any) {
      setError(err.message || 'Sign in failed.');
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Owner Login" description="Secure owner login for The Tailors’ Corner admin." />
      <div className="flex min-h-screen items-center justify-center bg-pine-900 px-4">
        <div className="w-full max-w-md rounded-2xl bg-cream p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <Emblem className="h-12 w-12" />
            <h1 className="mt-3 font-display text-2xl font-semibold text-pine-800">Owner Login</h1>
            <p className="mt-1 text-xs text-stone">The Tailors’ Corner — secure admin access</p>
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-stone">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="w-full rounded-lg border border-linen bg-white py-2.5 pl-9 pr-3 text-sm focus:border-pine-400 focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className="w-full rounded-lg border border-linen bg-white py-2.5 pl-9 pr-3 text-sm focus:border-pine-400 focus:outline-none" />
              </div>
            </div>
            {error && <p className="flex items-start gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700"><AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}</p>}
            <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-full bg-pine-700 py-3 text-sm font-semibold text-cream hover:bg-pine-800 disabled:opacity-70">
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : 'Sign in'}
            </button>
          </form>

          <p className="mt-4 text-center text-[11px] text-stone">Authorised owner access only. All admin routes are protected by authentication and server-side authorization.</p>
          <Link to="/" className="mt-3 flex items-center justify-center gap-1 text-xs text-stone hover:text-pine-700"><ArrowLeft className="h-3.5 w-3.5" /> Back to store</Link>
        </div>
      </div>
    </>
  );
}
