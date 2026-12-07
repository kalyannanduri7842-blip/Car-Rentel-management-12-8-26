import { FormEvent, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { setCredentials } from '../store/authSlice';

export function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', city: 'Hyderabad', drivingLicenseNo: '' });
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/register', form);
      dispatch(setCredentials(res.data.data));
      navigate('/customer/bookings');
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed');
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border bg-white p-8 shadow-xl space-y-5">
        <div className="text-center">
          <h1 className="text-2xl font-black">Register for DRIVEHUB</h1>
          <p className="text-xs text-slate-500">Instant access to 100+ self-drive vehicles across 10 cities</p>
        </div>
        {error && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">{error}</div>}
        <form onSubmit={onSubmit} className="space-y-3">
          <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          <input type="email" required placeholder="Email Address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          <input placeholder="Phone (+91 ...)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          <input placeholder="Driving Licence No." value={form.drivingLicenseNo} onChange={(e) => setForm({ ...form, drivingLicenseNo: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          <input type="password" required minLength={6} placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
          <button className="w-full py-3 rounded-xl bg-blue-600 text-white font-bold text-sm">Create Customer Account</button>
        </form>
        <p className="text-center text-xs text-slate-500">Already registered? <Link to="/login" className="text-blue-600 font-semibold">Sign in</Link></p>
      </div>
    </div>
  );
}
