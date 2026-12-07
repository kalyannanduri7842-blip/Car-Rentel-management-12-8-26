import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, ClipboardCheck, Wrench } from 'lucide-react';
import { api } from '../services/api';

export function StaffPortalPage() {
  const qc = useQueryClient();

  const dashQ = useQuery({
    queryKey: ['dh-staff-dash'],
    queryFn: async () => (await api.get('/staff/dashboard')).data.data,
  });

  const completeMut = useMutation({
    mutationFn: async (taskId: string) =>
      api.patch(`/staff/tasks/${taskId}`, { status: 'COMPLETED', odometerKm: 19200, fuelLevelPct: 100 }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dh-staff-dash'] }),
  });

  if (dashQ.isLoading) return <div className="max-w-5xl mx-auto p-8 text-sm">Loading Operations Staff Tasks...</div>;
  const { tasks, vehicles } = dashQ.data;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-black flex items-center gap-2"><ClipboardCheck className="w-6 h-6 text-blue-600" /> Vehicle Operations & Inspection Portal</h1>
        <p className="text-xs text-slate-500">Cleaning Requests, Pre-Handover Checklists, Fuel/Odometer Logging & Readiness Sign-Off</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-bold">Assigned Branch Tasks ({tasks.length})</h2>
        {tasks.map((t: { _id: string; taskType: string; priority: string; status: string; description: string; vehicleId?: { brand: string; modelName: string; registrationNumber: string }; branchId?: { name: string } }) => (
          <div key={t._id} className="rounded-2xl border bg-white p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <p className="font-bold text-sm flex items-center gap-2">
                <Wrench className="w-4 h-4 text-amber-600" /> {t.taskType} · {t.vehicleId?.brand} {t.vehicleId?.modelName} ({t.vehicleId?.registrationNumber})
              </p>
              <p className="text-slate-500">{t.description} · Priority: <strong>{t.priority}</strong> · Status: <strong>{t.status}</strong></p>
            </div>
            {t.status !== 'COMPLETED' && (
              <button onClick={() => completeMut.mutate(t._id)} className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Complete & Mark Car Ready
              </button>
            )}
          </div>
        ))}
      </section>

      <section className="rounded-2xl border bg-white p-5 space-y-3">
        <h3 className="font-bold text-sm">Assigned Branch Fleet Status ({vehicles.length} cars)</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {vehicles.map((v: { _id: string; brand: string; modelName: string; registrationNumber: string; status: string; cleaningStatus: string; fuelLevelPct: number }) => (
            <div key={v._id} className="p-3 rounded-xl bg-slate-50">
              <p className="font-bold">{v.brand} {v.modelName}</p>
              <p className="text-slate-500">{v.registrationNumber} · {v.status} · Clean: {v.cleaningStatus} · Fuel {v.fuelLevelPct}%</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
