import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, KeyRound, RotateCcw, Wrench } from 'lucide-react';
import { useState } from 'react';
import { api } from '../services/api';

export function BranchManagerPortalPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'bookings' | 'fleet'>('bookings');

  const dashQ = useQuery({
    queryKey: ['dh-branch-dash'],
    queryFn: async () => (await api.get('/branch/dashboard')).data.data,
  });

  const pickupMut = useMutation({
    mutationFn: async (bookingId: string) =>
      api.post(`/branch/bookings/${bookingId}/pickup`, {
        odometerKm: 18500,
        fuelLevelPct: 95,
        exteriorCondition: 'No scratches verified',
        interiorCondition: 'Sanitized & clean',
        licenseVerified: true,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dh-branch-dash'] }),
  });

  const returnMut = useMutation({
    mutationFn: async ({ bookingId, damage }: { bookingId: string; damage: boolean }) =>
      api.post(`/branch/bookings/${bookingId}/return`, {
        finalOdometerKm: 18820,
        finalFuelLevelPct: 90,
        exteriorCondition: damage ? 'Minor bumper scuff' : 'Clean condition',
        interiorCondition: 'Clean',
        damageReported: damage,
        damageDescription: damage ? 'Minor bumper scratch' : '',
        damageCharge: damage ? 1500 : 0,
        lateReturnCharge: 0,
        fuelCharge: 0,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dh-branch-dash'] }),
  });

  const maintMut = useMutation({
    mutationFn: async (vehicleId: string) =>
      api.post(`/branch/vehicles/${vehicleId}/maintenance`, { taskType: 'OIL_CHANGE', description: 'Branch scheduled service' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dh-branch-dash'] }),
  });

  if (dashQ.isLoading) return <div className="max-w-7xl mx-auto p-8 text-sm">Loading Branch Operations...</div>;
  const { branch, kpis, bookings, vehicles } = dashQ.data;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="rounded-2xl border bg-white p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center"><Building2 className="w-6 h-6" /></div>
          <div>
            <h1 className="text-xl font-black">{branch?.name || 'Branch Portal'}</h1>
            <p className="text-xs text-slate-500">{branch?.address} · Hours: {branch?.operatingHours}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setTab('bookings')} className={`px-4 py-2 rounded-xl text-xs font-bold ${tab === 'bookings' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>Pickups & Returns</button>
          <button onClick={() => setTab('fleet')} className={`px-4 py-2 rounded-xl text-xs font-bold ${tab === 'fleet' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>Branch Vehicles</button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          ['Branch Fleet', kpis.totalVehicles],
          ['Available', kpis.availableVehicles],
          ['Active Rentals', kpis.activeRentals],
          ['Upcoming Pickups', kpis.upcomingPickups],
          ['In Maintenance', kpis.maintenanceCount],
        ].map(([lbl, val]) => (
          <div key={String(lbl)} className="rounded-2xl border bg-white p-4"><p className="text-xs text-slate-500">{lbl}</p><p className="text-2xl font-black mt-1">{val}</p></div>
        ))}
      </div>

      {tab === 'bookings' ? (
        <div className="space-y-3">
          {bookings.map((b: { _id: string; bookingNumber: string; status: string; customerId?: { fullName: string }; vehicleId?: { brand: string; modelName: string; registrationNumber: string }; pricingBreakdown: { totalPayable: number } }) => (
            <div key={b._id} className="rounded-2xl border bg-white p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-bold text-sm">{b.bookingNumber} · {b.vehicleId?.brand} {b.vehicleId?.modelName} ({b.vehicleId?.registrationNumber})</p>
                <p className="text-slate-500">Customer: {b.customerId?.fullName} · Status: <strong>{b.status}</strong> · INR {b.pricingBreakdown.totalPayable}</p>
              </div>
              <div className="flex gap-2">
                {['CONFIRMED', 'READY_FOR_PICKUP'].includes(b.status) && (
                  <button onClick={() => pickupMut.mutate(b._id)} className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-bold inline-flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5" /> Record Pickup Handover
                  </button>
                )}
                {b.status === 'ACTIVE_RENTAL' && (
                  <>
                    <button onClick={() => returnMut.mutate({ bookingId: b._id, damage: false })} className="px-3.5 py-2 rounded-xl bg-blue-600 text-white font-bold inline-flex items-center gap-1">
                      <RotateCcw className="w-3.5 h-3.5" /> Clean Return
                    </button>
                    <button onClick={() => returnMut.mutate({ bookingId: b._id, damage: true })} className="px-3.5 py-2 rounded-xl bg-rose-600 text-white font-bold">
                      Return + Damage
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicles.map((v: { _id: string; brand: string; modelName: string; registrationNumber: string; status: string; odometerKm: number }) => (
            <div key={v._id} className="rounded-2xl border bg-white p-4 text-xs flex justify-between items-center">
              <div>
                <p className="font-bold text-sm">{v.brand} {v.modelName}</p>
                <p className="text-slate-500">{v.registrationNumber} · {v.status} · {v.odometerKm} km</p>
              </div>
              {v.status === 'AVAILABLE' && (
                <button onClick={() => maintMut.mutate(v._id)} className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 font-bold inline-flex items-center gap-1">
                  <Wrench className="w-3.5 h-3.5" /> Service
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
