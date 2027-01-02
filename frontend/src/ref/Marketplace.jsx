import Image from './NextImage';
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BarChart2,
  BedDouble,
  Bell,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  HelpCircle as CircleHelp,
  Compass,
  Crown,
  DollarSign,
  Heart,
  Home as House,
  Landmark,
  LayoutDashboard,
  Leaf,
  MapPin,
  Menu,
  Mountain,
  Package,
  Search,
  ShoppingBag,
  Sprout,
  Star,
  Store,
  Ticket,
  Trees,
  UserRound,
  Users,
  X
} from "lucide-react";
import { areas, money } from './farmModel';
import SelectField from './SelectField';
import SideDrawer from './SideDrawer';
import FarmDetail from './FarmDetail';
import FarmStayDetail from './FarmStayDetail';
import ProfileView from './ProfileView';
import OwnerProfilePanel from '../pages/Profile';
import FarmLoader from './FarmLoader';
import { FarmStaysHero, HomeHero, VisitFarmsHero } from './SectionHeroCarousel';
import { AllHubsView, HubDetailView, LocalHubsSection } from './LocalHubs';
const wrap = "mx-auto w-full max-w-[1328px] px-4 sm:px-8 lg:px-12";
const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-forest disabled:cursor-not-allowed disabled:bg-field disabled:text-muted";
const outline = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2 text-sm font-bold text-forest hover:bg-mint disabled:cursor-not-allowed disabled:text-muted";
const iconButton = "relative inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-forest hover:bg-mint";
const input = "min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-muted";
const tabIcons = {
  Home: House,
  "Farm Visits": Sprout,
  "Farm Stays": BedDouble,
  Bookings: CalendarDays,
  Profile: UserRound,
  Dashboard: LayoutDashboard,
  Farms: Store,
  Saved: Heart
};
const guestNav = ["Home", "Farm Visits", "Farm Stays", "Bookings", "Profile"];
const hostNav = ["Dashboard", "Farms", "Bookings", "Profile"];
const secondaryTabs = ["Saved", "Bookings", "Farm Visits", "Farm Stays", "Hubs", "Search"];
const empty = { farms: [], hubs: [], products: [], viewer: null, bookings: [], listings: [] };
const visitFilters = ["All", "Free Entry", "Paid Entry", "Guided farm tour", "Orchard visit", "Kids\u2019 activities"];
const stayFilters = ["All", "Farmhouse Rooms", "Eco Camping Tents", "Mud Huts", "Treehouse Stay"];
const asDate = (value) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(value));
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(/* @__PURE__ */ new Date());
const isFreeFarm = (f) => (f.entryType ?? (f.price === 0 ? "free" : "paid")) === "free";
const minStayPrice = (f) => {
  const prices = (f.stays ?? []).map((s) => s.pricePerNight).filter((p) => typeof p === "number" && p >= 0);
  return prices.length ? Math.min(...prices) : void 0;
};
function Logo({ light = false, compact = false }) {
  return <span className={`inline-flex shrink-0 items-center ${compact ? "gap-2 sm:gap-2.5" : "gap-2.5"} ${light ? "text-white" : "text-forest"}`}><span className={`grid shrink-0 place-items-center bg-brand text-white ${compact ? "size-9 rounded-[11px] sm:size-10 sm:rounded-[13px]" : "size-10 rounded-[13px]"}`}><Sprout size={compact ? 21 : 24} strokeWidth={2.4} className="sm:size-6" /></span><span className={`font-display leading-none font-bold tracking-[-.055em] ${compact ? "text-[23px] sm:text-[29px]" : "text-[29px]"}`}>
        farm<span className={light ? "text-[#a3efb0]" : "text-brand"}>for</span>us<span className="text-[#13a171]">.</span></span></span>;
}
function Photo({ src, alt, sizes, eager = false, position = "object-center" }) {
  const [failed, setFailed] = useState("");
  return typeof src === "string" && src && failed !== src ? <Image
    src={src}
    alt={alt}
    fill
    unoptimized={typeof src === "string" && src.startsWith("/farmforus/")}
    loading={eager ? "eager" : "lazy"}
    sizes={sizes}
    onError={() => setFailed(src)}
    className={`object-cover ${position}`}
  /> : <span className="absolute inset-0 grid place-items-center bg-[#eaf3e8] text-brand" role="img" aria-label={`${alt} \u2014 image unavailable`}><Sprout size={38} strokeWidth={1.55} /></span>;
}
function Heading({ kicker, title, text, action, onAction }) {
  return <div className="mb-4 flex items-end justify-between gap-3 sm:mb-5"><div className="min-w-0">{kicker && <p className="mb-1 flex items-center gap-1.5 text-xs font-extrabold tracking-[.16em] text-brand uppercase"><span className="size-1.5 rounded-full bg-[#0d9262]" />{kicker}</p>}<h2 className="font-display text-[28px] leading-tight font-bold tracking-[-.038em] text-ink sm:text-[36px]">{title}</h2>{text && <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>}</div>{action && <button type="button" onClick={onAction} className="flex min-h-11 shrink-0 items-center gap-1.5 self-start text-sm font-extrabold text-brand hover:underline sm:self-end">{action}<ArrowRight size={16} /></button>}</div>;
}
function Empty({ icon: Icon = Sprout, title, text, action, onAction }) {
  return <div className="grid justify-items-center rounded-3xl border border-line bg-field px-5 py-12 text-center"><span className="mb-3 grid size-[52px] place-items-center rounded-2xl bg-mint text-brand"><Icon size={23} /></span><h3 className="text-2xl font-semibold text-ink">{title}</h3><p className="mt-1 max-w-md text-sm leading-relaxed text-muted">{text}</p>{action && <button type="button" className={`${primary} mt-5`} onClick={onAction}>{action}<ArrowRight size={16} /></button>}</div>;
}
function Pills({ items, selected, select }) {
  return <div className="-mx-1 flex w-auto min-w-0 flex-nowrap items-center gap-2 overflow-x-auto overscroll-x-contain px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{items.map((item) => <button
    key={item}
    type="button"
    aria-pressed={item === selected}
    onClick={() => select(item)}
    className={`min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-bold transition-colors ${item === selected ? "border-forest bg-forest text-white" : "border-line bg-white text-muted hover:bg-mint hover:text-forest"}`}
  >{item}</button>)}</div>;
}
function Dialog({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const element = ref.current;
    if (element && !element.open) element.showModal();
    return () => {
      element?.close();
    };
  }, []);
  return <dialog
    ref={ref}
    onCancel={(e) => {
      e.preventDefault();
      close();
    }}
    onClick={(e) => {
      if (e.target === e.currentTarget) close();
    }}
    aria-labelledby="dialog-title"
    className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-[540px] overflow-y-auto overscroll-contain rounded-[24px] border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-[#071e17]/55"
  ><div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-white px-5 py-3 sm:px-6"><h2 id="dialog-title" className="text-2xl font-bold tracking-tight">{title}</h2><button type="button" autoFocus className={iconButton} aria-label="Close dialog" onClick={close}><X size={21} /></button></div><div className="p-5 sm:p-6">{children}</div></dialog>;
}
function Field({ label, children }) {
  return <label className="grid gap-1.5 text-sm font-bold text-ink">{label}{children}</label>;
}
function FarmVisitCard({ farm, saved, onOpen, onToggleSave }) {
  const free = isFreeFarm(farm);
  const isFarmOpen = farm.isOpen !== false;
  const adult = farm.ticketPricing?.adult ?? farm.price;
  const hasRating = Boolean(farm.reviews?.length || farm.rating && farm.reviewCount);
  const cardTimings = farm.visitTimings || (farm.openingTime || farm.closingTime ? `${farm.openingTime || "8:00 AM"} – ${farm.closingTime || "5:00 PM"}` : "");
  return <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-line bg-white transition-shadow hover:shadow-md"><div className="relative aspect-[1.45] w-full shrink-0 overflow-hidden bg-field"><button type="button" onClick={onOpen} aria-label={`View ${farm.name}`} className="absolute inset-0"><Photo src={farm.image} alt={farm.name} sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" /></button><div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5"><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold shadow-sm ${free ? "bg-[#059669] text-white" : "bg-[#fef3c7] text-[#92400e]"}`}><Ticket size={12} /> {free ? "FREE ENTRY" : "PAID ENTRY"}</span><span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold shadow-sm ${isFarmOpen ? "bg-white/95 text-[#064E3B]" : "bg-[#fff0e8] text-[#9b3d18]"}`}><span className={`size-1.5 rounded-full ${isFarmOpen ? "bg-[#059669]" : "bg-[#dc2626]"}`} /> {isFarmOpen ? "Open" : "Closed"}</span></div><button
    type="button"
    onClick={onToggleSave}
    aria-label={saved ? `Remove ${farm.name} from saved` : `Save ${farm.name}`}
    aria-pressed={saved}
    className="absolute top-2 right-2 grid size-10 place-items-center rounded-full bg-white text-forest shadow-sm hover:bg-mint"
  ><Heart size={18} className={saved ? "fill-[#087c53] text-brand" : ""} /></button></div><div className="flex flex-1 flex-col p-4"><div className="flex items-center justify-between gap-2 text-xs font-bold text-brand"><span className="truncate">{farm.experience}</span>{hasRating && <span className="inline-flex shrink-0 items-center gap-1 text-ink"><Star size={12} className="fill-[#e69a1d] text-[#e69a1d]" />{(farm.rating ?? 0).toFixed(1)}</span>}</div><button type="button" onClick={onOpen} className="mt-1 block text-left font-display text-lg leading-tight font-semibold tracking-tight text-ink hover:text-brand sm:text-xl">{farm.name}</button><p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} className="shrink-0 text-brand" /><span className="truncate">{farm.area}</span>{typeof farm.acres === "number" && farm.acres > 0 && <><span aria-hidden="true" className="text-line">·</span><span className="shrink-0 font-semibold text-forest">{farm.acres} {farm.acres === 1 ? "Acre" : "Acres"}</span></>}</p>{cardTimings && <p className="mt-1 text-xs font-semibold text-muted truncate">🕐 {cardTimings}</p>}{(farm.activities?.length ?? 0) > 0 && <div className="mt-2.5 flex flex-wrap gap-1.5">{farm.activities.slice(0, 3).map((activity) => <span key={activity} className="inline-flex items-center rounded-full border border-line bg-field px-2.5 py-0.5 text-[11px] font-bold text-forest">{activity}</span>)}{farm.activities.length > 3 && <span className="inline-flex items-center rounded-full bg-mint px-2 py-0.5 text-[11px] font-extrabold text-brand">+{farm.activities.length - 3} more</span>}</div>}<div className="mt-auto pt-3"><div className="mb-2.5 flex items-baseline gap-1"><span className="font-display text-xl font-bold text-forest">{free ? "\u20B90" : money(adult)}</span><span className="text-xs font-semibold text-muted">{free ? "\xB7 Free entry" : "/ adult"}</span></div><button type="button" onClick={onOpen} className={`${primary} w-full`}>{!isFarmOpen ? "Closed · View Details" : free ? "Book Free Visit" : "View & Book Visit"} <ArrowRight size={16} /></button></div></div></article>;
}
function FarmStayCard({ farm, saved, onOpen, onToggleSave }) {
  const stays = farm.stays ?? [];
  const availableCount = stays.filter((s) => s.available).length;
  const starting = minStayPrice(farm);
  const isFarmOpen = farm.isOpen !== false;
  return <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-line bg-white transition-shadow hover:shadow-md"><div className="relative aspect-[1.45] w-full shrink-0 overflow-hidden bg-field"><button type="button" onClick={onOpen} aria-label={`View stays at ${farm.name}`} className="absolute inset-0"><Photo src={stays[0]?.image ?? farm.image} alt={`${farm.name} stay`} sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" /></button><div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5"><span className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm"><BedDouble size={12} /> {stays.length} stay{stays.length !== 1 ? "s" : ""}</span><span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold shadow-sm ${isFarmOpen ? "bg-white/95 text-[#064E3B]" : "bg-[#fff0e8] text-[#9b3d18]"}`}><span className={`size-1.5 rounded-full ${isFarmOpen ? "bg-[#059669]" : "bg-[#dc2626]"}`} /> {isFarmOpen ? "Open" : "Closed"}</span></div><button
    type="button"
    onClick={onToggleSave}
    aria-label={saved ? `Remove ${farm.name} from saved` : `Save ${farm.name}`}
    aria-pressed={saved}
    className="absolute top-2 right-2 grid size-10 place-items-center rounded-full bg-white text-forest shadow-sm hover:bg-mint"
  ><Heart size={18} className={saved ? "fill-[#087c53] text-brand" : ""} /></button></div><div className="flex flex-1 flex-col p-4"><button type="button" onClick={onOpen} className="block text-left font-display text-lg leading-tight font-semibold tracking-tight text-ink hover:text-brand sm:text-xl">{farm.name}</button><p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} className="shrink-0 text-brand" /><span className="truncate">{farm.area}</span>{typeof farm.acres === "number" && farm.acres > 0 && <><span aria-hidden="true" className="text-line">·</span><span className="shrink-0 font-semibold text-forest">{farm.acres} {farm.acres === 1 ? "Acre" : "Acres"}</span></>}</p><div className="mt-2 flex flex-wrap gap-1.5">{stays.slice(0, 2).map((stay) => <span key={stay.id} className="rounded-full bg-field px-2.5 py-0.5 text-[11px] font-bold text-forest">{stay.name}</span>)}</div><div className="mt-auto pt-3"><div className="mb-2.5 flex items-baseline justify-between gap-2"><div><span className="font-display text-xl font-bold text-forest">{starting !== void 0 ? money(starting) : "Check"}</span><span className="ml-1 text-xs font-semibold text-muted">{starting !== void 0 ? "/ night" : "rates"}</span></div><span className="text-[11px] font-extrabold text-brand">{availableCount} available</span></div><button type="button" onClick={onOpen} className={`${outline} w-full`}>
            Explore Stay <ArrowRight size={16} /></button></div></div></article>;
}
function OwnerFarmCard({ farm, onOpen, onEdit }) {
  const free = isFreeFarm(farm);
  const adult = farm.ticketPricing?.adult ?? farm.price;
  return <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-line bg-white transition-shadow hover:shadow-md"><div className="relative aspect-[1.45] w-full shrink-0 overflow-hidden bg-field"><button type="button" onClick={onOpen} aria-label={`View ${farm.name}`} className="absolute inset-0"><Photo src={farm.image} alt={farm.name} sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" /></button><span className={`pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold shadow-sm ${free ? "bg-[#059669] text-white" : "bg-[#fef3c7] text-[#92400e]"}`}><Ticket size={12} /> {free ? "FREE ENTRY" : "PAID ENTRY"}</span></div><div className="flex flex-1 flex-col p-4"><div className="flex items-center justify-between gap-2 text-xs font-bold text-brand"><span className="truncate">{farm.experience}</span><span className="shrink-0 text-muted">{farm.capacity} guests</span></div><button type="button" onClick={onOpen} className="mt-1 block text-left font-display text-lg leading-tight font-semibold tracking-tight text-ink hover:text-brand sm:text-xl">{farm.name}</button><p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} className="shrink-0 text-brand" /><span className="truncate">{farm.area}</span></p><div className="mt-auto pt-3"><div className="mb-2.5 flex items-baseline gap-1"><span className="font-display text-xl font-bold text-forest">{free ? "\u20B90" : money(adult)}</span><span className="text-xs font-semibold text-muted">{free ? "\xB7 Free entry" : "/ adult"}</span></div><div className="grid grid-cols-2 gap-2"><button type="button" onClick={onOpen} className={`${outline} w-full px-3`}>View</button><button type="button" onClick={onEdit} className={`${primary} w-full px-3`}>Edit</button></div></div></div></article>;
}
export default function Marketplace({
  initialRole = "customer",
  onAuth,
  preview,
  demoMode = false
}) {
  const [data, setData] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const savedNav = (() => {
    try {
      const raw = JSON.parse(sessionStorage.getItem("farmforus:navState") ?? "null");
      return raw && typeof raw === "object" ? raw : null;
    } catch {
      return null;
    }
  })();
  const startHost = initialRole === "vendor" || initialRole === "farm_owner" || initialRole === "hub_owner";
  const [tab, setTab] = useState(savedNav?.tab || (startHost ? "Dashboard" : "Home"));
  const [ownerTab, setOwnerTab] = useState(savedNav?.ownerTab || "details");
  const [history, setHistory] = useState([]);
  const [activeFarmId, setActiveFarmId] = useState(savedNav?.activeFarmId || "");
  const [activeStayFarmId, setActiveStayFarmId] = useState(savedNav?.activeStayFarmId || "");
  const [activeHubId, setActiveHubId] = useState(savedNav?.activeHubId || "");
  const [focusStays, setFocusStays] = useState(Boolean(savedNav?.focusStays));
  const [modal, setModal] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [search, setSearch] = useState(savedNav?.search || "");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchBoxRef = useRef(null);
  const [visitFilter, setVisitFilter] = useState(savedNav?.visitFilter || "All");
  const [stayFilter, setStayFilter] = useState(savedNav?.stayFilter || "All");
  const [area, setArea] = useState(areas[0]);
  const [localOnly, setLocalOnly] = useState(false);
  const [openOnly, setOpenOnly] = useState(false);
  const [savedFarms, setSavedFarms] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [signupRole, setSignupRole] = useState("customer");
  const viewer = data.viewer;
  const isHost = (viewer?.role ?? initialRole) === "vendor" || (viewer?.role ?? initialRole) === "farm_owner" || (viewer?.role ?? initialRole) === "hub_owner";
  const customer = !isHost;
  const homeTab = isHost ? "Dashboard" : "Home";
  const navItems = isHost ? hostNav : guestNav;
  const reload = useCallback(async () => {
    try {
      if (preview) {
        const body2 = await preview.load();
        setData({ farms: body2.farms ?? [], hubs: body2.hubs ?? [], products: body2.products ?? [], viewer: body2.viewer, bookings: body2.bookings ?? [], listings: body2.listings ?? [] });
        setLoadError("");
        return;
      }
      const result = await fetch("/market-data", { cache: "no-store" });
      const body = await result.json();
      if (!result.ok) throw new Error(body.error);
      setData({ farms: body.farms ?? [], hubs: body.hubs ?? [], products: body.products ?? [], viewer: body.viewer ?? null, bookings: body.bookings ?? [], listings: body.listings ?? [] });
      setLoadError("");
    } catch {
      setLoadError("We couldn\u2019t load farms right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [preview]);
  useEffect(() => {
    try {
      sessionStorage.setItem(
        "farmforus:navState",
        JSON.stringify({
          tab,
          ownerTab,
          activeFarmId,
          activeStayFarmId,
          activeHubId,
          focusStays,
          search,
          visitFilter,
          stayFilter,
        })
      );
    } catch {
    }
  }, [tab, ownerTab, activeFarmId, activeStayFarmId, activeHubId, focusStays, search, visitFilter, stayFilter]);
  useEffect(() => {
    void reload();
  }, [reload]);
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("farmforus:stays") ?? "null");
      if (Array.isArray(stored?.savedFarms)) setSavedFarms(stored.savedFarms.filter((v) => typeof v === "string"));
      if (areas.includes(stored?.area)) setArea(stored.area);
    } catch {
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated) try {
      localStorage.setItem("farmforus:stays", JSON.stringify({ savedFarms, area }));
    } catch {
    }
  }, [hydrated, savedFarms, area]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(id);
  }, [notice]);
  useEffect(() => {
    const handleOutside = (event) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === "Escape") setSearchOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);
  const currentHistoryEntry = () => tab === "Farm" ? { tab, farmId: activeFarmId, focusStays } : tab === "Stay" ? { tab, stayFarmId: activeStayFarmId } : tab === "Hub" ? { tab, hubId: activeHubId } : { tab };
  const go = (target, reset = false) => {
    if (reset) {
      setHistory([]);
    } else if (target !== tab) {
      setHistory((prev) => {
        const entry = currentHistoryEntry();
        const last = prev.at(-1);
        if (last && last.tab === entry.tab && last.farmId === entry.farmId && last.hubId === entry.hubId) return prev;
        return [...prev.slice(-19), entry];
      });
    }
    setTab(target);
    setError("");
    setModal(null);
    setDrawerOpen(false);
    window.scrollTo({ top: 0 });
  };
  const goBack = () => {
    const previous = history.at(-1);
    if (previous) {
      setHistory((prev) => prev.slice(0, -1));
      if (previous.tab === "Farm" && previous.farmId) {
        setActiveFarmId(previous.farmId);
        setFocusStays(Boolean(previous.focusStays));
      }
      if (previous.tab === "Stay" && previous.stayFarmId) {
        setActiveStayFarmId(previous.stayFarmId);
      }
      if (previous.tab === "Hub" && previous.hubId) {
        setActiveHubId(previous.hubId);
      }
      setTab(previous.tab);
    } else {
      setTab(homeTab);
    }
    setError("");
    setModal(null);
    setDrawerOpen(false);
    window.scrollTo({ top: 0 });
  };
  const open = (target, id = "") => {
    setError("");
    setSelected(id);
    setDrawerOpen(false);
    setModal(target);
  };
  const openFarm = (id, scrollStays = false) => {
    if (tab !== "Farm" || activeFarmId !== id) {
      setHistory((prev) => {
        const entry = currentHistoryEntry();
        const last = prev.at(-1);
        if (last && last.tab === entry.tab && last.farmId === entry.farmId && last.hubId === entry.hubId) return prev;
        return [...prev.slice(-19), entry];
      });
    }
    setActiveFarmId(id);
    setFocusStays(scrollStays);
    setError("");
    setModal(null);
    setDrawerOpen(false);
    setTab("Farm");
    window.scrollTo({ top: 0 });
  };
  const openStay = (id) => {
    if (tab !== "Stay" || activeStayFarmId !== id) {
      setHistory((prev) => {
        const entry = currentHistoryEntry();
        const last = prev.at(-1);
        if (last && last.tab === entry.tab && last.farmId === entry.farmId && last.stayFarmId === entry.stayFarmId && last.hubId === entry.hubId) return prev;
        return [...prev.slice(-19), entry];
      });
    }
    setActiveStayFarmId(id);
    setError("");
    setModal(null);
    setDrawerOpen(false);
    setTab("Stay");
    window.scrollTo({ top: 0 });
  };
  const openHub = (id) => {
    if (tab !== "Hub" || activeHubId !== id) {
      setHistory((prev) => {
        const entry = currentHistoryEntry();
        const last = prev.at(-1);
        if (last && last.tab === entry.tab && last.farmId === entry.farmId && last.hubId === entry.hubId) return prev;
        return [...prev.slice(-19), entry];
      });
    }
    setActiveHubId(id);
    setError("");
    setModal(null);
    setDrawerOpen(false);
    setTab("Hub");
    window.scrollTo({ top: 0 });
  };
  const signIn = (role = "customer", mode = "login") => {
    if (onAuth) {
      onAuth(role, mode);
      return;
    }
    setSignupRole(role);
    setAuthMode(mode);
    open("auth");
  };
  const toggleSaved = (id) => {
    setSavedFarms((prev) => {
      const exists = prev.includes(id);
      setNotice(exists ? "Removed from saved farms" : "Farm saved");
      return exists ? prev.filter((v) => v !== id) : [...prev, id];
    });
  };
  const applySearch = (value) => {
    setSearch(value);
    setSearchOpen(Boolean(value.trim()));
  };
  const submitSearch = (event) => {
    event.preventDefault();
    if (!search.trim()) return;
    setSearchOpen(false);
    go("Search");
  };
  async function save(payload, success, after) {
    if (busy) return false;
    setBusy(true);
    setError("");
    try {
      if (preview) {
        await preview.post(payload);
      } else {
        const response = await fetch("/market-data", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Something went wrong.");
      }
      await reload();
      if (success) setNotice(success);
      after?.();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  const submit = (event, handler) => {
    event.preventDefault();
    handler(new FormData(event.currentTarget));
  };
  const query = search.trim().toLowerCase();
  const matchesSearch = (f) => {
    if (!query) return true;
    const staysText = (f.stays ?? []).map((s) => `${s.name} ${s.description ?? ""}`).join(" ");
    const activitiesText = (f.activities ?? []).join(" ");
    const cropsText = (f.crops ?? []).map((c) => `${c.name ?? ""} ${c.kind ?? ""}`).join(" ");
    return `${f.name} ${f.area} ${f.address ?? ""} ${f.owner ?? ""} ${f.experience} ${f.description} ${staysText} ${activitiesText} ${cropsText}`.toLowerCase().includes(query);
  };
  const matchesHubSearch = (h) => !query || `${h.name} ${h.location} ${h.address ?? ""} ${h.ownerName ?? ""} ${h.description ?? ""}`.toLowerCase().includes(query);
  const matchesProductSearch = (p) => !query || `${p.name} ${p.category ?? ""} ${p.farm ?? ""} ${p.area ?? ""} ${p.description ?? ""}`.toLowerCase().includes(query);
  const dynamicVisitFilters = (() => {
    const pills = ["All"];
    if (data.farms.some((f) => isFreeFarm(f))) pills.push("Free Entry");
    if (data.farms.some((f) => !isFreeFarm(f))) pills.push("Paid Entry");
    const seen = new Set(pills.map((p) => p.toLowerCase()));
    data.farms.forEach((f) => {
      const list = [...(f.activities ?? []), ...(f.includedActivities ?? []), ...(f.kidsActivities ?? [])];
      list.forEach((act) => {
        const clean = String(act || "").trim();
        if (clean && !seen.has(clean.toLowerCase())) {
          seen.add(clean.toLowerCase());
          pills.push(clean);
        }
      });
    });
    return pills;
  })();
  const filteredVisits = data.farms.filter((f) => {
    if (openOnly && f.isOpen === false) return false;
    if (localOnly && f.area !== area) return false;
    if (!matchesSearch(f)) return false;
    if (visitFilter === "Free Entry") return isFreeFarm(f);
    if (visitFilter === "Paid Entry") return !isFreeFarm(f);
    if (visitFilter !== "All") {
      const allActs = [...(f.activities ?? []), ...(f.includedActivities ?? []), ...(f.kidsActivities ?? []), f.experience]
        .filter(Boolean)
        .map((a) => String(a).toLowerCase().trim());
      return allActs.includes(visitFilter.toLowerCase().trim());
    }
    return true;
  });
  const stayFarms = data.farms.filter((f) => (f.stays?.length ?? 0) > 0);
  const totalStayOptions = stayFarms.reduce((sum, f) => sum + (f.stays?.length ?? 0), 0);
  const dynamicStayFilters = (() => {
    const pills = ["All"];
    const seen = new Set(["all"]);
    stayFarms.forEach((f) => {
      (f.stays ?? []).forEach((s) => {
        const clean = String(s.name || "").trim();
        if (clean && !seen.has(clean.toLowerCase())) {
          seen.add(clean.toLowerCase());
          pills.push(clean);
        }
      });
    });
    return pills;
  })();
  const filteredStays = stayFarms.filter((f) => {
    if (localOnly && f.area !== area) return false;
    if (!matchesSearch(f)) return false;
    if (stayFilter === "All") return true;
    return (f.stays ?? []).some((s) => String(s.name || "").toLowerCase().trim() === stayFilter.toLowerCase().trim());
  });
  const searchFarmMatches = query ? data.farms.filter((f) => matchesSearch(f)) : [];
  const searchStayMatches = query ? stayFarms.flatMap((f) => (f.stays ?? []).filter((s) => `${s.name} ${s.description ?? ""} ${f.name} ${f.area}`.toLowerCase().includes(query)).map((s) => ({ farm: f, stay: s }))) : [];
  const searchHubMatches = query ? data.hubs.filter((h) => h.published !== false && matchesHubSearch(h)) : [];
  const searchProductMatches = query ? (data.products ?? []).filter((p) => matchesProductSearch(p)) : [];
  const totalSearchMatches = searchFarmMatches.length + searchStayMatches.length + searchHubMatches.length + searchProductMatches.length;
  const activeFarm = data.farms.find((f) => f.id === activeFarmId);
  const activeStayFarm = data.farms.find((f) => f.id === activeStayFarmId);
  const activeHub = data.hubs.find((h) => h.id === activeHubId);
  const moreFarms = activeFarm ? data.farms.filter((f) => f.id !== activeFarm.id).slice(0, 3) : [];
  const moreStays = activeStayFarm ? stayFarms.filter((f) => f.id !== activeStayFarm.id).slice(0, 3) : [];
  const backTarget = history.at(-1) ?? { tab: homeTab };
  const backLabelFor = (entry) => entry.tab === "Farm" ? "Farm Visits" : entry.tab === "Stay" ? "Farm Stays" : entry.tab;
  const showBackBar = tab !== "Farm" && tab !== "Stay" && tab !== "Hub" && tab !== "Farm Visits" && tab !== "Farm Stays" && tab !== "Hubs" && tab !== homeTab && (secondaryTabs.includes(tab) || history.length > 0);
  const bookingStatusClass = (state) => {
    if (state === "Confirmed") return "bg-brand text-white";
    if (state === "Cancelled" || state === "Declined") return "bg-[#fff0e8] text-[#863817]";
    return "bg-mint text-forest";
  };
  const renderBookings = () => data.bookings.length ? <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-3">{data.bookings.map((b) => <article key={b.id} role="button" tabIndex={0} onClick={() => setSelectedBooking(b)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedBooking(b); } }} className="grid w-full min-w-0 cursor-pointer grid-cols-[minmax(0,1fr)] gap-3 rounded-2xl border border-line bg-white p-4 shadow-[0_2px_10px_#1c412106] transition hover:border-brand hover:shadow-md"><div className="flex min-w-0 items-center justify-between gap-2"><span className="flex min-w-0 items-center gap-2.5"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint text-brand"><CalendarDays size={19} /></span><span className="min-w-0"><strong className="block truncate font-display text-base font-bold text-forest">{b.name}</strong>{isHost && b.customerName && <span className="block truncate text-xs font-semibold text-muted">{b.customerName}</span>}</span></span>{b.state !== "Confirmed" && <span className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-extrabold ${bookingStatusClass(b.state)}`}>{b.state}</span>}</div><p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-muted"><span>{asDate(b.date)}</span><span className="inline-flex items-center gap-1"><Users size={13} className="text-brand" /> {b.guests} guest{b.guests !== 1 ? "s" : ""}</span><span className="ml-auto text-brand font-extrabold">View details →</span></p>{b.state === "Requested" && <div className="border-t border-line pt-2.5" onClick={(e) => e.stopPropagation()}><button
    type="button"
    disabled={busy}
    className={outline}
    onClick={() => void save({ action: "booking-state", id: b.id, state: customer ? "Cancelled" : "Declined" }, "Booking updated")}
  >{customer ? "Cancel request" : "Decline request"}</button></div>}</article>)}</div> : <Empty
    icon={CalendarDays}
    title="No bookings yet"
    text="Explore Farm Visits or Farm Stays to request your first countryside experience."
    action={customer ? "Farm Visits" : void 0}
    onAction={() => go("Farm Visits")}
  />;
  const locationButton = <button
    type="button"
    className="flex min-h-10 min-w-0 max-w-full items-center gap-1.5 rounded-xl px-1.5 text-left text-forest hover:bg-mint sm:gap-2 sm:px-2"
    onClick={() => open("location")}
  ><MapPin size={18} className="shrink-0 text-brand" /><span className="min-w-0"><span className="block text-[10px] leading-tight font-bold text-muted sm:text-xs">Location</span><span className="block truncate text-xs leading-tight font-extrabold sm:text-sm">{area}</span></span><ChevronDown size={14} className="shrink-0" /></button>;
  return <div className="min-h-screen w-full overflow-x-clip bg-white text-ink">{
    /* Top announcement bar — scrolls away */
  }<div className="bg-[#073c2c] text-white"><div className={`${wrap} flex min-h-9 items-center justify-center gap-4 py-1.5 text-center text-xs font-bold sm:justify-between`}><span className="hidden items-center gap-2 sm:inline-flex"><Sprout size={14} className="text-[#abedba]" /> Real farms. Peaceful stays.
          </span><span className="inline-flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#a2efb0]" /> Farm visits &amp; countryside stays
          </span><button type="button" onClick={() => open("partners")} className="hidden min-h-7 items-center gap-1.5 text-[#c3f7cf] hover:underline sm:inline-flex">
            List your farm <ArrowUpRight size={13} /></button></div></div>{
    /* Sticky main header — Logo, Search bar, Location (after search), Actions */
  }<header className="sticky top-0 z-30 border-b border-line bg-white"><div className={`${wrap} flex min-h-[72px] flex-wrap items-center justify-between gap-x-2 gap-y-2 py-2.5 sm:flex-nowrap sm:gap-x-3 md:gap-x-4 lg:gap-x-5 sm:py-3`}>{
    /* Row 1 on mobile: Logo left + Sign in/Menu right */
  }<div className="flex w-full min-w-0 items-center justify-between gap-2 sm:w-auto sm:shrink-0"><button type="button" onClick={() => go(homeTab, true)} className="min-h-10 shrink-0" aria-label="farmforus home"><Logo compact /></button><div className="flex items-center gap-1.5 sm:hidden">{customer && <button type="button" onClick={() => go("Saved")} className={`${iconButton} size-10`} aria-label="Saved farms"><Heart size={19} />{savedFarms.length > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-brand" />}</button>}<button
    type="button"
    onClick={() => viewer ? go("Profile", true) : signIn()}
    aria-label={viewer ? "Profile" : "Sign in"}
    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-line px-2.5 text-xs font-extrabold text-forest hover:bg-mint"
  ><UserRound size={15} /><span className="max-w-[72px] truncate">{viewer ? viewer.name.split(" ")[0] : "Sign in"}</span></button>{!customer && <button
    type="button"
    aria-label="Open menu"
    aria-expanded={drawerOpen}
    aria-controls="side-nav-drawer"
    onClick={() => setDrawerOpen(true)}
    className={`${iconButton} size-10 border border-line bg-field`}
  ><Menu size={20} /></button>}</div></div>{
    /* Row 2 on mobile: Hamburger + Search bar with live dropdown + Location AFTER search */
  }{customer && <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto sm:flex-1 sm:gap-3 lg:gap-4"><button
    type="button"
    aria-label="Open menu"
    aria-expanded={drawerOpen}
    aria-controls="side-nav-drawer"
    onClick={() => setDrawerOpen(true)}
    className={`${iconButton} size-10 shrink-0 border border-line bg-field sm:!hidden`}
  ><Menu size={20} /></button><div ref={searchBoxRef} className="relative min-w-0 flex-1"><form
    role="search"
    className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-[12px] border border-line bg-field px-3 focus-within:border-brand focus-within:bg-white focus-within:ring-2 focus-within:ring-brand/15 sm:gap-2.5 sm:px-3.5"
    onSubmit={submitSearch}
  ><Search size={18} className="shrink-0 text-brand" /><input
    aria-label="Search farms, products, stays, visits, or produce hubs"
    type="search"
    value={search}
    onFocus={() => { if (search.trim()) setSearchOpen(true); }}
    onChange={(e) => applySearch(e.target.value)}
    placeholder="Search farms, products, stays, visits, hubs..."
    className="min-h-11 min-w-0 grow bg-transparent text-sm text-ink !outline-none placeholder:text-muted"
  />{search && <button type="button" onClick={() => { setSearch(""); setSearchOpen(false); }} aria-label="Clear search" className="grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-mint hover:text-forest"><X size={16} /></button>}</form>{searchOpen && query && <div role="listbox" aria-label="Search results" className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-[min(70dvh,460px)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-white p-2 shadow-2xl">{totalSearchMatches === 0 ? <div className="px-4 py-6 text-center"><p className="text-sm font-bold text-ink">No results for “{search.trim()}”</p><p className="mt-1 text-xs text-muted">Try searching for a farm name, product, stay type, visit, or produce hub.</p></div> : <div className="grid gap-2">{searchFarmMatches.length > 0 && <div><p className="px-3 pt-1 pb-1 text-[11px] font-extrabold tracking-[.12em] text-muted uppercase">Farms &amp; Visits</p>{searchFarmMatches.slice(0, 4).map((f) => <button key={`sf-${f.id}`} type="button" onClick={() => { setSearchOpen(false); openFarm(f.id, false); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-mint"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mint text-brand"><Sprout size={16} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-ink">{f.name}</span><span className="block truncate text-xs text-muted">{f.experience} · {f.area}</span></span><ArrowRight size={14} className="shrink-0 text-muted" /></button>)}</div>}{searchStayMatches.length > 0 && <div className="border-t border-line pt-1"><p className="px-3 pt-1 pb-1 text-[11px] font-extrabold tracking-[.12em] text-muted uppercase">Farm Stays</p>{searchStayMatches.slice(0, 4).map(({ farm: f, stay: s }) => <button key={`ss-${f.id}-${s.id}`} type="button" onClick={() => { setSearchOpen(false); openStay(f.id); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-mint"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#f4f8f5] text-forest"><BedDouble size={16} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-ink">{s.name}</span><span className="block truncate text-xs text-muted">{f.name} · {f.area}</span></span><ArrowRight size={14} className="shrink-0 text-muted" /></button>)}</div>}{searchHubMatches.length > 0 && <div className="border-t border-line pt-1"><p className="px-3 pt-1 pb-1 text-[11px] font-extrabold tracking-[.12em] text-muted uppercase">Produce Hubs</p>{searchHubMatches.slice(0, 4).map((h) => <button key={`sh-${h.id}`} type="button" onClick={() => { setSearchOpen(false); openHub(h.id); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-mint"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#e6f0fb] text-[#1d4e89]"><Building2 size={16} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-ink">{h.name}</span><span className="block truncate text-xs text-muted">{h.location}</span></span><ArrowRight size={14} className="shrink-0 text-muted" /></button>)}</div>}{searchProductMatches.length > 0 && <div className="border-t border-line pt-1"><p className="px-3 pt-1 pb-1 text-[11px] font-extrabold tracking-[.12em] text-muted uppercase">Products</p>{searchProductMatches.slice(0, 4).map((p) => <button key={`sp-${p.id}`} type="button" onClick={() => { setSearchOpen(false); go("Search"); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-mint"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#faeedc] text-[#855015]"><Package size={16} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-ink">{p.name}</span><span className="block truncate text-xs text-muted">{p.category} · {p.farm}</span></span><span className="shrink-0 text-xs font-extrabold text-forest">{p.price ? money(p.price) : ""}</span></button>)}</div>}<button type="button" onClick={() => { setSearchOpen(false); go("Search"); }} className="mt-1 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-field px-3 text-xs font-extrabold text-forest hover:bg-mint">View all {totalSearchMatches} results <ArrowRight size={14} /></button></div>}</div>}</div><div className="hidden min-w-0 max-w-[180px] shrink-0 sm:block md:max-w-[210px] lg:max-w-[240px] lg:border-l lg:border-line lg:pl-3">{locationButton}</div></div>}{customer && <div className="flex w-full min-w-0 items-center justify-between gap-2 border-t border-line pt-1.5 sm:hidden">{locationButton}<button type="button" onClick={() => open("support")} className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-bold text-muted hover:text-brand"><CircleHelp size={14} /> Help</button></div>}{
    /* Desktop actions */
  }<div className="hidden shrink-0 items-center gap-2 sm:flex">{customer && <button type="button" onClick={() => go("Saved")} className={iconButton} aria-label="Saved farms"><Heart size={20} />{savedFarms.length > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-brand" />}</button>}<button
    type="button"
    onClick={() => viewer ? go("Profile", true) : signIn()}
    aria-label={viewer ? "Profile" : "Sign in"}
    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3.5 text-sm font-extrabold text-forest hover:bg-mint"
  ><UserRound size={17} /><span className="max-w-[110px] truncate">{viewer ? viewer.name.split(" ")[0] : "Sign in"}</span></button></div></div>{
    /* Desktop navigation bar */
  }<div className="hidden border-t border-line lg:block"><div className={`${wrap} flex min-h-[50px] items-center justify-between gap-3`}><nav className="flex items-center gap-7" aria-label="Main navigation">{(isHost ? ["Dashboard", "Farms", "Bookings"] : ["Home", "Farm Visits", "Farm Stays"]).map((item) => {
    const Icon = tabIcons[item];
    const isNavActive = tab === item || tab === "Farm" && item === "Farm Visits" || tab === "Stay" && item === "Farm Stays";
    return <button
      key={item}
      type="button"
      onClick={() => go(item, !secondaryTabs.includes(item))}
      aria-current={isNavActive ? "page" : void 0}
      className={`flex min-h-[50px] items-center gap-2 border-b-[3px] pt-[3px] text-sm font-extrabold ${isNavActive ? "border-brand text-brand" : "border-transparent text-muted hover:text-brand"}`}
    ><Icon size={17} />{item}</button>;
  })}{!isHost && <><button
    type="button"
    onClick={() => go("Hubs", false)}
    aria-current={tab === "Hubs" || tab === "Hub" ? "page" : void 0}
    className={`flex min-h-[50px] items-center gap-2 border-b-[3px] pt-[3px] text-sm font-extrabold ${tab === "Hubs" || tab === "Hub" ? "border-brand text-brand" : "border-transparent text-muted hover:text-brand"}`}
  ><Building2 size={17} />
                    Storage Hub
                  </button><button
    type="button"
    onClick={() => go("Bookings", false)}
    aria-current={tab === "Bookings" ? "page" : void 0}
    className={`flex min-h-[50px] items-center gap-2 border-b-[3px] pt-[3px] text-sm font-extrabold ${tab === "Bookings" ? "border-brand text-brand" : "border-transparent text-muted hover:text-brand"}`}
  ><CalendarDays size={17} />
                    My Bookings
                  </button></>}</nav><div className="flex items-center gap-3"><button type="button" onClick={() => open("support")} className="flex min-h-11 items-center gap-1.5 text-sm font-bold text-muted hover:text-brand"><CircleHelp size={16} /> Need help?
              </button><button type="button" className={iconButton} onClick={() => open("notifications")} aria-label="Booking updates"><Bell size={19} /></button></div></div></div></header><main className={`${wrap} min-h-[60vh] ${tab === "Home" || tab === "Farm Visits" || tab === "Farm Stays" || tab === "Hubs" || tab === "Farm" || tab === "Stay" || showBackBar ? "pt-4 sm:pt-6" : "pt-7 sm:pt-10"} pb-12`}>
    <div className={isHost && viewer ? "grid gap-6 lg:grid-cols-[256px_minmax(0,1fr)] lg:items-start" : ""}>
      {isHost && viewer && (
        <aside className="hidden lg:block sticky top-[132px] rounded-[24px] border border-line bg-white p-3.5 shadow-[0_6px_22px_#0b3b1e08]">
          <p className="px-3 pt-1 pb-2.5 text-[11px] font-extrabold tracking-[.14em] text-[#8fa1ad] uppercase">
            Dashboard Menu
          </p>
          <nav aria-label="Owner dashboard menu" className="grid gap-1">
            {[
              { id: "details", label: "My Details", icon: UserRound },
              { id: "farms", label: "My Farms", icon: Compass },
              { id: "setup", label: "Set Up Your Hub", icon: Store, accent: true },
              { id: "my_products", label: "My Products", icon: Package },
              { id: "orders", label: "Customer Orders", icon: ShoppingBag },
              { id: "addresses", label: "My Saved Addresses", icon: MapPin },
              { id: "analytics", label: "Analytics & Revenue", icon: BarChart2 },
              { id: "earnings", label: "Earnings & Payouts", icon: DollarSign },
              { id: "bank", label: "Bank Details", icon: Landmark },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = isHost && viewer && tab === "OwnerPanel"
                ? ownerTab === item.id
                : (item.id === "farms" && (tab === "Farms" || tab === "Farm")) ||
                  (item.id === "details" && tab === "Profile") ||
                  (item.id === "analytics" && tab === "Dashboard");
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setOwnerTab(item.id);
                    setTab("OwnerPanel");
                    setError("");
                    setModal(null);
                    setDrawerOpen(false);
                    window.scrollTo({ top: 0 });
                  }}
                  className={`flex min-h-12 w-full items-center gap-3 rounded-2xl px-3.5 text-left text-sm font-bold transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-[#0e9f7e] to-[#087c53] text-white shadow-[0_8px_20px_#087c5338]"
                      : item.accent
                        ? "bg-[#f1faf4] text-[#087c53] hover:bg-mint"
                        : "text-[#334652] hover:bg-field hover:text-forest"
                  }`}
                >
                  <Icon
                    size={19}
                    className={
                      isActive ? "text-white" : item.accent ? "text-[#087c53]" : "text-[#475966]"
                    }
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>
      )}
      <div className="min-w-0">{showBackBar && <div className="mb-4 sm:mb-5"><button
    type="button"
    onClick={goBack}
    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-3.5 text-sm font-extrabold text-forest transition hover:bg-mint"
  ><ArrowLeft size={17} /> Back to {backTarget.tab}</button></div>}{loadError && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e6bd9f] bg-[#fff5ee] px-4 py-2 text-sm text-[#773611]">{loadError}<button type="button" className={outline} onClick={() => void reload()}>Retry</button></div>}{
  }{tab === "Home" && isHost && <>{
    viewer ? <OwnerProfilePanel embedded controlledTab={ownerTab} onControlledTabChange={setOwnerTab} /> : <FarmLoader label="Loading farmforus..." compact />
  }</>}{
    /* HOME */
  }{tab === "Home" && customer && <><HomeHero onVisitFarms={() => go("Farm Visits")} onFarmStays={() => go("Farm Stays")} onProduceHubs={() => go("Hubs")} />{
    /* Two core experience cards */
  }<section className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-5"><button
    type="button"
    onClick={() => go("Farm Visits")}
    className="group flex items-center gap-4 rounded-[22px] border border-line bg-mint/50 p-5 text-left transition hover:border-brand hover:bg-mint"
  ><span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-sm"><Trees size={26} /></span><span className="min-w-0 flex-1"><strong className="block font-display text-2xl font-bold text-forest">Visit Farms</strong><span className="mt-0.5 block text-sm text-muted">Free &amp; paid day tours, fruit picking &amp; activities</span></span><ArrowRight size={20} className="shrink-0 text-brand transition-transform group-hover:translate-x-1" /></button><button
    type="button"
    onClick={() => go("Farm Stays")}
    className="group flex items-center gap-4 rounded-[22px] border border-line bg-[#f4f8f5] p-5 text-left transition hover:border-brand hover:bg-mint"
  ><span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-forest text-white shadow-sm"><BedDouble size={26} /></span><span className="min-w-0 flex-1"><strong className="block font-display text-2xl font-bold text-forest">Farm Stays</strong><span className="mt-0.5 block text-sm text-muted">Farmhouse rooms, eco tents, mud huts &amp; treehouses</span></span><ArrowRight size={20} className="shrink-0 text-brand transition-transform group-hover:translate-x-1" /></button></section>{
    /* Value highlights */
  }<div className="mt-5 grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-field lg:grid-cols-4">{[
    [Sprout, "Real Working Farms", "Meet local growers"],
    [Ticket, "Free & Paid Visits", "Clear entry fees"],
    [BedDouble, "Peaceful Stays", "Sleep closer to nature"],
    [BadgeCheck, "Verified Hosts", "Direct farm bookings"]
  ].map(([Icon, title, label], i) => {
    const Symbol = Icon;
    return <div key={String(title)} className={`flex items-center gap-2.5 px-3 py-3 sm:px-5 sm:py-3.5 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mint text-brand"><Symbol size={18} /></span><div className="min-w-0"><strong className="block truncate text-sm leading-tight font-extrabold text-forest">{String(title)}</strong><span className="mt-0.5 hidden truncate text-xs text-muted sm:block">{String(label)}</span></div></div>;
  })}</div>{
    /* 1. FARM VISITS */
  }<section className="mt-8 sm:mt-10"><Heading kicker="Day trips & tours" title="Farm Visits" text="Explore orchards, meet livestock, and spend the day outdoors." action="View all" onAction={() => go("Farm Visits")} />{loading ? <FarmLoader label="Loading fresh farms..." compact /> : data.farms.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{data.farms.slice(0, 4).map((farm) => <FarmVisitCard key={farm.id} farm={farm} saved={savedFarms.includes(farm.id)} onOpen={() => openFarm(farm.id, false)} onToggleSave={() => toggleSaved(farm.id)} />)}</div> : <Empty icon={Sprout} title="No farms listed yet" text="Check back soon for new farm visits." />}</section>{
    /* 2. FARM STAYS */
  }<section className="mt-9 sm:mt-12"><Heading kicker="Overnight escapes" title="Farm Stays" text="Wake up to fresh air in rooms, eco tents, mud huts, and treehouses." action="View all" onAction={() => go("Farm Stays")} />{loading ? <FarmLoader label="Loading farm stays..." compact /> : stayFarms.length > 0 ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{stayFarms.slice(0, 3).map((farm) => <FarmStayCard key={farm.id} farm={farm} saved={savedFarms.includes(farm.id)} onOpen={() => openStay(farm.id)} onToggleSave={() => toggleSaved(farm.id)} />)}</div> : <Empty icon={BedDouble} title="No farm stays listed yet" text="Check back soon for new overnight farm stays." />}</section>{
    /* 3. LOCAL HUBS & FARM CENTERS */
  }<LocalHubsSection
    hubs={data.hubs}
    onExploreAll={() => go("Hubs")}
    onViewHub={openHub}
  /></>}{
    /* ALL HUBS */
  }{tab === "Hubs" && <AllHubsView hubs={data.hubs} onViewHub={openHub} />}{
    /* HUB DETAIL */
  }{tab === "Hub" && activeHub && <HubDetailView
    hub={activeHub}
    backLabel={backTarget.tab === "Hubs" ? "All Hubs" : backTarget.tab}
    onBack={goBack}
    onVisitFarms={() => go("Farm Visits")}
  />}{
    /* SEARCH RESULTS TAB */
  }{tab === "Search" && <><Heading kicker="Global search" title={query ? `Results for \u201C${search.trim()}\u201D` : "Search farmforus"} text={query ? `${totalSearchMatches} match${totalSearchMatches !== 1 ? "es" : ""} across farms, stays, produce hubs, and products.` : "Search by farm name, product, stay type, visit, or produce hub name."} />{!query ? <Empty icon={Search} title="Start typing to search" text="Find farm visits, overnight stays, produce hubs, or fresh farm products." action="Browse Farm Visits" onAction={() => go("Farm Visits")} /> : totalSearchMatches === 0 ? <Empty icon={Search} title="No matching results" text={`We couldn\u2019t find anything matching \u201C${search.trim()}\u201D. Try another keyword.`} action="Clear search" onAction={() => { setSearch(""); go("Home", true); }} /> : <div className="grid gap-10">{searchFarmMatches.length > 0 && <section><Heading kicker="Farms & Visits" title={`Farm Visits (${searchFarmMatches.length})`} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{searchFarmMatches.map((farm) => <FarmVisitCard key={`srf-${farm.id}`} farm={farm} saved={savedFarms.includes(farm.id)} onOpen={() => openFarm(farm.id, false)} onToggleSave={() => toggleSaved(farm.id)} />)}</div></section>}{searchStayMatches.length > 0 && <section><Heading kicker="Overnight escapes" title={`Farm Stays (${searchStayMatches.length})`} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{searchStayMatches.map(({ farm, stay }) => <article key={`srs-${farm.id}-${stay.id}`} className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-line bg-white transition-shadow hover:shadow-md"><div className="relative aspect-[1.45] w-full shrink-0 overflow-hidden bg-field"><button type="button" onClick={() => openStay(farm.id)} aria-label={`View ${stay.name} at ${farm.name}`} className="absolute inset-0"><Photo src={stay.image || farm.image} alt={stay.name} sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" /></button><span className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm"><BedDouble size={12} /> Stay</span></div><div className="flex flex-1 flex-col p-4"><button type="button" onClick={() => openStay(farm.id)} className="block text-left font-display text-lg font-semibold text-ink hover:text-brand">{stay.name}</button><p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} className="shrink-0 text-brand" /><span className="truncate">{farm.name} · {farm.area}</span></p>{stay.description && <p className="mt-2 line-clamp-2 text-xs text-muted">{stay.description}</p>}<div className="mt-auto pt-3 flex items-center justify-between gap-2">{stay.pricePerNight ? <span className="font-display text-lg font-bold text-forest">{money(stay.pricePerNight)}<span className="ml-1 text-xs font-semibold text-muted">/ night</span></span> : <span className="text-xs font-semibold text-muted">Check rates</span>}<button type="button" onClick={() => openStay(farm.id)} className={outline}>View Stay</button></div></div></article>)}</div></section>}{searchHubMatches.length > 0 && <section><Heading kicker="Community network" title={`Produce Hubs (${searchHubMatches.length})`} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{searchHubMatches.map((hub) => <article key={`srh-${hub.id}`} className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#D5E5CE] bg-[#FAFBF7] transition-shadow hover:shadow-md"><div className="relative aspect-[1.45] w-full shrink-0 overflow-hidden bg-[#E4EFE0]"><button type="button" onClick={() => openHub(hub.id)} aria-label={`View ${hub.name}`} className="absolute inset-0"><Photo src={hub.image} alt={hub.name} sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" /></button><span className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#FAFBF7]/95 px-2.5 py-1 text-[11px] font-extrabold text-[#0B3B1E] shadow-sm"><Building2 size={12} className="text-[#147A3E]" /> Produce Hub</span></div><div className="flex flex-1 flex-col p-4"><button type="button" onClick={() => openHub(hub.id)} className="block text-left font-display text-lg font-semibold text-[#0B3B1E] hover:text-[#147A3E]">{hub.name}</button><p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin size={14} className="shrink-0 text-[#147A3E]" /><span className="truncate">{hub.location}</span></p><p className="mt-2 line-clamp-2 text-xs text-muted">{hub.description}</p><div className="mt-auto pt-3"><button type="button" onClick={() => openHub(hub.id)} className={`${primary} w-full`}>View Hub <ArrowRight size={15} /></button></div></div></article>)}</div></section>}{searchProductMatches.length > 0 && <section><Heading kicker="Fresh produce" title={`Products (${searchProductMatches.length})`} /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{searchProductMatches.map((prod) => <article key={`srp-${prod.id}`} className="flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-line bg-white"><div className="relative aspect-[1.45] w-full shrink-0 overflow-hidden bg-field"><Photo src={prod.image} alt={prod.name} sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" /><span className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-forest shadow-sm"><Package size={12} className="text-brand" /> {prod.category || "Produce"}</span></div><div className="flex flex-1 flex-col p-4"><strong className="font-display text-lg font-semibold text-ink">{prod.name}</strong><p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-muted"><Store size={13} className="shrink-0 text-brand" /><span className="truncate">{prod.farm}{prod.area ? ` · ${prod.area}` : ""}</span></p>{prod.description && <p className="mt-2 line-clamp-2 text-xs text-muted">{prod.description}</p>}<div className="mt-auto pt-3 flex items-baseline justify-between gap-2"><span className="font-display text-xl font-bold text-forest">{money(prod.price)}</span><span className="text-xs font-semibold text-muted">/ {prod.unit || "kg"}</span></div></div></article>)}</div></section>}</div>}</>}{
    /* FARM VISITS TAB */
  }{tab === "Farm Visits" && <><VisitFarmsHero /><Heading kicker="Day trips & tours" title={query ? `Farms for \u201C${search.trim()}\u201D` : "Farm Visits"} text="Free and paid farm visits, orchards, and guided experiences." action="Farm Stays" onAction={() => go("Farm Stays")} /><div className="mb-4 min-w-0"><Pills items={dynamicVisitFilters} selected={dynamicVisitFilters.includes(visitFilter) ? visitFilter : "All"} select={setVisitFilter} /></div><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-muted">{filteredVisits.length} farm{filteredVisits.length !== 1 ? "s" : ""}{openOnly ? " open" : ""}{localOnly ? ` in ${area}` : ""}</p><div className="flex items-center gap-2"><button
    type="button"
    aria-pressed={openOnly}
    onClick={() => setOpenOnly((prev) => !prev)}
    className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-extrabold ${openOnly ? "border-brand bg-mint text-forest" : "border-line bg-white text-forest hover:bg-field"}`}
  ><span className={`size-2 rounded-full ${openOnly ? "bg-[#059669]" : "bg-muted"}`} /> {openOnly ? "Open farms only" : "Showing all"}</button><button
    type="button"
    aria-pressed={localOnly}
    onClick={() => setLocalOnly((prev) => !prev)}
    className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-extrabold ${localOnly ? "border-brand bg-mint text-forest" : "border-line bg-white text-forest hover:bg-field"}`}
  ><MapPin size={14} className="text-brand" /> {localOnly ? area : "All locations"}</button></div></div>{filteredVisits.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{filteredVisits.map((farm) => <FarmVisitCard key={farm.id} farm={farm} saved={savedFarms.includes(farm.id)} onOpen={() => openFarm(farm.id, false)} onToggleSave={() => toggleSaved(farm.id)} />)}</div> : <Empty icon={Mountain} title="No matching farms" text="Try another filter, search term, or turn off the location filter." action="Show all farms" onAction={() => {
    setVisitFilter("All");
    setLocalOnly(false);
    setSearch("");
  }} />}</>}{
    /* FARM STAYS TAB */
  }{tab === "Farm Stays" && <><FarmStaysHero /><Heading kicker="Overnight countryside escapes" title="Farm Stays" text="Book peaceful stays inside real working farms." action="Farm Visits" onAction={() => go("Farm Visits")} /><div className="mb-4 min-w-0"><Pills items={dynamicStayFilters} selected={dynamicStayFilters.includes(stayFilter) ? stayFilter : "All"} select={setStayFilter} /></div><div className="mb-4 flex items-center justify-between gap-3"><p className="text-sm font-semibold text-muted">{filteredStays.length} farm stay{filteredStays.length !== 1 ? "s" : ""}{localOnly ? ` in ${area}` : ""}</p><button
    type="button"
    aria-pressed={localOnly}
    onClick={() => setLocalOnly((prev) => !prev)}
    className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-extrabold ${localOnly ? "border-brand bg-mint text-forest" : "border-line bg-white text-forest hover:bg-field"}`}
  ><MapPin size={14} className="text-brand" /> {localOnly ? area : "All locations"}</button></div>{filteredStays.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filteredStays.map((farm) => <FarmStayCard key={farm.id} farm={farm} saved={savedFarms.includes(farm.id)} onOpen={() => openStay(farm.id)} onToggleSave={() => toggleSaved(farm.id)} />)}</div> : <Empty icon={BedDouble} title="No stays match" text="Try a different stay type or view all locations." action="Show all stays" onAction={() => {
    setStayFilter("All");
    setLocalOnly(false);
    setSearch("");
  }} />}</>}{
    /* FARM DETAIL PAGE (Visit Farms) */
  }{tab === "Farm" && activeFarm && <FarmDetail
    key={`${activeFarm.id}-${focusStays ? "stays" : "top"}`}
    farm={activeFarm}
    backLabel={backLabelFor(backTarget)}
    viewer={viewer}
    customer={customer}
    busy={busy}
    demoMode={demoMode}
    minDate={today()}
    moreFarms={moreFarms}
    focusStays={focusStays}
    onBack={goBack}
    onSignIn={() => signIn()}
    onBook={(date, guests) => save({ action: "book", id: activeFarm.id, date, guests }, isFreeFarm(activeFarm) ? "Free visit booked!" : "Farm visit booked!")}
    onSelectFarm={openFarm}
    onViewAllFarms={() => go("Farm Visits")}
  />}{
    /* DEDICATED FARM STAY DETAIL PAGE */
  }{tab === "Stay" && activeStayFarm && <FarmStayDetail
    key={activeStayFarm.id}
    farm={activeStayFarm}
    backLabel={backLabelFor(backTarget)}
    viewer={viewer}
    customer={customer}
    busy={busy}
    demoMode={demoMode}
    minDate={today()}
    moreStays={moreStays}
    onBack={goBack}
    onSignIn={() => signIn()}
    onBook={(checkInDate, guests) => save({ action: "book", id: activeStayFarm.id, date: checkInDate, guests }, "Farm stay booked!")}
    onSelectStayFarm={openStay}
    onViewAllStays={() => go("Farm Stays")}
  />}{
    /* SAVED FARMS */
  }{tab === "Saved" && <><Heading title="Saved farms" text="Your favorite farm visits and overnight stays." />{data.farms.some((f) => savedFarms.includes(f.id)) ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{data.farms.filter((f) => savedFarms.includes(f.id)).map((farm) => <FarmVisitCard key={farm.id} farm={farm} saved onOpen={() => openFarm(farm.id)} onToggleSave={() => toggleSaved(farm.id)} />)}</div> : <Empty icon={Heart} title="No saved farms yet" text="Tap the heart on any farm visit or stay to save it here." action="Explore Farm Visits" onAction={() => go("Farm Visits")} />}</>}{
    /* BOOKINGS */
  }{tab === "Bookings" && <><Heading title={isHost ? "Guest bookings" : "My bookings"} text="Manage your farm visits and overnight stay requests." action="Refresh" onAction={() => void reload()} />{viewer ? renderBookings() : <Empty icon={CalendarDays} title="Sign in to see your bookings" text="Your farm visit and stay requests are linked to your account." action="Sign in" onAction={() => signIn()} />}</>}{
  }{tab === "OwnerPanel" && viewer && isHost && (["analytics", "earnings", "bank"].includes(ownerTab) ? (
    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-[28px] border border-line bg-white px-6 py-16 text-center shadow-[0_8px_30px_#0b3b1e0a]">
      <span className="grid size-16 place-items-center rounded-2xl bg-[#EEF4EB] text-brand">
        {ownerTab === "analytics" ? <BarChart2 size={30} /> : ownerTab === "earnings" ? <DollarSign size={30} /> : <Landmark size={30} />}
      </span>
      <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-extrabold tracking-wide text-amber-800 uppercase">
        Under Construction
      </span>
      <h2 className="mt-3 font-display text-2xl font-bold tracking-[-.03em] text-ink sm:text-3xl">
        {ownerTab === "analytics" ? "Analytics & Revenue" : ownerTab === "earnings" ? "Earnings & Payouts" : "Bank Details"}
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        This feature is currently under construction and will be updated in a future release. Thank you for your patience!
      </p>
      <button
        type="button"
        onClick={() => setOwnerTab("farms")}
        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-extrabold text-white transition hover:bg-forest"
      >
        <ArrowLeft size={16} /> Back to My Farms
      </button>
    </div>
  ) : <OwnerProfilePanel embedded controlledTab={ownerTab} onControlledTabChange={setOwnerTab} />)}{
    /* HOST DASHBOARD */
  }{tab === "Dashboard" && viewer && isHost && <><div className="mb-6 rounded-3xl bg-forest p-6 text-white sm:p-9"><p className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#bff1c9]"><Sprout size={18} /> {viewer.role === "hub_owner" ? "Produce Hub Owner workspace" : "Farm Owner workspace"}
                {demoMode && <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-extrabold text-[#e6faea]">Demo Account</span>}</p><h1 className="mt-2 text-4xl font-bold tracking-tight">Hello, {viewer.name.split(" ")[0]}.</h1><p className="mt-2 text-sm text-[#e9f8ec]">{viewer.approved ? "Manage your farms, overnight stays, and customer bookings." : "Complete your details to unlock your workspace."}</p></div>{!viewer.approved ? <Empty icon={BadgeCheck} title={viewer.application ? "Application pending" : "Verification required"} text="Submit your farm details from your Profile to get approved." action="Application details" onAction={() => go("Profile")} /> : <><div className="grid gap-3 sm:grid-cols-3">{[
    ["Farms", data.listings.length],
    ["Bookings", data.bookings.length],
    ["Farm Stays", stayFarms.length]
  ].map(([label, value]) => <button key={label} type="button" onClick={() => go(label)} className="rounded-2xl border border-line bg-field p-5 text-left hover:bg-mint"><strong className="font-display text-3xl text-forest">{value}</strong><span className="mt-1 flex items-center justify-between text-sm font-bold text-muted">{label}<ArrowRight size={17} /></span></button>)}</div><section className="mt-8"><Heading kicker="Your listings" title="My Farms" text="Preview or edit your published farm cards." action="Add farm" onAction={() => open("edit-farm")} />{data.listings.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{data.listings.map((item) => <OwnerFarmCard key={item.id} farm={item} onOpen={() => openFarm(item.id, false)} onEdit={() => { setOwnerTab("farms"); setTab("OwnerPanel"); window.scrollTo({ top: 0 }); }} />)}</div> : <Empty title="No farms yet" text="Add your first farm visit or stay listing." action="Add farm" onAction={() => { setOwnerTab("farms"); setTab("OwnerPanel"); }} />}</section></>}</>}{
    /* HOST MANAGE FARMS */
  }{tab === "Farms" && <><Heading kicker="Owner listings" title="My Farms" text="Publish farm visits, set entry fees, and manage stay options." action={viewer?.approved ? "Add farm" : void 0} onAction={() => open("edit-farm")} />{!viewer?.approved ? <Empty icon={BadgeCheck} title="Verification required" text="This workspace unlocks once your owner account is approved." action="View profile" onAction={() => go("Profile")} /> : <>{data.listings.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{data.listings.map((item) => <OwnerFarmCard key={item.id} farm={item} onOpen={() => openFarm(item.id, false)} onEdit={() => { setOwnerTab("farms"); setTab("OwnerPanel"); window.scrollTo({ top: 0 }); }} />)}</div> : <Empty title="No farms yet" text="Add your first farm visit or stay listing." action="Add farm" onAction={() => { setOwnerTab("farms"); setTab("OwnerPanel"); }} />}<section className="mt-8"><Heading title="Customer requests" />{renderBookings()}</section></>}</>}{
    /* PROFILE */
  }{tab === "Profile" && <ProfileView
    viewer={viewer}
    area={area}
    busy={busy}
    demoMode={demoMode}
    bookingsCount={data.bookings.length}
    savedCount={savedFarms.length}
    farmsCount={data.farms.length}
    staysCount={totalStayOptions}
    listingsCount={data.listings.length}
    onSignIn={signIn}
    onNavigate={(target) => go(target)}
    onOpenModal={(target) => open(target)}
    onSaveProfile={(name, address) => save({ action: "profile", name, address }, "Profile saved")}
    onSaveApplication={(application) => save({ action: "application", application }, "Application saved")}
    onLogout={() => { try { sessionStorage.removeItem("farmforus:navState"); } catch {} void save({ action: "logout" }, "Signed out", () => onAuth ? onAuth("customer", "login", true) : go("Home", true)); }}
  />}{error && !modal && <p role="alert" className="mt-4 rounded-xl bg-[#fff1e8] p-3 text-sm font-bold text-[#863817]">{error}</p>}</div></div></main><footer className="border-t border-line bg-field"><div className={`${wrap} flex flex-wrap items-center justify-between gap-4 py-7`}><button type="button" onClick={() => go(homeTab, true)} aria-label="farmforus home"><Logo /></button><p className="text-sm text-muted">Farm Visits → Stay in Nature → Connect With Growers</p><button type="button" className={outline} onClick={() => open("partners")}>List your farm <ArrowUpRight size={16} /></button></div></footer>{notice && <div role="status" className="fixed right-4 bottom-5 z-30 flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-bold text-white shadow-lg"><Check size={17} /> {notice}</div>}{
  }{selectedBooking && <Dialog title="Booking & Customer Details" close={() => { setSelectedBooking(null); setShowCancelForm(false); setCancelReason(""); }}><div className="grid gap-4"><div className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-field p-4"><div className="min-w-0"><p className="text-[11px] font-extrabold tracking-wide text-brand uppercase">Farm</p><h3 className="truncate font-display text-xl font-bold text-forest">{selectedBooking.farmName || selectedBooking.name}</h3><p className="mt-0.5 text-xs font-semibold text-muted">Ref: {selectedBooking.id}</p></div>{selectedBooking.state !== "Confirmed" && <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ${bookingStatusClass(selectedBooking.state)}`}>{selectedBooking.state}</span>}</div>{selectedBooking.state === "Cancelled" && <div className="rounded-2xl border border-[#f5c2a8] bg-[#fff5f0] p-4 text-sm"><p className="text-[11px] font-extrabold tracking-wide text-[#9b3d18] uppercase mb-1">Booking Cancelled — Reason</p><p className="font-semibold text-[#773611] leading-relaxed">{selectedBooking.cancellationReason || "Cancelled by customer"}</p></div>}<div className="rounded-2xl border border-line bg-white p-4 space-y-3"><p className="text-[11px] font-extrabold tracking-wide text-muted uppercase">Customer Details</p><div className="flex items-center gap-3">{selectedBooking.customerImage ? <img src={selectedBooking.customerImage} alt={selectedBooking.customerName || "Customer"} className="size-12 shrink-0 rounded-full object-cover border border-line" /> : <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mint font-display text-sm font-extrabold text-forest">{String(selectedBooking.customerName || "CU").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "CU"}</span>}<div className="min-w-0 flex-1"><strong className="block truncate font-display text-base font-bold text-ink">{selectedBooking.customerName || "Customer"}</strong>{selectedBooking.customerEmail && <a href={`mailto:${selectedBooking.customerEmail}`} className="block truncate text-xs font-bold text-brand hover:underline">{selectedBooking.customerEmail}</a>}</div></div><div className="grid gap-1.5 border-t border-line pt-2.5 text-sm"><div className="flex items-center justify-between gap-2"><span className="text-muted font-semibold">Phone</span>{selectedBooking.customerPhone ? <a href={`tel:${selectedBooking.customerPhone}`} className="font-bold text-brand hover:underline">{selectedBooking.customerPhone}</a> : <span className="text-xs font-semibold text-muted">Not provided</span>}</div></div></div><div className="grid grid-cols-2 gap-2.5 text-sm"><div className="rounded-xl border border-line bg-field p-3"><p className="text-[10px] font-extrabold text-muted uppercase">Visit Date</p><p className="mt-0.5 font-extrabold text-ink">{asDate(selectedBooking.date)}</p></div><div className="rounded-xl border border-line bg-field p-3"><p className="text-[10px] font-extrabold text-muted uppercase">Guests</p><p className="mt-0.5 font-extrabold text-forest">{selectedBooking.guests} Member{selectedBooking.guests !== 1 ? "s" : ""}</p></div>{selectedBooking.timeSlot && <div className="rounded-xl border border-line bg-field p-3"><p className="text-[10px] font-extrabold text-muted uppercase">Time Slot</p><p className="mt-0.5 font-extrabold text-ink">{selectedBooking.timeSlot}</p></div>}<div className="rounded-xl border border-line bg-field p-3"><p className="text-[10px] font-extrabold text-muted uppercase">Stay Option</p><p className="mt-0.5 font-extrabold text-ink">{selectedBooking.includeStay || selectedBooking.accommodationTitle ? (selectedBooking.accommodationTitle || "Overnight Stay") : "Day Visit Only"}</p></div></div><div className="flex items-center justify-between rounded-2xl bg-mint/60 px-4 py-3 text-sm"><div><p className="text-[10px] font-extrabold text-forest uppercase">Payment</p><p className="text-xs font-semibold text-muted">{selectedBooking.paymentMethod || (selectedBooking.totalAmount > 0 ? "Paid Online" : "Free Entry")}</p></div><strong className="font-display text-xl font-bold text-forest">{selectedBooking.totalAmount > 0 ? money(selectedBooking.totalAmount) : "₹0 (Free)"}</strong></div>{selectedBooking.notes && <div className="rounded-xl border border-line bg-white p-3 text-xs"><p className="font-extrabold text-muted uppercase mb-1">Special Requests / Notes</p><p className="text-ink leading-relaxed">{selectedBooking.notes}</p></div>}{customer && selectedBooking.state !== "Cancelled" && selectedBooking.state !== "Declined" && (!showCancelForm ? <button type="button" disabled={busy} className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-[#f5c2a8] bg-[#fff5f0] px-4 py-2 text-sm font-extrabold text-[#9b3d18] transition hover:bg-[#ffe8dd]" onClick={() => { setShowCancelForm(true); setCancelReason(""); }}>Cancel Booking</button> : <div className="grid gap-2.5 rounded-2xl border border-[#f5c2a8] bg-[#fff5f0] p-4"><p className="text-xs font-extrabold tracking-wide text-[#9b3d18] uppercase">Reason for Cancellation</p><div className="flex flex-wrap gap-1.5">{["Change of plans", "Weather / Travel issue", "Need a different date", "Personal emergency"].map((preset) => <button key={preset} type="button" onClick={() => setCancelReason(preset)} className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${cancelReason === preset ? "border-[#9b3d18] bg-[#9b3d18] text-white" : "border-[#f0c7b1] bg-white text-[#773611] hover:bg-[#ffe8dd]"}`}>{preset}</button>)}</div><textarea rows={3} value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Please enter your reason for cancelling this booking..." className="w-full rounded-xl border border-[#f0c7b1] bg-white p-3 text-sm text-ink placeholder:text-muted focus:border-[#9b3d18] focus:outline-none" /><div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => { setShowCancelForm(false); setCancelReason(""); }} className={`${outline} w-full`}>Keep Booking</button><button type="button" disabled={busy || !cancelReason.trim()} className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#b93815] px-4 py-2 text-sm font-extrabold text-white transition hover:bg-[#8c270e] disabled:opacity-50" onClick={async () => { const ok = await save({ action: "booking-state", id: selectedBooking.id, state: "Cancelled", reason: cancelReason.trim() }, "Booking cancelled"); if (ok) { setSelectedBooking(null); setShowCancelForm(false); setCancelReason(""); } }}>{busy ? "Cancelling..." : "Confirm Cancel"}</button></div></div>)}{!customer && selectedBooking.state === "Requested" && <button type="button" disabled={busy} className={`${outline} w-full`} onClick={() => { void save({ action: "booking-state", id: selectedBooking.id, state: "Declined" }, "Booking updated"); setSelectedBooking(null); }}>Decline request</button>}<button type="button" className={`${primary} w-full`} onClick={() => { setSelectedBooking(null); setShowCancelForm(false); setCancelReason(""); }}>Close</button></div></Dialog>}{
    /* Slide-in side navigation drawer */
  }<SideDrawer
    id="side-nav-drawer"
    open={drawerOpen}
    onClose={() => setDrawerOpen(false)}
    onOpenChange={setDrawerOpen}
    ariaLabel="Main menu"
    title={<Logo />}
  ><div className="flex flex-1 flex-col gap-5">{viewer ? <button
    type="button"
    onClick={() => go("Profile", true)}
    className="flex items-center gap-3 rounded-2xl border border-line bg-field p-3 text-left hover:bg-mint"
  ><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand text-white"><UserRound size={20} /></span><span className="min-w-0 flex-1"><strong className="block truncate text-sm font-extrabold text-forest">{viewer.name}</strong><span className="block truncate text-xs font-semibold text-muted">{viewer.role === "hub_owner" ? "Produce Hub Owner" : isHost ? "Farm Owner" : "Customer"}</span></span><ArrowRight size={16} className="shrink-0 text-muted" /></button> : <div className="grid grid-cols-2 gap-2"><button type="button" className={primary} onClick={() => {
    setDrawerOpen(false);
    signIn();
  }}>Sign in</button><button type="button" className={outline} onClick={() => {
    setDrawerOpen(false);
    signIn("customer", "signup");
  }}>Sign up</button></div>}<nav aria-label="Sidebar navigation" className="grid gap-1"><p className="px-2.5 pb-1 text-xs font-extrabold tracking-[.14em] text-muted uppercase">Explore</p>{(isHost ? ["Dashboard", "Farms", "Bookings", "Farm Stays", "Profile"] : ["Home", "Farm Visits", "Farm Stays", "Bookings", "Saved", "Profile"]).map((item) => {
    const Icon = tabIcons[item];
    const isActive = tab === item;
    return <button
      key={item}
      type="button"
      aria-current={isActive ? "page" : void 0}
      onClick={() => go(item, !secondaryTabs.includes(item))}
      className={`flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 text-left text-sm font-bold transition-colors ${isActive ? "bg-mint text-forest" : "text-ink hover:bg-field"}`}
    ><span className="flex items-center gap-3"><Icon size={18} className={isActive ? "text-brand" : "text-muted"} />{item}</span>{item === "Saved" && savedFarms.length > 0 && <span className="rounded-full bg-mint px-2 py-0.5 text-xs font-bold text-forest">{savedFarms.length}</span>}</button>;
  })}<button
    type="button"
    aria-current={tab === "Hubs" || tab === "Hub" ? "page" : void 0}
    onClick={() => go("Hubs", false)}
    className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm font-bold transition-colors ${tab === "Hubs" || tab === "Hub" ? "bg-mint text-forest" : "text-ink hover:bg-field"}`}
  ><Building2 size={18} className={tab === "Hubs" || tab === "Hub" ? "text-brand" : "text-muted"} />
              Storage Hub
            </button></nav><div className="grid gap-1 border-t border-line pt-4"><p className="px-2.5 pb-1 text-xs font-extrabold tracking-[.14em] text-muted uppercase">Hosts</p><button
    type="button"
    onClick={() => {
      setDrawerOpen(false);
      if (viewer) go("Profile", true);
      else signIn("vendor", "signup");
    }}
    className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm font-bold text-ink hover:bg-field"
  ><Store size={18} className="text-brand" /> List your farm or stay
            </button></div><div className="mt-auto grid gap-1 border-t border-line pt-4">{customer && <button
    type="button"
    onClick={() => open("location")}
    className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm font-bold text-ink hover:bg-field"
  ><MapPin size={18} className="text-brand" /><span className="min-w-0 truncate">Location: {area}</span></button>}<button type="button" onClick={() => open("notifications")} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm font-bold text-ink hover:bg-field"><Bell size={18} className="text-muted" /> Booking updates
            </button><button type="button" onClick={() => open("support")} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm font-bold text-ink hover:bg-field"><CircleHelp size={18} className="text-muted" /> Help &amp; support
            </button></div></div></SideDrawer>{
    /* MODALS */
  }{modal && <Dialog
    key={`${modal}-${selected}`}
    title={{
      location: "Choose location",
      auth: authMode === "login" ? "Sign in" : "Create your account",
      partners: "List your farm",
      support: "Help & support",
      notifications: "Booking updates",
      "edit-farm": selected ? "Edit farm" : "Add farm"
    }[modal]}
    close={() => {
      setModal(null);
      setError("");
    }}
  >{modal === "location" && <><p className="mb-4 text-sm text-muted">Choose an area in India to find farm visits and stays nearby.</p><div className="grid grid-cols-2 gap-2">{areas.map((place) => <button
    type="button"
    className={outline}
    aria-pressed={place === area}
    key={place}
    onClick={() => {
      setArea(place);
      setModal(null);
      setNotice(`Location set to ${place}`);
    }}
  >{place === area && <Check size={15} />}{place}</button>)}</div></>}{modal === "partners" && <div className="grid gap-3"><p className="text-sm leading-relaxed text-muted">Share your working farm, orchards, or countryside stays with guests across India.</p><button type="button" className={primary} onClick={() => viewer ? go("Farms") : signIn("vendor", "signup")}><Store size={18} /> Join as a Farm Host</button><button type="button" className={outline} onClick={() => go("Farm Visits")}><Sprout size={18} /> Browse Farm Visits</button><button type="button" className={outline} onClick={() => go("Farm Stays")}><BedDouble size={18} /> Browse Farm Stays</button><button type="button" className={outline} onClick={() => open("support")}><CircleHelp size={18} /> Help &amp; support</button></div>}{modal === "auth" && <form className="grid gap-4" onSubmit={(e) => submit(e, (fields) => void save({ action: authMode, role: signupRole, email: fields.get("email"), password: fields.get("password"), name: fields.get("name") }, authMode === "login" ? "Signed in" : "Account created", () => go("Profile", true)))}>{authMode === "signup" && <><SelectField label="Account type" compact options={[{ value: "customer", label: "Customer" }, { value: "farm_owner", label: "Farm Owner" }, { value: "hub_owner", label: "Produce Hub Owner" }]} value={signupRole} onChange={(v) => setSignupRole(v)} /><Field label="Full name"><input className={input} name="name" autoComplete="name" required maxLength={80} /></Field></>}<Field label="Email"><input className={input} type="email" name="email" autoComplete="email" maxLength={254} required /></Field><Field label="Password"><input className={input} type="password" name="password" autoComplete={authMode === "login" ? "current-password" : "new-password"} minLength={demoMode ? 1 : authMode === "signup" ? 10 : void 0} maxLength={128} required /></Field><button type="submit" className={primary} disabled={busy}>{busy ? "Please wait\u2026" : authMode === "login" ? "Sign in" : "Create account"}</button><button type="button" className={outline} onClick={() => {
    setError("");
    setAuthMode(authMode === "login" ? "signup" : "login");
  }}>{authMode === "login" ? "Create a new account" : "Already registered? Sign in"}</button></form>}{modal === "edit-farm" && <FarmForm
    item={data.listings.find((f) => f.id === selected)}
    busy={busy}
    save={(payload) => void save(payload, "Farm saved", () => setModal(null))}
  />}{modal === "notifications" && <div className="grid gap-3"><p className="text-sm text-muted">Recent farm visit and stay booking activity.</p>{renderBookings()}</div>}{modal === "support" && <div className="grid gap-4 text-sm leading-relaxed text-muted"><p><strong className="text-ink">What is farmforus?</strong><br />A dedicated platform for discovering and booking real <strong className="text-ink">Farm Visits</strong> and overnight <strong className="text-ink">Farm Stays</strong>.</p><p><strong className="text-ink">Free vs Paid entry farms?</strong><br />Each farm clearly displays whether entry is free (₹0, no payment required) or paid with transparent per-ticket pricing.</p><p><strong className="text-ink">How do I track a booking?</strong><br />Open the Bookings tab anytime to check your visit or stay requests.</p></div>}{error && <p role="alert" className="mt-4 rounded-xl bg-[#fff1e8] p-3 text-sm font-bold text-[#863817]">{error}</p>}</Dialog>}</div>;
}
function FarmForm({ item, busy, save }) {
  return <form
    className="grid gap-3"
    onSubmit={(event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const fields = Object.fromEntries(form);
      save({
        ...fields,
        id: item?.id,
        action: "farm",
        price: Number(fields.price),
        capacity: Number(fields.capacity),
        visible: form.has("visible")
      });
    }}
  ><Field label="Farm name"><input className={input} name="name" required maxLength={120} defaultValue={item?.name} /></Field><SelectField label="Location" name="area" compact options={areas} defaultValue={item?.area} /><Field label="Description"><textarea className={input} required name="description" maxLength={1200} defaultValue={item?.description} /></Field><div className="grid grid-cols-2 gap-3"><Field label="Entry fee in ₹ (0 = Free)"><input className={input} name="price" type="number" min={0} required defaultValue={item?.price ?? 0} /></Field><Field label="Guest capacity"><input className={input} name="capacity" type="number" min={1} required defaultValue={item?.capacity ?? 15} /></Field></div><SelectField
    label="Experience type"
    name="experience"
    compact
    options={["Guided farm tour", "Orchard visit", "Kids\u2019 activities", "Eco camping", "Farmhouse stay", "Treehouse stay", "Mud hut stay"]}
    defaultValue={item?.experience}
  /><label className="flex min-h-11 items-center gap-2 text-sm font-bold"><input className="size-5 accent-brand" type="checkbox" name="visible" defaultChecked={!item} />
        Publish farm publicly
      </label><button type="submit" className={primary} disabled={busy}>{busy ? "Saving\u2026" : "Save farm"}</button></form>;
}
