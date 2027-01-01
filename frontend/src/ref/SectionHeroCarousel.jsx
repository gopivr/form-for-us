import React, { useEffect, useRef, useState } from 'react'
import { BadgeCheck, BedDouble, Building2, Camera, ChevronLeft, ChevronRight, Leaf, ShieldCheck, Snowflake, Sprout, Trees } from 'lucide-react'
import Image from './NextImage'

export function SectionHeroCarousel({
  slides,
  ariaLabel,
  compact = false,
  icon: BadgeIcon = Sprout,
  pills = [],
  actions = [],
  verifiedLabel = 'Verified farmforus Showcase',
}) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const scrollerRef = useRef(null)

  const goTo = (nextIndex) => {
    if (slides.length <= 0) return
    const wrapped = ((nextIndex % slides.length) + slides.length) % slides.length
    setIndex(wrapped)
    const el = scrollerRef.current
    if (el && el.clientWidth > 0) {
      el.scrollTo({ left: wrapped * el.clientWidth, behavior: 'smooth' })
    }
  }

  useEffect(() => {
    if (paused || slides.length <= 1) return
    const id = setInterval(() => {
      setIndex((prevIdx) => {
        const nextIdx = (prevIdx + 1) % slides.length
        const el = scrollerRef.current
        if (el && el.clientWidth > 0) {
          el.scrollTo({ left: nextIdx * el.clientWidth, behavior: 'smooth' })
        }
        return nextIdx
      })
    }, 5000)
    return () => clearInterval(id)
  }, [paused, slides.length])

  const handleScroll = () => {
    const el = scrollerRef.current
    if (!el || !el.clientWidth) return
    const nextIdx = Math.max(0, Math.min(slides.length - 1, Math.round(el.scrollLeft / el.clientWidth)))
    if (nextIdx !== index) setIndex(nextIdx)
  }

  const slide = slides[index] || slides[0]
  const prev = () => goTo(index - 1)
  const next = () => goTo(index + 1)

  return (
    <section
      aria-label={ariaLabel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      className={`${compact ? 'mb-6' : 'mb-7'} overflow-hidden rounded-[24px] sm:rounded-[28px] border border-line bg-white shadow-[0_8px_30px_#0b3b1e0d]`}
    >
      {/* Top clean photo carousel area with manual swipe & horizontal scroll */}
      <div
        className={`relative isolate w-full overflow-hidden bg-[#143829] ${
          compact ? 'h-[160px] sm:h-[210px] lg:h-[250px]' : 'h-[190px] sm:h-[250px] lg:h-[300px]'
        }`}
      >
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((item, i) => (
            <div key={`${item.image}-${i}`} className="relative h-full w-full shrink-0 snap-center snap-always">
              <Image
                src={item.image}
                alt={item.title}
                fill
                unoptimized
                loading={i === 0 ? 'eager' : 'lazy'}
                sizes="(max-width: 1024px) 100vw, 1280px"
                className={`object-cover ${item.position || 'object-center'}`}
              />
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent" />

        {/* Top-left badges */}
        <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2 sm:top-4 sm:left-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-[11px] font-extrabold tracking-wide text-white uppercase shadow-sm">
            <BadgeIcon size={13} /> {slide.badge}
          </span>
          {verifiedLabel && (
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-forest shadow-sm">
              <BadgeCheck size={13} className="text-brand" /> {verifiedLabel}
            </span>
          )}
        </div>

        {/* Left / Right circular arrow controls */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className="absolute top-1/2 left-3 z-20 grid size-9 sm:size-10 -translate-y-1/2 place-items-center rounded-full bg-white/92 text-forest shadow-md transition hover:bg-white hover:scale-105"
            >
              <ChevronLeft size={19} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className="absolute top-1/2 right-3 z-20 grid size-9 sm:size-10 -translate-y-1/2 place-items-center rounded-full bg-white/92 text-forest shadow-md transition hover:bg-white hover:scale-105"
            >
              <ChevronRight size={19} />
            </button>

            {/* Bottom-center pagination dots */}
            <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 sm:bottom-4">
              {slides.map((s, i) => (
                <button
                  key={`${s.image}-${i}`}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`View slide ${i + 1}: ${s.badge}`}
                  aria-current={i === index ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all shadow-sm ${
                    i === index ? 'w-6 bg-[#a3efb0]' : 'w-2 bg-white/75 hover:bg-white'
                  }`}
                />
              ))}
            </div>

            {/* Bottom-right photo counter pill */}
            <span className="pointer-events-none absolute right-3 bottom-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-[2px] sm:right-4 sm:bottom-4">
              <Camera size={12} /> {index + 1}/{slides.length}
            </span>
          </>
        )}
      </div>

      {/* Bottom white info panel */}
      <div className={`${compact ? 'p-4 sm:p-5 lg:p-6' : 'p-4 sm:p-6 lg:p-7'}`}>
        <h2
          className={`font-display font-bold leading-tight tracking-[-.035em] text-ink ${
            compact ? 'text-xl sm:text-2xl lg:text-[28px]' : 'text-2xl sm:text-3xl lg:text-[34px]'
          }`}
        >
          {slide.title}
        </h2>
        <p className="mt-1 text-sm font-semibold leading-relaxed text-brand sm:text-[15px]">
          {slide.subtitle}
        </p>

        {pills.length > 0 && (
          <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-muted sm:text-sm">
            {pills.map(({ icon: PillIcon, label }) => (
              <span key={label} className="inline-flex items-center gap-1.5">
                <PillIcon size={15} className="shrink-0 text-brand" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        )}

        {actions.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            {actions.map((action, idx) => {
              const ActionIcon = action.icon
              const isPrimary = action.variant !== 'outline' && idx === 0
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={action.onClick}
                  className={
                    isPrimary
                      ? 'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-forest'
                      : 'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-extrabold text-forest transition hover:bg-mint'
                  }
                >
                  {ActionIcon && <ActionIcon size={17} />}
                  <span>{action.label}</span>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

const visitFarmSlides = [
  {
    image: '/farmforus/visit-farm-banner.jpg',
    badge: 'Farm Visits',
    title: 'Walk the Fields. Meet the Growers.',
    subtitle: 'Spend a refreshing day touring working farms, green crop trails, and family-friendly countryside spaces.',
    position: 'object-center',
  },
  {
    image: '/farmforus/farm-produce-1.jpg',
    badge: 'Fresh Farm Produce',
    title: 'Handpicked Straight From the Field.',
    subtitle: 'See crisp heirloom tomatoes, peppers, greens, and carrots harvested fresh during your farm visit.',
    position: 'object-center',
  },
  {
    image: '/farmforus/farm-produce-2.jpg',
    badge: 'Harvest Experience',
    title: 'Farm-Fresh Baskets & Country Charm.',
    subtitle: 'Experience authentic rural harvests and learn how seasonal vegetables are grown with care.',
    position: 'object-center',
  },
  {
    image: '/farmforus/visit-hero-farm.webp',
    badge: 'Working Farms',
    title: 'Explore Green Farmlands.',
    subtitle: 'Guided tours across thriving orchards, vegetable beds, and countryside spaces.',
    position: 'object-center',
  },
  {
    image: '/farmforus/visit-hero-apples.jpg',
    badge: 'Orchard Walks',
    title: 'Fresh Himalayan Apple Orchards.',
    subtitle: 'Stroll beneath sunlit fruit trees, learn seasonal harvesting, and taste crisp orchard apples right off the branch.',
    position: 'object-center',
  },
  {
    image: '/farmforus/visit-hero-bananas.jpg',
    badge: 'Banana Plantations',
    title: 'Lush Tropical Banana Groves.',
    subtitle: 'Explore shaded plantation trails and discover how naturally ripened bunches are grown with sustainable farming.',
    position: 'object-center',
  },
  {
    image: '/farmforus/visit-hero-tomatoes.jpg',
    badge: 'Vine Harvests',
    title: 'Sun-Ripened Farm Vegetables.',
    subtitle: 'Experience hands-on picking in organic beds bursting with dew-fresh heirloom tomatoes and seasonal greens.',
    position: 'object-center',
  },
  {
    image: '/farmforus/visit-hero-cocoa.jpg',
    badge: 'Cocoa Estates',
    title: 'Bean-to-Bar Plantation Tours.',
    subtitle: 'See vibrant cocoa pods thriving on shade-grown trees and learn traditional post-harvest fermentation.',
    position: 'object-center',
  },
  {
    image: '/farmforus/visit-hero-pepper.jpg',
    badge: 'Spice Plantations',
    title: 'Aromatic Black Pepper Trails.',
    subtitle: 'Walk through fragrant climbing pepper vines nestled under lush forest canopies.',
    position: 'object-center',
  },
]

const farmStaySlides = [
  {
    image: '/farmforus/farm-stay-banner.jpg',
    badge: 'Farm Stay',
    title: 'Relax, Reconnect & Experience Farm Life.',
    subtitle: 'Unwind in peaceful farmhouse suites, cozy verandas, and starry evening campfires surrounded by green fields.',
    position: 'object-center',
  },
  {
    image: '/farmforus/stay-hero-villa.jpg',
    badge: 'Hillside Farmhouse Villa',
    title: 'Wake Up Surrounded by Green Hills.',
    subtitle: 'Peaceful red-roof farmhouse stays tucked against forested slopes with crisp morning air and orchard views.',
    position: 'object-center',
  },
  {
    image: '/farmforus/stay-hero-stone.jpg',
    badge: 'Heritage Stone Cottage',
    title: 'Slow Mornings on a Rustic Veranda.',
    subtitle: 'Sip warm morning tea beside traditional stone architecture overlooking quiet mountain farmlands.',
    position: 'object-center',
  },
  {
    image: '/farmforus/stay-hero-hill.jpg',
    badge: 'Countryside Homestay',
    title: 'Cozy Timber Cabins in Nature.',
    subtitle: 'Unwind in authentic hillside wooden farm stays built for calm weekends away from the city.',
    position: 'object-center',
  },
]

const produceHubSlides = [
  {
    image: '/farmforus/produce-hub-banner.jpg',
    badge: 'Produce Hub Network',
    title: 'Farm Produce Hubs Built for Growers.',
    subtitle: 'Freshly harvested vegetables, tomatoes, greens, and carrots delivered straight from local farms to your community.',
    position: 'object-center',
  },
  {
    image: '/farmforus/cold-storage-card.jpg',
    badge: 'Commercial Cold Storage',
    title: 'Keep Every Harvest Peak Fresh.',
    subtitle: 'Temperature-controlled commercial vegetable cold storage locking in nutrition from farm gate to your kitchen.',
  },
  {
    image: '/farmforus/produce-hub-hero.jpg',
    badge: 'Produce Hub Network',
    title: 'Farm Produce Hubs Built for Growers.',
    subtitle: 'Organized collection and supply hubs connecting local farms directly with homes and retail buyers.',
  },
  {
    image: '/farmforus/hub-hero-basket.webp',
    badge: 'Farm-Fresh Harvest',
    title: 'Direct Produce Baskets Daily.',
    subtitle: 'Heirloom tomatoes, crisp carrots, red onions, and ripe avocados sorted straight from partner farms.',
  },
  {
    image: '/farmforus/cold-storage-2.jpg',
    badge: '24/7 Temp Control',
    title: 'Clean, Regulated Cold Rooms.',
    subtitle: 'Sanitized crate storage with precision cooling to minimize spoilage and protect farmer earnings.',
  },
  {
    image: '/farmforus/cold-storage-3.jpg',
    badge: 'Orchard Freshness',
    title: 'Crisp Fruits, Zero Compromise.',
    subtitle: 'Fresh orchard apples and seasonal harvests carefully preserved inside ventilated wooden crates.',
  },
  {
    image: '/farmforus/hub-hero-carrots.jpg',
    badge: 'Root Vegetables',
    title: 'Freshly Pulled Soil-Grown Carrots.',
    subtitle: 'Crunchy sweet carrots washed, graded, and packed at local collection hubs for same-day delivery.',
  },
  {
    image: '/farmforus/hub-hero-potatoes.jpg',
    badge: 'Daily Staples',
    title: 'Farm-Sorted Potatoes & Staples.',
    subtitle: 'Hearty field potatoes stored in breathable woven crates to retain natural earth-fresh flavor.',
  },
  {
    image: '/farmforus/hub-hero-cardamom.jpg',
    badge: 'Estate Spices',
    title: 'Fragrant Green Cardamom Pods.',
    subtitle: 'Hand-picked hillside spices dried and packed carefully through our verified hub network.',
  },
  {
    image: '/farmforus/hub-hero-papaya.jpg',
    badge: 'Tropical Fruits',
    title: 'Naturally Ripened Fresh Papayas.',
    subtitle: 'Sun-kissed tropical fruits dispatched straight from growers to your doorstep.',
  },
]

const homeHeroSlides = [
  {
    image: '/farmforus/farm-visit.webp',
    badge: 'Agritourism & Stays',
    title: 'Visit Real Farms. Stay in Nature.',
    subtitle: 'Book guided farm tours, orchard walks, and peaceful overnight stays directly with verified local farm hosts.',
    position: 'object-center',
  },
  {
    image: '/farmforus/visit-hero-apples.jpg',
    badge: 'Orchard Walks',
    title: 'Explore Fresh Fruit Orchards.',
    subtitle: 'Walk through lush fruit groves, learn seasonal harvesting, and enjoy crisp produce straight from growers.',
    position: 'object-center',
  },
  {
    image: '/farmforus/stay-hero-villa.jpg',
    badge: 'Countryside Stays',
    title: 'Wake Up Surrounded by Green Hills.',
    subtitle: 'Relax in farmhouse rooms, stone cottages, eco camping tents, and peaceful rural retreats.',
    position: 'object-center',
  },
  {
    image: '/farmforus/produce-hub-hero.jpg',
    badge: 'Produce Hubs',
    title: 'Fresh Local Produce Hubs Near You.',
    subtitle: 'Connect directly with nearby farmers and climate-controlled collection hubs for daily harvests.',
    position: 'object-center',
  },
]

export function HomeHero({ onVisitFarms, onFarmStays }) {
  return (
    <SectionHeroCarousel
      slides={homeHeroSlides}
      ariaLabel="farmforus featured highlights"
      icon={Leaf}
      verifiedLabel="Verified Agritourism Platform"
      pills={[
        { icon: Sprout, label: 'Real Working Farms' },
        { icon: BedDouble, label: 'Peaceful Overnight Stays' },
        { icon: Building2, label: 'Local Produce Hubs' },
      ]}
      actions={[
        { label: 'Farm Visits', icon: Sprout, onClick: onVisitFarms, variant: 'primary' },
        { label: 'Farm Stays', icon: BedDouble, onClick: onFarmStays, variant: 'outline' },
      ]}
    />
  )
}

export function VisitFarmsHero({ compact = false }) {
  return (
    <SectionHeroCarousel
      slides={visitFarmSlides}
      ariaLabel="Farm visits showcase"
      compact={compact}
      icon={Trees}
      pills={[
        { icon: Sprout, label: 'Real Working Farms' },
        { icon: Leaf, label: 'Guided Orchard Tours' },
        { icon: ShieldCheck, label: 'Verified Hosts' },
      ]}
    />
  )
}

export function FarmStaysHero({ compact = false }) {
  return (
    <SectionHeroCarousel
      slides={farmStaySlides}
      ariaLabel="Farm stays showcase"
      compact={compact}
      icon={BedDouble}
      pills={[
        { icon: BedDouble, label: 'Farmhouse Villas' },
        { icon: Leaf, label: 'Peaceful Nature' },
        { icon: ShieldCheck, label: 'Verified Stays' },
      ]}
    />
  )
}

export function ProduceHubsHero({ compact = false }) {
  return (
    <SectionHeroCarousel
      slides={produceHubSlides}
      ariaLabel="Produce hubs and cold storage showcase"
      compact={compact}
      icon={Snowflake}
      pills={[
        { icon: ShieldCheck, label: 'Climate Controlled' },
        { icon: Leaf, label: 'Direct From Farms' },
        { icon: Building2, label: 'Local Hub Network' },
      ]}
    />
  )
}
