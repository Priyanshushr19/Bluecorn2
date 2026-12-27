import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Loader2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../services/api.js';
import CompanyLogo from '../components/common/CompanyLogo.jsx';
import SeoHead from '../components/common/SeoHead.jsx';

export default function AdminLogin() {
  const { isAuthenticated, checked, login, checkSession } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!checked) {
      checkSession();
    }
  }, [checked, checkSession]);

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-midnight px-6 py-20">
      <SeoHead title="Admin Sign In | BLUECORN" />
      <div className="w-full max-w-md rounded-3xl border border-gold/30 bg-emerald-deep/85 p-8 shadow-emerald-card sm:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <CompanyLogo />
          <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-midnight/60 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-gold">
            <Lock className="h-3 w-3" />
            Single-Admin Access
          </span>
          <h1 className="mt-4 font-serif text-3xl text-ivory">Administrator Sign In</h1>
          <p className="mt-1 text-xs text-ivory/55">
            Protected dashboard for centralized website management.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
              Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-botanical"
              placeholder="admin@bluecorn.example"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs uppercase tracking-wider text-champagne/80">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-botanical"
              placeholder="••••••••"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-gold mt-2 w-full py-3.5">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
