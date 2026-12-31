import {
  BadgeCheck,
  BedDouble,
  Bell,
  CalendarDays,
  ChevronRight,
  HelpCircle as CircleHelp,
  Heart,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  ShieldCheck,
  Sprout,
  Store,
  UserRound,
  X
} from "lucide-react";
import { useState } from "react";
function MenuRow({ icon: Icon, label, hint, badge, tone = "default", onClick, disabled }) {
  const iconTone = tone === "danger" ? "bg-[#fff0e8] text-[#9b3d18]" : tone === "brand" ? "bg-mint text-brand" : "bg-field text-forest";
  const textTone = tone === "danger" ? "text-[#9b3d18]" : "text-ink";
  return <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    className="flex min-h-[60px] w-full min-w-0 items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-field disabled:cursor-not-allowed disabled:opacity-60"
  ><span className={`grid size-10 shrink-0 place-items-center rounded-xl ${iconTone}`}><Icon size={18} /></span><span className="min-w-0 flex-1"><span className={`block truncate text-sm font-extrabold ${textTone}`}>{label}</span>{hint && <span className="block truncate text-xs font-medium text-muted">{hint}</span>}</span>{badge !== void 0 && badge !== "" && <span className="shrink-0 rounded-full bg-mint px-2.5 py-0.5 text-xs font-extrabold text-forest">{badge}</span>}<ChevronRight size={17} className="shrink-0 text-muted" /></button>;
}
function initialsOf(name) {
  const clean = name.replace(/\s*\([^)]*\)\s*/g, " ").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FF";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
