import Image from './NextImage';
import { ChevronLeft, ChevronRight, Sprout } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
function SlidePhoto({ src, alt, sizes, eager = false }) {
  const [failed, setFailed] = useState("");
  return src && failed !== src ? <Image
    src={src}
    alt={alt}
    fill
    unoptimized={typeof src === "string" && src.startsWith("/farmforus/")}
    loading={eager ? "eager" : "lazy"}
    sizes={sizes}
    draggable={false}
    onError={() => setFailed(src)}
    className="object-cover select-none"
  /> : <span className="absolute inset-0 grid place-items-center bg-[#eaf3e8] text-brand" role="img" aria-label={`${alt} \u2014 image unavailable`}><Sprout size={42} strokeWidth={1.5} /></span>;
}
export default function ImageGallery({ images, alt, badge, ariaLabel = "Photos" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollerRef = useRef(null);
  const count = images.length;
  const goTo = useCallback(
    (index) => {
      if (count <= 0) return;
      const wrapped = (index % count + count) % count;
      setActiveIndex(wrapped);
      const scroller = scrollerRef.current;
      if (!scroller) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      scroller.scrollTo({
        left: wrapped * scroller.clientWidth,
        behavior: reduced ? "auto" : "smooth"
      });
    },
    [count]
  );
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const width = scroller.clientWidth;
        if (!width) return;
        const next = Math.round(scroller.scrollLeft / width);
        const clamped = Math.max(0, Math.min(count - 1, next));
        setActiveIndex((prev) => prev === clamped ? prev : clamped);
      });
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", onScroll);
    };
  }, [count]);
  return <section
    aria-label={ariaLabel}
    className="min-w-0"
    onKeyDown={(event) => {
      if (count <= 1) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(activeIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(activeIndex + 1);
      }
    }}
  ><div className="relative overflow-hidden rounded-[24px] border border-line bg-field">{
    /* Swipeable main photo track */
  }<div
    ref={scrollerRef}
    className="flex aspect-[4/3] w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
  >{images.map((src, index) => <div key={`${src}-${index}`} className="relative h-full w-full shrink-0 snap-center snap-always"><SlidePhoto
    src={src}
    alt={`${alt} photo ${index + 1}`}
    sizes="(max-width: 1024px) 100vw, 50vw"
    eager={index === 0}
  /></div>)}</div>{
    /* Badge pinned top-left */
  }{badge && <span className="pointer-events-none absolute top-3.5 left-3.5 z-10 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-forest shadow-sm">{badge}</span>}{
    /* Counter pill bottom-right */
  }{count > 1 && <span
    aria-live="polite"
    className="pointer-events-none absolute right-3.5 bottom-3 z-10 rounded-full bg-[#062d21]/75 px-2.5 py-1 text-xs font-extrabold text-white backdrop-blur-[2px]"
  >{activeIndex + 1} / {count}</span>}{
    /* Left & Right navigation arrows */
  }{count > 1 && <><button
    type="button"
    onClick={() => goTo(activeIndex - 1)}
    aria-label="Previous image"
    className="absolute top-1/2 left-2.5 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-white/90 text-forest shadow-md backdrop-blur-[2px] transition hover:bg-white active:scale-95 sm:left-3.5 sm:size-11"
  ><ChevronLeft size={21} /></button><button
    type="button"
    onClick={() => goTo(activeIndex + 1)}
    aria-label="Next image"
    className="absolute top-1/2 right-2.5 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-white/90 text-forest shadow-md backdrop-blur-[2px] transition hover:bg-white active:scale-95 sm:right-3.5 sm:size-11"
  ><ChevronRight size={21} /></button></>}</div>{
    /* 4 clickable thumbnails */
  }{count > 1 && <div className="mt-3 grid grid-cols-4 gap-2.5 sm:gap-3" role="group" aria-label={`More ${alt} images`}>{images.map((src, index) => {
    const active = index === activeIndex;
    return <button
      key={`${src}-thumb-${index}`}
      type="button"
      onClick={() => goTo(index)}
      aria-label={`View image ${index + 1} of ${count}`}
      aria-pressed={active}
      className={`relative aspect-square overflow-hidden rounded-2xl border-2 bg-field transition ${active ? "border-brand ring-2 ring-brand/20" : "border-line opacity-80 hover:border-brand/50 hover:opacity-100"}`}
    ><SlidePhoto src={src} alt={`${alt} thumbnail ${index + 1}`} sizes="140px" /></button>;
  })}</div>}</section>;
}
