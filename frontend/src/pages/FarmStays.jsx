import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BedDouble, MapPin, Search, Sparkles, Sprout, Star, Users, CalendarDays, Home as HomeIcon
} from 'lucide-react';
import { api } from '../services/api';

function parsePrice(value) {
  const num = parseFloat(String(value ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(num) ? num : 0;
}

function farmOffersStay(farm) {
  if (!farm) return false;
  if (farm.stayAvailable === true || farm.hasStay === true) return true;
  if (Array.isArray(farm.accommodations) && farm.accommodations.length > 0) return true;
  if (Number(farm.accommodationPrice) > 0) return true;
  return false;
}

export default function FarmStays() {
  const navigate = useNavigate();
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let mounted = true;
    api.getFarms()
      .then((data) => {
        if (mounted && Array.isArray(data)) {
          setFarms(data);
        }
      })
      .catch(() => {
        if (mounted) setFarms([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  const stayFarms = useMemo(() => {
    const offeringStays = farms.filter(farmOffersStay);
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return offeringStays;

    return offeringStays.filter((farm) => {
      const name = (farm.name || farm.farmName || '').toLowerCase();
      const location = (farm.location || '').toLowerCase();
      const vendor = (farm.vendorName || farm.hostName || farm.ownerName || '').toLowerCase();
      const accTitles = Array.isArray(farm.accommodations)
        ? farm.accommodations.map((a) => `${a?.title || ''} ${a?.description || ''}`).join(' ').toLowerCase()
        : '';
      return name.includes(trimmed) || location.includes(trimmed) || vendor.includes(trimmed) || accTitles.includes(trimmed);
    });
  }, [farms, query]);

  return (
    <div className="min-h-screen pb-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white py-14 sm:py-20">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-teal-400/15 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-2xl space-y-5 text-left">
            <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 backdrop-blur-sm px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-emerald-200">
              <BedDouble size={14} className="text-emerald-300" /> Rural Retreats & Overnight Stays
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight font-headings text-white">
              Farms Stay
            </h1>
            <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed font-body">
              Discover local farms offering peaceful overnight stays—from cozy cottages and mud-clay huts to eco-camping tents. View every host, stay option, and book your getaway directly.
            </p>

            {/* Search */}
            <div className="pt-2 max-w-xl">
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by farm name, host, location, or stay type..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium shadow-lg focus:outline-none focus:ring-4 focus:ring-emerald-400/40"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Listing */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 text-left">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-headings tracking-tight">
              Farms Offering Stays
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1 font-body">
              {loading
                ? 'Loading available farm stays...'
                : `${stayFarms.length} ${stayFarms.length === 1 ? 'farm stay' : 'farm stays'} currently available`}
            </p>
          </div>

          <Link
            to="/visit-farms"
            className="inline-flex items-center gap-2 bg-white hover:bg-emerald-600 text-slate-800 hover:text-white px-5 py-2.5 rounded-2xl border border-slate-200 text-xs font-black shadow-xs hover:shadow-md transition-all self-start sm:self-auto"
          >
            <Sprout size={14} />
            <span>Explore Day Visits</span>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((n) => (
              <div key={n} className="bg-white rounded-3xl border border-slate-100 h-96 animate-pulse shadow-sm" />
            ))}
          </div>
        ) : stayFarms.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/70 p-10 sm:p-14 text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <HomeIcon size={28} />
            </div>
            <h3 className="text-xl font-black text-slate-900 font-headings">
              {query.trim() ? 'No matching farm stays found' : 'No farms offering stays yet'}
            </h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto font-body">
              {query.trim()
                ? 'Try clearing your search or checking a different location.'
                : 'When local farm hosts publish overnight stays and accommodations, they will appear right here.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer transition-colors"
                >
                  Clear Search
                </button>
              )}
              <Link
                to="/visit-farms"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-brand hover:bg-brand-dark text-white font-bold text-xs shadow-sm transition-colors"
              >
                <span>Browse Visit Farms</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            {stayFarms.map((farm) => {
              const title = farm.name || farm.farmName || 'Local Farm Stay';
              const hostName = farm.vendorName || farm.hostName || farm.ownerName || 'Local Farm Host';
              const accommodations = Array.isArray(farm.accommodations) && farm.accommodations.length > 0
                ? farm.accommodations
                : Number(farm.accommodationPrice) > 0
                  ? [{ title: 'Standard Farm Stay', price: farm.accommodationPrice }]
                  : [];

              const prices = accommodations.map((a) => parsePrice(a?.price)).filter((p) => p > 0);
              const startingPrice = prices.length > 0 ? Math.min(...prices) : (Number(farm.accommodationPrice) || 0);

              return (
                <div
                  key={farm.id}
                  onClick={() => navigate(`/farm/${farm.id}`)}
                  className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-emerald-950/[0.06] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer group"
                >
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden bg-slate-900">
                    <img
                      src={farm.image || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80'}
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    <div className="absolute top-3 left-3 bg-emerald-600 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-xl shadow-md flex items-center gap-1">
                      <BedDouble size={12} /> Stay Available
                    </div>

                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-amber-300 text-[10px] font-black px-2.5 py-1 rounded-xl flex items-center gap-1 font-mono">
                      <Star size={11} className="fill-amber-300" /> {Number(farm.rating || 4.8).toFixed(1)}
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <h3 className="font-black text-lg font-headings leading-tight line-clamp-1">
                        {title}
                      </h3>
                      {farm.location && (
                        <p className="flex items-center gap-1 text-xs text-slate-200 font-medium mt-1 truncate">
                          <MapPin size={12} className="text-emerald-400 shrink-0" /> {farm.location}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                        <span className="flex items-center gap-1.5 truncate">
                          <Users size={13} className="text-emerald-600 shrink-0" /> Host: <strong className="text-slate-800">{hostName}</strong>
                        </span>
                        {farm.visitDays && (
                          <span className="flex items-center gap-1 text-[11px] shrink-0">
                            <CalendarDays size={12} className="text-emerald-600" /> {farm.visitDays}
                          </span>
                        )}
                      </div>

                      {farm.description && (
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 font-body">
                          {farm.description}
                        </p>
                      )}

                      {/* Available Accommodations */}
                      {accommodations.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <Sparkles size={11} className="text-emerald-600" /> Available Stay Options
                          </p>
                          <div className="space-y-1.5">
                            {accommodations.slice(0, 3).map((acc, idx) => (
                                <div
                                  key={idx}
                                  className="px-3 py-2 rounded-xl bg-emerald-50/70 border border-emerald-100 text-xs space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-bold text-slate-800 truncate">
                                      {acc?.title || 'Farm Stay Room'}
                                    </span>
                                    <span className="font-extrabold text-emerald-700 shrink-0 text-[11px]">
                                      Available
                                    </span>
                                  </div>
                                  {acc?.providesLocalFood && (
                                    <div className="text-[11px] text-emerald-800 font-medium pt-1 border-t border-emerald-100/80 space-y-1">
                                      <p className="font-bold">🍽️ Local Food Provided</p>
                                      {acc?.localFoodSchedule && Object.keys(acc.localFoodSchedule).length > 0 ? (
                                        <div className="space-y-1">
                                          {Object.entries(acc.localFoodSchedule)
                                            .filter(([, s]) => s && (s.from || s.to || (Array.isArray(s.items) && s.items.length > 0)))
                                            .map(([meal, s]) => (
                                              <div key={meal} className="bg-white/80 rounded-lg px-2 py-1 border border-emerald-100 text-[10px]">
                                                <span className="font-extrabold capitalize text-emerald-900">{meal}</span>
                                                {(s.from || s.to) && (
                                                  <span className="text-slate-500 ml-1">
                                                    ({s.from || ''}{s.from && s.to ? '–' : ''}{s.to || ''})
                                                  </span>
                                                )}
                                                {Array.isArray(s.items) && s.items.length > 0 && (
                                                  <p className="text-slate-600 font-medium">{s.items.join(', ')}</p>
                                                )}
                                              </div>
                                            ))}
                                        </div>
                                      ) : (
                                        <>
                                          {acc?.localFoodTimings && <span className="block text-slate-600">Timings: {acc.localFoodTimings}</span>}
                                          {acc?.localFoodTypes && <span className="block text-slate-600">Menu: {acc.localFoodTypes}</span>}
                                        </>
                                      )}
                                    </div>
                                  )}
                                </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Community Service</p>
                        <p className="text-xs font-extrabold text-emerald-700">
                          Contact Host to Stay
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/farm/${farm.id}`);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 shadow-sm active:scale-95 shrink-0 cursor-pointer"
                      >
                        <span>View Stay</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
