import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, FileText, ShieldCheck, Star, Upload } from 'lucide-react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { api } from '../services/api';
import { RootState } from '../store';

export function CustomerPortalPage() {
  const user = useSelector((s: RootState) => s.auth.user);
  const qc = useQueryClient();
  const [tab, setTab] = useState<'bookings' | 'documents' | 'support'>('bookings');
  const [docNo, setDocNo] = useState('');
  const [ticket, setTicket] = useState({ subject: '', description: '' });

  const bookingsQ = useQuery({
    queryKey: ['dh-bookings'],
    queryFn: async () => (await api.get('/bookings')).data.data,
  });

  const meQ = useQuery({
    queryKey: ['dh-me'],
    queryFn: async () => (await api.get('/auth/me')).data.data,
  });

  const ticketsQ = useQuery({
    queryKey: ['dh-tickets'],
    queryFn: async () => (await api.get('/support/tickets')).data.data,
  });

  const cancelMut = useMutation({
    mutationFn: async (id: string) => api.post(`/bookings/${id}/cancel`, { reason: 'Customer plan changed' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dh-bookings'] }),
  });

  const extendMut = useMutation({
    mutationFn: async ({ id, endDate }: { id: string; endDate: string }) =>
      api.post(`/bookings/${id}/extend`, { newEndDate: new Date(new Date(endDate).getTime() + 86400 * 1000).toISOString() }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dh-bookings'] }),
  });

  const docMut = useMutation({
    mutationFn: async () => api.post('/customers/documents', { documentType: 'DRIVING_LICENCE', documentNumber: docNo }),
    onSuccess: () => {
      setDocNo('');
      qc.invalidateQueries({ queryKey: ['dh-me'] });
    },
  });

  const ticketMut = useMutation({
    mutationFn: async () => api.post('/support/tickets', ticket),
    onSuccess: () => {
      setTicket({ subject: '', description: '' });
      qc.invalidateQueries({ queryKey: ['dh-tickets'] });
    },
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black">Customer Mobility Portal — {user?.fullName}</h1>
          <p className="text-xs text-slate-500">Active Rentals, Extensions, KYC Verification, Invoices & Support</p>
        </div>
        <div className="flex gap-2">
          {(['bookings', 'documents', 'support'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-xl text-xs font-bold capitalize ${tab === t ? 'bg-blue-600 text-white' : 'bg-white border'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === 'bookings' && (
        <div className="space-y-4">
          {(bookingsQ.data || []).map((b: { _id: string; bookingNumber: string; status: string; startDate: string; endDate: string; pricingBreakdown: { totalPayable: number }; vehicleId?: { brand: string; modelName: string; registrationNumber: string }; pickupBranchId?: { name: string } }) => (
            <div key={b._id} className="rounded-2xl border border-slate-200 bg-white dark:bg-slate-900 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 text-xs">
                <p className="text-sm font-bold flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" /> {b.bookingNumber} · {b.vehicleId?.brand} {b.vehicleId?.modelName}
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px]">{b.status}</span>
                </p>
                <p className="text-slate-500">{b.pickupBranchId?.name} · {new Date(b.startDate).toLocaleDateString()} → {new Date(b.endDate).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-black text-base">INR {b.pricingBreakdown.totalPayable}</span>
                {b.status === 'ACTIVE_RENTAL' && (
                  <button onClick={() => extendMut.mutate({ id: b._id, endDate: b.endDate })} className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold">+1 Day Extend</button>
                )}
                {['PENDING_PAYMENT', 'CONFIRMED'].includes(b.status) && (
                  <button onClick={() => cancelMut.mutate(b._id)} className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 text-xs font-bold">Cancel</button>
                )}
                <button onClick={() => window.print()} className="px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> Invoice</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'documents' && (
        <div className="rounded-2xl border bg-white p-6 space-y-4">
          <h2 className="font-bold flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-600" /> KYC & Driving Licence Documents</h2>
          <div className="flex gap-2">
            <input value={docNo} onChange={(e) => setDocNo(e.target.value)} placeholder="Enter Driving Licence Number (e.g. TS09-2026-88121)" className="flex-1 px-3 py-2 rounded-xl border text-xs" />
            <button onClick={() => docNo && docMut.mutate()} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1"><Upload className="w-3.5 h-3.5" /> Submit KYC</button>
          </div>
          <div className="space-y-2 text-xs">
            {(meQ.data?.documents || []).map((d: { _id: string; documentType: string; documentNumber: string; verificationStatus: string }) => (
              <div key={d._id} className="p-3 rounded-xl bg-slate-50 flex justify-between">
                <span><strong>{d.documentType}</strong> · {d.documentNumber}</span>
                <span className="font-bold text-blue-700">{d.verificationStatus}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'support' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border bg-white p-5 space-y-3">
            <h2 className="font-bold flex items-center gap-2"><Star className="w-4 h-4 text-blue-600" /> Contact Fleet Support</h2>
            <input placeholder="Subject" value={ticket.subject} onChange={(e) => setTicket({ ...ticket, subject: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs" />
            <textarea rows={3} placeholder="Describe rental question or issue..." value={ticket.description} onChange={(e) => setTicket({ ...ticket, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs" />
            <button onClick={() => ticket.subject && ticketMut.mutate()} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Submit Ticket</button>
          </div>
          <div className="space-y-2.5 text-xs">
            {(ticketsQ.data || []).map((t: { _id: string; ticketNumber: string; subject: string; status: string }) => (
              <div key={t._id} className="rounded-2xl border bg-white p-4 flex justify-between font-bold">
                <span>{t.ticketNumber} · {t.subject}</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100">{t.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
