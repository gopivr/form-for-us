import Image from './NextImage';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BedDouble,
  CalendarDays,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  CreditCard,
  ExternalLink,
  Flame,
  LandPlot,
  MapPin,
  Minus,
  Moon,
  Navigation,
  Plus,
  ShieldCheck,
  Star,
  Sun,
  Trees,
  UserRound,
  Users,
  Utensils,
  UtensilsCrossed,
  X
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { money } from './farmModel';
import SelectField from './SelectField';
import VerifiedReviews from './VerifiedReviews';
function StayPhoto({
  src,
  alt,
  sizes,
  eager = false,
  className = ""
}) {
  const [failed, setFailed] = useState("");
  return src && failed !== src ? <Image
    src={src}
    alt={alt}
    fill
    unoptimized={typeof src === "string" && src.startsWith("/farmforus/")}
    loading={eager ? "eager" : "lazy"}
    sizes={sizes}
    onError={() => setFailed(src)}
    className={`object-cover ${className}`}
  /> : <span className="absolute inset-0 grid place-items-center bg-[#eaf3e8] text-brand" role="img" aria-label={`${alt} \u2014 image unavailable`}><BedDouble size={38} strokeWidth={1.5} /></span>;
}
function Stars({ rating, size = 15 }) {
  const rounded = Math.round(rating);
  return <span className="inline-flex items-center gap-0.5" aria-hidden="true">{[1, 2, 3, 4, 5].map((index) => <Star
    key={index}
    size={size}
    className={index <= rounded ? "fill-[#e69a1d] text-[#e69a1d]" : "fill-[#e5e7eb] text-[#e5e7eb]"}
  />)}</span>;
}
function SectionHeading({
  kicker,
  title,
  description,
  action
}) {
  return <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div className="min-w-0">{kicker && <p className="mb-1 flex items-center gap-1.5 text-xs font-extrabold tracking-[.14em] text-[#059669] uppercase"><span className="size-1.5 rounded-full bg-[#10B981]" />{kicker}</p>}<h2 className="font-display text-2xl leading-tight font-bold tracking-[-.03em] text-[#111827] sm:text-[28px]">{title}</h2>{description && <p className="mt-1 text-sm leading-relaxed text-[#6B7280]">{description}</p>}</div>{action}</div>;
}
function ModalShell({
  title,
  onClose,
  wide = false,
  children
}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
    return () => {
      el?.close();
    };
  }, []);
  return <dialog
    ref={ref}
    onCancel={(e) => {
      e.preventDefault();
      onClose();
    }}
    onClick={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
    aria-label={title}
    className={`fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] overflow-y-auto overscroll-contain rounded-[24px] border border-[#E5E7EB] bg-white p-0 text-[#111827] shadow-2xl backdrop:bg-[#071e17]/75 ${wide ? "max-w-[1160px]" : "max-w-[540px]"}`}
  ><div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white px-5 py-3.5"><h3 className="truncate font-display text-xl font-bold text-[#111827]">{title}</h3><button
    type="button"
    autoFocus
    onClick={onClose}
    aria-label="Close dialog"
    className="grid size-10 shrink-0 place-items-center rounded-xl text-[#064E3B] hover:bg-[#D1FAE5]"
  ><X size={20} /></button></div><div className={wide ? "p-4 sm:p-5" : "p-5"}>{children}</div></dialog>;
}
function addDays(dateStr, days) {
  const parsed = /* @__PURE__ */ new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  parsed.setDate(parsed.getDate() + days);
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  const d = String(parsed.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function calcNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 1;
  const a = (/* @__PURE__ */ new Date(`${checkIn}T00:00:00`)).getTime();
  const b = (/* @__PURE__ */ new Date(`${checkOut}T00:00:00`)).getTime();
  if (Number.isNaN(a) || Number.isNaN(b) || b <= a) return 1;
  return Math.max(1, Math.round((b - a) / 864e5));
}
export default function FarmStayDetail({
  farm,
  backLabel,
  viewer,
  customer,
  busy,
  demoMode,
  minDate,
  moreStays,
  onBack,
  onSignIn,
  onBook,
  onSelectStayFarm,
  onViewAllStays
}) {
  const stays = farm.stays ?? [];
  const showcaseProducts = farm.showcaseProducts ?? [];
  const availableStays = stays.filter((s) => s.available && (s.availableSlots ?? 1) > 0);
  const stayTotalSlots = stays.reduce((sum, s) => sum + (s.totalSlots ?? 1), 0);
  const stayAvailableSlots = stays.reduce((sum, s) => sum + (s.availableSlots ?? (s.available ? 1 : 0)), 0);
  const lowestNightly = useMemo(() => {
    const prices = stays.map((s) => s.pricePerNight).filter((p) => typeof p === "number" && p >= 0);
    return prices.length ? Math.min(...prices) : void 0;
  }, [stays]);
  const heroPhotos = useMemo(() => {
    const stayImages = stays.map((s) => ({ src: s.image, caption: s.name }));
    const extra = (farm.galleryItems ?? []).filter((g) => g.category === "Stays" || g.category === "Landscape" || g.category === "Farm").map((g) => ({ src: g.src, caption: g.caption }));
    const combined = [...stayImages, ...extra];
    const unique = [];
    combined.forEach((item) => {
      if (item.src && !unique.some((u) => u.src === item.src && u.caption === item.caption)) {
        unique.push(item);
      }
    });
    return unique.length ? unique : [{ src: farm.image || "/farmforus/farm-visit.webp", caption: farm.name }];
  }, [stays, farm.galleryItems, farm.image, farm.name]);
  const [heroIndex, setHeroIndex] = useState(0);
  const heroTrackRef = useRef(null);
  const staysSectionRef = useRef(null);
  const [heroPaused, setHeroPaused] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [lightboxPool, setLightboxPool] = useState([]);
  const [activeStayIndex, setActiveStayIndex] = useState(0);
  const openLightbox = (pool, index) => {
    setLightboxPool(pool);
    setLightboxIndex(index);
  };
  const goToHero = (index) => {
    if (!heroPhotos.length) return;
    const next = (index % heroPhotos.length + heroPhotos.length) % heroPhotos.length;
    setHeroIndex(next);
    const track = heroTrackRef.current;
    if (track) track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
  };
  useEffect(() => {
    if (heroPhotos.length <= 1 || heroPaused || lightboxIndex !== null) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => {
        const next = (prev + 1) % heroPhotos.length;
        const track = heroTrackRef.current;
        if (track) track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
        return next;
      });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [heroPhotos.length, heroPaused, lightboxIndex]);
  useEffect(() => {
    if (lightboxIndex === null || !lightboxPool.length) return;
    const onKey = (e) => {
      if (e.key === "ArrowLeft") setLightboxIndex((i) => i === null ? null : (i - 1 + lightboxPool.length) % lightboxPool.length);
      if (e.key === "ArrowRight") setLightboxIndex((i) => i === null ? null : (i + 1) % lightboxPool.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, lightboxPool.length]);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [closedDialogOpen, setClosedDialogOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState("select");
  const [selectedStayId, setSelectedStayId] = useState(availableStays[0]?.id ?? stays[0]?.id ?? "");
  const [bookingPhotoIdx, setBookingPhotoIdx] = useState(0);
  const [checkIn, setCheckIn] = useState(addDays(minDate, 1));
  const [checkOut, setCheckOut] = useState(addDays(minDate, 2));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [guestName, setGuestName] = useState(viewer?.name ?? "");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState(viewer?.email ?? "");
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [bookingRef, setBookingRef] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const chosenStay = stays.find((s) => s.id === selectedStayId) ?? availableStays[0] ?? stays[0];
  const nights = calcNights(checkIn, checkOut);
  const adultRate = chosenStay?.adultPricePerNight ?? chosenStay?.pricePerNight ?? 0;
  const childRate = chosenStay?.childPricePerNight ?? Math.round(adultRate * 0.5);
  const totalGuests = adults + children;
  const adultSubtotal = adults * adultRate * nights;
  const childSubtotal = children * childRate * nights;
  const totalAmount = adultSubtotal + childSubtotal;
  const guestSummary = `${adults} Adult${adults !== 1 ? "s" : ""}${children > 0 ? `, ${children} Child${children !== 1 ? "ren" : ""}` : ""}`;
  const openBooking = (stay) => {
    if (farm.isOpen === false) {
      setBookingOpen(false);
      setClosedDialogOpen(true);
      return;
    }
    if (stay) setSelectedStayId(stay.id);
    setBookingStep("select");
    setBookingError("");
    setBookingOpen(true);
  };
  const fullAddress = farm.address ?? farm.area;
  const coords = farm.coordinates;
  const mapQuery = coords ? `${coords.lat},${coords.lng}` : fullAddress;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=${coords ? 15 : 14}&output=embed`;
  const directionsUrl = coords ? `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;
  const reviewCount = farm.reviews?.length ?? farm.reviewCount ?? 0;
  const averageRating = farm.rating && reviewCount > 0 ? farm.rating : 0;
  const handleConfirm = async () => {
    if (farm.isOpen === false) {
      setBookingOpen(false);
      setClosedDialogOpen(true);
      return;
    }
    if (!viewer && !demoMode) {
      setBookingOpen(false);
      onSignIn();
      return;
    }
    setSubmitting(true);
    setBookingError("");
    try {
      const ok = await onBook(checkIn, totalGuests);
      if (ok === false) {
        setBookingError("Could not confirm stay request. Please try again.");
        return;
      }
      setBookingRef(`FFU-STAY-${Math.random().toString(36).slice(2, 7).toUpperCase()}`);
      setBookingStep("confirmed");
    } finally {
      setSubmitting(false);
    }
  };
  const amenities = [
    { icon: BedDouble, label: "Private stay spaces", note: `${stays.length} stay option${stays.length !== 1 ? "s" : ""}` },
    farm.foodProvided ? { icon: Utensils, label: "Farm meals provided", note: "Home-cooked Indian dishes" } : { icon: UtensilsCrossed, label: "Self-catering", note: "Meals not included on site" },
    { icon: Trees, label: "Working farm access", note: "Walk trails & green open fields" },
    { icon: Flame, label: "Evening ambience", note: "Peaceful countryside nights" },
    { icon: Coffee, label: "Morning sunrise", note: "Fresh air & quiet mornings" },
    { icon: ShieldCheck, label: "Verified local host", note: "Direct farm stay request" }
  ];
  const hasSecurity = Boolean(farm.securityAvailable || (farm.securityTypes?.length ?? 0) > 0 || farm.securityDetails);
  const securitySummary = hasSecurity
    ? [farm.securityTypes?.length ? farm.securityTypes.join(", ") : "On-site security", farm.securityDetails].filter(Boolean).join(" · ")
    : "Not specified by host";
  const stayActivities = Array.from(new Set([...(farm.activities ?? []), ...(farm.includedActivities ?? []), ...(farm.kidsActivities ?? [])].filter(Boolean)));
  const displayTimings = farm.visitTimings || `${farm.openingTime ?? "8:00 AM"} – ${farm.closingTime ?? "5:00 PM"}`;
  const stayAmenitiesWithSecurity = [
    ...amenities,
    {
      icon: ShieldCheck,
      label: hasSecurity ? "On-site Security Available" : "Security Details",
      note: securitySummary
    }
  ];
  return <div className="pb-28">{
    /* Top back bar */
  }<div className="mb-4 flex items-center justify-between gap-3"><button
    type="button"
    onClick={onBack}
    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-sm font-extrabold text-[#064E3B] transition hover:bg-[#D1FAE5]/60"
  ><ArrowLeft size={17} /> Back to {backLabel}</button><span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8FAF7] px-3 py-1.5 text-xs font-bold text-[#064E3B]"><MapPin size={13} className="text-[#059669]" /> {farm.area}</span></div>{
    /* 1. DEDICATED FARM STAY HERO */
  }<section className="overflow-hidden rounded-[26px] border border-[#E5E7EB] bg-white shadow-[0_6px_28px_rgba(6,78,59,0.06)]"><div
    className="relative h-[180px] w-full overflow-hidden bg-[#0b241c] sm:h-[220px] md:h-[250px] lg:h-[280px] xl:h-[300px]"
    onMouseEnter={() => setHeroPaused(true)}
    onMouseLeave={() => setHeroPaused(false)}
    onTouchStart={() => setHeroPaused(true)}
    onTouchEnd={() => setHeroPaused(false)}
  ><div
    ref={heroTrackRef}
    onScroll={(e) => {
      const el = e.currentTarget;
      if (!el.clientWidth) return;
      const next = Math.round(el.scrollLeft / el.clientWidth);
      if (next !== heroIndex && next >= 0 && next < heroPhotos.length) setHeroIndex(next);
    }}
    className="flex h-full w-full snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
  >{heroPhotos.map((photo, idx) => <div key={`${photo.src}-${idx}`} className="relative h-full w-full shrink-0 snap-center"><button
    type="button"
    onClick={() => openLightbox(heroPhotos, idx)}
    aria-label={`Open ${photo.caption} photo`}
    className="absolute inset-0"
  ><StayPhoto src={photo.src} alt={photo.caption} sizes="100vw" eager={idx === 0} /></button></div>)}</div><div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#041d15]/60 via-transparent to-black/15" />{
    /* Floating stay badges */
  }<div className="pointer-events-none absolute top-3.5 left-3.5 flex flex-wrap gap-2"><span className="inline-flex items-center gap-1.5 rounded-full bg-[#064E3B] px-3 py-1 text-[11px] font-extrabold tracking-wide text-white shadow-sm"><BedDouble size={13} /> FARM STAY
            </span>{farm.verified && <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold text-[#064E3B] shadow-sm"><BadgeCheck size={13} className="text-[#059669]" /> Verified Stay Host
              </span>}<span className="inline-flex items-center gap-1 rounded-full bg-[#D1FAE5]/95 px-3 py-1 text-[11px] font-extrabold text-[#064E3B] shadow-sm">{stayAvailableSlots}/{stayTotalSlots} Slots Available
            </span></div>{heroPhotos.length > 1 && <><button
    type="button"
    onClick={() => goToHero(heroIndex - 1)}
    aria-label="Previous stay photo"
    className="absolute top-1/2 left-3 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-white/90 text-[#064E3B] shadow-md transition hover:bg-white sm:left-4"
  ><ChevronLeft size={20} /></button><button
    type="button"
    onClick={() => goToHero(heroIndex + 1)}
    aria-label="Next stay photo"
    className="absolute top-1/2 right-3 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-white/90 text-[#064E3B] shadow-md transition hover:bg-white sm:right-4"
  ><ChevronRight size={20} /></button><div className="absolute bottom-3.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#062b1f]/50 px-2.5 py-1.5 backdrop-blur-[2px]">{heroPhotos.map((_, idx) => <button
    key={`dot-${idx}`}
    type="button"
    onClick={() => goToHero(idx)}
    aria-label={`View photo ${idx + 1}`}
    className={`h-1.5 rounded-full transition-all ${idx === heroIndex ? "w-5 bg-[#a9efae]" : "w-1.5 bg-white/65"}`}
  />)}</div></>}{heroPhotos.length > 1 && <button
    type="button"
    onClick={() => goToHero(heroIndex + 1)}
    className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#064E3B]/90 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-md backdrop-blur-[2px] transition hover:bg-[#059669] sm:left-4 sm:bottom-3.5"
  >Next Room / Stay <ChevronRight size={14} /></button>}<button
    type="button"
    onClick={() => openLightbox(heroPhotos, heroIndex)}
    className="absolute right-3 bottom-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#062b1f]/75 px-3 py-1.5 text-xs font-extrabold text-white backdrop-blur-[2px] hover:bg-[#062b1f] sm:right-4 sm:bottom-3.5"
  ><Camera size={14} /> {heroIndex + 1} / {heroPhotos.length}</button></div><div className="grid gap-4 p-4 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0 flex-1"><p className="text-xs font-extrabold tracking-[.14em] text-[#059669] uppercase">Overnight Farm Retreat</p><h1 className="mt-1 font-display text-[clamp(1.75rem,4.5vw,2.5rem)] leading-[1.06] font-bold tracking-[-.035em] text-[#111827]">{farm.name}</h1>{farm.shortHeading && <p className="mt-1 text-sm font-semibold text-[#059669] sm:text-base">{farm.shortHeading}</p>}</div>{lowestNightly !== void 0 && <div className="rounded-2xl border border-[#D1FAE5] bg-[#F8FAF7] px-4 py-2.5 text-right"><p className="text-[11px] font-bold tracking-wide text-[#6B7280] uppercase">Stays from</p><p className="font-display text-2xl font-bold text-[#064E3B]">{money(lowestNightly)} <span className="text-xs font-semibold text-[#6B7280]">/ night</span></p></div>}</div>{
    /* Stay Meta row */
  }<div className="grid gap-2 text-sm text-[#6B7280] sm:grid-cols-2"><p className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-[#059669]" /><span className="min-w-0 break-words">{fullAddress}</span></p><div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">{farm.owner && <span className="inline-flex items-center gap-1.5"><UserRound size={15} className="text-[#059669]" /><span>Host: <strong className="font-bold text-[#111827]">{farm.owner}</strong></span></span>}<span className="inline-flex items-center gap-1.5"><Stars rating={averageRating} size={14} /><strong className="font-extrabold text-[#111827]">{reviewCount > 0 ? averageRating.toFixed(1) : "New"}</strong><span>({reviewCount} Review{reviewCount !== 1 ? "s" : ""})</span></span>{typeof farm.acres === "number" && farm.acres > 0 && <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><LandPlot size={15} className="text-[#059669]" /><span><strong className="font-bold text-[#111827]">{farm.acres}</strong> {farm.acres === 1 ? "Acre" : "Acres"}</span></span>}</div></div><div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2"><button
    type="button"
    disabled={!availableStays.length}
    onClick={() => {
      if (staysSectionRef.current) {
        staysSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (availableStays[0]) {
        openBooking(availableStays[0]);
      }
    }}
    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#064E3B] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#6B7280]"
  ><CalendarDays size={17} /> {availableStays.length ? "Book Overnight Stay" : "Currently Fully Booked"}</button><a
    href={directionsUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 text-sm font-extrabold text-[#064E3B] transition hover:bg-[#F8FAF7]"
  ><Navigation size={16} /> Get Directions
            </a></div></div></section>{
    /* 2. STAY OVERVIEW HIGHLIGHTS */
  }<section aria-label="Stay highlights" className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">{[
    { icon: BedDouble, label: "Stay Types", value: `${stays.length} Option${stays.length !== 1 ? "s" : ""}`, bg: "bg-[#e0f2fe]/80", color: "text-[#0369a1]" },
    { icon: Moon, label: "Available Slots", value: `${stayAvailableSlots}/${stayTotalSlots} Available`, bg: "bg-[#D1FAE5]/70", color: "text-[#059669]" },
    farm.foodProvided ? { icon: Utensils, label: "Food Providing", value: "Available", bg: "bg-[#D1FAE5]/70", color: "text-[#059669]" } : { icon: UtensilsCrossed, label: "Food Providing", value: "Not Provided", bg: "bg-[#f3f4f6]", color: "text-[#6B7280]" },
    { icon: Clock, label: "Check-in / Out", value: "2 PM \xB7 11 AM", bg: "bg-[#fef3c7]/80", color: "text-[#b45309]" }
  ].map((item) => <div key={item.label} className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-[#F8FAF7] p-3.5"><span className={`grid size-10 shrink-0 place-items-center rounded-xl ${item.bg} ${item.color}`}><item.icon size={19} /></span><div className="min-w-0"><p className="truncate text-[11px] font-bold tracking-wide text-[#6B7280] uppercase">{item.label}</p><p className="truncate font-display text-sm font-bold text-[#111827] sm:text-base">{item.value}</p></div></div>)}</section>{
    /* 3. EXPANDING STAY GALLERY (sharp-cornered accordion) */
  }{stays.length > 0 && <section ref={staysSectionRef} className="mt-9 scroll-mt-24"><div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div className="max-w-2xl min-w-0"><p className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold tracking-[.14em] text-[#059669] uppercase"><span className="size-1.5 rounded-full bg-[#10B981]" />
                Where you'll stay
              </p><h2 className="font-display text-2xl leading-tight font-bold tracking-[-.03em] text-[#111827] sm:text-[32px]">
                Our Farm Stays
              </h2><p className="mt-1 text-sm leading-relaxed text-[#6B7280]">
                Handcrafted rooms, cozy retreats, and peaceful overnight spaces waiting for you on the farm.
              </p></div>{stays.length > 1 && <div className="flex shrink-0 items-center gap-2"><button
    type="button"
    aria-label="Previous accommodation"
    onClick={() => setActiveStayIndex((prev) => (prev - 1 + stays.length) % stays.length)}
    className="grid size-10 place-items-center border border-[#E5E7EB] bg-[#F8FAF7] text-[#111827] transition hover:border-[#059669] hover:bg-[#D1FAE5] hover:text-[#064E3B]"
  ><ArrowLeft size={17} /></button><button
    type="button"
    aria-label="Next accommodation"
    onClick={() => setActiveStayIndex((prev) => (prev + 1) % stays.length)}
    className="grid size-10 place-items-center border border-[#E5E7EB] bg-[#F8FAF7] text-[#111827] transition hover:border-[#059669] hover:bg-[#D1FAE5] hover:text-[#064E3B]"
  ><ArrowRight size={17} /></button></div>}</div><div className="flex flex-col gap-2 sm:h-[420px] sm:flex-row sm:gap-2.5 lg:h-[450px]">{stays.map((stay, index) => {
    const isActive = index === activeStayIndex;
    const slotsLeft = stay.availableSlots ?? (stay.available ? 1 : 0);
    const totalSlots = stay.totalSlots ?? 1;
    return <article
      key={stay.id}
      onMouseEnter={() => setActiveStayIndex(index)}
      onFocus={() => setActiveStayIndex(index)}
      onClick={() => {
        if (!isActive) setActiveStayIndex(index);
      }}
      tabIndex={0}
      className={`group relative flex cursor-pointer overflow-hidden rounded-none bg-[#0b241c] outline-none transition-[flex-grow,min-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isActive ? "min-h-[300px] sm:min-h-0 sm:flex-[4]" : "min-h-[78px] sm:min-h-0 sm:flex-[1]"}`}
    ><StayPhoto
      src={stay.image}
      alt={stay.name}
      sizes={isActive ? "(max-width: 640px) 100vw, 60vw" : "(max-width: 640px) 100vw, 20vw"}
      className={`transition-transform duration-700 ${isActive ? "scale-100" : "scale-105 opacity-85 group-hover:opacity-100"}`}
    /><div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#041d15]/[0.92] via-[#041d15]/[0.32] to-transparent" /><span
      className={`absolute top-3.5 right-3.5 px-2.5 py-1 text-[11px] font-extrabold tracking-wide uppercase transition-opacity duration-300 ${stay.available && slotsLeft > 0 ? "bg-[#059669] text-white" : "bg-white/95 text-[#374151]"} ${isActive ? "opacity-100" : "opacity-0 sm:group-hover:opacity-90"}`}
    >{stay.available && slotsLeft > 0 ? `${slotsLeft}/${totalSlots} Left` : `0/${totalSlots} Booked`}</span><div className="relative z-10 mt-auto flex w-full flex-col justify-end p-4 text-white sm:p-5"><span className="mb-1.5 inline-flex size-8 items-center justify-center bg-white/15 text-[#a9efae] backdrop-blur-[2px]"><BedDouble size={16} /></span><h3 className={`font-display font-bold leading-snug ${isActive ? "text-xl sm:text-2xl" : "text-sm sm:text-[15px]"}`}>{stay.name}</h3><div className={`overflow-hidden transition-all duration-500 ${isActive ? "mt-1.5 max-h-48 opacity-100" : "max-h-0 opacity-0"}`}><p className="max-w-lg text-xs leading-relaxed text-white/85 sm:text-sm">{stay.description}</p><div className="mt-3.5 flex flex-wrap items-center gap-3">{stay.pricePerNight !== void 0 && <p className="flex items-baseline gap-1 text-white"><strong className="font-display text-lg font-bold sm:text-xl">{money(stay.pricePerNight)}</strong><span className="text-xs text-white/80">/ night</span></p>}<button
      type="button"
      disabled={!stay.available || slotsLeft <= 0}
      onClick={(e) => {
        e.stopPropagation();
        openBooking(stay);
      }}
      className="inline-flex min-h-10 items-center justify-center gap-1.5 bg-white px-4 text-xs font-extrabold text-[#064E3B] transition hover:bg-[#a9efae] disabled:cursor-not-allowed disabled:bg-white/60 disabled:text-[#374151]"
    >{stay.available && slotsLeft > 0 ? "Select & Book Stay" : "Fully Booked"}{stay.available && slotsLeft > 0 && <ArrowRight size={14} />}</button></div></div></div></article>;
  })}</div></section>}{
    /* 4. FARM PRODUCE SHOWCASE (DISPLAY ONLY — NOT FOR SALE) */
  }{showcaseProducts.length > 0 && <section className="mt-9"><SectionHeading
    kicker="What this farm grows"
    title="Products From This Farm"
    description="A look at what the farmer grows and raises here — showcased for visitors only, not sold online."
  /><div className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-3.5 lg:overflow-visible lg:px-0 lg:pb-0">{showcaseProducts.slice(0, 5).map((item, index) => <article
    key={`${item.name}-${index}`}
    className="group relative aspect-[3/4] w-[66%] shrink-0 snap-start overflow-hidden rounded-[20px] bg-[#0b241c] sm:w-[38%] lg:w-auto"
  ><button
    type="button"
    onClick={() => openLightbox(
      showcaseProducts.slice(0, 5).map((p) => ({ src: p.image, caption: `${p.name} \u2014 ${p.subheading}` })),
      index
    )}
    aria-label={`View ${item.name} \u2014 ${item.subheading}`}
    className="absolute inset-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
  ><StayPhoto
    src={item.image}
    alt={item.name}
    sizes="(max-width: 640px) 66vw, (max-width: 1024px) 38vw, 20vw"
    className="transition-transform duration-500 ease-out group-hover:scale-105"
  /><div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#041d15]/[0.92] via-[#041d15]/25 to-transparent" /><div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 text-white"><h3 className="font-display text-lg leading-tight font-bold tracking-[-.02em] sm:text-xl">{item.name}</h3><p className="mt-1 text-xs leading-snug text-white/85">{item.subheading}</p></div></button></article>)}</div></section>}{
    /* 5. AMENITIES & HOUSE RULES */
  }<section className="mt-9 rounded-[24px] border border-[#E5E7EB] bg-[#F8FAF7] p-5 sm:p-6"><SectionHeading
    kicker="What to expect"
    title="Stay Amenities & Timings"
  /><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{stayAmenitiesWithSecurity.map((item) => <div key={item.label} className="flex items-start gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-3.5"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#D1FAE5]/70 text-[#059669]"><item.icon size={18} /></span><div className="min-w-0"><p className="text-sm font-extrabold text-[#111827]">{item.label}</p><p className="text-xs text-[#6B7280]">{item.note}</p></div></div>)}</div><div className="mt-4 grid gap-2.5 sm:grid-cols-3"><div className="flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-xs"><Sun size={15} className="shrink-0 text-[#059669]" /><span><strong className="text-[#111827]">Check-in:</strong> 2:00 PM onwards</span></div><div className="flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-xs"><Moon size={15} className="shrink-0 text-[#059669]" /><span><strong className="text-[#111827]">Check-out:</strong> 11:00 AM</span></div><div className="flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-xs"><Users size={15} className="shrink-0 text-[#059669]" /><span><strong className="text-[#111827]">Max group:</strong> Up to {farm.capacity} guests</span></div></div></section>{
    /* 5b. VISIT SCHEDULE & FARM ACTIVITIES */
  }<section className="mt-9 rounded-[24px] border border-[#E5E7EB] bg-white p-5 sm:p-6"><SectionHeading kicker="Plan your day" title="Visit Schedule & Farm Activities" /><div className="grid gap-3 sm:grid-cols-3"><div className="flex items-center gap-3 rounded-xl bg-[#F8FAF7] p-3.5"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#D1FAE5] text-[#059669]"><CalendarDays size={18} /></span><div><p className="text-xs font-bold text-[#6B7280]">Visit Days</p><p className="text-sm font-extrabold text-[#111827]">{farm.visitDays ?? "By appointment"}</p></div></div><div className="flex items-center gap-3 rounded-xl bg-[#F8FAF7] p-3.5"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#D1FAE5] text-[#059669]"><Clock size={18} /></span><div><p className="text-xs font-bold text-[#6B7280]">Opening Hours</p><p className="text-sm font-extrabold text-[#111827]">{displayTimings}</p></div></div><div className="flex items-center gap-3 rounded-xl bg-[#F8FAF7] p-3.5"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#D1FAE5] text-[#059669]"><Users size={18} /></span><div><p className="text-xs font-bold text-[#6B7280]">Group Capacity</p><p className="text-sm font-extrabold text-[#111827]">Up to {farm.capacity} guests</p></div></div></div>{stayActivities.length > 0 && <div className="mt-4"><p className="mb-2 text-xs font-extrabold tracking-[.12em] text-[#6B7280] uppercase">Farm Activities</p><div className="flex flex-wrap gap-2">{stayActivities.map((activity) => <span key={activity} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F8FAF7] px-3.5 py-2 text-xs font-bold text-[#064E3B]"><Star size={12} className="text-[#059669]" /> {activity}</span>)}</div></div>}</section>{
    /* 6. LOCATION MAP */
  }<section className="mt-9"><SectionHeading kicker="How to reach your stay" title="Find This Farm Stay" /><div className="overflow-hidden rounded-[24px] border border-[#E5E7EB] bg-white"><div className="relative h-[240px] w-full bg-[#F8FAF7] sm:h-[300px]"><iframe
    title={`Map location of ${farm.name}`}
    src={mapEmbedUrl}
    loading="lazy"
    referrerPolicy="no-referrer-when-downgrade"
    className="h-full w-full border-0"
  /></div><div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5"><div className="min-w-0"><p className="font-display text-base font-bold text-[#111827]">{farm.name}</p><p className="mt-0.5 text-sm text-[#6B7280]">{fullAddress}</p></div><a
    href={directionsUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-[#064E3B] px-4 text-sm font-extrabold text-white transition hover:bg-[#059669]"
  ><Navigation size={15} /> Get Directions <ExternalLink size={14} /></a></div></div></section>{
    /* 6b. VERIFIED CUSTOMER REVIEWS */
  }<VerifiedReviews id="stay-reviews" kicker="Guest feedback" title="Verified Customer Reviews" initialReviews={farm.reviews ?? []} defaultRating={farm.rating ?? 0} defaultName={viewer?.name ?? ''} />{
    /* 7. MORE FARM STAYS */
  }{moreStays.length > 0 && <section className="mt-10"><SectionHeading
    kicker="Keep exploring"
    title="More Farm Stays"
    action={<button type="button" onClick={onViewAllStays} className="inline-flex items-center gap-1 text-sm font-extrabold text-[#059669] hover:underline">
                View all stays <ArrowRight size={15} /></button>}
  /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{moreStays.map((other) => {
    const otherPrices = (other.stays ?? []).map((s) => s.pricePerNight).filter((p) => typeof p === "number" && p >= 0);
    const minPrice = otherPrices.length ? Math.min(...otherPrices) : void 0;
    const openSlots = (other.stays ?? []).reduce((sum, s) => sum + (s.availableSlots ?? (s.available ? 1 : 0)), 0);
    const totalSlots = (other.stays ?? []).reduce((sum, s) => sum + (s.totalSlots ?? 1), 0);
    return <article key={other.id} className="overflow-hidden rounded-[22px] border border-[#E5E7EB] bg-white"><div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F8FAF7]"><button type="button" onClick={() => onSelectStayFarm(other.id)} className="absolute inset-0" aria-label={`View ${other.name} stay`}><StayPhoto src={other.image} alt={other.name} sizes="(max-width: 640px) 100vw, 33vw" /></button><span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-[#064E3B] px-2.5 py-1 text-[11px] font-extrabold text-white">{openSlots}/{totalSlots} Available
                    </span></div><div className="p-4"><button type="button" onClick={() => onSelectStayFarm(other.id)} className="text-left font-display text-lg font-bold text-[#111827] hover:text-[#059669]">{other.name}</button><p className="mt-1 flex items-center gap-1 text-xs text-[#6B7280]"><MapPin size={13} className="text-[#059669]" /> {other.area}</p><div className="mt-3 flex items-center justify-between gap-2">{minPrice !== void 0 && <span className="font-display text-base font-bold text-[#064E3B]">{money(minPrice)} <span className="text-xs font-medium text-[#6B7280]">/ night</span></span>}<button type="button" onClick={() => onSelectStayFarm(other.id)} className="inline-flex items-center gap-1 text-xs font-extrabold text-[#059669] hover:underline">
                        Explore Stay <ArrowRight size={14} /></button></div></div></article>;
  })}</div></section>}{
    /* STICKY BOTTOM STAY BOOKING BAR */
  }<div className="fixed inset-x-0 bottom-[72px] z-20 border-t border-[#E5E7EB] bg-white/95 px-4 py-3 shadow-[0_-4px_20px_rgba(6,78,59,0.08)] backdrop-blur-sm lg:bottom-0"><div className="mx-auto flex w-full max-w-[1328px] items-center justify-between gap-3 sm:px-4 lg:px-8"><div className="min-w-0"><p className="truncate text-[11px] font-extrabold tracking-wide text-[#059669] uppercase">{stayAvailableSlots}/{stayTotalSlots} slots available
            </p><p className="truncate font-display text-lg font-bold text-[#111827]">{lowestNightly !== void 0 ? `${money(lowestNightly)} / night` : "Overnight Farm Stay"}</p></div><button
    type="button"
    disabled={farm.isOpen === false || !availableStays.length}
    onClick={() => {
      if (staysSectionRef.current) {
        staysSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (availableStays[0]) {
        openBooking(availableStays[0]);
      }
    }}
    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 text-sm font-extrabold text-white transition hover:bg-[#064E3B] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#6B7280]"
  ><CalendarDays size={16} /> {farm.isOpen === false ? "Temporarily Closed" : "Book Stay"}
          </button></div></div>{
    /* FULL-SCREEN LIGHTBOX */
  }{lightboxIndex !== null && lightboxPool[lightboxIndex] && <ModalShell title={`${lightboxIndex + 1} / ${lightboxPool.length}`} onClose={() => setLightboxIndex(null)} wide><div className="grid gap-3"><div className="relative h-[min(66dvh,640px)] w-full overflow-hidden rounded-2xl bg-[#061c15]"><Image
    src={lightboxPool[lightboxIndex].src}
    alt={lightboxPool[lightboxIndex].caption}
    fill
    unoptimized={typeof lightboxPool[lightboxIndex]?.src === "string" && lightboxPool[lightboxIndex].src.startsWith("/farmforus/")}
    sizes="100vw"
    className="object-contain"
  />{lightboxPool.length > 1 && <><button
    type="button"
    onClick={() => setLightboxIndex((lightboxIndex - 1 + lightboxPool.length) % lightboxPool.length)}
    aria-label="Previous photo"
    className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#064E3B] shadow-md hover:bg-white"
  ><ChevronLeft size={22} /></button><button
    type="button"
    onClick={() => setLightboxIndex((lightboxIndex + 1) % lightboxPool.length)}
    aria-label="Next photo"
    className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#064E3B] shadow-md hover:bg-white"
  ><ChevronRight size={22} /></button></>}</div><p className="text-center text-sm font-semibold text-[#374151]">{lightboxPool[lightboxIndex].caption}</p></div></ModalShell>}{
    /* OVERNIGHT STAY BOOKING MODAL */
  }{bookingOpen && (() => {
    const chosenStayPhotos = Array.from(new Set([
      ...(chosenStay?.image ? [chosenStay.image] : []),
      ...(Array.isArray(chosenStay?.images) ? chosenStay.images.filter(Boolean) : [])
    ]));
    const activeBookingPhotos = chosenStayPhotos.length > 0 ? chosenStayPhotos : [farm.image].filter(Boolean);
    const safeBookingIdx = Math.max(0, Math.min(bookingPhotoIdx, Math.max(0, activeBookingPhotos.length - 1)));
    return <ModalShell title={bookingStep === "confirmed" ? "Stay Confirmed" : "Book Overnight Stay"} onClose={() => setBookingOpen(false)} wide>{bookingStep === "select" && <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">{
      /* Left: Selected Stay Multi-Photo Preview Album */
    }<div className="grid gap-3"><div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-[#0b241c] shadow-sm">{activeBookingPhotos[safeBookingIdx] && <button
      type="button"
      onClick={() => openLightbox(activeBookingPhotos.map((src, i) => ({ src, caption: `${chosenStay?.name || farm.name} — Photo ${i + 1}` })), safeBookingIdx)}
      aria-label={`Preview ${chosenStay?.name || farm.name} photo ${safeBookingIdx + 1} full screen`}
      className="absolute inset-0"
    ><StayPhoto src={activeBookingPhotos[safeBookingIdx]} alt={`${chosenStay?.name || farm.name} photo ${safeBookingIdx + 1}`} sizes="(max-width: 1024px) 100vw, 560px" eager /></button>}<span className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#062b1f]/80 px-2.5 py-1 text-[11px] font-extrabold text-white backdrop-blur-[2px]"><Camera size={12} /> {activeBookingPhotos.length} photo{activeBookingPhotos.length !== 1 ? "s" : ""}</span>{activeBookingPhotos.length > 1 && <><button
      type="button"
      aria-label="Previous stay photo"
      onClick={() => setBookingPhotoIdx((safeBookingIdx - 1 + activeBookingPhotos.length) % activeBookingPhotos.length)}
      className="absolute top-1/2 left-3 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/92 text-[#064E3B] shadow-md hover:bg-white"
    ><ChevronLeft size={19} /></button><button
      type="button"
      aria-label="Next stay photo"
      onClick={() => setBookingPhotoIdx((safeBookingIdx + 1) % activeBookingPhotos.length)}
      className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/92 text-[#064E3B] shadow-md hover:bg-white"
    ><ChevronRight size={19} /></button><span className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-bold text-white">{safeBookingIdx + 1}/{activeBookingPhotos.length}</span></>}</div>{activeBookingPhotos.length > 1 && <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{activeBookingPhotos.map((src, idx) => <button
      key={`${src}-bk-${idx}`}
      type="button"
      onClick={() => setBookingPhotoIdx(idx)}
      aria-label={`Select stay photo ${idx + 1}`}
      aria-pressed={idx === safeBookingIdx}
      className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition sm:h-16 sm:w-24 ${idx === safeBookingIdx ? "border-[#059669] opacity-100 ring-2 ring-[#059669]/20" : "border-transparent opacity-65 hover:opacity-100"}`}
    ><StayPhoto src={src} alt={`Thumbnail ${idx + 1}`} sizes="96px" /></button>)}</div>}{chosenStay && <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAF7] p-3.5 text-xs text-[#374151]"><p className="font-display text-base font-bold text-[#111827]">{chosenStay.name}</p>{chosenStay.description && <p className="mt-1 leading-relaxed">{chosenStay.description}</p>}<div className="mt-2.5 flex flex-wrap gap-2 text-[11px] font-bold text-[#064E3B]">{chosenStay.roomQuantity && <span className="rounded-full bg-white px-2.5 py-0.5 border border-[#E5E7EB]">{chosenStay.roomQuantity}</span>}{chosenStay.roomCapacity && <span className="rounded-full bg-white px-2.5 py-0.5 border border-[#E5E7EB]">{chosenStay.roomCapacity}</span>}<span className="rounded-full bg-white px-2.5 py-0.5 border border-[#E5E7EB]">{chosenStay.providesLocalFood ? "Food Included" : "No Meals"}</span></div></div>}</div><div className="grid gap-4">{stays.length > 0 && <SelectField
    label="Accommodation"
    value={chosenStay?.id ?? ""}
    onChange={(val) => {
      setSelectedStayId(val);
      setBookingPhotoIdx(0);
    }}
    options={stays.map((s) => {
      const left = s.availableSlots ?? (s.available ? 1 : 0);
      const total = s.totalSlots ?? 1;
      const status = !s.available || left <= 0 ? "Booked out" : `${left}/${total} left`;
      return {
        value: s.id,
        label: `${s.name} \u2014 ${money(s.adultPricePerNight ?? s.pricePerNight ?? 0)}/adult \xB7 ${money(s.childPricePerNight ?? Math.round((s.pricePerNight ?? 0) * 0.5))}/child (${status})`
      };
    })}
  />}<div className="grid grid-cols-2 gap-3"><label className="grid gap-1.5 text-sm font-bold text-[#111827]">
                  Check-in
                  <input
    type="date"
    min={minDate}
    value={checkIn}
    onChange={(e) => {
      const val = e.target.value;
      setCheckIn(val);
      if (checkOut <= val) setCheckOut(addDays(val, 1));
    }}
    className="min-h-11 rounded-xl border border-[#E5E7EB] px-3 text-sm"
  /></label><label className="grid gap-1.5 text-sm font-bold text-[#111827]">
                  Check-out
                  <input
    type="date"
    min={addDays(checkIn || minDate, 1)}
    value={checkOut}
    onChange={(e) => setCheckOut(e.target.value)}
    className="min-h-11 rounded-xl border border-[#E5E7EB] px-3 text-sm"
  /></label></div><div className="grid gap-2.5"><div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F8FAF7] px-4 py-3"><div><p className="text-sm font-bold text-[#111827]">Adults</p><p className="text-xs text-[#6B7280]">Ages 12+ · {money(adultRate)} / night</p></div><div className="flex items-center gap-3"><button
    type="button"
    disabled={adults <= 1}
    onClick={() => setAdults((a) => Math.max(1, a - 1))}
    className="grid size-9 place-items-center rounded-lg border border-[#E5E7EB] bg-white disabled:opacity-40"
    aria-label="Decrease adults"
  ><Minus size={15} /></button><strong className="w-5 text-center text-sm font-extrabold">{adults}</strong><button
    type="button"
    disabled={totalGuests >= farm.capacity}
    onClick={() => setAdults((a) => totalGuests < farm.capacity ? a + 1 : a)}
    className="grid size-9 place-items-center rounded-lg border border-[#E5E7EB] bg-white disabled:opacity-40"
    aria-label="Increase adults"
  ><Plus size={15} /></button></div></div><div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F8FAF7] px-4 py-3"><div><p className="text-sm font-bold text-[#111827]">Children</p><p className="text-xs text-[#6B7280]">Ages 3–11 · {money(childRate)} / night</p></div><div className="flex items-center gap-3"><button
    type="button"
    disabled={children <= 0}
    onClick={() => setChildren((c) => Math.max(0, c - 1))}
    className="grid size-9 place-items-center rounded-lg border border-[#E5E7EB] bg-white disabled:opacity-40"
    aria-label="Decrease children"
  ><Minus size={15} /></button><strong className="w-5 text-center text-sm font-extrabold">{children}</strong><button
    type="button"
    disabled={totalGuests >= farm.capacity}
    onClick={() => setChildren((c) => totalGuests < farm.capacity ? c + 1 : c)}
    className="grid size-9 place-items-center rounded-lg border border-[#E5E7EB] bg-white disabled:opacity-40"
    aria-label="Increase children"
  ><Plus size={15} /></button></div></div><p className="px-1 text-xs font-medium text-[#6B7280]">
                  Up to {farm.capacity} total guests · Selected: <strong className="text-[#111827]">{totalGuests}</strong></p></div><div className="grid gap-1.5 rounded-xl bg-[#D1FAE5]/45 p-3.5 text-sm"><div className="flex items-center justify-between text-xs text-[#374151]"><span>{adults} Adult{adults !== 1 ? "s" : ""} × {money(adultRate)} × {nights} night{nights !== 1 ? "s" : ""}</span><span className="font-bold text-[#064E3B]">{money(adultSubtotal)}</span></div>{children > 0 && <div className="flex items-center justify-between text-xs text-[#374151]"><span>{children} Child{children !== 1 ? "ren" : ""} × {money(childRate)} × {nights} night{nights !== 1 ? "s" : ""}</span><span className="font-bold text-[#064E3B]">{money(childSubtotal)}</span></div>}<div className="mt-1 flex items-center justify-between border-t border-[#059669]/20 pt-2"><span className="text-xs font-bold text-[#064E3B]">
                    Total Guests: {totalGuests} <span className="font-medium text-[#374151]">({guestSummary})</span></span><strong className="font-display text-lg font-bold text-[#064E3B]">{money(totalAmount)}</strong></div></div><button
    type="button"
    disabled={!chosenStay || !checkIn || !checkOut}
    onClick={() => setBookingStep("details")}
    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 text-sm font-extrabold text-white hover:bg-[#064E3B] disabled:opacity-50"
  >
                Continue to Guest Details <ArrowRight size={16} /></button></div></div>}{bookingStep === "details" && <form
    onSubmit={(e) => {
      e.preventDefault();
      setBookingStep("payment");
    }}
    className="grid gap-3.5"
  ><label className="grid gap-1 text-sm font-bold text-[#111827]">
                Full Name
                <input required value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Your name" className="min-h-11 rounded-xl border border-[#E5E7EB] px-3 text-sm" /></label><label className="grid gap-1 text-sm font-bold text-[#111827]">
                Mobile Number (+91)
                <input required value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} placeholder="+91 98765 43210" className="min-h-11 rounded-xl border border-[#E5E7EB] px-3 text-sm" /></label><label className="grid gap-1 text-sm font-bold text-[#111827]">
                Email Address
                <input type="email" required value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} placeholder="you@example.com" className="min-h-11 rounded-xl border border-[#E5E7EB] px-3 text-sm" /></label><div className="mt-1 grid grid-cols-2 gap-2.5"><button type="button" onClick={() => setBookingStep("select")} className="min-h-11 rounded-xl border border-[#E5E7EB] text-sm font-bold text-[#064E3B] hover:bg-[#F8FAF7]">
                  Back
                </button><button type="submit" className="min-h-11 rounded-xl bg-[#059669] text-sm font-extrabold text-white hover:bg-[#064E3B]">
                  Continue to Payment
                </button></div></form>}{bookingStep === "payment" && <div className="grid gap-4"><div className="rounded-xl bg-[#F8FAF7] p-3.5 text-sm"><p className="font-bold text-[#111827]">{chosenStay?.name} · {nights} night{nights !== 1 ? "s" : ""}</p><p className="text-xs text-[#6B7280]">{checkIn} → {checkOut} · {totalGuests} guest{totalGuests !== 1 ? "s" : ""} ({guestSummary})</p><div className="mt-1.5 space-y-0.5 text-xs text-[#374151]"><p>{adults} Adult{adults !== 1 ? "s" : ""} × {money(adultRate)} × {nights}n = {money(adultSubtotal)}</p>{children > 0 && <p>{children} Child{children !== 1 ? "ren" : ""} × {money(childRate)} × {nights}n = {money(childSubtotal)}</p>}</div><div className="mt-2 flex items-center justify-between border-t border-[#E5E7EB] pt-2"><span className="font-semibold text-[#374151]">Total Payable</span><strong className="font-display text-xl font-bold text-[#064E3B]">{money(totalAmount)}</strong></div></div><div className="grid gap-2">{[
    { id: "upi", label: "UPI (GPay / PhonePe / Paytm)" },
    { id: "card", label: "Credit / Debit Card" },
    { id: "netbanking", label: "Netbanking (Razorpay)" }
  ].map((method) => <button
    key={method.id}
    type="button"
    onClick={() => setPaymentMethod(method.id)}
    className={`flex min-h-11 items-center gap-3 rounded-xl border px-3.5 text-left text-sm font-bold ${paymentMethod === method.id ? "border-[#059669] bg-[#D1FAE5]/40 text-[#064E3B]" : "border-[#E5E7EB] bg-white text-[#374151]"}`}
  ><CreditCard size={16} className="text-[#059669]" /> {method.label}</button>)}</div>{demoMode && <p className="rounded-lg bg-[#fef3c7] px-3 py-2 text-xs font-semibold text-[#92400e]">
                  Demo mode — no real payment is charged. Confirming creates a demo stay booking.
                </p>}{bookingError && <p role="alert" className="text-xs font-bold text-red-700">{bookingError}</p>}<div className="grid grid-cols-2 gap-2.5"><button type="button" onClick={() => setBookingStep("details")} className="min-h-11 rounded-xl border border-[#E5E7EB] text-sm font-bold text-[#064E3B]">
                  Back
                </button><button
    type="button"
    disabled={submitting || busy}
    onClick={() => void handleConfirm()}
    className="min-h-11 rounded-xl bg-[#059669] text-sm font-extrabold text-white hover:bg-[#064E3B] disabled:opacity-50"
  >{submitting || busy ? "Confirming\u2026" : `Pay ${money(totalAmount)}`}</button></div></div>}{bookingStep === "confirmed" && <div className="grid justify-items-center gap-3 py-2 text-center"><span className="grid size-14 place-items-center rounded-full bg-[#D1FAE5] text-[#059669]"><Check size={28} strokeWidth={2.5} /></span><h4 className="font-display text-2xl font-bold text-[#111827]">Stay Request Confirmed!</h4><p className="text-sm text-[#6B7280]">{chosenStay?.name} at {farm.name} ({checkIn} → {checkOut}, {totalGuests} guest{totalGuests !== 1 ? "s" : ""} · {guestSummary}).
              </p>{bookingRef && <p className="rounded-full bg-[#F8FAF7] px-4 py-1.5 font-mono text-xs font-bold text-[#064E3B]">
                  Ref: {bookingRef}</p>}{customer && <p className="text-xs text-[#6B7280]">View or manage this stay anytime under <strong>Bookings</strong>.</p>}<button
    type="button"
    onClick={() => setBookingOpen(false)}
    className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#059669] text-sm font-extrabold text-white hover:bg-[#064E3B]"
  >
                Done
              </button></div>}</ModalShell>;
  })()}{closedDialogOpen && <ModalShell title="Farm Temporarily Closed" onClose={() => setClosedDialogOpen(false)}><div className="grid justify-items-center gap-3 py-2 text-center"><span className="grid size-14 place-items-center rounded-full bg-[#fff0e8] text-[#9b3d18]"><Clock size={26} /></span><h4 className="font-display text-2xl font-bold text-[#111827]">{farm.name} is currently closed</h4><p className="text-sm leading-relaxed text-[#6B7280]">Thank you for your interest! This farm is temporarily closed and not accepting overnight stay bookings or payments right now. You can still browse its details and check back soon.</p><button type="button" onClick={() => setClosedDialogOpen(false)} className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#059669] px-5 text-sm font-extrabold text-white transition hover:bg-[#064E3B]">Got It</button></div></ModalShell>}</div>;
}
