import Image from './NextImage';
import { ArrowLeft, ArrowRight, Box, Building2, Camera, Check, ChevronLeft, ChevronRight, Clock, Copy, MapPin, Navigation, Scale, ShieldCheck, Snowflake, Sprout, Star, Thermometer, Truck, UserRound, Users, Warehouse } from "lucide-react";
import { useState } from "react";
import { ProduceHubsHero } from './SectionHeroCarousel';
import VerifiedReviews from './VerifiedReviews';

export { ProduceHubsHero };

function getStorageMeta(storageType) {
  const normalized = String(storageType || 'Cold Storage').toLowerCase();
  if (normalized.includes('cold') && normalized.includes('normal')) {
    return {
      label: storageType || 'Cold & Normal',
      Icon: Warehouse,
      className: 'text-[#064e3b] border-[#b7e4c7]',
      iconClass: 'text-[#087c53]',
    };
  }
  if (normalized.includes('normal')) {
    return {
      label: storageType || 'Normal Storage',
      Icon: Warehouse,
      className: 'text-[#92400e] border-[#fde68a]',
      iconClass: 'text-[#b45309]',
    };
  }
  return {
    label: storageType || 'Cold Storage',
    Icon: Snowflake,
    className: 'text-[#075985] border-[#bae6fd]',
    iconClass: 'text-[#0284c7]',
  };
}

function HubPhoto({ src, alt, sizes, eager = false }) {
  const [failed, setFailed] = useState("");
  return src && failed !== src ? <Image
    src={src}
    alt={alt}
    fill
    unoptimized={typeof src === "string" && src.startsWith("/farmforus/")}
    loading={eager ? "eager" : "lazy"}
    sizes={sizes}
    onError={() => setFailed(src)}
    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
  /> : <span
    className="absolute inset-0 grid place-items-center bg-[#E4EFE0] text-[#147A3E]"
    role="img"
    aria-label={`${alt} — image unavailable`}
  ><Building2 size={36} strokeWidth={1.5} /></span>;
}

