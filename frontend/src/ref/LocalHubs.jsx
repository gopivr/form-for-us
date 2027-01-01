import Image from './NextImage';
import { ArrowLeft, ArrowRight, Building2, Clock, MapPin, Navigation, Sprout, Star, UserRound, Users } from "lucide-react";
import { useState } from "react";
import { ProduceHubsHero } from './SectionHeroCarousel';
import VerifiedReviews from './VerifiedReviews';

export { ProduceHubsHero };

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
  return <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#D5E5CE] bg-[#FAFBF7] shadow-[0_6px_22px_#0b3b1e0d] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#147A3E]/45 hover:shadow-[0_14px_32px_#0b3b1e16]"><div className="p-2.5 pb-0"><div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[16px] bg-[#E4EFE0]"><button
    type="button"
    onClick={onView}
    aria-label={`View ${hub.name}`}
    className="absolute inset-0"
  ><HubPhoto src={hub.image} alt={hub.name} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" /></button><span className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full border border-[#D5E5CE]/80 bg-[#FAFBF7]/95 px-2.5 py-1 text-[11px] font-extrabold tracking-wide text-[#0B3B1E] shadow-sm backdrop-blur-[2px]"><Sprout size={12} className="text-[#147A3E]" /> Farm Hub
          </span>{hasRating && <span className="pointer-events-none absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-[#D5E5CE]/80 bg-[#FAFBF7]/95 px-2.5 py-1 text-[11px] font-extrabold text-[#0B3B1E] shadow-sm backdrop-blur-[2px]"><Star size={12} className="fill-[#147A3E] text-[#147A3E]" />{hub.rating.toFixed(1)}</span>}</div></div><div className="flex flex-1 flex-col p-4 pt-3.5"><button
    type="button"
    onClick={onView}
    className="block text-left font-display text-lg leading-snug font-bold tracking-[-.02em] text-[#0B3B1E] transition-colors hover:text-[#147A3E]"
  >{hub.name}</button><div className="mt-2 grid gap-1 text-xs font-semibold text-[#0B3B1E]/75"><p className="flex min-w-0 items-center gap-1.5"><MapPin size={13} className="shrink-0 text-[#147A3E]" /><span className="truncate">{hub.location}</span></p><p className="flex min-w-0 items-center gap-1.5"><UserRound size={13} className="shrink-0 text-[#147A3E]" /><span className="truncate">{hub.ownerName}</span></p></div><p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-[#0B3B1E]/70">{hub.description}</p><div className="mt-auto pt-4"><button
    type="button"
    onClick={onView}
    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#147A3E] px-4 text-sm font-extrabold text-[#FAFBF7] transition-colors hover:bg-[#0B3B1E]"
  >
            View Hub <ArrowRight size={15} /></button></div></div></article>;
}

function HubsEmptyState() {
  return <div className="grid justify-items-center rounded-[24px] border border-[#D5E5CE] bg-[#FAFBF7] px-6 py-12 text-center shadow-[0_6px_22px_#0b3b1e0a]"><span className="grid size-14 place-items-center rounded-2xl border border-[#D5E5CE] bg-[#EEF4EB] text-[#147A3E]"><Building2 size={26} strokeWidth={1.7} /></span><h3 className="mt-4 font-display text-xl font-bold text-[#0B3B1E]">
        No Farm Hubs Published Yet
      </h3><p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#0B3B1E]/70">
        Only genuine hubs created and published by verified Farm Owners appear here. Check back soon as new community centers join the network.
      </p></div>;
}

