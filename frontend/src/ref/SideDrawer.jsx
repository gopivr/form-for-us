import { X } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
export default function SideDrawer({
  id,
  open,
  onClose,
  onOpenChange,
  title,
  ariaLabel,
  children
}) {
  const drawerRef = useRef(null);
  const scrollerRef = useRef(null);
  const sheetRef = useRef(null);
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const onOpenChangeRef = useRef(onOpenChange);
  const closingRef = useRef(false);
  useEffect(() => {
    onCloseRef.current = onClose;
    onOpenChangeRef.current = onOpenChange;
  }, [onClose, onOpenChange]);
  const slideOut = useCallback(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller || !drawer.open || closingRef.current) return;
    closingRef.current = true;
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
  }, []);
  useEffect(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !scroller || !sheet) return;
    const supportsTimeline = CSS.supports("animation-timeline: scroll()");
    const handleScroll = () => {
      const width = sheet.offsetWidth || 1;
      const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
      drawer.style.setProperty("--drawer-backdrop", String(ratio));
    };
    if (!supportsTimeline) {
      scroller.addEventListener("scroll", handleScroll, { passive: true });
    }
    const visibleThreshold = 1 / Math.max(window.innerWidth, 1);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry || !drawer.open) return;
        if (entry.intersectionRatio < visibleThreshold && closingRef.current) {
          closingRef.current = false;
          drawer.close();
          if (!supportsTimeline) {
            drawer.style.setProperty("--drawer-backdrop", "0");
          }
          onOpenChangeRef.current?.(false);
          onCloseRef.current();
        } else if (entry.intersectionRatio === 1) {
          closingRef.current = false;
          onOpenChangeRef.current?.(true);
        }
      },
      { root: drawer, threshold: [visibleThreshold, 1] }
    );
    observer.observe(sheet);
    return () => {
      observer.disconnect();
      if (!supportsTimeline) {
        scroller.removeEventListener("scroll", handleScroll);
      }
    };
  }, []);
  useEffect(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller) return;
    let cancelled = false;
    const show = async () => {
      closingRef.current = false;
      if (!drawer.open) drawer.showModal();
      if (!CSS.supports("scroll-initial-target", "nearest")) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
        await new Promise(
          (resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))
        );
      }
      if (cancelled) return;
      scroller.scrollTo({ left: 0, behavior: "auto" });
      closeRef.current?.focus({ preventScroll: true });
    };
    if (open) {
      void show();
    } else if (drawer.open) {
      slideOut();
    }
    return () => {
      cancelled = true;
    };
  }, [open, slideOut]);
  return <dialog
    ref={drawerRef}
    id={id}
    className="farm-drawer"
    aria-label={ariaLabel}
    onClick={(event) => {
      if (sheetRef.current && !sheetRef.current.contains(event.target)) {
        slideOut();
      }
    }}
    onCancel={(event) => {
      if (event.cancelable) {
        event.preventDefault();
        slideOut();
      }
    }}
  ><div ref={scrollerRef} className="farm-drawer-scroller"><aside ref={sheetRef} className="farm-drawer-sheet"><div className="sticky top-0 z-10 flex min-h-[68px] items-center justify-between gap-3 border-b border-line bg-white px-4 py-3">{title}<button
    ref={closeRef}
    type="button"
    autoFocus
    aria-label="Close menu"
    onClick={slideOut}
    className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-forest hover:bg-mint"
  ><X size={21} /></button></div><div className="flex flex-1 flex-col p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</div></aside></div></dialog>;
}
