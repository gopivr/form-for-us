import Image from './NextImage';
import { ArrowLeft, ArrowRight, BedDouble, Building2, Check, ChevronRight, Eye, EyeOff, Leaf, LockKeyhole, Mail, Phone, ShieldCheck, Sprout, Store, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { businessTypes, indiaPhone, roleNames, states, vehicleTypes } from './farmModel';
import { createPreviewStore } from './uiPreview';
import Marketplace from './Marketplace';
import SelectField from './SelectField';
const slides = [
  { name: "Visit real farms", title: "Step Into Nature & Real Farms", description: "Explore guided farm tours, fruit orchards, and hands-on countryside experiences for the whole family.", image: "/farmforus/farm-visit.webp", position: "object-center", alt: "A tree-lined trail through a lush Indian farm", caption: "Walk the fields. Meet the growers.", Icon: Sprout },
  { name: "Farm stays", title: "Wake Up Closer to Nature", description: "Unwind in farmhouse rooms, eco camping tents, mud huts, and scenic treehouse retreats.", image: "/farmforus/harvest.webp", position: "object-[79%_center]", alt: "Fresh farm surroundings bathed in morning light", caption: "Slow mornings on working farms.", Icon: BedDouble },
  { name: "Easy booking", title: "Discover. Visit. Stay.", description: "Browse free and paid farm visits, view real photos, and book unforgettable escapes directly from hosts.", image: "/farmforus/courier.webp", position: "object-[60%_center]", alt: "A peaceful farm pathway in India", caption: "Take the scenic route.", Icon: Leaf }
];
const cards = [
  { id: "customer", Icon: Sprout, title: "I'm a Customer", description: "Discover farm visits, orchard walks, fresh produce hubs, and peaceful overnight stays near you.", button: "Continue as Customer", heading: "Create Your Customer Account", sub: "Join farmforus to book farm visits, shop produce hubs, and relax in countryside stays.", submit: "Create Customer Account", color: "bg-[#e5f4e9] text-forest" },
  { id: "farm_owner", Icon: Store, title: "I'm a Farm Owner", description: "List your farm visits, rooms, eco tents, and welcome customers directly to your farm.", button: "Continue as Farm Owner", heading: "Register as a Farm Owner", sub: "Showcase your farm tours and stays and manage customer bookings effortlessly.", submit: "Register as Farm Owner", color: "bg-[#faeedc] text-[#855015]" },
  { id: "hub_owner", Icon: Building2, title: "I'm a Produce Hub Owner", description: "Run a local produce hub connecting nearby farmers directly with customers.", button: "Continue as Hub Owner", heading: "Register as a Produce Hub Owner", sub: "Set up your produce hub, manage inventory, and connect local farms to customers.", submit: "Register as Hub Owner", color: "bg-[#e6f0fb] text-[#1d4e89]" }
];
const mainButton = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-extrabold text-white hover:bg-forest disabled:cursor-not-allowed disabled:bg-line disabled:text-muted";
const linkButton = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-extrabold text-brand hover:bg-mint";
const fieldClass = "min-h-12 min-w-0 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted";
function Mark({ large = false }) {
  return <span className={`inline-flex items-center ${large ? "gap-3.5" : "gap-2.5"}`}><span className={`${large ? "size-[68px] rounded-[21px]" : "size-10 rounded-[13px]"} grid shrink-0 place-items-center bg-brand text-white`}><svg viewBox="0 0 40 40" className={large ? "size-11" : "size-7"} fill="none" aria-hidden="true"><path d="M10 31V12.5a2 2 0 0 1 2-2h13.5M10 20.5h12" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><path d="M24 17c0-7 4-10 10-10 0 6-3 10-10 10Z" fill="#b5f4bc" /></svg></span><span className={`font-display leading-none font-bold tracking-[-.055em] text-forest ${large ? "text-[47px] sm:text-[60px]" : "text-[29px]"}`}>farm<span className="text-brand">for</span>us<span className="text-brand">.</span></span></span>;
}
function Field({ label, children, wide = false }) {
  return <label className={`grid min-w-0 gap-1.5 text-sm font-bold ${wide ? "sm:col-span-2" : ""}`}>{label}{children}</label>;
}
function Secret({ confirm = false, signup = false, relax = false }) {
  const [show, setShow] = useState(false);
  return <div className="grid gap-1.5"><label htmlFor={confirm ? "confirm" : "password"} className="text-sm font-bold">{confirm ? "Confirm Password" : "Password"}</label><div className="relative"><input id={confirm ? "confirm" : "password"} name={confirm ? "confirm" : "password"} type={show ? "text" : "password"} minLength={signup ? 6 : 1} maxLength={72} autoComplete={signup ? "new-password" : "current-password"} className={`${fieldClass} pr-12`} placeholder={confirm ? "Enter your password again" : signup ? "At least 6 characters" : "Enter your password"} required /><button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label={`${show ? "Hide" : "Show"} ${confirm ? "confirmation" : "password"}`} className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl text-muted hover:text-brand">{show ? <EyeOff size={19} /> : <Eye size={19} />}</button></div></div>;
}
function Picture({ slide }) {
  const [failed, setFailed] = useState(false);
  const current = slides[slide];
  return <div className="relative isolate min-h-[218px] overflow-hidden rounded-[22px] bg-[#174c36] sm:min-h-[330px] lg:min-h-[510px]">{failed ? <div className="absolute inset-0 grid place-items-center text-[#b9eec4]"><Sprout size={68} strokeWidth={1.2} /></div> : <Image src={current.image} alt={current.alt} fill unoptimized loading="eager" sizes="(max-width: 1023px) 95vw, 56vw" className={`object-cover ${current.position}`} onError={() => setFailed(true)} />}<div className="absolute inset-0 bg-gradient-to-t from-[#062d21]/[0.98] via-transparent to-transparent" /><div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6 lg:p-8"><p className="mb-1.5 flex items-center gap-2 text-xs font-extrabold tracking-[.18em] text-[#c8f7d1] uppercase"><Leaf size={14} /> The farmforus way</p><p className="font-display text-xl font-semibold sm:text-2xl">{current.caption}</p></div></div>;
}
export default function AuthJourney({ preview, demoMode = false, initialStage, initialRole, initialAuthMode } = {}) {
  const demoStore = useMemo(() => demoMode && !preview ? createPreviewStore(null, { persist: true }) : null, [demoMode, preview]);
  const activeAdapter = preview ?? demoStore?.adapter;
  const isDemo = Boolean(demoMode && !preview);
  const [stage, setStage] = useState(initialStage ?? "splash");
  const [slide, setSlide] = useState(0);
  const [role, setRole] = useState(initialRole ?? "customer");
  const [roleChosen, setRoleChosen] = useState(Boolean(initialRole));
  const [desiredAuthMode, setDesiredAuthMode] = useState(initialAuthMode ?? "login");
  const [authMethod, setAuthMethod] = useState("phone");
  const [pendingDemoLogin, setPendingDemoLogin] = useState(null);
  const [terms, setTerms] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [vehicle, setVehicle] = useState("");
  const heading = useRef(null);
  const termsDialog = useRef(null);
  const touch = useRef(null);
  const selected = cards.find((card) => card.id === role) ?? cards[0];
  const active = slides[slide];
  useEffect(() => {
    if (preview && !isDemo) {
      if (initialStage && initialStage !== "splash") return;
      let mounted2 = true;
      let destination2 = "intro";
      let nextRole2 = "customer";
      let hasSession = false;
      let known2 = false;
      try { known2 = localStorage.getItem("farmforus:onboarded") === "1"; } catch { }
      const session2 = preview.load().then((data) => {
        if (data?.viewer) {
          hasSession = true;
          nextRole2 = data.viewer.role;
          destination2 = "market";
        } else if (known2) {
          destination2 = "login";
        }
      }).catch(() => { if (known2) destination2 = "login"; });
      const delay2 = new Promise((resolve) => setTimeout(resolve, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 120 : 600));
      void Promise.all([delay2, session2]).then(() => {
        if (!mounted2) return;
        setRole(nextRole2);
        setRoleChosen(hasSession);
        setStage(destination2);
      });
      return () => { mounted2 = false; };
    }
    if (isDemo && demoStore) {
      let mounted2 = true;
      let destination2 = "intro";
      let nextRole2 = "customer";
      let hasSession = false;
      let known2 = false;
      try {
        known2 = localStorage.getItem("farmforus:onboarded") === "1";
      } catch {
      }
      const session2 = demoStore.adapter.load().then((data) => {
        if (data.viewer) {
          hasSession = true;
          nextRole2 = data.viewer.role;
          destination2 = "market";
        } else if (known2) {
          destination2 = "login";
        }
      });
      const delay2 = new Promise((resolve) => setTimeout(resolve, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 120 : 450));
      void Promise.all([delay2, session2]).then(() => {
        if (!mounted2) return;
        setRole(nextRole2);
        setRoleChosen(hasSession);
        setStage(destination2);
      });
      return () => {
        mounted2 = false;
      };
    }
    let mounted = true;
    let destination = "intro";
    let nextRole = "customer";
    let known = false;
    try {
      known = localStorage.getItem("farmforus:onboarded") === "1";
    } catch {
    }
    const session = fetch("/market-data?session=1", { cache: "no-store", signal: AbortSignal.timeout(3500) }).then((res) => res.ok ? res.json() : null).then((data) => {
      if (data?.viewer) {
        nextRole = data.viewer.role;
        destination = data.viewer.role === "customer" || data.viewer.approved ? "market" : "verify";
        if (mounted) setSubmitted(Boolean(data.viewer.application));
      } else if (known) destination = "login";
    }).catch(() => {
      if (known) destination = "login";
    });
    const delay = new Promise((resolve) => setTimeout(resolve, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 120 : 900));
    void Promise.all([delay, session]).then(() => {
      if (mounted) {
        setRole(nextRole);
        setStage(destination);
      }
    });
    return () => {
      mounted = false;
    };
  }, [preview, isDemo, demoStore, initialStage]);
  useEffect(() => {
    if (stage === "splash" || stage === "market") return;
    heading.current?.focus({ preventScroll: true });
  }, [stage, slide]);
  useEffect(() => {
    const node = termsDialog.current;
    if (terms && node && !node.open) node.showModal();
    if (!terms && node?.open) node.close();
  }, [terms]);
  function navigate(target) {
    setError("");
    setRecovery(false);
    setStage(target);
    window.scrollTo({ top: 0 });
  }
  function setStep(index) {
    setSlide(Math.min(2, Math.max(0, index)));
  }
  function enter(nextRole) {
    setRole(nextRole);
    try {
      localStorage.setItem("farmforus:onboarded", "1");
    } catch {
    }
    navigate("market");
  }
  async function request(data) {
    if (activeAdapter) return activeAdapter.post(data);
    const response = await fetch("/market-data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const value = await response.json();
    if (!response.ok) throw new Error(value.error ?? "Something went wrong. Please try again.");
    return value;
  }
  async function completeDemoLogin(nextRole, creds) {
    setBusy(true);
    setError("");
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      await request({ ...creds, action: "login", role: nextRole });
      setPendingDemoLogin(null);
      setRoleChosen(true);
      enter(nextRole);
    } finally {
      setBusy(false);
    }
  }
  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(form);
    const signup = stage === "register";
    const isPhoneMethod = authMethod === "phone";
    if (isDemo && !signup) {
      const rawIdentifier = isPhoneMethod ? String(values.phone ?? "").trim() : String(values.email ?? values.identifier ?? "").trim();
      const identifier = isPhoneMethod && rawIdentifier ? (indiaPhone(rawIdentifier) || rawIdentifier) : rawIdentifier;
      const password = String(values.password ?? "");
      if (!identifier || !password) {
        setError(isPhoneMethod ? "Please enter your mobile number and password." : "Please enter your email address and password.");
        return;
      }
      const creds = { identifier, password, authMethod, remember: form.has("remember") };
      if (!roleChosen) {
        setPendingDemoLogin(creds);
        navigate("roles");
        return;
      }
      await completeDemoLogin(role, creds);
      return;
    }
    if (!signup && isPhoneMethod && !isDemo && !indiaPhone(String(values.phone ?? ""))) {
      setError("Enter a valid Indian mobile number.");
      return;
    }
    if (signup && (isPhoneMethod || String(values.phone ?? "").trim()) && !isDemo && !indiaPhone(String(values.phone ?? ""))) {
      setError("Enter a valid Indian mobile number.");
      return;
    }
    if (signup && isPhoneMethod && isDemo && !String(values.phone ?? "").trim()) {
      setError("Enter a mobile number.");
      return;
    }
    if (signup && values.password !== values.confirm) {
      setError("Your passwords don\u2019t match.");
      return;
    }
    setBusy(true);
    try {
      if (isDemo || preview) {
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      const loginIdentifier = isPhoneMethod ? String(values.phone ?? "").trim() : String(values.email ?? values.identifier ?? "").trim();
      const result = await request({ ...values, identifier: signup ? undefined : loginIdentifier, authMethod, action: signup ? "signup" : "login", role, terms: form.has("terms"), remember: form.has("remember") });
      const nextRole = result.role ?? role;
      if (signup && nextRole !== "customer" && !result.approved) {
        setRole(nextRole);
        setSubmitted(false);
        try {
          localStorage.setItem("farmforus:onboarded", "1");
        } catch {
        }
        navigate("verify");
      } else {
        setRoleChosen(true);
        enter(nextRole);
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not connect. Try again.");
    } finally {
      setBusy(false);
    }
  }
  if (stage === "market") return <Marketplace initialRole={role} preview={activeAdapter} demoMode={isDemo} onAuth={(next, mode, resetRole) => {
    const isSignup = mode === "signup" || mode === "register";
    setRole(next || "customer");
    setDesiredAuthMode(isSignup ? "register" : "login");
    setRoleChosen(!isSignup && Boolean(next));
    if (resetRole) {
      setPendingDemoLogin(null);
    }
    setVehicle("");
    navigate(isSignup ? "roles" : "login");
  }} />;
  if (stage === "splash") return <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden bg-white px-4 text-center" aria-label="farmforus is starting"><div aria-hidden="true" className="absolute -top-40 -right-32 size-[460px] rounded-full bg-[#e9f7ed]" /><div aria-hidden="true" className="absolute -bottom-60 -left-32 size-[480px] rounded-full border-[48px] border-[#eff8ef]" /><div className="relative animate-farm-fade"><Mark large /><p className="mt-5 text-sm font-semibold text-muted sm:text-base">Farm Visits. Stay Closer to Nature.</p></div></main>;
  return <div className="flex min-h-dvh flex-col bg-[#f7faf6] text-ink"><header className="border-b border-line bg-white"><div className="mx-auto flex min-h-[70px] max-w-[1280px] items-center justify-between gap-2 px-4 sm:px-8 lg:px-12"><Mark /><div className="flex items-center gap-2 sm:gap-4">{stage === "intro" ? <button className={linkButton} onClick={() => navigate("login")}>Skip <ChevronRight size={16} /></button> : stage === "roles" ? <button className={linkButton} onClick={() => navigate("market")}>Back to Home <ArrowRight size={16} /></button> : stage === "login" ? <button className={linkButton} onClick={() => { setDesiredAuthMode("register"); navigate("roles"); }}>Sign Up <ArrowRight size={16} /></button> : stage === "register" ? <button className={linkButton} onClick={() => { setDesiredAuthMode("login"); navigate("login"); }}>Log In <ArrowRight size={16} /></button> : <span className="flex items-center gap-2 text-sm font-bold text-forest"><ShieldCheck size={18} /> Verification</span>}</div></div></header>{stage === "intro" && <main
    className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center px-4 py-5 sm:px-8 sm:py-8 lg:px-12 lg:py-10"
    onTouchStart={(e) => {
      const point = e.touches[0];
      touch.current = point ? { x: point.clientX, y: point.clientY } : null;
    }}
    onTouchEnd={(e) => {
      const origin = touch.current;
      const point = e.changedTouches[0];
      touch.current = null;
      if (origin && point && Math.abs(point.clientX - origin.x) > 55 && Math.abs(point.clientX - origin.x) > Math.abs(point.clientY - origin.y) * 1.25) setStep(slide + (point.clientX < origin.x ? 1 : -1));
    }}
    onTouchCancel={() => {
      touch.current = null;
    }}
  ><div className="grid items-stretch gap-3 rounded-[28px] border border-line bg-white p-2.5 shadow-[0_14px_45px_#1c41210b] sm:gap-5 sm:p-4 lg:grid-cols-[.87fr_1.13fr] lg:rounded-[32px]"><div key={`photo-${slide}`} className="animate-farm-slide lg:order-2"><Picture slide={slide} /></div><div className="flex min-w-0 flex-col px-3 pt-1 pb-2 sm:px-6 sm:py-3 lg:px-8 lg:pt-10 xl:px-12"><div key={`text-${slide}`} className="animate-farm-slide"><div className="mb-3 flex items-center gap-2.5 sm:mb-5"><span className="grid size-9 place-items-center rounded-xl bg-mint text-brand sm:size-11"><active.Icon size={20} /></span><span className="text-xs font-extrabold tracking-[.14em] text-brand uppercase">{active.name}</span></div><h1 ref={heading} tabIndex={-1} className="max-w-[590px] text-[clamp(2.35rem,5vw,4.3rem)] leading-[.99] font-bold tracking-[-.055em] text-forest outline-none">{active.title}</h1><p className="mt-3 max-w-[390px] text-sm leading-relaxed text-muted sm:mt-4 sm:text-base">{active.description}</p></div><div className="mt-4 flex items-center justify-between gap-3 lg:mt-auto lg:pt-8"><div className="flex items-center" aria-label="Onboarding progress">{slides.map((step, i) => <button key={step.name} onClick={() => setStep(i)} className="grid size-11 place-items-center rounded-lg" aria-label={`Go to onboarding step ${i + 1}`} aria-current={slide === i ? "step" : void 0}><span className={`h-2.5 rounded-full transition-[width] ${slide === i ? "w-7 bg-brand" : "w-2.5 bg-[#b9cdbd]"}`} /></button>)}</div><span className="text-xs font-extrabold tracking-[.15em] text-muted">0{slide + 1} / 03</span></div><div className="mt-1 flex items-center gap-2 sm:mt-2 lg:mb-6">{slide > 0 && <button className="grid size-12 shrink-0 place-items-center rounded-xl border border-line text-forest hover:bg-mint" aria-label="Previous onboarding step" onClick={() => setStep(slide - 1)}><ArrowLeft size={19} /></button>}<button className={`${mainButton} flex-1 justify-between`} onClick={() => slide === 2 ? navigate("login") : setStep(slide + 1)}>{slide === 2 ? "Get Started" : "Next"} <ArrowRight size={19} /></button></div></div></div></main>}{stage === "roles" && <main className="mx-auto w-full max-w-[1210px] flex-1 animate-farm-slide px-4 py-8 sm:px-8 sm:py-14"><div className="mx-auto mb-7 max-w-[650px] text-center sm:mb-10"><span className="inline-flex items-center gap-2 rounded-full bg-mint px-3 py-1.5 text-xs font-extrabold tracking-[.13em] text-forest uppercase"><Sprout size={15} /> {pendingDemoLogin ? "Choose your demo role" : "Create your account"}</span><h1 ref={heading} tabIndex={-1} className="mt-3 text-[clamp(1.85rem,5vw,3.85rem)] leading-[1.04] font-bold tracking-[-.045em] text-forest outline-none">{pendingDemoLogin ? "Which account would you like to open?" : "How Would You Like to Join farmforus?"}</h1><p className="mt-3 text-sm text-muted sm:text-base">{pendingDemoLogin ? "Select a role to continue straight to its demo dashboard." : "Select your account type first, then complete your registration."}</p>{isDemo && <p className="mt-3 inline-flex rounded-full border border-line bg-white px-3 py-1 text-xs font-bold text-muted">Demo Mode – Authentication Not Connected</p>}</div><div className="mx-auto grid max-w-[1060px] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 md:gap-5">{cards.map((card) => <button key={card.id} disabled={busy} onClick={() => {
    if (pendingDemoLogin) {
      void completeDemoLogin(card.id, pendingDemoLogin);
      return;
    }
    setRole(card.id);
    setRoleChosen(true);
    setDesiredAuthMode("register");
    setVehicle("");
    navigate("register");
  }} className="group flex min-w-0 flex-col rounded-[24px] border border-line bg-white p-5 text-left shadow-[0_7px_22px_#1c412107] hover:border-brand disabled:opacity-60 sm:p-6"><span className={`grid size-12 place-items-center rounded-2xl ${card.color}`}><card.Icon size={24} /></span><strong className="mt-3 font-display text-xl leading-tight font-semibold text-forest sm:text-2xl">{card.title}</strong><span className="mt-1.5 mb-5 grow text-sm leading-relaxed text-muted">{card.description}</span><span className="flex min-h-11 items-center justify-between gap-2 rounded-xl bg-field px-3 text-sm font-extrabold text-forest group-hover:bg-brand group-hover:text-white">{pendingDemoLogin ? busy ? "Opening\u2026" : `Open as ${roleNames[card.id]}` : card.button}<ArrowRight className="shrink-0" size={16} /></span></button>)}</div>{pendingDemoLogin ? <div className="mt-6 text-center text-sm text-muted"><button className={linkButton} onClick={() => {
    setPendingDemoLogin(null);
    navigate("login");
  }}><ArrowLeft size={16} /> Back to Log In</button></div> : <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center text-sm text-muted"><span>Already have an account? <button className={linkButton} onClick={() => { setDesiredAuthMode("login"); navigate("login"); }}>Log In</button></span><span>Want to browse first? <button className={linkButton} onClick={() => navigate("market")}>Go to Home</button></span></div>}</main>}{(stage === "register" || stage === "login") && <main className="mx-auto w-full max-w-[1190px] flex-1 animate-farm-slide px-4 py-5 sm:px-8 sm:py-8">{stage === "register" ? <button className={`${linkButton} mb-2 -ml-2`} onClick={() => navigate("roles")}><ArrowLeft size={17} /> Back to role selection</button> : <button className={`${linkButton} mb-2 -ml-2`} onClick={() => navigate("market")}><ArrowLeft size={17} /> Back to Home</button>}<div className="grid items-start gap-5 lg:grid-cols-[.75fr_1.25fr]"><aside className="hidden lg:block"><Picture key={stage === "login" ? "login" : role} slide={stage === "login" || role === "customer" ? 0 : role === "rider" ? 1 : 2} /></aside><section key={stage === "register" ? role : "login"} className="min-w-0 rounded-[24px] border border-line bg-white p-4 shadow-[0_9px_32px_#1c412109] sm:p-7"><div className="flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-2 rounded-full bg-mint px-3 py-1.5 text-xs font-extrabold tracking-[.12em] text-forest uppercase">{stage === "register" ? <selected.Icon size={15} /> : <LockKeyhole size={15} />}{stage === "register" ? roleNames[role] : roleChosen ? roleNames[role] : "Welcome back"}</span>{isDemo && <span className="inline-flex items-center rounded-full border border-line bg-field px-2.5 py-1 text-[11px] font-bold text-muted">Demo Mode – Authentication Not Connected</span>}</div><h1 ref={heading} tabIndex={-1} className="mt-3 text-[clamp(1.85rem,4vw,3rem)] leading-[1.02] font-bold tracking-[-.045em] text-forest outline-none">{stage === "login" ? "Log in to farmforus" : selected.heading}</h1><p className="mt-2 mb-4 text-sm leading-relaxed text-muted">{stage === "login" ? "Choose mobile number or email with your password to sign in." : selected.sub}</p><div role="tablist" aria-label={stage === "login" ? "Sign in method" : "Registration method"} className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl border border-line bg-field p-1.5"><button type="button" role="tab" aria-selected={authMethod === "phone"} onClick={() => { setError(""); setAuthMethod("phone"); }} className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-2.5 text-xs font-extrabold transition sm:text-sm ${authMethod === "phone" ? "bg-white text-forest shadow-sm ring-1 ring-line" : "text-muted hover:text-forest"}`}><Phone size={16} className="shrink-0" /><span className="truncate">Mobile &amp; Password</span></button><button type="button" role="tab" aria-selected={authMethod === "email"} onClick={() => { setError(""); setAuthMethod("email"); }} className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-2.5 text-xs font-extrabold transition sm:text-sm ${authMethod === "email" ? "bg-white text-forest shadow-sm ring-1 ring-line" : "text-muted hover:text-forest"}`}><Mail size={16} className="shrink-0" /><span className="truncate">Email &amp; Password</span></button></div><form onSubmit={handleSubmit} className="grid min-w-0 gap-3.5">{stage === "login" ? <>{authMethod === "email" ? <Field label="Email Address"><input key="login-email" required name="email" type="email" autoComplete="email" className={fieldClass} placeholder="name@example.com" maxLength={254} /></Field> : <Field label="Mobile Number"><span className="flex items-center rounded-xl border border-line bg-field focus-within:outline-2 focus-within:outline-brand"><span className="shrink-0 border-r border-line px-3 text-sm font-bold text-forest">+91</span><input key="login-phone" name="phone" type="tel" required maxLength={25} autoComplete="tel-national" className="min-h-12 min-w-0 flex-1 rounded-r-xl bg-white px-3 text-sm !outline-none" placeholder="98765 43210" /></span></Field>}<Secret relax={isDemo || Boolean(preview)} /><div className="flex flex-wrap items-center justify-between gap-x-2"><label className="flex min-h-11 items-center gap-2 text-sm font-bold"><input name="remember" className="size-5 accent-brand" type="checkbox" /> Remember Me</label><button type="button" className={linkButton} onClick={() => setRecovery(!recovery)} aria-expanded={recovery}>Forgot Password?</button></div>{recovery && <div role="status" className="grid gap-2.5 rounded-xl bg-field p-3 text-sm text-muted"><p>Password recovery will be available when authentication is connected.</p><button type="button" className={`${linkButton} justify-self-start -ml-2`} onClick={() => setRecovery(false)}><ArrowLeft size={16} /> Return to Log In</button></div>}</> : <><div className="grid min-w-0 gap-3.5 sm:grid-cols-2"><Field label="Full Name"><input name="name" required maxLength={80} autoComplete="name" className={fieldClass} placeholder="e.g. Amara Okafor" /></Field>{role === "farm_owner" || role === "hub_owner" || role === "vendor" ? <Field label={role === "hub_owner" ? "Produce Hub Name" : "Farm Name"}><input name="businessName" required maxLength={120} autoComplete="organization" className={fieldClass} placeholder={role === "hub_owner" ? "Your produce hub name" : "Your farm name"} /></Field> : null}{authMethod === "email" ? <><Field label="Email Address"><input key="reg-email" name="email" type="email" required maxLength={254} autoComplete="email" className={fieldClass} placeholder="name@example.com" /></Field><Field label="Mobile Number (optional for mobile login)"><span className="flex items-center rounded-xl border border-line bg-field focus-within:outline-2 focus-within:outline-brand"><span className="shrink-0 border-r border-line px-3 text-sm font-bold text-forest">+91</span><input key="reg-phone-opt" name="phone" type="tel" maxLength={25} autoComplete="tel-national" className="min-h-12 min-w-0 flex-1 rounded-r-xl bg-white px-3 text-sm !outline-none" placeholder="98765 43210" /></span></Field></> : <><Field label="Mobile Number"><span className="flex items-center rounded-xl border border-line bg-field focus-within:outline-2 focus-within:outline-brand"><span className="shrink-0 border-r border-line px-3 text-sm font-bold text-forest">+91</span><input key="reg-phone" name="phone" type="tel" required maxLength={25} autoComplete="tel-national" className="min-h-12 min-w-0 flex-1 rounded-r-xl bg-white px-3 text-sm !outline-none" placeholder="98765 43210" /></span></Field><Field label="Email Address (for account &amp; email login)"><input key="reg-email-req" name="email" type="email" required maxLength={254} autoComplete="email" className={fieldClass} placeholder="name@example.com" /></Field></>}{role !== "customer" && <><Field label={role === "hub_owner" ? "Produce Hub Address" : "Farm Address"} wide><input name="streetAddress" required maxLength={240} autoComplete="street-address" className={fieldClass} placeholder="Street address" /></Field><Field label="City"><input name="city" required maxLength={120} autoComplete="address-level2" className={fieldClass} placeholder="Your city" /></Field><SelectField label="State" name="state" options={states} placeholder="Select state" required /><SelectField label="Business Type" name="businessType" options={businessTypes} placeholder="Select business type" required wide /></>}<Secret signup relax={isDemo || Boolean(preview)} /><Secret signup confirm relax={isDemo || Boolean(preview)} /></div><div className="flex flex-wrap items-center gap-x-1 text-sm"><label className="flex min-h-11 items-center gap-2 font-bold"><input className="size-5 accent-brand" required type="checkbox" name="terms" /> I agree to the</label><button type="button" className={linkButton} onClick={() => setTerms(true)}>Terms and Conditions</button></div></>}{error && <p role="alert" className="rounded-xl bg-[#fff0e8] p-3 text-sm font-bold text-[#863817]">{error}</p>}<button disabled={busy} className={mainButton}>{busy ? stage === "login" ? "Signing in\u2026" : "Please wait\u2026" : stage === "login" ? "Log In" : selected.submit}<ArrowRight size={18} /></button></form><p className="mt-3 text-center text-sm text-muted">{stage === "login" ? "Don\u2019t have an account?" : "Already have an account?"} <button className={linkButton} onClick={() => navigate(stage === "login" ? "roles" : "login")}>{stage === "login" ? "Sign Up" : "Log In"}</button></p></section></div></main>}{stage === "verify" && <main className="mx-auto w-full max-w-xl flex-1 animate-farm-slide px-4 py-8 sm:py-14"><section className="rounded-[26px] border border-line bg-white p-5 sm:p-8"><span className="grid size-12 place-items-center rounded-2xl bg-mint text-brand">{submitted ? <Check size={25} /> : <ShieldCheck size={25} />}</span><h1 ref={heading} tabIndex={-1} className="mt-4 text-4xl leading-tight font-bold tracking-tight text-forest outline-none">{submitted ? "Application pending" : "Farm Host verification"}</h1><p className="mt-2 text-sm leading-relaxed text-muted">{submitted ? "Your application was saved. Your workspace stays restricted until your account is approved." : "Your account is ready. Tell us a little about your experience to complete your application. Do not enter identity or bank details here."}</p>{!submitted && <form className="mt-5 grid gap-4" onSubmit={async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await request({ action: "application", application: new FormData(e.currentTarget).get("application") });
      setSubmitted(true);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save your application.");
    } finally {
      setBusy(false);
    }
  }}><Field label="Application summary"><textarea className={fieldClass} name="application" rows={4} required minLength={12} maxLength={350} /></Field>{error && <p role="alert" className="text-sm font-bold text-[#863817]">{error}</p>}<button className={mainButton} disabled={busy}>{busy ? "Submitting\u2026" : "Submit application"} <ArrowRight size={18} /></button></form>}{submitted && <button className={`${mainButton} mt-5 w-full`} onClick={() => enter(role)}>Continue to Dashboard <ArrowRight size={18} /></button>}</section></main>}<footer className="mt-auto border-t border-line bg-white"><div className="mx-auto flex min-h-[56px] max-w-[1280px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-sm font-semibold text-muted sm:px-8 lg:px-12"><span className="flex items-center gap-2"><Leaf className="text-brand" size={15} /> Proudly rooted in India</span><span className="hidden sm:inline">Farm Visits. Stay Closer to Nature.</span></div></footer><dialog ref={termsDialog} onCancel={() => setTerms(false)} aria-labelledby="terms-title" className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-[480px] rounded-[24px] border border-line bg-white p-5 text-ink shadow-xl backdrop:bg-forest/55"><div className="flex items-center justify-between gap-2"><h2 id="terms-title" className="text-2xl font-bold text-forest">Terms and Conditions</h2><button autoFocus className={linkButton} aria-label="Close terms" onClick={() => setTerms(false)}><X size={20} /></button></div><p className="my-3 text-sm leading-relaxed text-muted">Use accurate account details, keep your sign-in private, and treat other members of the farmforus community with respect. Vendor and delivery tools require approval. Creating an account does not charge you or guarantee approval.</p><button className={mainButton} onClick={() => setTerms(false)}>Close</button></dialog></div>;
}
