import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart3, Building2, Car, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../services/api';

export function AdminPortalPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'overview' | 'users' | 'finance'>('overview');

  const analyticsQ = useQuery({
    queryKey: ['dh-admin-analytics'],
    queryFn: async () => (await api.get('/admin/analytics')).data.data,
  });
  const usersQ = useQuery({
    queryKey: ['dh-admin-users'],
    queryFn: async () => (await api.get('/admin/users')).data.data,
    enabled: tab === 'users',
  });
  const financeQ = useQuery({
    queryKey: ['dh-admin-finance'],
    queryFn: async () => (await api.get('/admin/finance')).data.data,
    enabled: tab === 'finance',
  });

  const userStatusMut = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      api.patch(`/admin/users/${id}/status`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dh-admin-users'] }),
  });

  if (analyticsQ.isLoading) return <div className="max-w-7xl mx-auto p-8 text-sm">Loading Fleet Analytics...</div>;
  const { kpis, monthlyRevenue, popularCategories } = analyticsQ.data;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black">DRIVEHUB Super Admin Command</h1>
          <p className="text-xs text-slate-500">MongoDB Fleet Utilization, Multi-Branch Revenue, Accounts & Audit Governance</p>
        </div>
        <div className="flex gap-2">
          {[
            ['overview', 'Analytics & Fleet', BarChart3],
            ['users', 'Customers & Staff', Users],
            ['finance', 'Settlements & Audit', ShieldCheck],
          ].map(([k, lbl, Icon]) => {
            const Cmp = Icon as typeof Car;
            return (
              <button key={String(k)} onClick={() => setTab(k as typeof tab)} className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${tab === k ? 'bg-blue-600 text-white' : 'bg-white border'}`}>
                <Cmp className="w-3.5 h-3.5" /> {String(lbl)}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              ['Total Revenue', `INR ${kpis.totalRevenue}`],
              ['Fleet Size (Avail)', `${kpis.totalVehicles} (${kpis.availableVehicles})`],
              ['Fleet Utilization', `${kpis.fleetUtilizationPct}%`],
              ['Active Rentals', kpis.activeRentals],
              ['Branches', kpis.totalBranches],
              ['Customers', kpis.totalCustomers],
              ['In Maintenance', kpis.maintenanceVehicles],
              ['Deposits Held', `INR ${kpis.securityDepositsHeld}`],
            ].map(([l, v]) => (
              <div key={String(l)} className="rounded-2xl border bg-white p-4"><p className="text-xs text-slate-500">{l}</p><p className="text-xl font-black mt-1">{v}</p></div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border bg-white p-5 space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-2"><Building2 className="w-4 h-4 text-blue-600" /> Monthly Rental Revenue (INR)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="rounded-2xl border bg-white p-5 space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-2"><Car className="w-4 h-4 text-blue-600" /> Fleet Category Distribution</h3>
              <div className="space-y-2 text-xs">
                {popularCategories.map((c: { category: string; count: number }) => (
                  <div key={c.category} className="flex justify-between p-2.5 rounded-xl bg-slate-50">
                    <span className="font-bold">{c.category}</span>
                    <span>{c.count} vehicles</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="rounded-2xl border bg-white overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase">
              <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Status</th><th className="p-3">Action</th></tr>
            </thead>
            <tbody className="divide-y">
              {(usersQ.data || []).map((u: { _id: string; fullName: string; email: string; role: string; status: string }) => (
                <tr key={u._id}>
                  <td className="p-3 font-bold">{u.fullName}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3">{u.role}</td>
                  <td className="p-3">{u.status}</td>
                  <td className="p-3">
                    {u.status === 'ACTIVE' ? (
                      <button onClick={() => userStatusMut.mutate({ id: u._id, status: 'SUSPENDED' })} className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-semibold">Suspend</button>
                    ) : (
                      <button onClick={() => userStatusMut.mutate({ id: u._id, status: 'ACTIVE' })} className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold">Activate</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'finance' && financeQ.data && (
        <div className="space-y-4 text-xs">
          <div className="rounded-2xl border bg-white p-5 space-y-2">
            <h3 className="font-bold">Recent Audit Logs</h3>
            {financeQ.data.auditLogs.slice(0, 12).map((l: { _id: string; action: string; entityType: string; details?: string; createdAt: string }) => (
              <div key={l._id} className="flex justify-between p-2 rounded-lg bg-slate-50">
                <span><strong>{l.action}</strong> ({l.entityType}) — {l.details}</span>
                <span className="text-slate-400">{new Date(l.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