const inputClass = "min-h-12 w-full min-w-0 rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15";
const roleLabel = (role) => role === "hub_owner" ? "Produce Hub Owner" : role === "farm_owner" || role === "vendor" ? "Farm Owner" : "Customer";
export default function ProfileView({
  viewer,
  area,
  busy,
  demoMode = false,
  bookingsCount,
  savedCount,
  farmsCount,
  staysCount,
  listingsCount,
  onSignIn,
  onNavigate,
  onOpenModal,
  onSaveProfile,
  onSaveApplication,
  onLogout
}) {
  const [editing, setEditing] = useState(false);
  if (!viewer) {
    return <div className="mx-auto grid w-full max-w-[680px] min-w-0 grid-cols-[minmax(0,1fr)] gap-5"><section className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#064e3b] via-[#075e46] to-[#087c53] p-6 text-white shadow-[0_14px_38px_#064e3b24] sm:p-8"><div aria-hidden="true" className="pointer-events-none absolute -top-14 -right-14 size-44 rounded-full bg-white/10" /><div className="relative flex items-center gap-3.5"><span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#a9efae] text-forest"><Sprout size={28} strokeWidth={2.2} /></span><div className="min-w-0"><h1 className="font-display text-2xl leading-tight font-bold tracking-tight sm:text-3xl">
                Welcome to farmforus
              </h1><p className="mt-0.5 text-sm text-[#e1f7e5]">Visit farms &amp; book peaceful stays</p></div></div><div className="relative mt-6 grid grid-cols-2 gap-2.5"><button
      type="button"
      onClick={() => onSignIn("customer", "login")}
      className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#a9efae] px-4 text-sm font-extrabold text-forest transition hover:bg-white"
    >
              Sign in
            </button><button
      type="button"
      onClick={() => onSignIn("customer", "signup")}
      className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/40 bg-white/10 px-4 text-sm font-extrabold text-white transition hover:bg-white/20"
    >
              Create account
            </button></div></section><section className="overflow-hidden rounded-[22px] border border-line bg-white"><p className="border-b border-line bg-field px-4 py-2.5 text-xs font-extrabold tracking-[.14em] text-muted uppercase">
            Join farmforus
          </p><div className="divide-y divide-line"><MenuRow
      icon={Sprout}
      label="Guest Account"
      hint="Book farm visits & overnight countryside stays"
      tone="brand"
      onClick={() => onSignIn("customer", "signup")}
    /><MenuRow
      icon={Store}
      label="Farm Host Account"
      hint="List your farm tours, stays & manage bookings"
      tone="brand"
      onClick={() => onSignIn("vendor", "signup")}
    /></div></section><section className="overflow-hidden rounded-[22px] border border-line bg-white"><div className="divide-y divide-line"><MenuRow
      icon={MapPin}
      label="Preferred location"
      hint={area}
      onClick={() => onOpenModal("location")}
    /><MenuRow
      icon={CircleHelp}
      label="Help & support"
      hint="Farm visits, stays & booking FAQs"
      onClick={() => onOpenModal("support")}
    /></div></section></div>;
  }
  const isHost = viewer.role === "vendor" || viewer.role === "farm_owner" || viewer.role === "hub_owner";
  const stats = isHost ? [
    { label: "My Farms", value: listingsCount, tab: "Farms" },
    { label: "Bookings", value: bookingsCount, tab: "Bookings" },
    { label: "Stays", value: staysCount, tab: "Farm Stays" }
  ] : [
    { label: "Bookings", value: bookingsCount, tab: "Bookings" },
    { label: "Saved", value: savedCount, tab: "Saved" },
    { label: "Farms", value: farmsCount, tab: "Visit Farms" }
  ];
  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const ok = await onSaveProfile(String(fields.get("name") ?? ""), String(fields.get("address") ?? ""));
    if (ok) setEditing(false);
  };
  const handleApplicationSubmit = async (event) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    await onSaveApplication(String(fields.get("application") ?? ""));
  };
  return <div className="mx-auto grid w-full max-w-[920px] min-w-0 grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start"><div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4"><section className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#064e3b] via-[#075e46] to-[#087c53] p-5 text-white shadow-[0_14px_38px_#064e3b24] sm:p-6"><div aria-hidden="true" className="pointer-events-none absolute -top-12 -right-12 size-40 rounded-full bg-white/10" /><div aria-hidden="true" className="pointer-events-none absolute -bottom-16 left-10 size-36 rounded-full bg-[#a9efae]/10" /><div className="relative flex items-start gap-3.5"><span className="grid size-16 shrink-0 place-items-center rounded-[20px] border border-white/25 bg-[#a9efae] font-display text-2xl font-bold tracking-tight text-forest shadow-sm">{initialsOf(viewer.name)}</span><div className="min-w-0 flex-1 pt-0.5"><h1 className="truncate font-display text-2xl leading-tight font-bold tracking-tight">{viewer.name}</h1><p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-sm text-[#e1f7e5]"><Mail size={14} className="shrink-0 opacity-85" /><span className="truncate">{viewer.email}</span></p><div className="mt-2.5 flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold text-white backdrop-blur-[2px]">{roleLabel(viewer.role)}</span>{demoMode && <span className="inline-flex items-center rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-extrabold text-[#e6faea]">
                    Demo Account
                  </span>}{isHost && <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ${viewer.approved ? "bg-[#a9efae] text-forest" : "bg-[#faeedc] text-[#855015]"}`}>{viewer.approved ? <BadgeCheck size={13} /> : <ShieldCheck size={13} />}{viewer.approved ? "Verified Host" : "Pending"}</span>}</div></div></div><div className="relative mt-5 flex items-center justify-between gap-2 border-t border-white/15 pt-4"><span className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-[#e1f7e5]"><MapPin size={14} className="shrink-0 text-[#a9efae]" /><span className="truncate">{viewer.address || area}</span></span><button
    type="button"
    onClick={() => setEditing((prev) => !prev)}
    className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl bg-white/15 px-3 text-xs font-extrabold text-white transition hover:bg-white hover:text-forest"
  >{editing ? <X size={14} /> : <Pencil size={13} />}{editing ? "Close" : "Edit"}</button></div></section><section aria-label="Account summary" className="grid grid-cols-3 gap-2.5">{stats.map((stat) => <button
    key={stat.label}
    type="button"
    onClick={() => onNavigate(stat.tab)}
    className="flex min-h-[78px] min-w-0 flex-col items-center justify-center rounded-2xl border border-line bg-white px-2 py-3 text-center transition hover:border-brand/50 hover:bg-mint/40"
  ><strong className="font-display text-2xl leading-none font-bold text-forest">{stat.value}</strong><span className="mt-1.5 truncate text-xs font-bold text-muted">{stat.label}</span></button>)}</section>{editing && <form
    onSubmit={handleProfileSubmit}
    className="grid min-w-0 gap-3.5 rounded-[22px] border border-brand/30 bg-field p-4 sm:p-5"
  ><div className="flex items-center justify-between gap-2"><h2 className="font-display text-lg font-bold text-forest">Personal details</h2><button
    type="button"
    aria-label="Cancel editing"
    onClick={() => setEditing(false)}
    className="grid size-9 place-items-center rounded-lg text-muted hover:bg-white hover:text-forest"
  ><X size={17} /></button></div><label className="grid min-w-0 gap-1.5 text-sm font-bold text-ink">
              Full name
              <input name="name" className={inputClass} defaultValue={viewer.name} required maxLength={80} /></label><label className="grid min-w-0 gap-1.5 text-sm font-bold text-ink">
              Email
              <input className={`${inputClass} bg-white/60 text-muted`} readOnly value={viewer.email} /></label><label className="grid min-w-0 gap-1.5 text-sm font-bold text-ink">
              Home city / address
              <textarea className={inputClass} rows={2} name="address" defaultValue={viewer.address} maxLength={240} /></label><div className="grid grid-cols-2 gap-2.5 pt-1"><button
    type="button"
    onClick={() => setEditing(false)}
    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-4 text-sm font-bold text-forest hover:bg-mint"
  >
                Cancel
              </button><button
    type="submit"
    disabled={busy}
    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 text-sm font-extrabold text-white hover:bg-forest disabled:bg-line disabled:text-muted"
  >{busy ? "Saving\u2026" : "Save changes"}</button></div></form>}{isHost && !viewer.approved && <form
    onSubmit={handleApplicationSubmit}
    className="grid min-w-0 gap-3 rounded-[22px] border border-[#e8cfa5] bg-[#fff9f0] p-4 sm:p-5"
  ><div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#faeedc] text-[#855015]"><ShieldCheck size={20} /></span><div className="min-w-0"><h2 className="font-display text-lg font-bold text-[#61390e]">Host verification</h2><p className="mt-0.5 text-xs leading-relaxed text-[#7c5326]">{viewer.application ? "Pending verification." : "Not yet submitted."} Share a short summary of your farm visits and stay options.
                </p></div></div><label className="grid min-w-0 gap-1.5 text-sm font-bold text-[#61390e]">
              Application summary
              <textarea required minLength={12} maxLength={350} rows={3} name="application" className={inputClass} defaultValue={viewer.application} /></label><button
    type="submit"
    disabled={busy}
    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 text-sm font-extrabold text-white hover:bg-forest disabled:bg-line disabled:text-muted"
  >{busy ? "Saving\u2026" : "Save application"}</button></form>}</div><div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4"><section className="overflow-hidden rounded-[22px] border border-line bg-white"><p className="border-b border-line bg-field px-4 py-2.5 text-xs font-extrabold tracking-[.14em] text-muted uppercase">{isHost ? "Host workspace" : "Explore & bookings"}</p><div className="divide-y divide-line">{isHost ? <><MenuRow icon={Sprout} label="Manage farms" hint="Tours, entry fees & stay options" badge={listingsCount || void 0} tone="brand" onClick={() => onNavigate("Farms")} /><MenuRow icon={CalendarDays} label="Guest bookings" hint="View & manage visit requests" badge={bookingsCount || void 0} tone="brand" onClick={() => onNavigate("Bookings")} /><MenuRow icon={BedDouble} label="Farm Stays" hint="Browse overnight stay listings" badge={staysCount || void 0} onClick={() => onNavigate("Farm Stays")} /></> : <><MenuRow icon={Sprout} label="Visit Farms" hint="Day tours, orchards & activities" badge={farmsCount || void 0} tone="brand" onClick={() => onNavigate("Visit Farms")} /><MenuRow icon={BedDouble} label="Farm Stays" hint="Rooms, eco tents, mud huts & treehouses" badge={staysCount || void 0} tone="brand" onClick={() => onNavigate("Farm Stays")} /><MenuRow icon={CalendarDays} label="My bookings" hint="Track your farm visits & stays" badge={bookingsCount || void 0} tone="brand" onClick={() => onNavigate("Bookings")} /><MenuRow icon={Heart} label="Saved farms" hint="Your favorite countryside spots" badge={savedCount || void 0} onClick={() => onNavigate("Saved")} /><MenuRow icon={MapPin} label="Preferred location" hint={area} onClick={() => onOpenModal("location")} /></>}</div></section><section className="overflow-hidden rounded-[22px] border border-line bg-white"><p className="border-b border-line bg-field px-4 py-2.5 text-xs font-extrabold tracking-[.14em] text-muted uppercase">
            Account & support
          </p><div className="divide-y divide-line"><MenuRow
    icon={UserRound}
    label="Personal details"
    hint={editing ? "Editing form is open" : "Update your name & location"}
    onClick={() => setEditing(true)}
  /><MenuRow
    icon={Bell}
    label="Booking updates"
    hint="Recent visit & stay activity"
    onClick={() => onOpenModal("notifications")}
  /><MenuRow
    icon={CircleHelp}
    label="Help & support"
    hint="Visits, stays & booking FAQs"
    onClick={() => onOpenModal("support")}
  /></div></section><section className="overflow-hidden rounded-[22px] border border-line bg-white"><MenuRow
    icon={LogOut}
    label="Sign out"
    hint="Log out of this device"
    tone="danger"
    disabled={busy}
    onClick={onLogout}
  /></section></div></div>;
}
