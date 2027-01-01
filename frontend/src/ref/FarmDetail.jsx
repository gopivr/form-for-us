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
  CreditCard,
  ExternalLink,
  LandPlot,
  MapPin,
  Minus,
  Navigation,
  PawPrint,
  Plus,
  ShieldCheck,
  Sparkles,
  Sprout,
  Star,
  Ticket,
  UserRound,
  Users,
  Utensils,
  UtensilsCrossed,
  X
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { money } from './farmModel';
function FarmPhoto({ src, alt, sizes, eager = false, className = "" }) {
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
  /> : <span className="absolute inset-0 grid place-items-center bg-[#eaf3e8] text-brand" role="img" aria-label={`${alt} \u2014 image unavailable`}><Sprout size={38} strokeWidth={1.5} /></span>;
}
function Stars({ rating, size = 16 }) {
  const rounded = Math.round(rating);
  return <span className="inline-flex items-center gap-0.5" aria-hidden="true">{[1, 2, 3, 4, 5].map((index) => <Star
    key={index}
    size={size}
    className={index <= rounded ? "fill-[#e69a1d] text-[#e69a1d]" : "fill-[#e5e7eb] text-[#e5e7eb]"}
  />)}</span>;
}
function SectionHeading({ kicker, title, description, action }) {
  return <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div className="min-w-0">{kicker && <p className="mb-1 flex items-center gap-1.5 text-xs font-extrabold tracking-[.14em] text-[#059669] uppercase"><span className="size-1.5 rounded-full bg-[#10B981]" />{kicker}</p>}<h2 className="font-display text-2xl leading-tight font-bold tracking-[-.03em] text-[#111827] sm:text-[28px]">{title}</h2>{description && <p className="mt-1 text-sm leading-relaxed text-[#6B7280]">{description}</p>}</div>{action}</div>;
}
function ModalShell({
  title,
  onClose,
  children,
  dark = false,
  wide = false
}) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (node && !node.open) node.showModal();
    return () => {
      node?.close();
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
    className={`fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] overflow-y-auto overscroll-contain rounded-[24px] border p-0 shadow-2xl backdrop:bg-[#062b1f]/80 ${wide ? "max-w-[1160px]" : "max-w-[540px]"} ${dark ? "border-white/15 bg-[#0a1914] text-white" : "border-[#E5E7EB] bg-white text-[#111827]"}`}
  ><div className={`sticky top-0 z-10 flex items-center justify-between gap-3 border-b px-4 py-3 sm:px-6 ${dark ? "border-white/10 bg-[#0a1914]" : "border-[#E5E7EB] bg-white"}`}><h3 className="truncate font-display text-lg font-bold">{title}</h3><button
    type="button"
    autoFocus
    aria-label={`Close ${title}`}
    onClick={onClose}
    className={`grid size-10 shrink-0 place-items-center rounded-xl transition ${dark ? "text-white/80 hover:bg-white/10" : "text-[#064E3B] hover:bg-[#D1FAE5]"}`}
  ><X size={20} /></button></div><div className={wide ? "p-3 sm:p-5" : "p-4 sm:p-5"}>{children}</div></dialog>;
}
const formatDate = (value) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(value));
function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "G";
}
export default function FarmDetail({
  farm,
  backLabel,
  viewer,
  customer,
  busy,
  demoMode = false,
  minDate,
  moreFarms,
  focusStays = false,
  onBack,
  onSignIn,
  onBook,
  onSelectFarm,
  onViewAllFarms
}) {
  const staysRef = useRef(null);
  useEffect(() => {
    if (focusStays && staysRef.current) {
      const id = setTimeout(() => staysRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
      return () => clearTimeout(id);
    }
  }, [focusStays]);
  const entryType = farm.entryType ?? (farm.price === 0 ? "free" : "paid");
  const isFree = entryType === "free";
  const pricing = farm.ticketPricing;
  const adultPrice = isFree ? 0 : pricing?.adult ?? (farm.price > 0 ? farm.price : void 0);
  const childPrice = isFree ? 0 : pricing?.child;
  const infantFree = pricing?.infantFree ?? true;
  const otherLabel = pricing?.otherLabel;
  const otherPrice = pricing?.otherPrice;
  const hasPaidPricing = isFree || adultPrice !== void 0;
  const galleryItems = useMemo(() => {
    if (farm.galleryItems?.length) return farm.galleryItems;
    const urls = farm.gallery?.filter(Boolean) ?? [];
    const pool = urls.length ? urls : [farm.image || "/farmforus/farm-visit.webp"];
    return pool.map((src, i) => ({
      src,
      caption: `${farm.name} \u2014 Photo ${i + 1}`,
      category: "Farm"
    }));
  }, [farm.galleryItems, farm.gallery, farm.image, farm.name]);
  const crops = farm.crops ?? [];
  const livestock = farm.livestock ?? [];
  const stays = farm.stays ?? [];
  const stayTotalSlots = stays.reduce((sum, s) => sum + (s.totalSlots ?? 1), 0);
  const stayAvailableSlots = stays.reduce((sum, s) => sum + (s.availableSlots ?? (s.available ? 1 : 0)), 0);
  const showcaseProducts = farm.showcaseProducts ?? [];
  const activities = Array.from(new Set([...(farm.activities ?? []), ...(farm.includedActivities ?? []), ...(farm.kidsActivities ?? [])].filter(Boolean)));
  const includedActivities = farm.includedActivities ?? [];
  const timeSlots = farm.timeSlots ?? ["9:00 AM", "11:30 AM", "2:00 PM"];
  const [localReviews, setLocalReviews] = useState(farm.reviews ?? []);
  const reviewCount = localReviews.length;
  const averageRating = reviewCount ? localReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount : farm.rating && farm.reviewCount ? farm.rating : 0;
  const ratingCounts = useMemo(() => {
    const map = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    localReviews.forEach((r) => {
      const key = Math.max(1, Math.min(5, Math.round(r.rating)));
      map[key] += 1;
    });
    return map;
  }, [localReviews]);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [lightboxPool, setLightboxPool] = useState([]);
  const [selectedStay, setSelectedStay] = useState(null);
  const [selectedStayPhotoIdx, setSelectedStayPhotoIdx] = useState(0);
  const [activeStayIndex, setActiveStayIndex] = useState(0);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewName, setReviewName] = useState(viewer?.name ?? "");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [closedDialogOpen, setClosedDialogOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState("select");
  const [visitDate, setVisitDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(timeSlots[0] ?? "9:00 AM");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [otherQty, setOtherQty] = useState(0);
  const [visitorName, setVisitorName] = useState(viewer?.name ?? "");
  const [visitorEmail, setVisitorEmail] = useState(viewer?.email ?? "");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [bookingError, setBookingError] = useState("");
  const [bookingRef, setBookingRef] = useState("");
  const totalVisitors = adults + children + infants + otherQty;
  const computedTotal = isFree ? 0 : (adultPrice ?? 0) * adults + (childPrice ?? 0) * children + (infantFree ? 0 : (childPrice ?? 0) * infants) + (otherPrice ?? 0) * otherQty;
  const openLightbox = (items, index) => {
    setLightboxPool(items);
    setLightboxIndex(index);
  };
  const openBookingFlow = () => {
    if (!isFarmOpen) {
      setBookingOpen(false);
      setClosedDialogOpen(true);
      return;
    }
    if (!viewer) {
      onSignIn();
      return;
    }
    if (!customer) {
      setBookingError("Switch to a customer account to book a farm visit.");
      setBookingOpen(true);
      return;
    }
    setBookingError("");
    setBookingStep("select");
    setVisitorName(viewer.name);
    setVisitorEmail(viewer.email);
    setBookingOpen(true);
  };
  const directionsUrl = farm.coordinates ? `https://www.google.com/maps/dir/?api=1&destination=${farm.coordinates.lat},${farm.coordinates.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(farm.address ?? `${farm.name}, ${farm.area}`)}`;
  const mapEmbedUrl = farm.coordinates ? `https://maps.google.com/maps?q=${farm.coordinates.lat},${farm.coordinates.lng}&z=15&output=embed` : `https://maps.google.com/maps?q=${encodeURIComponent(farm.address ?? `${farm.name}, ${farm.area}`)}&z=14&output=embed`;
  const confirmBooking = async () => {
    if (!isFarmOpen) {
      setBookingOpen(false);
      setClosedDialogOpen(true);
      return;
    }
    setBookingError("");
    if (!visitDate) {
      setBookingError("Please select a visit date.");
      setBookingStep("select");
      return;
    }
    const guestsCount = Math.max(1, Math.min(farm.capacity, totalVisitors));
    const ref = `FFU-${Date.now().toString().slice(-6)}`;
    try {
      const res = await onBook(visitDate, guestsCount);
      if (res === false) {
        setBookingError("Could not complete the booking. Please try again.");
        return;
      }
      setBookingRef(ref);
      setBookingStep("confirmed");
    } catch {
      setBookingError("Could not complete the booking. Please try again.");
    }
  };
  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    const next = {
      id: `rev-local-${Date.now()}`,
      author: reviewName.trim() || viewer?.name || "Verified Visitor",
      rating: reviewRating,
      date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
      comment: reviewText.trim(),
      verified: true
    };
    setLocalReviews((prev) => [next, ...prev]);
    setReviewText("");
    setReviewRating(5);
    setReviewOpen(false);
  };
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const heroScrollerRef = useRef(null);
  const heroCount = galleryItems.length;
  const goToHero = (nextIndex) => {
    if (heroCount <= 0) return;
    const wrapped = (nextIndex % heroCount + heroCount) % heroCount;
    setHeroIndex(wrapped);
    const scroller = heroScrollerRef.current;
    if (!scroller) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollTo({
      left: wrapped * scroller.clientWidth,
      behavior: reduced ? "auto" : "smooth"
    });
  };
  useEffect(() => {
    const scroller = heroScrollerRef.current;
    if (!scroller || heroCount <= 1) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!scroller.clientWidth) return;
        const idx = Math.round(scroller.scrollLeft / scroller.clientWidth);
        const clamped = Math.max(0, Math.min(heroCount - 1, idx));
        setHeroIndex((prev) => prev === clamped ? prev : clamped);
      });
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      scroller.removeEventListener("scroll", onScroll);
    };
  }, [heroCount]);
  useEffect(() => {
    if (heroCount <= 1 || heroPaused || lightboxIndex !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => {
        const next = (prev + 1) % heroCount;
        const scroller = heroScrollerRef.current;
        if (scroller) {
          scroller.scrollTo({ left: next * scroller.clientWidth, behavior: "smooth" });
        }
        return next;
      });
    }, 4200);
    return () => window.clearInterval(timer);
  }, [heroCount, heroPaused, lightboxIndex]);
  useEffect(() => {
    if (lightboxIndex === null || lightboxPool.length <= 1) return;
    const onKeyDown = (event) => {
      if (event.key === "ArrowLeft") {
        setLightboxIndex((prev) => prev === null ? null : (prev - 1 + lightboxPool.length) % lightboxPool.length);
      } else if (event.key === "ArrowRight") {
        setLightboxIndex((prev) => prev === null ? null : (prev + 1) % lightboxPool.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, lightboxPool.length]);
  const fullAddress = farm.address ?? `${farm.area}, India`;
  const isFarmOpen = farm.isOpen !== false;
  const formatTime12h = (val) => {
    if (!val || typeof val !== "string") return "";
    const m = val.match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return val;
    const h = Number(m[1]);
    const suffix = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${m[2]} ${suffix}`;
  };
  const displayTimings = farm.visitTimings || `${formatTime12h(farm.openingTime) || "8:00 AM"} – ${formatTime12h(farm.closingTime) || "5:00 PM"}`;
  return <div className="animate-farm-fade pb-28 lg:pb-24">{
    /* Top back navigation */
  }<div className="mb-3 flex items-center justify-between gap-2 sm:mb-4"><button
    type="button"
    onClick={onBack}
    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-sm font-extrabold text-[#064E3B] transition hover:bg-[#D1FAE5]"
  ><ArrowLeft size={17} /> Back to {backLabel}</button><span className="inline-flex items-center gap-1 rounded-full bg-[#F8FAF7] px-3 py-1.5 text-xs font-bold text-[#064E3B]"><MapPin size={13} className="text-[#059669]" /> {farm.area}</span></div>{
    /* 1. FARM HERO SECTION */
  }<section className="overflow-hidden rounded-[26px] border border-[#E5E7EB] bg-white shadow-[0_8px_30px_#064e3b0a]"><div
    className="relative w-full overflow-hidden bg-[#F8FAF7]"
    onMouseEnter={() => setHeroPaused(true)}
    onMouseLeave={() => setHeroPaused(false)}
    onTouchStart={() => setHeroPaused(true)}
    onTouchEnd={() => setHeroPaused(false)}
  >{
    /* Looping horizontal scroll track */
  }<div
    ref={heroScrollerRef}
    className="flex h-[180px] w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] sm:h-[220px] md:h-[250px] lg:h-[280px] xl:h-[300px] [&::-webkit-scrollbar]:hidden"
  >{galleryItems.map((item, index) => <button
    key={`${item.src}-hero-${index}`}
    type="button"
    onClick={() => openLightbox(galleryItems.map((g) => ({ src: g.src, caption: g.caption })), index)}
    aria-label={`View ${item.caption} full screen`}
    className="relative h-full w-full shrink-0 snap-center snap-always"
  ><FarmPhoto
    src={item.src}
    alt={item.caption}
    sizes="(max-width: 1024px) 100vw, 1100px"
    eager={index === 0}
  /></button>)}</div><div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#062b1f]/75 via-transparent to-[#062b1f]/20" />{
    /* Top badges */
  }<div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center gap-2 sm:top-4 sm:left-4"><span
    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold shadow-sm ${isFree ? "bg-[#059669] text-white" : "bg-[#fef3c7] text-[#92400e]"}`}
  ><Ticket size={13} /> {isFree ? "FREE ENTRY" : "PAID ENTRY"}</span><span
    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold shadow-sm ${isFarmOpen ? "bg-[#e7f6ed] text-[#064E3B]" : "bg-[#fff0e8] text-[#9b3d18]"}`}
  ><span className={`size-2 rounded-full ${isFarmOpen ? "bg-[#059669]" : "bg-[#dc2626]"}`} /> {isFarmOpen ? "OPEN NOW" : "CLOSED"}</span>{farm.verified && <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-xs font-extrabold text-[#064E3B] shadow-sm"><BadgeCheck size={14} className="text-[#059669]" /> Verified Agritourism Spot
              </span>}</div>{
    /* Left / Right looping carousel arrows */
  }{heroCount > 1 && <><button
    type="button"
    onClick={() => goToHero(heroIndex - 1)}
    aria-label="Previous hero photo"
    className="absolute top-1/2 left-3 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-white/90 text-[#064E3B] shadow-md backdrop-blur-[2px] transition hover:bg-white active:scale-95 sm:left-4 sm:size-11"
  ><ChevronLeft size={21} /></button><button
    type="button"
    onClick={() => goToHero(heroIndex + 1)}
    aria-label="Next hero photo"
    className="absolute top-1/2 right-3 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-white/90 text-[#064E3B] shadow-md backdrop-blur-[2px] transition hover:bg-white active:scale-95 sm:right-4 sm:size-11"
  ><ChevronRight size={21} /></button></>}{
    /* Dot indicators */
  }{heroCount > 1 && <div className="absolute bottom-3.5 left-1/2 z-10 flex max-w-[60%] -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#062b1f]/50 px-2.5 py-1.5 backdrop-blur-[2px]">{galleryItems.map((_, index) => <button
    key={`dot-${index}`}
    type="button"
    onClick={() => goToHero(index)}
    aria-label={`Go to photo ${index + 1}`}
    aria-current={index === heroIndex ? "true" : void 0}
    className={`h-1.5 rounded-full transition-all ${index === heroIndex ? "w-5 bg-[#a9efae]" : "w-1.5 bg-white/65 hover:bg-white"}`}
  />)}</div>}{
    /* Gallery count pill */
  }<button
    type="button"
    onClick={() => openLightbox(galleryItems.map((g) => ({ src: g.src, caption: g.caption })), heroIndex)}
    className="absolute right-3 bottom-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#062b1f]/75 px-3 py-1.5 text-xs font-extrabold text-white backdrop-blur-[2px] hover:bg-[#062b1f] sm:right-4 sm:bottom-3.5"
  ><Camera size={14} /> {heroIndex + 1} / {galleryItems.length}</button></div><div className="grid gap-4 p-4 sm:p-6"><div><h1 className="font-display text-[clamp(1.75rem,4.5vw,2.6rem)] leading-[1.06] font-bold tracking-[-.035em] text-[#111827]">{farm.name}</h1>{farm.shortHeading && <p className="mt-1 text-sm font-semibold text-[#059669] sm:text-base">{farm.shortHeading}</p>}</div>{
    /* Meta details */
  }<div className="grid gap-2 text-sm text-[#6B7280] sm:grid-cols-2"><p className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-[#059669]" /><span className="min-w-0 break-words">{fullAddress}</span></p><div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">{farm.owner && <span className="inline-flex items-center gap-1.5"><UserRound size={15} className="text-[#059669]" /><span>Owner: <strong className="font-bold text-[#111827]">{farm.owner}</strong></span></span>}<a href="#farm-reviews" className="inline-flex items-center gap-1.5 hover:underline"><Stars rating={averageRating} size={14} /><strong className="font-extrabold text-[#111827]">{reviewCount > 0 ? averageRating.toFixed(1) : "New"}</strong><span>({reviewCount} Review{reviewCount !== 1 ? "s" : ""})</span></a>{typeof farm.acres === "number" && farm.acres > 0 && <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><LandPlot size={15} className="shrink-0 text-[#059669]" /><span><strong className="font-bold text-[#111827]">{farm.acres}</strong> {farm.acres === 1 ? "Acre" : "Acres"}</span></span>}<span className="inline-flex items-center gap-1.5 whitespace-nowrap"><Clock size={15} className="shrink-0 text-[#059669]" /><span><strong className="font-bold text-[#111827]">{displayTimings}</strong></span></span></div></div>{
    /* 2 prominent action buttons */
  }<div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2"><button
    type="button"
    onClick={openBookingFlow}
    disabled={!isFarmOpen}
    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#064E3B] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#6B7280]"
  ><CalendarDays size={17} /> {!isFarmOpen ? "Temporarily Closed" : isFree ? "Book Free Visit" : "Book Farm Visit"}</button><a
    href={directionsUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 text-sm font-extrabold text-[#064E3B] transition hover:bg-[#F8FAF7]"
  ><Navigation size={16} /> Get Directions
            </a></div></div></section>{
    /* 2. FARM OVERVIEW HIGHLIGHTS */
  }<section aria-label="Farm overview highlights" className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">{[
    { icon: Sprout, label: "Crops Grown", value: crops.length > 0 ? `${crops.length} Varieties` : "Seasonal", bg: "bg-[#D1FAE5]/65", color: "text-[#059669]" },
    { icon: PawPrint, label: "Livestock & Birds", value: livestock.length > 0 ? `${livestock.length} Types` : "None listed", bg: "bg-[#fef3c7]/80", color: "text-[#b45309]" },
    { icon: BedDouble, label: "Stay Options", value: stays.length > 0 ? `${stayAvailableSlots}/${stayTotalSlots} Available` : "Day visit", bg: "bg-[#e0f2fe]/80", color: "text-[#0369a1]" },
    farm.foodProvided ? { icon: Utensils, label: "Food Providing", value: "Available", bg: "bg-[#D1FAE5]/70", color: "text-[#059669]" } : { icon: UtensilsCrossed, label: "Food Providing", value: "Not Provided", bg: "bg-[#f3f4f6]", color: "text-[#6B7280]" }
  ].map((item) => <div key={item.label} className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-[#F8FAF7] p-3.5"><span className={`grid size-10 shrink-0 place-items-center rounded-xl ${item.bg} ${item.color}`}><item.icon size={19} /></span><div className="min-w-0"><p className="truncate text-[11px] font-bold tracking-wide text-[#6B7280] uppercase">{item.label}</p><p className="truncate font-display text-sm font-bold text-[#111827] sm:text-base">{item.value}</p></div></div>)}</section>{
    /* 3. CROPS & FRUIT ORCHARDS */
  }{crops.length > 0 && <section className="mt-9"><SectionHeading
    kicker="From our soil"
    title="Crops & Fruit Orchards Grown Here"
    description="Tap any crop or orchard photograph to explore in full screen."
  /><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{crops.map((crop, index) => <article key={`${crop.name}-${index}`} className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white"><div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F8FAF7]"><button
    type="button"
    onClick={() => openLightbox(crops.map((c) => ({ src: c.image, caption: `${c.name} \u2014 ${c.kind}` })), index)}
    className="absolute inset-0"
    aria-label={`View ${crop.name} photo full screen`}
  ><FarmPhoto src={crop.image} alt={crop.name} sizes="(max-width: 640px) 50vw, 25vw" /></button><span className="pointer-events-none absolute top-2 left-2 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-extrabold text-[#064E3B]">{crop.kind}</span></div><div className="p-3"><h3 className="truncate font-display text-base font-bold text-[#111827]">{crop.name}</h3>{crop.note && <p className="mt-0.5 line-clamp-2 text-xs text-[#6B7280]">{crop.note}</p>}</div></article>)}</div></section>}{
    /* 4. LIVESTOCK, POULTRY & CATTLE (only shown when present) */
  }{livestock.length > 0 && <section className="mt-9 rounded-[24px] border border-[#E5E7EB] bg-[#F8FAF7] p-4 sm:p-6"><SectionHeading
    kicker="Ethical animal care"
    title="Livestock, Poultry & Cattle"
    description="Meet the animals raised on this farm."
  /><div className="grid gap-3 sm:grid-cols-2">{livestock.map((animal, index) => <article key={`${animal.name}-${index}`} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white sm:flex-row"><div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#F8FAF7] sm:aspect-auto sm:w-40"><button
    type="button"
    onClick={() => openLightbox(livestock.map((a) => ({ src: a.image, caption: `${a.name} (${a.type})` })), index)}
    className="absolute inset-0"
    aria-label={`View ${animal.name} photo full screen`}
  ><FarmPhoto src={animal.image} alt={animal.name} sizes="(max-width: 640px) 100vw, 180px" /></button></div><div className="min-w-0 flex-1 p-3.5 sm:p-4"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-extrabold text-[#064E3B]">{animal.type}</span>{animal.badge && <span className="rounded-full bg-[#fef3c7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#92400e]">{animal.badge}</span>}</div><h3 className="mt-2 font-display text-lg font-bold text-[#111827]">{animal.name}</h3><p className="mt-1 text-xs leading-relaxed text-[#6B7280] sm:text-sm">{animal.description}</p></div></article>)}</div></section>}{
    /* STAY OPTIONS — sharp-cornered expanding accordion */
  }{stays.length > 0 && <section ref={staysRef} id="farm-stays" className="mt-10 scroll-mt-28"><div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div className="max-w-2xl min-w-0"><p className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold tracking-[.14em] text-[#059669] uppercase"><span className="size-1.5 rounded-full bg-[#10B981]" />
                Overnight countryside escapes
              </p><h2 className="font-display text-2xl leading-tight font-bold tracking-[-.03em] text-[#111827] sm:text-[32px]">
                Stay Options
              </h2><p className="mt-1 text-sm leading-relaxed text-[#6B7280] sm:text-[15px]">
                Hover or tap any stay to expand — wake up closer to nature inside working farm retreats.
              </p></div>{stays.length > 1 && <div className="flex shrink-0 items-center gap-2"><button
    type="button"
    aria-label="Previous stay option"
    onClick={() => setActiveStayIndex((prev) => (prev - 1 + stays.length) % stays.length)}
    className="grid size-10 place-items-center border border-[#E5E7EB] bg-[#F8FAF7] text-[#111827] transition hover:border-[#059669] hover:bg-[#D1FAE5] hover:text-[#064E3B]"
  ><ArrowLeft size={17} /></button><button
    type="button"
    aria-label="Next stay option"
    onClick={() => setActiveStayIndex((prev) => (prev + 1) % stays.length)}
    className="grid size-10 place-items-center border border-[#E5E7EB] bg-[#F8FAF7] text-[#111827] transition hover:border-[#059669] hover:bg-[#D1FAE5] hover:text-[#064E3B]"
  ><ArrowRight size={17} /></button></div>}</div><div className="flex flex-col gap-2 sm:h-[430px] sm:flex-row sm:gap-2.5 lg:h-[470px]">{stays.map((stay, index) => {
    const isActive = index === activeStayIndex;
    return <article
      key={stay.id}
      onMouseEnter={() => setActiveStayIndex(index)}
      onFocus={() => setActiveStayIndex(index)}
      onClick={() => {
        if (!isActive) setActiveStayIndex(index);
      }}
      tabIndex={0}
      aria-label={`${stay.name}${isActive ? " (expanded)" : ""}`}
      className={`group relative flex cursor-pointer overflow-hidden rounded-none bg-[#0b241c] outline-none transition-[flex-grow,min-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-[#059669] ${isActive ? "min-h-[300px] sm:min-h-0 sm:flex-[4]" : "min-h-[78px] sm:min-h-0 sm:flex-[1]"}`}
    ><FarmPhoto
      src={stay.image}
      alt={stay.name}
      sizes={isActive ? "(max-width: 640px) 100vw, 60vw" : "(max-width: 640px) 100vw, 20vw"}
      className={`transition-transform duration-700 ease-out ${isActive ? "scale-100" : "scale-105 opacity-85 group-hover:opacity-100"}`}
    /><div
      className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${isActive ? "bg-gradient-to-t from-[#041d15]/[0.92] via-[#041d15]/35 to-transparent" : "bg-gradient-to-t from-[#041d15]/[0.88] via-[#041d15]/[0.28] to-transparent"}`}
    />{
      /* Top availability badge (visible clearly when expanded) */
    }<div className={`absolute top-3.5 right-3.5 flex items-center gap-1.5 transition-opacity duration-300 ${isActive ? "opacity-100" : "opacity-0 sm:group-hover:opacity-90"}`}>{(stay.images?.length ?? 0) > 1 && <span className="inline-flex items-center gap-1 rounded-sm bg-black/55 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-[2px]"><Camera size={11} /> {stay.images.length}</span>}<span
      className={`px-2.5 py-1 text-[11px] font-extrabold tracking-wide uppercase ${stay.available ? "bg-[#059669] text-white" : "bg-white/95 text-[#374151]"}`}
    >{stay.totalSlots !== void 0 ? stay.available && (stay.availableSlots ?? 0) > 0 ? `${stay.availableSlots}/${stay.totalSlots} Left` : `0/${stay.totalSlots} Booked` : stay.available ? "Available" : "Booked out"}</span></div>{
      /* Bottom overlay content */
    }<div className="relative z-10 mt-auto flex w-full flex-col justify-end p-4 text-white sm:p-5"><span className="mb-1.5 inline-flex size-8 items-center justify-center bg-white/15 text-[#a9efae] backdrop-blur-[2px]"><BedDouble size={16} /></span><h3
      className={`font-display font-bold leading-snug tracking-[-.02em] transition-all duration-300 ${isActive ? "text-xl sm:text-2xl" : "text-sm sm:text-[15px]"}`}
    >{stay.name}</h3><div
      className={`overflow-hidden transition-all duration-500 ${isActive ? "mt-1.5 max-h-48 opacity-100" : "max-h-0 opacity-0"}`}
    ><p className="max-w-lg text-xs leading-relaxed text-white/85 sm:text-sm line-clamp-2">{stay.description}</p><div className="mt-3.5 flex flex-wrap items-center gap-3">{stay.pricePerNight !== void 0 && <p className="flex items-baseline gap-1 text-white"><strong className="font-display text-lg font-bold sm:text-xl">{money(stay.pricePerNight)}</strong><span className="text-xs text-white/80">/night</span></p>}<button
      type="button"
      disabled={!stay.available}
      onClick={(event) => {
        event.stopPropagation();
        setSelectedStayPhotoIdx(0);
        setSelectedStay(stay);
      }}
      className="inline-flex min-h-10 items-center justify-center gap-1.5 bg-white px-4 text-xs font-extrabold text-[#064E3B] transition hover:bg-[#a9efae] disabled:cursor-not-allowed disabled:bg-white/60 disabled:text-[#374151]"
    >{stay.available ? "View Details / Book Stay" : "Unavailable"}{stay.available && <ArrowRight size={14} />}</button></div></div></div></article>;
  })}</div></section>}{
    /* FARM PRODUCE SHOWCASE (DISPLAY ONLY — NOT FOR SALE) */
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
  ><FarmPhoto
    src={item.image}
    alt={item.name}
    sizes="(max-width: 640px) 66vw, (max-width: 1024px) 38vw, 20vw"
    className="transition-transform duration-500 ease-out group-hover:scale-105"
  /><div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#041d15]/[0.92] via-[#041d15]/25 to-transparent" /><div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 text-white"><h3 className="font-display text-lg leading-tight font-bold tracking-[-.02em] sm:text-xl">{item.name}</h3><p className="mt-1 text-xs leading-snug text-white/85">{item.subheading}</p></div></button></article>)}</div></section>}{
    /* FARM GALLERY (3:4 horizontal swipe) — directly below Products From This Farm */
  }<section className="mt-9"><SectionHeading
    kicker="See before you visit"
    title="Farm Gallery"
    description="Swipe through farm landscapes, crops, animals, and stay spaces."
    action={<span className="shrink-0 rounded-full bg-[#F8FAF7] px-3 py-1 text-xs font-extrabold text-[#064E3B]">{galleryItems.length} photos
            </span>}
  /><div className="-mx-1 flex snap-x snap-mandatory flex-nowrap gap-3 overflow-x-auto overscroll-x-contain px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{galleryItems.map((item, index) => <div
    key={`${item.src}-${index}`}
    className="relative aspect-[3/4] w-[62%] max-w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F8FAF7] sm:w-[38%] lg:w-[24%]"
  ><button
    type="button"
    onClick={() => openLightbox(galleryItems.map((g) => ({ src: g.src, caption: g.caption })), index)}
    className="absolute inset-0"
    aria-label={`Open ${item.caption} in full screen`}
  ><FarmPhoto src={item.src} alt={item.caption} sizes="(max-width: 640px) 62vw, 260px" /></button><span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-full bg-[#062b1f]/75 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-[2px]">{item.category}</span><span className="pointer-events-none absolute top-2.5 right-2.5 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-[2px]">{index + 1}/{galleryItems.length}</span></div>)}</div></section>{
    /* VISIT SCHEDULE & FARM ACTIVITIES */
  }<section className="mt-9 rounded-[24px] border border-[#E5E7EB] bg-white p-5 sm:p-6"><SectionHeading
    kicker="Plan your day"
    title="Visit Schedule & Farm Activities"
  /><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><div className="flex items-center gap-3 rounded-xl bg-[#F8FAF7] p-3.5"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#D1FAE5] text-[#059669]"><CalendarDays size={18} /></span><div><p className="text-xs font-bold text-[#6B7280]">Visit Days</p><p className="text-sm font-extrabold text-[#111827]">{farm.visitDays ?? "By appointment"}</p></div></div><div className="flex items-center gap-3 rounded-xl bg-[#F8FAF7] p-3.5"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#D1FAE5] text-[#059669]"><Clock size={18} /></span><div><p className="text-xs font-bold text-[#6B7280]">Opening Hours</p><p className="text-sm font-extrabold text-[#111827]">{displayTimings}</p></div></div><div className="flex items-center gap-3 rounded-xl bg-[#F8FAF7] p-3.5"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#D1FAE5] text-[#059669]"><Users size={18} /></span><div><p className="text-xs font-bold text-[#6B7280]">Group Capacity</p><p className="text-sm font-extrabold text-[#111827]">Up to {farm.capacity} guests</p></div></div><div className="flex items-center gap-3 rounded-xl bg-[#F8FAF7] p-3.5"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#D1FAE5] text-[#059669]"><ShieldCheck size={18} /></span><div className="min-w-0"><p className="text-xs font-bold text-[#6B7280]">Security</p><p className="truncate text-sm font-extrabold text-[#111827]">{farm.securityAvailable ? (farm.securityTypes?.length ? farm.securityTypes.join(", ") : "Available") : "Not specified"}</p>{farm.securityDetails && <p className="truncate text-[11px] font-medium text-[#6B7280]">{farm.securityDetails}</p>}</div></div></div>{activities.length > 0 && <div className="mt-4"><p className="mb-2 text-xs font-extrabold tracking-[.12em] text-[#6B7280] uppercase">Farm Activities</p><div className="flex flex-wrap gap-2">{activities.map((activity) => <span key={activity} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F8FAF7] px-3.5 py-2 text-xs font-bold text-[#064E3B]"><Sparkles size={13} className="text-[#059669]" /> {activity}</span>)}</div></div>}</section>{
    /* FARM VISIT ENTRY & BOOKING CARD */
  }<section className="mt-9 overflow-hidden rounded-[24px] border-2 border-[#059669]/25 bg-gradient-to-br from-[#f0fdf4] via-white to-[#F8FAF7] p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><span
    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${isFree ? "bg-[#059669] text-white" : "bg-[#fef3c7] text-[#92400e]"}`}
  ><Ticket size={13} /> {isFree ? "FREE ENTRY" : "PAID ENTRY"}</span><h2 className="mt-2.5 font-display text-2xl font-bold text-[#111827]">{isFree ? "Free Farm Visit Access" : "Farm Visit Entry Tickets"}</h2><p className="mt-1 text-sm text-[#6B7280]">{isFree ? "No Payment Required \xB7 Book your slot for instant demo confirmation." : "Transparent per-farm ticket pricing calculated automatically at checkout."}</p></div>{isFree ? <div className="rounded-2xl bg-[#D1FAE5] px-4 py-2.5 text-right"><p className="text-[11px] font-extrabold text-[#064E3B] uppercase">Entry Fee</p><strong className="font-display text-2xl font-bold text-[#064E3B]">₹0</strong></div> : hasPaidPricing ? <div className="rounded-2xl bg-[#fef3c7] px-4 py-2.5 text-right"><p className="text-[11px] font-extrabold text-[#92400e] uppercase">Adult Ticket</p><strong className="font-display text-2xl font-bold text-[#78350f]">{money(adultPrice)}</strong></div> : null}</div>{isFree ? <div className="mt-4 grid gap-2.5 sm:grid-cols-2"><div className="rounded-xl border border-[#E5E7EB] bg-white p-3 text-sm"><p className="font-bold text-[#064E3B]">Visit Days & Hours</p><p className="mt-0.5 text-xs text-[#6B7280]">{farm.visitDays ?? "Open daily"} · {farm.openingTime ?? "8:00 AM"} – {farm.closingTime ?? "5:00 PM"}</p></div><div className="rounded-xl border border-[#E5E7EB] bg-white p-3 text-sm"><p className="font-bold text-[#064E3B]">Access Type</p><p className="mt-0.5 text-xs text-[#6B7280]">{farm.fullDayAccess ? "Full-day farm access included" : "Scheduled session access"}</p></div>{includedActivities.length > 0 && <div className="rounded-xl border border-[#E5E7EB] bg-white p-3 text-sm sm:col-span-2"><p className="mb-1.5 font-bold text-[#064E3B]">Included Activities</p><div className="flex flex-wrap gap-1.5">{includedActivities.map((act) => <span key={act} className="inline-flex items-center gap-1 rounded-full bg-[#D1FAE5]/70 px-2.5 py-1 text-xs font-bold text-[#064E3B]"><Check size={12} className="text-[#059669]" /> {act}</span>)}</div></div>}</div> : hasPaidPricing ? <div className="mt-4 grid gap-2 sm:grid-cols-3"><div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm"><span className="font-semibold text-[#374151]">Adult Ticket</span><strong className="font-display text-base font-bold text-[#111827]">{money(adultPrice)}</strong></div>{childPrice !== void 0 && <div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm"><span className="font-semibold text-[#374151]">Child Ticket</span><strong className="font-display text-base font-bold text-[#111827]">{money(childPrice)}</strong></div>}<div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm"><span className="font-semibold text-[#374151]">Infant</span><strong className="font-display text-base font-bold text-[#059669]">{infantFree ? "Free" : "Paid"}</strong></div></div> : <p className="mt-4 rounded-xl border border-[#E5E7EB] bg-white p-3 text-sm text-[#6B7280]">
            Ticket pricing is currently unavailable for this farm. Contact the host for entry details.
          </p>}<button
    type="button"
    disabled={!isFarmOpen || (!isFree && !hasPaidPricing)}
    onClick={openBookingFlow}
    className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#064E3B] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#6B7280]"
  ><CalendarDays size={17} /> {!isFarmOpen ? "Temporarily Closed" : isFree ? "Book Free Visit" : "Book Farm Visit"}</button></section>{
    /* 10. FARM LOCATION MAP */
  }<section className="mt-9"><SectionHeading
    kicker="How to reach us"
    title="Find This Farm"
  /><div className="overflow-hidden rounded-[24px] border border-[#E5E7EB] bg-white"><div className="relative h-[240px] w-full bg-[#F8FAF7] sm:h-[300px]"><iframe
    title={`Map location of ${farm.name}`}
    src={mapEmbedUrl}
    className="block h-full w-full border-0"
    loading="lazy"
    allowFullScreen
    referrerPolicy="no-referrer-when-downgrade"
  /></div><div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] p-4"><div className="min-w-0 flex-1"><p className="text-sm font-extrabold text-[#111827]">{farm.name}</p><p className="mt-0.5 text-xs text-[#6B7280]">{fullAddress}</p></div><a
    href={directionsUrl}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-[#064E3B] px-4 text-xs font-extrabold text-white hover:bg-[#059669]"
  ><Navigation size={15} /> Get Directions <ExternalLink size={13} /></a></div></div></section>{
    /* 11. VERIFIED CUSTOMER REVIEWS */
  }<section id="farm-reviews" className="mt-9 scroll-mt-28"><SectionHeading
    kicker="Visitor feedback"
    title="Verified Customer Reviews"
    action={<button
      type="button"
      onClick={() => setReviewOpen(true)}
      className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-xs font-extrabold text-[#064E3B] hover:bg-[#D1FAE5]"
    >
              Leave a Review
            </button>}
  />{reviewCount > 0 ? <div className="grid gap-4">{
    /* Summary & rating distribution */
  }<div className="grid gap-4 rounded-2xl border border-[#E5E7EB] bg-[#F8FAF7] p-4 sm:grid-cols-[auto_1fr] sm:items-center sm:p-5"><div className="text-center sm:border-r sm:border-[#E5E7EB] sm:pr-6"><strong className="font-display text-4xl font-bold text-[#064E3B]">{averageRating.toFixed(1)}</strong><div className="mt-1 flex justify-center"><Stars rating={averageRating} size={15} /></div><p className="mt-1 text-xs font-semibold text-[#6B7280]">{reviewCount} review{reviewCount !== 1 ? "s" : ""}</p></div><div className="grid gap-1.5">{[5, 4, 3, 2, 1].map((star) => {
    const cnt = ratingCounts[star] ?? 0;
    const pct = reviewCount ? Math.round(cnt / reviewCount * 100) : 0;
    return <div key={star} className="flex items-center gap-2 text-xs font-bold text-[#374151]"><span className="w-6 shrink-0">{star}★</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E5E7EB]"><div className="h-full rounded-full bg-[#059669]" style={{ width: `${pct}%` }} /></div><span className="w-7 text-right text-[#6B7280]">{cnt}</span></div>;
  })}</div></div>{
    /* Individual reviews */
  }<div className="grid gap-3 sm:grid-cols-2">{localReviews.map((review) => <article key={review.id} className="flex flex-col gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4"><div className="flex items-start justify-between gap-2"><div className="flex items-center gap-2.5"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#D1FAE5] font-display text-sm font-bold text-[#064E3B]">{initials(review.author)}</span><div><p className="text-sm font-extrabold text-[#111827]">{review.author}</p><p className="text-xs text-[#6B7280]">{formatDate(review.date)}</p></div></div>{review.verified && <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#D1FAE5] px-2 py-0.5 text-[11px] font-extrabold text-[#064E3B]"><Check size={11} /> Verified
                      </span>}</div><Stars rating={review.rating} size={15} /><p className="text-sm leading-relaxed text-[#374151]">{review.comment}</p>{review.photos && review.photos.length > 0 && <div className="flex gap-2">{review.photos.map((photo, idx) => <button
    key={`${photo}-${idx}`}
    type="button"
    onClick={() => openLightbox(review.photos.map((p) => ({ src: p, caption: `Photo by ${review.author}` })), idx)}
    className="relative size-16 overflow-hidden rounded-xl border border-[#E5E7EB]"
    aria-label={`View review photo ${idx + 1}`}
  ><FarmPhoto src={photo} alt={`Review photo by ${review.author}`} sizes="64px" /></button>)}</div>}</article>)}</div></div> : <div className="grid justify-items-center rounded-[24px] border border-[#E5E7EB] bg-[#F8FAF7] px-5 py-10 text-center"><span className="grid size-14 place-items-center rounded-2xl bg-[#D1FAE5] text-[#059669]"><Star size={24} /></span><h3 className="mt-3 font-display text-xl font-bold text-[#111827]">No Guest Reviews Yet</h3><p className="mt-1 max-w-sm text-sm text-[#6B7280]">
              Be the first verified visitor to leave a rating and share your farm experience.
            </p><button
    type="button"
    onClick={() => setReviewOpen(true)}
    className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#059669] px-5 text-sm font-extrabold text-white hover:bg-[#064E3B]"
  >
              Write First Review
            </button></div>}</section>{
    /* More farm experiences */
  }{moreFarms.length > 0 && <section className="mt-10 border-t border-[#E5E7EB] pt-8"><SectionHeading
    kicker="Explore more"
    title="More farm experiences"
    action={<button type="button" onClick={onViewAllFarms} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-extrabold text-[#059669] hover:underline">
                View all <ArrowRight size={16} /></button>}
  /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{moreFarms.map((item) => {
    const itemFree = (item.entryType ?? (item.price === 0 ? "free" : "paid")) === "free";
    return <article key={item.id} className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white"><div className="relative aspect-video w-full shrink-0 overflow-hidden bg-[#F8FAF7]"><button type="button" onClick={() => onSelectFarm(item.id)} className="absolute inset-0" aria-label={`View ${item.name}`}><FarmPhoto src={item.image} alt={item.name} sizes="(max-width:640px) 100vw, 33vw" /></button><span className={`pointer-events-none absolute top-2.5 left-2.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${itemFree ? "bg-[#059669] text-white" : "bg-[#fef3c7] text-[#92400e]"}`}>{itemFree ? "FREE ENTRY" : "PAID ENTRY"}</span></div><div className="flex flex-1 flex-col p-4"><h3 className="font-display text-lg font-bold text-[#111827]">{item.name}</h3><p className="mt-0.5 text-xs text-[#6B7280]">{item.area} · {itemFree ? "\u20B90" : `${money(item.price)} / adult`}</p><button
      type="button"
      onClick={() => onSelectFarm(item.id)}
      className="mt-auto inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-4 pt-0 text-xs font-extrabold text-[#064E3B] hover:bg-[#D1FAE5]"
    >
                      View experience <ArrowRight size={15} /></button></div></article>;
  })}</div></section>}{
    /* STICKY BOTTOM BOOKING BAR (sits cleanly above mobile bottom nav) */
  }<div className="fixed inset-x-0 bottom-[72px] z-20 border-t border-[#E5E7EB] bg-white/95 px-4 py-3 shadow-[0_-6px_24px_#064e3b14] backdrop-blur-sm lg:bottom-0"><div className="mx-auto flex max-w-[1328px] items-center justify-between gap-3 sm:px-4 lg:px-8"><div className="min-w-0"><span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${isFree ? "bg-[#D1FAE5] text-[#064E3B]" : "bg-[#fef3c7] text-[#92400e]"}`}>{isFree ? "FREE ENTRY" : "PAID ENTRY"}</span><p className="truncate font-display text-base font-bold text-[#111827] sm:text-lg">{isFree ? "\u20B90 \xB7 Free Visit" : hasPaidPricing ? `From ${money(adultPrice)} / adult` : "Pricing unavailable"}</p></div><button
    type="button"
    disabled={!isFarmOpen || (!isFree && !hasPaidPricing)}
    onClick={openBookingFlow}
    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 text-sm font-extrabold text-white transition hover:bg-[#064E3B] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#6B7280]"
  >{!isFarmOpen ? "Temporarily Closed" : isFree ? "Book Free Visit" : "Book Farm Visit"}</button></div></div>{
    /* FULL-SCREEN PHOTO LIGHTBOX (large web-friendly viewer) */
  }{lightboxIndex !== null && lightboxPool[lightboxIndex] && <ModalShell title={`${lightboxIndex + 1} / ${lightboxPool.length}`} onClose={() => setLightboxIndex(null)} dark wide><div className="relative h-[min(66dvh,640px)] w-full overflow-hidden rounded-2xl bg-black"><FarmPhoto
    src={lightboxPool[lightboxIndex].src}
    alt={lightboxPool[lightboxIndex].caption}
    sizes="(max-width: 768px) 95vw, 1120px"
    eager
    className="object-contain"
  />{lightboxPool.length > 1 && <><button
    type="button"
    aria-label="Previous photo"
    onClick={() => setLightboxIndex((lightboxIndex - 1 + lightboxPool.length) % lightboxPool.length)}
    className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#064E3B] shadow-lg transition hover:bg-white sm:left-4 sm:size-12"
  ><ChevronLeft size={24} /></button><button
    type="button"
    aria-label="Next photo"
    onClick={() => setLightboxIndex((lightboxIndex + 1) % lightboxPool.length)}
    className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#064E3B] shadow-lg transition hover:bg-white sm:right-4 sm:size-12"
  ><ChevronRight size={24} /></button></>}</div><p className="mt-3 text-center text-sm font-medium text-white/90 sm:text-base">{lightboxPool[lightboxIndex].caption}</p>{lightboxPool.length > 1 && <div className="mt-3 flex justify-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{lightboxPool.map((photo, idx) => <button
    key={`${photo.src}-lb-${idx}`}
    type="button"
    onClick={() => setLightboxIndex(idx)}
    aria-label={`View photo ${idx + 1}`}
    aria-pressed={idx === lightboxIndex}
    className={`relative size-14 shrink-0 overflow-hidden rounded-xl border-2 transition sm:size-16 ${idx === lightboxIndex ? "border-[#10B981] opacity-100" : "border-transparent opacity-55 hover:opacity-90"}`}
  ><FarmPhoto src={photo.src} alt={photo.caption} sizes="64px" /></button>)}</div>}</ModalShell>}{
    /* STAY DETAILS & BOOKING MODAL (wide eye-feasting gallery + full stay details) */
  }{selectedStay && (() => {
    const stayPhotos = Array.isArray(selectedStay.images) && selectedStay.images.length > 0 ? selectedStay.images : [selectedStay.image].filter(Boolean);
    const safeIdx = Math.max(0, Math.min(selectedStayPhotoIdx, Math.max(0, stayPhotos.length - 1)));
    const foodEntries = selectedStay.providesLocalFood && selectedStay.localFoodSchedule
      ? [
          { id: "breakfast", label: "Breakfast", emoji: "🌅" },
          { id: "lunch", label: "Lunch", emoji: "☀️" },
          { id: "snacks", label: "Snacks", emoji: "🍵" },
          { id: "dinner", label: "Dinner", emoji: "🌙" }
        ].map((m) => ({ ...m, data: selectedStay.localFoodSchedule[m.id] })).filter((m) => m.data && ((Array.isArray(m.data.items) && m.data.items.length > 0) || m.data.from || m.data.to))
      : [];
    return <ModalShell title={selectedStay.name} onClose={() => setSelectedStay(null)} wide><div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">{
      /* Left: Interactive Multi-Photo Album */
    }<div className="grid gap-3"><div className="relative aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-[#0b241c] shadow-sm">{stayPhotos[safeIdx] && <FarmPhoto src={stayPhotos[safeIdx]} alt={`${selectedStay.name} photo ${safeIdx + 1}`} sizes="(max-width: 1024px) 100vw, 640px" eager />}<span className={`absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase shadow-sm ${selectedStay.available ? "bg-[#059669] text-white" : "bg-white/95 text-[#374151]"}`}><BedDouble size={13} /> {selectedStay.totalSlots !== void 0 ? selectedStay.available && (selectedStay.availableSlots ?? 0) > 0 ? `${selectedStay.availableSlots}/${selectedStay.totalSlots} Left` : `0/${selectedStay.totalSlots} Booked` : selectedStay.available ? "Available" : "Booked out"}</span>{stayPhotos.length > 1 && <><button
      type="button"
      aria-label="Previous stay photo"
      onClick={() => setSelectedStayPhotoIdx((safeIdx - 1 + stayPhotos.length) % stayPhotos.length)}
      className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/92 text-[#064E3B] shadow-md transition hover:bg-white"
    ><ChevronLeft size={20} /></button><button
      type="button"
      aria-label="Next stay photo"
      onClick={() => setSelectedStayPhotoIdx((safeIdx + 1) % stayPhotos.length)}
      className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/92 text-[#064E3B] shadow-md transition hover:bg-white"
    ><ChevronRight size={20} /></button><span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-[2px]"><Camera size={12} /> {safeIdx + 1}/{stayPhotos.length}</span></>}</div>{stayPhotos.length > 1 && <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{stayPhotos.map((src, idx) => <button
      key={`${src}-${idx}`}
      type="button"
      onClick={() => setSelectedStayPhotoIdx(idx)}
      aria-label={`View stay photo ${idx + 1}`}
      aria-pressed={idx === safeIdx}
      className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition sm:h-20 sm:w-28 ${idx === safeIdx ? "border-[#059669] opacity-100 ring-2 ring-[#059669]/20" : "border-transparent opacity-65 hover:opacity-100"}`}
    ><FarmPhoto src={src} alt={`${selectedStay.name} thumbnail ${idx + 1}`} sizes="112px" /></button>)}</div>}</div>{
      /* Right: Full Stay Details & Booking CTA */
    }<div className="grid gap-4"><div className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAF7] p-4 sm:p-5"><p className="text-[11px] font-extrabold tracking-[.14em] text-[#059669] uppercase">Stay Details</p><h4 className="mt-1 font-display text-2xl font-bold text-[#111827]">{selectedStay.name}</h4><p className="mt-2 text-sm leading-relaxed text-[#374151]">{selectedStay.description}</p><div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3"><div className="rounded-xl border border-[#E5E7EB] bg-white p-3"><p className="text-[10px] font-extrabold tracking-wide text-[#6B7280] uppercase">Price / Night</p><p className="mt-1 font-display text-lg font-bold text-[#064E3B]">{selectedStay.pricePerNight !== void 0 ? money(selectedStay.pricePerNight) : "Free"}</p></div><div className="rounded-xl border border-[#E5E7EB] bg-white p-3"><p className="text-[10px] font-extrabold tracking-wide text-[#6B7280] uppercase">Quantity</p><p className="mt-1 text-sm font-extrabold text-[#111827]">{selectedStay.roomQuantity || (selectedStay.totalSlots ? `${selectedStay.totalSlots} Rooms` : "Available")}</p></div><div className="col-span-2 rounded-xl border border-[#E5E7EB] bg-white p-3 sm:col-span-1"><p className="text-[10px] font-extrabold tracking-wide text-[#6B7280] uppercase">Capacity</p><p className="mt-1 text-sm font-extrabold text-[#111827]">{selectedStay.roomCapacity || "2 Guests"}</p></div></div></div><div className="rounded-2xl border border-[#E5E7EB] bg-white p-4"><div className="flex items-center gap-2"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#D1FAE5] text-[#059669]"><Utensils size={16} /></span><div><p className="text-sm font-extrabold text-[#111827]">{selectedStay.providesLocalFood ? "Farm-Fresh Local Food Included" : "Self-Catering / Food Not Included"}</p><p className="text-xs text-[#6B7280]">{selectedStay.providesLocalFood ? "Authentic home-cooked meals available during your stay." : "Guests can bring or arrange meals separately."}</p></div></div>{foodEntries.length > 0 && <div className="mt-3 grid gap-2 border-t border-[#E5E7EB] pt-3">{foodEntries.map((meal) => <div key={meal.id} className="rounded-xl bg-[#F8FAF7] px-3 py-2 text-xs"><div className="flex items-center justify-between gap-2 font-extrabold text-[#064E3B]"><span>{meal.emoji} {meal.label}</span>{(meal.data.from || meal.data.to) && <span className="text-[11px] font-semibold text-[#6B7280]">{meal.data.from || "—"} – {meal.data.to || "—"}</span>}</div>{Array.isArray(meal.data.items) && meal.data.items.length > 0 && <p className="mt-1 text-[#374151]">{meal.data.items.join(" · ")}</p>}</div>)}</div>}</div>{selectedStay.totalSlots !== void 0 && <div className="flex items-center justify-between rounded-xl bg-[#D1FAE5]/45 px-4 py-2.5 text-sm"><span className="font-semibold text-[#064E3B]">Availability</span><strong className="font-display text-base font-bold text-[#064E3B]">{selectedStay.availableSlots ?? (selectedStay.available ? 1 : 0)}/{selectedStay.totalSlots} rooms left</strong></div>}<button
      type="button"
      disabled={!selectedStay.available}
      onClick={() => {
        setSelectedStay(null);
        openBookingFlow();
      }}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#064E3B] disabled:cursor-not-allowed disabled:bg-[#E5E7EB] disabled:text-[#6B7280]"
    >{selectedStay.available ? "Request This Stay" : "Currently Unavailable"} <ArrowRight size={17} /></button></div></div></ModalShell>;
  })()}{
    /* BOOKING FLOW MODAL (FREE & PAID) */
  }{bookingOpen && <ModalShell
    title={bookingStep === "confirmed" ? "Booking Confirmed!" : bookingStep === "payment" ? "Complete Payment" : isFree ? "Book Free Farm Visit" : "Book Farm Visit"}
    onClose={() => setBookingOpen(false)}
  >{!customer ? <p className="rounded-xl bg-[#F8FAF7] p-4 text-sm text-[#6B7280]">
              Switch to a customer account to book farm visits.
            </p> : bookingStep === "select" ? <div className="grid gap-4"><div className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-extrabold ${isFree ? "bg-[#D1FAE5] text-[#064E3B]" : "bg-[#fef3c7] text-[#92400e]"}`}><span>{isFree ? "FREE ENTRY \xB7 No Payment Required" : "PAID ENTRY \xB7 Ticket Booking"}</span><span>{isFree ? "\u20B90" : `Adult ${money(adultPrice ?? 0)}`}</span></div><label className="grid gap-1.5 text-sm font-bold text-[#111827]">
                Select visit date
                <input
    type="date"
    min={minDate}
    value={visitDate}
    onChange={(e) => setVisitDate(e.target.value)}
    className="min-h-12 w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-sm"
  /></label><div><p className="mb-1.5 text-sm font-bold text-[#111827]">Select time slot</p><div className="flex flex-wrap gap-2">{timeSlots.map((slot) => <button
    key={slot}
    type="button"
    aria-pressed={timeSlot === slot}
    onClick={() => setTimeSlot(slot)}
    className={`min-h-10 rounded-xl border px-3.5 text-xs font-extrabold ${timeSlot === slot ? "border-[#059669] bg-[#059669] text-white" : "border-[#E5E7EB] bg-white text-[#064E3B] hover:bg-[#F8FAF7]"}`}
  >{slot}</button>)}</div></div>{
    /* Visitor counters */
  }<div className="grid gap-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F8FAF7] p-3.5">{isFree ? <div className="flex items-center justify-between gap-2"><div><p className="text-sm font-bold text-[#111827]">Visitors</p><p className="text-xs text-[#6B7280]">Free entry · up to {farm.capacity}</p></div><div className="flex items-center gap-2"><button type="button" onClick={() => setAdults(Math.max(1, adults - 1))} className="grid size-9 place-items-center rounded-lg bg-white border border-[#E5E7EB]"><Minus size={15} /></button><span className="w-6 text-center text-sm font-extrabold">{adults}</span><button type="button" disabled={adults >= farm.capacity} onClick={() => setAdults(adults + 1)} className="grid size-9 place-items-center rounded-lg bg-white border border-[#E5E7EB] disabled:opacity-40"><Plus size={15} /></button></div></div> : <>{[
    { label: "Adults", sub: `${money(adultPrice ?? 0)} each`, value: adults, min: 1, set: setAdults },
    ...childPrice !== void 0 ? [{ label: "Children", sub: `${money(childPrice)} each`, value: children, min: 0, set: setChildren }] : [],
    { label: "Infants", sub: infantFree ? "Free" : "Child rate", value: infants, min: 0, set: setInfants },
    ...otherLabel && otherPrice !== void 0 ? [{ label: otherLabel, sub: `${money(otherPrice)} each`, value: otherQty, min: 0, set: setOtherQty }] : []
  ].map((row) => <div key={row.label} className="flex items-center justify-between gap-2"><div><p className="text-sm font-bold text-[#111827]">{row.label}</p><p className="text-xs text-[#6B7280]">{row.sub}</p></div><div className="flex items-center gap-2"><button type="button" onClick={() => row.set(Math.max(row.min, row.value - 1))} className="grid size-9 place-items-center rounded-lg bg-white border border-[#E5E7EB]"><Minus size={15} /></button><span className="w-6 text-center text-sm font-extrabold">{row.value}</span><button type="button" disabled={totalVisitors >= farm.capacity} onClick={() => row.set(row.value + 1)} className="grid size-9 place-items-center rounded-lg bg-white border border-[#E5E7EB] disabled:opacity-40"><Plus size={15} /></button></div></div>)}</>}</div><div className="flex items-center justify-between rounded-xl bg-[#D1FAE5]/55 px-4 py-3 text-sm"><span className="font-bold text-[#064E3B]">{isFree ? "Total Fee" : "Total Payable"}</span><strong className="font-display text-xl font-bold text-[#064E3B]">{isFree ? "\u20B90 (Free)" : money(computedTotal)}</strong></div>{bookingError && <p role="alert" className="text-xs font-bold text-[#9b3d18]">{bookingError}</p>}<button
    type="button"
    onClick={() => {
      if (!visitDate) {
        setBookingError("Please choose a visit date to continue.");
        return;
      }
      setBookingError("");
      setBookingStep("details");
    }}
    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 text-sm font-extrabold text-white hover:bg-[#064E3B]"
  >
                Continue <ArrowRight size={17} /></button></div> : bookingStep === "details" ? <div className="grid gap-4"><div className="grid gap-3"><label className="grid gap-1 text-sm font-bold text-[#111827]">
                  Full name
                  <input value={visitorName} onChange={(e) => setVisitorName(e.target.value)} required className="min-h-11 rounded-xl border border-[#E5E7EB] px-3 text-sm" /></label><label className="grid gap-1 text-sm font-bold text-[#111827]">
                  Email address
                  <input type="email" value={visitorEmail} onChange={(e) => setVisitorEmail(e.target.value)} required className="min-h-11 rounded-xl border border-[#E5E7EB] px-3 text-sm" /></label><label className="grid gap-1 text-sm font-bold text-[#111827]">
                  Mobile number
                  <input type="tel" value={visitorPhone} onChange={(e) => setVisitorPhone(e.target.value)} placeholder="+91 98765 43210" className="min-h-11 rounded-xl border border-[#E5E7EB] px-3 text-sm" /></label></div><div className="grid gap-1.5 rounded-2xl border border-[#E5E7EB] bg-[#F8FAF7] p-4 text-sm"><p className="font-extrabold text-[#064E3B]">Booking Summary</p><p className="text-[#374151]">{farm.name}</p><p className="text-xs text-[#6B7280]">{formatDate(visitDate)} · {timeSlot} · {totalVisitors} visitor{totalVisitors !== 1 ? "s" : ""}</p><div className="mt-2 flex items-center justify-between border-t border-[#E5E7EB] pt-2"><span className="font-bold text-[#111827]">{isFree ? "No Payment Required" : "Total Payable"}</span><strong className="font-display text-lg font-bold text-[#064E3B]">{isFree ? "\u20B90" : money(computedTotal)}</strong></div></div>{bookingError && <p role="alert" className="text-xs font-bold text-[#9b3d18]">{bookingError}</p>}<div className="grid grid-cols-2 gap-2.5"><button type="button" onClick={() => setBookingStep("select")} className="min-h-12 rounded-xl border border-[#E5E7EB] text-sm font-bold text-[#064E3B]">
                  Back
                </button><button
    type="button"
    disabled={busy}
    onClick={() => isFree ? void confirmBooking() : setBookingStep("payment")}
    className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#059669] px-4 text-sm font-extrabold text-white hover:bg-[#064E3B]"
  >{isFree ? busy ? "Confirming\u2026" : "Confirm Free Visit" : "Continue to Payment"}</button></div></div> : bookingStep === "payment" ? <div className="grid gap-4"><div className="flex items-center justify-between rounded-2xl bg-[#fef3c7] px-4 py-3 text-sm"><span className="font-bold text-[#92400e]">Total Payable Amount</span><strong className="font-display text-2xl font-bold text-[#78350f]">{money(computedTotal)}</strong></div><div><p className="mb-2 text-sm font-bold text-[#111827]">Payment Method (Razorpay / UPI)</p><div className="grid gap-2">{[
    { id: "card", label: "UPI / Debit / Credit Card" },
    { id: "transfer", label: "Net Banking" },
    { id: "ussd", label: "Wallets" }
  ].map((method) => <button
    key={method.id}
    type="button"
    onClick={() => setPaymentMethod(method.id)}
    className={`flex min-h-12 items-center justify-between rounded-xl border px-3.5 text-sm font-bold ${paymentMethod === method.id ? "border-[#059669] bg-[#D1FAE5]/50 text-[#064E3B]" : "border-[#E5E7EB] bg-white text-[#374151]"}`}
  ><span className="flex items-center gap-2"><CreditCard size={16} /> {method.label}</span>{paymentMethod === method.id && <Check size={16} className="text-[#059669]" />}</button>)}</div></div><p className="rounded-xl bg-[#F8FAF7] p-3 text-xs text-[#6B7280]">{demoMode ? "Demo payment flow \u2014 Razorpay / UPI is not connected locally. No real money will be charged." : "Secure payment is processed via Razorpay / UPI when configured for this farm."}</p>{bookingError && <p role="alert" className="text-xs font-bold text-[#9b3d18]">{bookingError}</p>}<div className="grid grid-cols-2 gap-2.5"><button type="button" onClick={() => setBookingStep("details")} className="min-h-12 rounded-xl border border-[#E5E7EB] text-sm font-bold text-[#064E3B]">
                  Back
                </button><button
    type="button"
    disabled={busy}
    onClick={() => void confirmBooking()}
    className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#059669] px-4 text-sm font-extrabold text-white hover:bg-[#064E3B]"
  >{busy ? "Processing\u2026" : demoMode ? "Complete Demo Payment" : `Pay ${money(computedTotal)}`}</button></div></div> : <div className="grid justify-items-center gap-3 py-3 text-center"><span className="grid size-14 place-items-center rounded-full bg-[#D1FAE5] text-[#059669]"><Check size={28} strokeWidth={2.5} /></span><h4 className="font-display text-2xl font-bold text-[#064E3B]">{isFree ? "Free Visit Confirmed!" : "Visit Booked!"}</h4><p className="text-sm text-[#6B7280]">
                Reference: <strong className="text-[#111827]">{bookingRef}</strong></p><div className="w-full rounded-2xl border border-[#E5E7EB] bg-[#F8FAF7] p-4 text-left text-sm"><p className="font-bold text-[#111827]">{farm.name}</p><p className="mt-1 text-xs text-[#6B7280]">{formatDate(visitDate)} · {timeSlot} · {totalVisitors} visitor{totalVisitors !== 1 ? "s" : ""}</p><p className="mt-2 text-xs font-extrabold text-[#059669]">{isFree ? "Entry Fee: \u20B90 \xB7 No Payment Required" : `Demo Total: ${money(computedTotal)} (No real charge)`}</p></div><button
    type="button"
    onClick={() => setBookingOpen(false)}
    className="mt-1 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#059669] text-sm font-extrabold text-white"
  >
                Done
              </button></div>}</ModalShell>}{closedDialogOpen && <ModalShell title="Farm Temporarily Closed" onClose={() => setClosedDialogOpen(false)}><div className="grid justify-items-center gap-3 py-2 text-center"><span className="grid size-14 place-items-center rounded-full bg-[#fff0e8] text-[#9b3d18]"><Clock size={26} /></span><h4 className="font-display text-2xl font-bold text-[#111827]">{farm.name} is currently closed</h4><p className="text-sm leading-relaxed text-[#6B7280]">Thank you for your interest! This farm is temporarily closed and not accepting new bookings or payments right now. You can still browse its details and check back soon.</p><button type="button" onClick={() => setClosedDialogOpen(false)} className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#059669] px-5 text-sm font-extrabold text-white transition hover:bg-[#064E3B]">Got It</button></div></ModalShell>}{
    /* REVIEW COMPOSER MODAL */
  }{reviewOpen && <ModalShell title="Leave a Review" onClose={() => setReviewOpen(false)}><form onSubmit={handleSubmitReview} className="grid gap-4"><div><p className="mb-2 text-sm font-bold text-[#111827]">Your rating</p><div className="flex items-center gap-1.5">{[1, 2, 3, 4, 5].map((star) => <button
    key={star}
    type="button"
    aria-label={`Rate ${star} stars`}
    onClick={() => setReviewRating(star)}
    className="grid size-11 place-items-center rounded-xl bg-[#F8FAF7] hover:bg-[#D1FAE5]"
  ><Star size={22} className={star <= reviewRating ? "fill-[#e69a1d] text-[#e69a1d]" : "text-[#cbd5e1]"} /></button>)}</div></div><label className="grid gap-1 text-sm font-bold text-[#111827]">
              Your name
              <input value={reviewName} onChange={(e) => setReviewName(e.target.value)} required className="min-h-11 rounded-xl border border-[#E5E7EB] px-3 text-sm" /></label><label className="grid gap-1 text-sm font-bold text-[#111827]">
              Share your experience
              <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} required minLength={8} rows={4} placeholder="What stood out on your visit?" className="rounded-xl border border-[#E5E7EB] p-3 text-sm" /></label><p className="flex items-center gap-1.5 text-xs text-[#6B7280]"><ShieldCheck size={14} className="text-[#059669]" />
              Reviews saved locally in preview mode.
            </p><button type="submit" className="min-h-12 w-full rounded-xl bg-[#059669] text-sm font-extrabold text-white hover:bg-[#064E3B]">
              Submit Review
            </button></form></ModalShell>}</div>;
}
