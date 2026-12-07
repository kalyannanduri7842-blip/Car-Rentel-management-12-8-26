import { Lock, Mail, Sparkles } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { roleHomePath } from '../components/ProtectedRoute';
import { api } from '../services/api';
import { setCredentials } from '../store/authSlice';

const DEMO_USERS = [
  { label: 'Customer', email: 'customer@drivehub.com', pass: 'Customer@123' },
  { label: 'Branch Manager', email: 'manager@drivehub.com', pass: 'Manager@123' },
  { label: 'Operations Staff', email: 'staff@drivehub.com', pass: 'Staff@123' },
  { label: 'Super Admin', email: 'admin@drivehub.com', pass: 'Admin@123' },
];

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  async function doLogin(eMail: string, pwd: string) {
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email: eMail, password: pwd });
      dispatch(setCredentials(res.data.data));
      navigate(roleHomePath(res.data.data.user.role));
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    doLogin(email, password);
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-xl space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-black">Sign In to DRIVEHUB</h1>
          <p className="text-xs text-slate-500">Customer, Branch Manager, Staff & Admin Portals</p>
        </div>
        {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">{error}</div>}
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border">
            <Mail className="w-4 h-4 text-slate-400" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="customer@drivehub.com" className="w-full text-sm bg-transparent focus:outline-none" />
          </div>
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border">
            <Lock className="w-4 h-4 text-slate-400" />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full text-sm bg-transparent focus:outline-none" />
          </div>
          <button disabled={loading} className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {import.meta.env.DEV && (
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <p className="text-[11px] font-bold uppercase text-slate-400 flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-blue-600" /> Dev Quick Portal Switcher</p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_USERS.map((u) => (
                <button key={u.email} type="button" onClick={() => doLogin(u.email, u.pass)} className="px-3 py-2 rounded-xl border hover:border-blue-500 text-left text-xs">
                  <p className="font-bold">{u.label}</p>
                  <p className="text-[10px] text-slate-400 truncate">{u.email}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="text-center text-xs text-slate-500">New customer? <Link to="/register" className="text-blue-600 font-semibold">Create account</Link></p>
      </div>
    </div>
  );
}