function HubCard({ hub, onView }) {
  const hasRating = typeof hub.rating === "number" && hub.rating > 0;
  const storageType = hub.storageType || 'Cold Storage';
  const storage = getStorageMeta(storageType);
  const StorageIcon = storage.Icon;
  const photoCount = Array.isArray(hub.gallery) && hub.gallery.length > 0
    ? hub.gallery.length
    : Number(hub.photoCount || (hub.image ? 1 : 0));
  const capacity = hub.capacity || '250 Metric Tons';
  const address = hub.address || hub.location || 'India';
  const produceList = Array.isArray(hub.produceTypes) && hub.produceTypes.length > 0
    ? hub.produceTypes
    : Array.isArray(hub.storableProduce) && hub.storableProduce.length > 0
      ? hub.storableProduce
      : ['Leafy Greens', 'Fresh Tomatoes', 'Root Vegetables'];
  const visibleTags = produceList.slice(0, 3);
  const extraCount = Math.max(0, produceList.length - visibleTags.length);

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#D5E5CE] bg-white shadow-[0_6px_22px_#0b3b1e0d] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#147A3E]/45 hover:shadow-[0_14px_32px_#0b3b1e16]">
      <div className="p-2.5 pb-0">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[16px] bg-[#E4EFE0]">
          <button
            type="button"
            onClick={onView}
            aria-label={`View ${hub.name}`}
            className="absolute inset-0"
          >
            <HubPhoto src={hub.image} alt={hub.name} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
          </button>

          {/* Storage type badge top-left */}
          <span className={`pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full border bg-white/95 px-2.5 py-1 text-[11px] font-extrabold shadow-sm backdrop-blur-[2px] ${storage.className}`}>
            <StorageIcon size={12} className={storage.iconClass} />
            {storage.label}
          </span>

          {/* Rating badge top-right */}
          {hasRating && (
            <span className="pointer-events-none absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-[#D5E5CE]/80 bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-[#0B3B1E] shadow-sm backdrop-blur-[2px]">
              <Star size={12} className="fill-[#147A3E] text-[#147A3E]" />
              {hub.rating.toFixed(1)}
            </span>
          )}

          {/* Photo count badge bottom-right */}
          {photoCount > 0 && (
            <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-[#062d21]/75 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-[2px]">
              <Camera size={12} />
              {photoCount} photo{photoCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 pt-3.5">
        <button
          type="button"
          onClick={onView}
          className="block text-left font-display text-[17px] leading-snug font-bold tracking-[-.02em] text-[#0B3B1E] transition-colors hover:text-[#147A3E]"
        >
          {hub.name}
        </button>

        <div className="mt-2 grid gap-1.5 text-xs text-[#334652]">
          <p className="flex min-w-0 items-center gap-1.5 font-semibold text-[#0B3B1E]">
            <Box size={13} className="shrink-0 text-[#147A3E]" />
            <span className="truncate">{capacity}</span>
          </p>
          <p className="flex min-w-0 items-start gap-1.5 font-medium text-[#52645a]">
            <MapPin size={13} className="mt-0.5 shrink-0 text-[#147A3E]" />
            <span className="line-clamp-2 leading-snug">{address}</span>
          </p>
        </div>

        {/* Storable produce chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {visibleTags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[#d9ead3] bg-[#EEF4EB] px-2.5 py-0.5 text-[11px] font-bold text-[#0B3B1E]"
            >
              {tag}
            </span>
          ))}
          {extraCount > 0 && (
            <span className="rounded-full bg-[#d8f3df] px-2.5 py-0.5 text-[11px] font-extrabold text-[#064e3b]">
              +{extraCount} more
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={onView}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#147A3E] px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#0B3B1E]"
          >
            View Hub &amp; Photos <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}

const STORAGE_FILTERS = [
  { id: 'all', label: 'All', Icon: null },
  { id: 'cold', label: 'Cold Storage', Icon: Snowflake },
  { id: 'normal', label: 'Normal Storage', Icon: Warehouse },
  { id: 'both', label: 'Cold & Normal Storage', Icon: null },
];

function getHubStorageCategory(hub) {
  const normalized = String(hub?.storageType || 'Cold Storage').toLowerCase();
  const hasCold = normalized.includes('cold');
  const hasNormal = normalized.includes('normal');
  if (hasCold && hasNormal) return 'both';
  if (hasNormal) return 'normal';
  return 'cold';
}

function StorageTypeFilterBar({ activeFilter, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter hubs by storage type">
      {STORAGE_FILTERS.map(({ id, label, Icon }) => {
        const active = activeFilter === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={active}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs sm:text-[13px] font-extrabold transition-colors whitespace-nowrap ${
              active
                ? 'border-[#0B3B1E] bg-[#0B3B1E] text-white shadow-sm'
                : 'border-[#D5E5CE] bg-white text-[#0B3B1E] hover:border-[#147A3E] hover:bg-[#FAFBF7]'
            }`}
          >
            {Icon && <Icon size={14} className={active ? 'text-[#a3efb0]' : 'text-[#0B3B1E]/80'} />}
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

function HubsEmptyState({ filterLabel, onReset }) {
  return <div className="grid justify-items-center rounded-[24px] border border-[#D5E5CE] bg-[#FAFBF7] px-6 py-12 text-center shadow-[0_6px_22px_#0b3b1e0a]"><span className="grid size-14 place-items-center rounded-2xl border border-[#D5E5CE] bg-[#EEF4EB] text-[#147A3E]"><Building2 size={26} strokeWidth={1.7} /></span><h3 className="mt-4 font-display text-xl font-bold text-[#0B3B1E]">
        {filterLabel ? `No ${filterLabel} Hubs Found` : 'No Storage Hubs Published Yet'}
      </h3><p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#0B3B1E]/70">
        {filterLabel
          ? `There are currently no published hubs matching "${filterLabel}". Try viewing all storage types.`
          : 'Only genuine cold storage and produce hubs created and published by verified owners appear here. Check back soon as new facilities join the network.'}
      </p>{filterLabel && onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-4 inline-flex min-h-10 items-center rounded-full bg-[#147A3E] px-5 text-xs font-extrabold text-white transition hover:bg-[#0B3B1E]"
        >
          Show All Hubs
        </button>
      )}</div>;
}

export function LocalHubsSection({ hubs, onExploreAll, onViewHub }) {
  const [storageFilter, setStorageFilter] = useState('all');
  const publishedHubs = hubs.filter((h) => h.published);
  const filteredHubs = storageFilter === 'all'
    ? publishedHubs
    : publishedHubs.filter((h) => getHubStorageCategory(h) === storageFilter);
  const activeFilterObj = STORAGE_FILTERS.find((f) => f.id === storageFilter);

  return (
    <section className="mt-10 rounded-[28px] border border-[#D5E5CE] bg-[#EEF4EB] px-4 py-7 sm:mt-14 sm:px-7 sm:py-9">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-6">
        <div className="max-w-xl">
          <p className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[.16em] text-[#147A3E] uppercase">
            <span className="size-1.5 rounded-full bg-[#147A3E]" />
            Browse By Storage Type
          </p>
          <h2 className="font-display text-[28px] leading-tight font-bold tracking-[-.038em] text-[#0B3B1E] sm:text-[34px]">
            Storage Hubs &amp; Warehouses
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[#0B3B1E]/75">
            Compare cold storage and normal storage hubs by capacity, supported produce types, live facility photos, and address.
          </p>
        </div>
        <StorageTypeFilterBar activeFilter={storageFilter} onChange={setStorageFilter} />
      </div>
      {filteredHubs.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {filteredHubs.slice(0, 4).map((hub) => (
            <HubCard key={hub.id} hub={hub} onView={() => onViewHub(hub.id)} />
          ))}
        </div>
      ) : (
        <HubsEmptyState
          filterLabel={storageFilter !== 'all' ? activeFilterObj?.label : null}
          onReset={() => setStorageFilter('all')}
        />
      )}
    </section>
  );
}

export function AllHubsView({ hubs, onViewHub }) {
  const [storageFilter, setStorageFilter] = useState('all');
  const publishedHubs = hubs.filter((h) => h.published);
  const filteredHubs = storageFilter === 'all'
    ? publishedHubs
    : publishedHubs.filter((h) => getHubStorageCategory(h) === storageFilter);
  const activeFilterObj = STORAGE_FILTERS.find((f) => f.id === storageFilter);

  return (
    <>
      <ProduceHubsHero />
      <div className="rounded-[28px] border border-[#D5E5CE] bg-[#EEF4EB] px-4 py-7 sm:px-7 sm:py-9">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[.16em] text-[#147A3E] uppercase">
              <span className="size-1.5 rounded-full bg-[#147A3E]" />
              Browse By Storage Type
            </p>
            <h1 className="font-display text-3xl leading-tight font-bold tracking-[-.035em] text-[#0B3B1E] sm:text-4xl">
              Storage Hubs &amp; Warehouses
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#0B3B1E]/75">
              Compare cold storage and normal storage hubs by capacity, supported produce types, live facility photos, and address.
            </p>
          </div>
          <StorageTypeFilterBar activeFilter={storageFilter} onChange={setStorageFilter} />
        </div>
        {filteredHubs.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {filteredHubs.map((hub) => (
              <HubCard key={hub.id} hub={hub} onView={() => onViewHub(hub.id)} />
            ))}
          </div>
        ) : (
          <HubsEmptyState
            filterLabel={storageFilter !== 'all' ? activeFilterObj?.label : null}
            onReset={() => setStorageFilter('all')}
          />
        )}
      </div>
    </>
  );
}

export function HubDetailView({ hub, backLabel, onBack, onVisitFarms, allHubs = [], onViewHub }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeZone, setActiveZone] = useState(0);
  const [copied, setCopied] = useState(false);

  const hasRating = typeof hub.rating === "number" && hub.rating > 0;
  const storageType = hub.storageType || 'Cold Storage';
  const storage = getStorageMeta(storageType);
  const StorageIcon = storage.Icon;
  const isCold = storageType.toLowerCase().includes('cold');
  const isNormal = storageType.toLowerCase().includes('normal');
  const tempLabel = hub.temperature || (isCold && isNormal ? '2°C – 5°C & Ambient' : isNormal ? 'Ambient / Dry' : '2°C – 5°C');
  const capacity = hub.capacity || '250 Metric Tons';
  const address = hub.address || hub.location || 'India';
  const mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(hub.address ?? `${hub.name}, ${hub.location}`)}&z=14&output=embed`;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hub.address ?? `${hub.name}, ${hub.location}`)}`;

  const galleryRaw = Array.isArray(hub.gallery) && hub.gallery.length > 0
    ? hub.gallery.map((g) => (typeof g === 'string' ? g : g?.url || g?.src || '')).filter(Boolean)
    : [];
  const photos = galleryRaw.length > 0 ? galleryRaw : (hub.image ? [hub.image] : []);
  const currentPhoto = photos[slideIdx] || hub.image;

  const produceList = Array.isArray(hub.produceTypes) && hub.produceTypes.length > 0
    ? hub.produceTypes
    : Array.isArray(hub.storableProduce) && hub.storableProduce.length > 0
      ? hub.storableProduce
      : ['Leafy Greens', 'Fresh Tomatoes', 'Root Vegetables'];

  const zoneTitles = ['Cold Chamber', 'Produce Sorting', 'Crate Stacking', 'Loading Bay', 'Hub Exterior'];
  const zoneDescs = [
    'Temperature-controlled storage & inspection bay',
    'Freshly graded farm harvests ready for storage',
    'Clean, ventilated crate organization zones',
    'Covered drop-off & refrigerated dispatch dock',
    'Verified facility & easy truck access',
  ];

  const amenities = [
    { Icon: StorageIcon, title: storage.label, desc: tempLabel },
    { Icon: Scale, title: 'Weighbridge & grading', desc: 'Transparent harvest weighing' },
    { Icon: Truck, title: 'Loading dock access', desc: 'Covered drop-off & pickup' },
    { Icon: Box, title: 'Clean crate stacking', desc: 'Organized produce zones' },
    { Icon: Users, title: hub.connectedFarms ? `${hub.connectedFarms} connected farms` : 'Local grower network', desc: 'Community storage hub' },
    { Icon: ShieldCheck, title: 'Verified hub operator', desc: `Managed by ${hub.ownerName || 'Verified Host'}` },
  ];

  const moreHubs = (allHubs || []).filter((h) => h.published && h.id !== hub.id).slice(0, 4);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="animate-farm-fade space-y-6 pb-8">
      {/* Top back bar & location */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D5E5CE] bg-[#FAFBF7] px-4 text-sm font-extrabold text-[#0B3B1E] transition hover:bg-[#EEF4EB]"
        >
          <ArrowLeft size={16} /> Back to {backLabel}
        </button>
        {hub.location && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E5CE] bg-white px-3.5 py-1.5 text-xs font-bold text-[#147A3E]">
            <MapPin size={13} /> {hub.location}
          </span>
        )}
      </div>

      {/* Main Hero Card */}
      <article className="overflow-hidden rounded-[26px] border border-[#D5E5CE] bg-white shadow-[0_10px_32px_#0b3b1e0f]">
        <div className="relative h-[220px] w-full overflow-hidden bg-[#E4EFE0] sm:h-[300px] lg:h-[360px]">
          <HubPhoto src={currentPhoto} alt={hub.name} sizes="(max-width: 1024px) 100vw, 1100px" eager />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent" />

          {/* Top-left badges */}
          <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1 rounded-full border bg-white/95 px-3 py-1 text-xs font-extrabold shadow-sm ${storage.className}`}>
              <StorageIcon size={13} className={storage.iconClass} /> {storage.label}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D5E5CE] bg-white/95 px-3 py-1 text-xs font-extrabold text-[#0B3B1E] shadow-sm">
              <ShieldCheck size={13} className="text-[#147A3E]" /> Verified Hub
            </span>
            {photos.length > 1 && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#147A3E] px-3 py-1 text-xs font-bold text-white shadow-sm">
                <span className="size-1.5 rounded-full bg-[#a3efb0]" /> Live Views
              </span>
            )}
          </div>

          {/* Prev/Next arrows */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => setSlideIdx((p) => (p - 1 + photos.length) % photos.length)}
                className="absolute top-1/2 left-3 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#0B3B1E] shadow transition hover:bg-white"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setSlideIdx((p) => (p + 1) % photos.length)}
                className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#0B3B1E] shadow transition hover:bg-white"
              >
                <ChevronRight size={18} />
              </button>
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
                {photos.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Photo ${i + 1}`}
                    onClick={() => setSlideIdx(i)}
                    className={`h-1.5 rounded-full transition-all ${i === slideIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/60'}`}
                  />
                ))}
              </div>
              <span className="pointer-events-none absolute right-3.5 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                <Camera size={12} /> {slideIdx + 1} / {photos.length}
              </span>
            </>
          )}
        </div>

        {/* Hero Details Body */}
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-xs font-extrabold tracking-[.15em] text-[#147A3E] uppercase">
                Storage Hub &amp; Warehouse
              </p>
              <h1 className="font-display text-2xl leading-tight font-bold tracking-[-.035em] text-[#0B3B1E] sm:text-4xl">
                {hub.name}
              </h1>
              {hub.description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#0B3B1E]/75 sm:text-base">
                  {hub.description}
                </p>
              )}
            </div>
            <div className="shrink-0 rounded-2xl border border-[#D5E5CE] bg-[#EEF4EB] px-4 py-3 text-right">
              <p className="text-[10px] font-extrabold tracking-[.12em] text-[#147A3E] uppercase">Total Capacity</p>
              <p className="mt-0.5 font-display text-lg font-bold text-[#0B3B1E] sm:text-xl">{capacity}</p>
            </div>
          </div>

          {/* Address, Operator, Rating, Farms */}
          <div className="mt-5 grid gap-3 border-t border-[#E4EFE0] pt-4 text-sm sm:grid-cols-2">
            <p className="flex items-start gap-2 font-medium text-[#334652]">
              <MapPin size={16} className="mt-0.5 shrink-0 text-[#147A3E]" />
              <span>{address}</span>
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[#0B3B1E]">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <UserRound size={15} className="text-[#147A3E]" />
                Operator: <strong>{hub.ownerName || 'Verified Host'}</strong>
              </span>
              {hasRating && (
                <span className="inline-flex items-center gap-1 font-bold">
                  <Star size={14} className="fill-amber-400 text-amber-400" />
                  {hub.rating.toFixed(1)}
                  {hub.reviewCount ? <span className="font-medium text-[#52645a]">({hub.reviewCount} reviews)</span> : null}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Users size={15} className="text-[#147A3E]" />
                {hub.connectedFarms ? `${hub.connectedFarms} Farms` : 'Local Growers'}
              </span>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={onVisitFarms}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#147A3E] px-5 text-sm font-extrabold text-white transition hover:bg-[#0B3B1E]"
            >
              <Box size={16} /> Explore Nearby Farms
            </button>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D5E5CE] bg-white px-5 text-sm font-extrabold text-[#0B3B1E] transition hover:bg-[#EEF4EB]"
            >
              <Navigation size={16} className="text-[#147A3E]" /> Get Directions
            </a>
          </div>
        </div>
      </article>

      {/* 4 Quick Spec Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { Icon: StorageIcon, label: 'Storage Type', value: storage.label, tint: 'bg-[#e6f4fb] text-[#0284c7]' },
          { Icon: Box, label: 'Capacity', value: capacity, tint: 'bg-[#e6f6ec] text-[#147A3E]' },
          { Icon: Thermometer, label: 'Temperature', value: tempLabel, tint: 'bg-[#f3e8ff] text-[#7e22ce]' },
          { Icon: Clock, label: 'Opening Hours', value: hub.openingHours ?? 'Contact hub', tint: 'bg-[#fef3c7] text-[#b45309]' },
        ].map(({ Icon, label, value, tint }) => (
          <div key={label} className="flex items-center gap-3 rounded-2xl border border-[#D5E5CE] bg-white p-3.5 shadow-[0_4px_14px_#0b3b1e08]">
            <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tint}`}>
              <Icon size={18} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold tracking-wider text-[#52645a] uppercase">{label}</p>
              <p className="truncate text-sm font-extrabold text-[#0B3B1E]">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Live Facility Views — Expanding Gallery */}
      {photos.length > 0 && (
        <section className="rounded-[26px] border border-[#D5E5CE] bg-white p-5 sm:p-7 shadow-[0_6px_22px_#0b3b1e08]">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[.15em] text-[#147A3E] uppercase">
                <span className="size-1.5 rounded-full bg-[#147A3E]" /> Live Facility Views
              </p>
              <h2 className="font-display text-2xl font-bold tracking-[-.03em] text-[#0B3B1E] sm:text-3xl">
                Inside This Storage Hub
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-[#52645a]">
                Hover or tap any zone to expand chambers, sorting lines, and dispatch docks.
              </p>
            </div>
            {photos.length > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous zone"
                  onClick={() => setActiveZone((z) => (z - 1 + photos.length) % photos.length)}
                  className="grid size-9 place-items-center rounded-full border border-[#D5E5CE] bg-[#FAFBF7] text-[#0B3B1E] hover:bg-[#EEF4EB]"
                >
                  <ArrowLeft size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Next zone"
                  onClick={() => setActiveZone((z) => (z + 1) % photos.length)}
                  className="grid size-9 place-items-center rounded-full border border-[#D5E5CE] bg-[#FAFBF7] text-[#0B3B1E] hover:bg-[#EEF4EB]"
                >
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>
          <div className="flex h-[240px] gap-2.5 overflow-x-auto sm:h-[300px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {photos.map((src, i) => {
              const isActive = i === activeZone;
              return (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  onMouseEnter={() => setActiveZone(i)}
                  onClick={() => setActiveZone(i)}
                  className={`relative h-full overflow-hidden rounded-2xl bg-[#143829] text-left transition-all duration-500 ${
                    isActive ? 'min-w-[240px] flex-[3]' : 'min-w-[88px] flex-1'
                  }`}
                >
                  <HubPhoto src={src} alt={zoneTitles[i % zoneTitles.length]} sizes="(max-width: 768px) 80vw, 50vw" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute right-3 bottom-3 left-3 text-white">
                    <span className="mb-1 inline-flex size-6 items-center justify-center rounded-md bg-white/20 backdrop-blur-sm">
                      <Camera size={12} />
                    </span>
                    <p className={`font-display font-bold leading-tight ${isActive ? 'text-lg sm:text-xl' : 'text-xs'}`}>
                      {zoneTitles[i % zoneTitles.length]}
                    </p>
                    {isActive && (
                      <p className="mt-1 text-xs text-white/85 line-clamp-2">
                        {zoneDescs[i % zoneDescs.length]}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Products Stored At This Hub */}
      <section className="rounded-[26px] border border-[#D5E5CE] bg-white p-5 sm:p-7 shadow-[0_6px_22px_#0b3b1e08]">
        <div className="mb-4">
          <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[.15em] text-[#147A3E] uppercase">
            <span className="size-1.5 rounded-full bg-[#147A3E]" /> Supported Produce
          </p>
          <h2 className="font-display text-2xl font-bold tracking-[-.03em] text-[#0B3B1E] sm:text-3xl">
            Products Stored At This Hub
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-[#52645a]">
            Key crops and harvests suited for this facility&apos;s storage chambers.
          </p>
        </div>
        <div className="flex gap-3.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 lg:grid-cols-4 sm:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {produceList.map((item, i) => (
            <div
              key={item}
              className="relative h-[190px] w-[220px] shrink-0 overflow-hidden rounded-2xl bg-[#143829] sm:w-auto"
            >
              <HubPhoto
                src={photos[i % Math.max(1, photos.length)] || hub.image}
                alt={item}
                sizes="(max-width: 640px) 220px, 25vw"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute right-3.5 bottom-3.5 left-3.5 text-white">
                <p className="font-display text-base font-bold leading-snug">{item}</p>
                <p className="mt-0.5 text-[11px] text-white/80">
                  {isNormal && !isCold ? 'Ventilated dry storage' : 'High-humidity fresh chamber'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Facility Amenities & Capabilities */}
      <section className="rounded-[26px] border border-[#D5E5CE] bg-white p-5 sm:p-7 shadow-[0_6px_22px_#0b3b1e08]">
        <div className="mb-4">
          <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[.15em] text-[#147A3E] uppercase">
            <span className="size-1.5 rounded-full bg-[#147A3E]" /> What This Hub Offers
          </p>
          <h2 className="font-display text-2xl font-bold tracking-[-.03em] text-[#0B3B1E] sm:text-3xl">
            Facility Amenities &amp; Capabilities
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {amenities.map(({ Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3 rounded-2xl border border-[#E4EFE0] bg-[#FAFBF7] p-3.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#EEF4EB] text-[#147A3E]">
                <Icon size={17} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#0B3B1E]">{title}</p>
                <p className="text-xs text-[#52645a]">{desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 border-t border-[#E4EFE0] pt-4">
          <p className="mb-2.5 text-[11px] font-extrabold tracking-[.12em] text-[#52645a] uppercase">
            All Accepted Produce ({produceList.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {produceList.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D5E5CE] bg-[#FAFBF7] px-3 py-1 text-xs font-bold text-[#0B3B1E]"
              >
                <Check size={13} className="text-[#147A3E]" /> {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Find This Storage Hub */}
      <section className="overflow-hidden rounded-[26px] border border-[#D5E5CE] bg-white shadow-[0_6px_22px_#0b3b1e08]">
        <div className="p-5 pb-3 sm:p-7 sm:pb-4">
          <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[.15em] text-[#147A3E] uppercase">
            <span className="size-1.5 rounded-full bg-[#147A3E]" /> How To Reach This Hub
          </p>
          <h2 className="font-display text-2xl font-bold tracking-[-.03em] text-[#0B3B1E] sm:text-3xl">
            Find This Storage Hub
          </h2>
        </div>
        <div className="h-[240px] w-full bg-[#EEF4EB] sm:h-[300px]">
          <iframe
            title={`Map for ${hub.name}`}
            src={mapUrl}
            className="block h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D5E5CE] bg-[#FAFBF7] p-4 sm:p-5">
          <div>
            <p className="text-sm font-extrabold text-[#0B3B1E]">{hub.name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-[#52645a]">
              <MapPin size={13} className="shrink-0 text-[#147A3E]" />
              <span>{address}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyAddress}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#D5E5CE] bg-white px-4 text-xs font-extrabold text-[#0B3B1E] transition hover:bg-[#EEF4EB]"
            >
              {copied ? <Check size={14} className="text-[#147A3E]" /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy Address'}
            </button>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#147A3E] px-4 text-xs font-extrabold text-white transition hover:bg-[#0B3B1E]"
            >
              <Navigation size={14} /> Get Directions
            </a>
          </div>
        </div>
      </section>

      {/* Verified Reviews */}
      <VerifiedReviews
        id="hub-reviews"
        kicker="Farmer & buyer feedback"
        title="Verified Customer Reviews"
        initialReviews={hub.reviews ?? []}
        defaultRating={hub.rating ?? 0}
      />

      {/* More Storage Hubs */}
      {moreHubs.length > 0 && (
        <section className="rounded-[26px] border border-[#D5E5CE] bg-[#EEF4EB] p-5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[.15em] text-[#147A3E] uppercase">
                <span className="size-1.5 rounded-full bg-[#147A3E]" /> Keep Exploring
              </p>
              <h2 className="font-display text-2xl font-bold tracking-[-.03em] text-[#0B3B1E] sm:text-3xl">
                More Storage Hubs
              </h2>
            </div>
            <button
              type="button"
              onClick={onVisitFarms}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#147A3E] hover:underline"
            >
              Explore nearby farms <ArrowRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {moreHubs.map((h) => (
              <HubCard key={h.id} hub={h} onView={() => (onViewHub ? onViewHub(h.id) : onBack())} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