export function LocalHubsSection({ hubs, onExploreAll, onViewHub }) {
  const publishedHubs = hubs.filter((h) => h.published);
  return <section className="mt-10 rounded-[28px] border border-[#D5E5CE] bg-[#EEF4EB] px-4 py-7 sm:mt-14 sm:px-7 sm:py-9"><div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-6"><div className="max-w-xl"><p className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[.16em] text-[#147A3E] uppercase"><span className="size-1.5 rounded-full bg-[#147A3E]" />
            Community Network
          </p><h2 className="font-display text-[28px] leading-tight font-bold tracking-[-.038em] text-[#0B3B1E] sm:text-[34px]">
            Local Hubs &amp; Farm Centers
          </h2><p className="mt-1 text-sm leading-relaxed text-[#0B3B1E]/75">
            Discover local farm hubs connecting communities with fresh produce and nearby farmers.
          </p></div><button
    type="button"
    onClick={onExploreAll}
    className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-[#D5E5CE] bg-[#FAFBF7] px-4 text-sm font-extrabold text-[#147A3E] shadow-sm transition-colors hover:border-[#147A3E] hover:bg-[#147A3E] hover:text-[#FAFBF7]"
  >
          Explore All Hubs <ArrowRight size={16} /></button></div><ProduceHubsHero compact />{publishedHubs.length > 0 ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">{publishedHubs.slice(0, 4).map((hub) => <HubCard key={hub.id} hub={hub} onView={() => onViewHub(hub.id)} />)}</div> : <HubsEmptyState />}</section>;
}

export function AllHubsView({ hubs, onViewHub }) {
  const publishedHubs = hubs.filter((h) => h.published);
  return <><ProduceHubsHero /><div className="rounded-[28px] border border-[#D5E5CE] bg-[#EEF4EB] px-4 py-7 sm:px-7 sm:py-9"><div className="mb-6 max-w-xl"><p className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-[.16em] text-[#147A3E] uppercase"><span className="size-1.5 rounded-full bg-[#147A3E]" />
          Community Network
        </p><h1 className="font-display text-3xl leading-tight font-bold tracking-[-.035em] text-[#0B3B1E] sm:text-4xl">
          Local Hubs &amp; Farm Centers
        </h1><p className="mt-1.5 text-sm leading-relaxed text-[#0B3B1E]/75">
          Discover local farm hubs connecting communities with fresh produce and nearby farmers.
        </p></div>{publishedHubs.length > 0 ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">{publishedHubs.map((hub) => <HubCard key={hub.id} hub={hub} onView={() => onViewHub(hub.id)} />)}</div> : <HubsEmptyState />}</div></>;
}

export function HubDetailView({ hub, backLabel, onBack, onVisitFarms }) {
  const hasRating = typeof hub.rating === "number" && hub.rating > 0;
  const mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(hub.address ?? `${hub.name}, ${hub.location}`)}&z=14&output=embed`;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hub.address ?? `${hub.name}, ${hub.location}`)}`;
  return <div className="animate-farm-fade"><div className="mb-4"><button
    type="button"
    onClick={onBack}
    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#D5E5CE] bg-[#FAFBF7] px-4 text-sm font-extrabold text-[#0B3B1E] transition hover:bg-[#EEF4EB]"
  ><ArrowLeft size={17} /> Back to {backLabel}</button></div><article className="overflow-hidden rounded-[26px] border border-[#D5E5CE] bg-[#FAFBF7] shadow-[0_10px_32px_#0b3b1e0f]"><div className="relative h-[180px] w-full overflow-hidden bg-[#E4EFE0] sm:h-[220px] md:h-[250px] lg:h-[280px] xl:h-[300px]"><HubPhoto src={hub.image} alt={hub.name} sizes="(max-width: 1024px) 100vw, 1100px" eager /><div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-1 rounded-full border border-[#D5E5CE] bg-[#FAFBF7]/95 px-3 py-1.5 text-xs font-extrabold text-[#0B3B1E] shadow-sm"><Sprout size={13} className="text-[#147A3E]" /> Farm Hub
            </span>{hasRating && <span className="inline-flex items-center gap-1 rounded-full border border-[#D5E5CE] bg-[#FAFBF7]/95 px-3 py-1.5 text-xs font-extrabold text-[#0B3B1E] shadow-sm"><Star size={13} className="fill-[#147A3E] text-[#147A3E]" /> {hub.rating.toFixed(1)}{hub.reviewCount ? ` (${hub.reviewCount})` : ""}</span>}</div></div><div className="grid gap-5 p-5 sm:p-7"><div><p className="mb-1 text-xs font-extrabold tracking-[.15em] text-[#147A3E] uppercase">Community Network</p><h1 className="font-display text-3xl leading-tight font-bold tracking-[-.035em] text-[#0B3B1E] sm:text-4xl">{hub.name}</h1><p className="mt-2.5 text-sm leading-relaxed text-[#0B3B1E]/80 sm:text-base">{hub.description}</p></div><div className="grid gap-3 sm:grid-cols-3"><div className="flex items-start gap-2.5 rounded-2xl border border-[#D5E5CE] bg-[#EEF4EB] p-3.5"><UserRound size={18} className="mt-0.5 shrink-0 text-[#147A3E]" /><div className="min-w-0"><p className="text-[11px] font-bold tracking-wide text-[#0B3B1E]/65 uppercase">Farm Owner</p><p className="truncate text-sm font-extrabold text-[#0B3B1E]">{hub.ownerName}</p></div></div><div className="flex items-start gap-2.5 rounded-2xl border border-[#D5E5CE] bg-[#EEF4EB] p-3.5"><Clock size={18} className="mt-0.5 shrink-0 text-[#147A3E]" /><div className="min-w-0"><p className="text-[11px] font-bold tracking-wide text-[#0B3B1E]/65 uppercase">Opening Hours</p><p className="text-sm font-extrabold text-[#0B3B1E]">{hub.openingHours ?? "Contact hub"}</p></div></div><div className="flex items-start gap-2.5 rounded-2xl border border-[#D5E5CE] bg-[#EEF4EB] p-3.5"><Users size={18} className="mt-0.5 shrink-0 text-[#147A3E]" /><div className="min-w-0"><p className="text-[11px] font-bold tracking-wide text-[#0B3B1E]/65 uppercase">Connected Farms</p><p className="text-sm font-extrabold text-[#0B3B1E]">{hub.connectedFarms ? `${hub.connectedFarms} nearby farms` : "Local growers"}</p></div></div></div><div className="overflow-hidden rounded-[20px] border border-[#D5E5CE] bg-white"><div className="h-[220px] w-full bg-[#EEF4EB] sm:h-[260px]"><iframe
    title={`Map for ${hub.name}`}
    src={mapUrl}
    className="block h-full w-full border-0"
    loading="lazy"
    referrerPolicy="no-referrer-when-downgrade"
  /></div><div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D5E5CE] bg-[#FAFBF7] p-4"><p className="flex min-w-0 items-center gap-2 text-sm font-semibold text-[#0B3B1E]"><MapPin size={16} className="shrink-0 text-[#147A3E]" /><span className="truncate">{hub.address ?? hub.location}</span></p><a
    href={directionsUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#147A3E] px-4 text-xs font-extrabold text-[#FAFBF7] transition hover:bg-[#0B3B1E]"
  ><Navigation size={14} /> Get Directions
              </a></div></div><div className="flex flex-wrap gap-3 pt-1"><button
    type="button"
    onClick={onVisitFarms}
    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#147A3E] px-5 text-sm font-extrabold text-[#FAFBF7] transition hover:bg-[#0B3B1E]"
  >
              Explore Nearby Farms <ArrowRight size={16} /></button></div></div></article><VerifiedReviews id="hub-reviews" kicker="Farmer & buyer feedback" title="Verified Customer Reviews" initialReviews={hub.reviews ?? []} defaultRating={hub.rating ?? 0} /></div>;
}
