import { useQuery } from '@tanstack/react-query';
import { Bell, Car, LogOut, MapPin, Moon, Sun, User } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { RootState } from '../store';
import { logout, setSelectedCity, toggleDarkMode } from '../store/authSlice';
import { roleHomePath } from './ProtectedRoute';

const CITIES = ['All Cities', 'Hyderabad', 'Vijayawada', 'Bengaluru', 'Chennai', 'Mumbai', 'Delhi', 'Pune', 'Visakhapatnam', 'Kolkata', 'Kochi'];

export function Navbar() {
  const { user, selectedCity, darkMode } = useSelector((s: RootState) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);

  const notifQ = useQuery({
    queryKey: ['dh-notifications', user?.id],
    queryFn: async () => (await api.get('/notifications')).data.data,
    enabled: Boolean(user),
  });
  const unread = (notifQ.data || []).filter((n: { isRead: boolean }) => !n.isRead).length;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shadow">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-slate-900 dark:text-white">DRIVEHUB</span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Fleet ERP
              </span>
            </div>
          </Link>
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs">
            <MapPin className="w-3.5 h-3.5 text-blue-600" />
            <select value={selectedCity} onChange={(e) => dispatch(setSelectedCity(e.target.value))} className="bg-transparent font-medium focus:outline-none">
              {CITIES.map((c) => <option key={c} value={c} className="text-slate-900">{c}</option>)}
            </select>
          </div>
        </div>

        <nav className="flex items-center gap-3">
          <button onClick={() => dispatch(toggleDarkMode())} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" title="Dark mode">
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {user && (
            <div className="relative">
              <button
                onClick={async () => {
                  setNotifOpen(!notifOpen);
                  if (!notifOpen && unread > 0) {
                    await api.post('/notifications/read-all');
                    notifQ.refetch();
                  }
                }}
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <Bell className="w-4 h-4" />
                {unread > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center">{unread}</span>}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white dark:bg-slate-900 shadow-xl p-3 space-y-2 z-50">
                  <p className="text-xs font-bold uppercase text-slate-500">Alerts</p>
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {(notifQ.data || []).slice(0, 6).map((n: { _id: string; title: string; message: string }) => (
                      <div key={n._id} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs">
                        <p className="font-bold">{n.title}</p>
                        <p className="text-slate-500">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <Link to={roleHomePath(user.role)} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-semibold">
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{user.fullName.split(' ')[0]} · {user.role.replace('_', ' ')}</span>
                <span className="sm:hidden">Portal</span>
              </Link>
              <button onClick={() => { dispatch(logout()); navigate('/login'); }} className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600" title="Sign out">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-3.5 py-1.5 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100">Sign In</Link>
              <Link to="/register" className="px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700">Sign Up</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
