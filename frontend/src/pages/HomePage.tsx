import { useQuery } from '@tanstack/react-query';
import { Calendar, Fuel, Search, ShieldCheck, Star, Users } from 'lucide-react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { RootState } from '../store';
import { Vehicle } from '../types';

export function HomePage() {
  const { selectedCity } = useSelector((s: RootState) => s.auth);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [transmission, setTransmission] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [sortBy, setSortBy] = useState('rating');

  const refsQ = useQuery({
    queryKey: ['dh-refs'],
    queryFn: async () => (await api.get('/reference-data')).data.data,
  });

  const fleetQ = useQuery({
    queryKey: ['dh-vehicles', selectedCity, search, category, transmission, fuelType, sortBy],
    queryFn: async () =>
      (
        await api.get('/vehicles', {
          params: {
            city: selectedCity === 'All Cities' ? undefined : selectedCity,
            q: search || undefined,
            category: category || undefined,
            transmission: transmission || undefined,
            fuelType: fuelType || undefined,
            sortBy,
            limit: 36,
          },
        })
      ).data.data,
  });

  const vehicles: Vehicle[] = fleetQ.data?.items || [];
  const categories = refsQ.data?.categories || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white p-8 md:p-12 shadow-xl">
        <div className="max-w-3xl space-y-5">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" /> 100+ Verified Self-Drive Cars Across 10 Indian Cities
          </span>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
            Drive Executive Hatchbacks, SUVs, EVs & Luxury Saloons.
          </h1>
          <p className="text-slate-300 text-sm md:text-base">
            Real-time branch fleet availability, transparent insurance plans, and seamless pickup/return inspections.
          </p>
          <div className="grid sm:grid-cols-4 gap-3 pt-2">
            <div className="sm:col-span-2 flex items-center gap-2 bg-white text-slate-900 rounded-xl px-3.5 py-2.5">
              <Search className="w-4 h-4 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Creta, Innova, Nexon EV, BMW..." className="w-full text-sm focus:outline-none bg-transparent" />
            </div>
            <select value={transmission} onChange={(e) => setTransmission(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold">
              <option value="">Any Transmission</option>
              <option value="Automatic">Automatic</option>
              <option value="Manual">Manual</option>
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold">
              <option value="rating">Top Rated</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => setCategory('')} className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${!category ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-200'}`}>
            All Categories
          </button>
          {categories.map((c: { _id: string; name: string }) => (
            <button
              key={c._id}
              onClick={() => setCategory(category === c.name ? '' : c.name)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold border ${category === c.name ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-200'}`}
            >
              {c.name}
            </button>
          ))}
        </div>
        <select value={fuelType} onChange={(e) => setFuelType(e.target.value)} className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold">
          <option value="">All Fuel Types</option>
          <option value="Petrol">Petrol</option>
          <option value="Diesel">Diesel</option>
          <option value="Electric">Electric</option>
        </select>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Available Fleet ({fleetQ.data?.total || vehicles.length} vehicles)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {vehicles.map((v) => (
            <Link key={v._id} to={`/vehicles/${v._id}`} className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col">
              <div className="relative h-44 bg-slate-100 overflow-hidden">
                <img src={v.images[0]} alt={`${v.brand} ${v.modelName}`} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-[11px] font-bold flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-500" /> {v.avgRating}
                </span>
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-semibold">
                  {v.categoryName}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{v.brand} {v.modelName}</h3>
                  <p className="text-xs text-slate-500">{v.city} · {v.registrationNumber}</p>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1"><Fuel className="w-3 h-3" /> {v.fuelType}</span>
                  <span>{v.transmission}</span>
                  <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {v.seatingCapacity}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-base font-black text-blue-700 dark:text-blue-400">INR {v.pricePerDay}</span>
                    <span className="text-[11px] text-slate-400"> /day</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600">
                    <Calendar className="w-3.5 h-3.5" /> Book
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
