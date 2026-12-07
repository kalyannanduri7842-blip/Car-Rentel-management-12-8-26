import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, CheckCircle2, Heart, Shield, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { RootState } from '../store';
import { Branch, Vehicle } from '../types';

export function VehicleDetailBookingPage() {
  const { id } = useParams();
  const user = useSelector((s: RootState) => s.auth.user);
  const navigate = useNavigate();
  const qc = useQueryClient();

  const tomorrow = new Date(Date.now() + 86400 * 1000).toISOString().slice(0, 16);
  const threeDays = new Date(Date.now() + 3 * 86400 * 1000).toISOString().slice(0, 16);

  const [startDate, setStartDate] = useState(tomorrow);
  const [endDate, setEndDate] = useState(threeDays);
  const [dropoffBranchId, setDropoffBranchId] = useState('');
  const [insurancePlanId, setInsurancePlanId] = useState('');
  const [optionalServices, setOptionalServices] = useState<string[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const detailQ = useQuery({
    queryKey: ['dh-vehicle', id],
    queryFn: async () => (await api.get(`/vehicles/${id}`)).data.data,
  });

  const refsQ = useQuery({
    queryKey: ['dh-refs'],
    queryFn: async () => (await api.get('/reference-data')).data.data,
  });

  const vehicle: Vehicle | undefined = detailQ.data?.vehicle;
  const pickupBranchId = vehicle && typeof vehicle.branchId === 'object' ? vehicle.branchId._id : String(vehicle?.branchId || '');

  useEffect(() => {
    if (pickupBranchId && !dropoffBranchId) setDropoffBranchId(pickupBranchId);
    if (refsQ.data?.insurancePlans?.[0]?._id && !insurancePlanId) setInsurancePlanId(refsQ.data.insurancePlans[0]._id);
  }, [pickupBranchId, refsQ.data, dropoffBranchId, insurancePlanId]);

  const quoteQ = useQuery({
    queryKey: ['dh-quote', id, startDate, endDate, pickupBranchId, dropoffBranchId, insurancePlanId, optionalServices, couponCode],
    queryFn: async () =>
      (
        await api.post('/bookings/quote', {
          vehicleId: id,
          pickupBranchId,
          dropoffBranchId: dropoffBranchId || pickupBranchId,
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
          insurancePlanId: insurancePlanId || undefined,
          optionalServices,
          couponCode: couponCode || undefined,
        })
      ).data.data,
    enabled: Boolean(id && pickupBranchId && startDate && endDate),
    retry: false,
  });

  const bookMut = useMutation({
    mutationFn: async () => {
      const created = await api.post('/bookings', {
        vehicleId: id,
        pickupBranchId,
        dropoffBranchId: dropoffBranchId || pickupBranchId,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        insurancePlanId: insurancePlanId || undefined,
        optionalServices,
        couponCode: couponCode || undefined,
        idempotencyKey: `dh-web-${Date.now()}`,
      });
      const payment = created.data.data.payment;
      await api.post('/payments/verify', { paymentId: payment._id });
      return created.data.data.booking;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['dh-bookings'] });
      navigate('/customer/bookings');
    },
    onError: (err: { response?: { data?: { message?: string } } }) => setErrorMsg(err.response?.data?.message || 'Booking failed'),
  });

  const saveMut = useMutation({
    mutationFn: async () => api.post(`/customers/saved/${id}`),
  });

  if (detailQ.isLoading || !vehicle) return <div className="max-w-6xl mx-auto p-8 text-sm">Loading vehicle specs...</div>;

  const branches: Branch[] = refsQ.data?.branches || [];
  const plans = refsQ.data?.insurancePlans || [];
  const pricing = quoteQ.data?.pricingBreakdown;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <div className="rounded-3xl overflow-hidden border border-slate-200 bg-white dark:bg-slate-900 shadow-sm">
          <img src={vehicle.images[0]} alt={vehicle.modelName} className="w-full h-72 object-cover" />
          <div className="p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">{vehicle.categoryName}</span>
                <h1 className="text-2xl font-black mt-1">{vehicle.brand} {vehicle.modelName} ({vehicle.manufacturingYear})</h1>
                <p className="text-xs text-slate-500">{vehicle.registrationNumber} · {vehicle.city}</p>
              </div>
              {user && (
                <button onClick={() => saveMut.mutate()} className="p-2.5 rounded-xl border border-slate-200 hover:bg-rose-50 text-rose-500">
                  <Heart className="w-4 h-4" />
                </button>
              )}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">{vehicle.description}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800"><strong>Fuel:</strong> {vehicle.fuelType}</div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800"><strong>Gearbox:</strong> {vehicle.transmission}</div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800"><strong>Seats:</strong> {vehicle.seatingCapacity}</div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800"><strong>Deposit:</strong> INR {vehicle.securityDeposit}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {vehicle.features.map((f) => (
                <span key={f} className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> {f}
                </span>
              ))}
            </div>
          </div>
        </div>

        {(detailQ.data?.reviews || []).length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="font-bold flex items-center gap-2"><Star className="w-4 h-4 fill-amber-400 text-amber-500" /> Verified Driver Reviews</h3>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              {detailQ.data.reviews.map((r: { _id: string; customerId?: { fullName: string }; rating: number; comment: string }) => (
                <div key={r._id} className="p-3 rounded-xl bg-slate-50">
                  <p className="font-bold">{r.customerId?.fullName} · ★ {r.rating}/5</p>
                  <p className="text-slate-600 mt-1">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Booking & Pricing Calculator */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 h-fit shadow-sm">
        <h2 className="text-lg font-black flex items-center gap-2"><Calendar className="w-4 h-4 text-blue-600" /> Configure Rental</h2>
        {errorMsg && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">{errorMsg}</div>}
        {quoteQ.isError && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">{(quoteQ.error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Invalid dates'}</div>}

        <div className="space-y-3 text-xs">
          <div>
            <label className="font-semibold text-slate-600 block mb-1">Pickup Date & Time</label>
            <input type="datetime-local" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border" />
          </div>
          <div>
            <label className="font-semibold text-slate-600 block mb-1">Return Date & Time</label>
            <input type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border" />
          </div>
          <div>
            <label className="font-semibold text-slate-600 block mb-1">Drop-Off Branch</label>
            <select value={dropoffBranchId} onChange={(e) => setDropoffBranchId(e.target.value)} className="w-full px-3 py-2 rounded-xl border bg-white">
              {branches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="font-semibold text-slate-600 block mb-1">Insurance Protection</label>
            <select value={insurancePlanId} onChange={(e) => setInsurancePlanId(e.target.value)} className="w-full px-3 py-2 rounded-xl border bg-white">
              {plans.map((p: { _id: string; name: string; dailyPrice: number }) => (
                <option key={p._id} value={p._id}>{p.name} (+INR {p.dailyPrice}/day)</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="font-semibold text-slate-600 block">Optional Add-ons</label>
            {[['GPS_NAV', 'GPS Unit (+250/d)'], ['CHILD_SEAT', 'Child Seat (+350/d)'], ['EXTRA_DRIVER', 'Additional Driver (+500/d)']].map(([code, lbl]) => (
              <label key={code} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={optionalServices.includes(code)}
                  onChange={(e) => setOptionalServices(e.target.checked ? [...optionalServices, code] : optionalServices.filter((x) => x !== code))}
                />
                <span>{lbl}</span>
              </label>
            ))}
          </div>
          <input placeholder="Coupon (DRIVE20 / WEEKEND500)" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} className="w-full px-3 py-2 rounded-xl border uppercase" />
        </div>

        {pricing && (
          <div className="space-y-1.5 text-xs border-t border-b py-3">
            <div className="flex justify-between"><span>Base Rental ({quoteQ.data.durationDays}d)</span><span>INR {pricing.baseRental}</span></div>
            {pricing.weekendSurcharge > 0 && <div className="flex justify-between"><span>Weekend Tariff</span><span>INR {pricing.weekendSurcharge}</span></div>}
            <div className="flex justify-between"><span>Insurance</span><span>INR {pricing.insuranceCharge}</span></div>
            <div className="flex justify-between"><span>Extras & One-Way</span><span>INR {pricing.extrasCharge + pricing.oneWayFee}</span></div>
            <div className="flex justify-between"><span>GST (18%)</span><span>INR {pricing.taxAmount}</span></div>
            <div className="flex justify-between"><span>Refundable Deposit</span><span>INR {pricing.securityDeposit}</span></div>
            {pricing.discountAmount > 0 && <div className="flex justify-between text-emerald-600 font-bold"><span>Coupon Discount</span><span>- INR {pricing.discountAmount}</span></div>}
            <div className="flex justify-between text-base font-black pt-1.5"><span>Total Payable</span><span>INR {pricing.totalPayable}</span></div>
          </div>
        )}

        <button
          disabled={bookMut.isPending}
          onClick={() => (user ? bookMut.mutate() : navigate('/login'))}
          className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          <Shield className="w-4 h-4" />
          {bookMut.isPending ? 'Processing Simulator Payment...' : 'Reserve & Pay (Simulator)'}
        </button>
      </div>
    </div>
  );
}
