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
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0 })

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

  const handleMouseDown = (e) => {
    const el = scrollerRef.current
    if (!el) return
    dragRef.current = { active: true, startX: e.pageX, startScroll: el.scrollLeft }
    setPaused(true)
  }

  const handleMouseMove = (e) => {
    const el = scrollerRef.current
    if (!dragRef.current.active || !el) return
    e.preventDefault()
    el.scrollLeft = dragRef.current.startScroll - (e.pageX - dragRef.current.startX)
  }

  const handleMouseUp = () => {
    dragRef.current.active = false
    setPaused(false)
  }

  const slide = slides[index] || slides[0]

  return (
    <section
      aria-label={ariaLabel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        dragRef.current.active = false
        setPaused(false)
      }}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      className={`${compact ? 'mb-6' : 'mb-7'} overflow-hidden rounded-[24px] sm:rounded-[28px] border border-line bg-white shadow-[0_8px_30px_#0b3b1e0d]`}
    >
      {/* Full-bleed photo carousel with bottom-left overlaid text */}
      <div
        className={`relative isolate w-full overflow-hidden bg-[#143829] ${
          compact ? 'h-[260px] sm:h-[330px] lg:h-[390px]' : 'h-[310px] sm:h-[390px] lg:h-[460px]'
        }`}
      >
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="flex h-full w-full cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((item, i) => (
            <div key={`${item.image}-${i}`} className="relative h-full w-full shrink-0 snap-center snap-always select-none overflow-hidden">
              {item.fit === 'contain' ? (
                <>
                  <Image
                    src={item.image}
                    alt=""
                    aria-hidden="true"
                    fill
                    unoptimized
                    draggable={false}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    sizes="(max-width: 1024px) 100vw, 1280px"
                    className="pointer-events-none select-none object-cover object-center blur-2xl scale-110 opacity-85"
                  />
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    unoptimized
                    draggable={false}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    sizes="(max-width: 1024px) 100vw, 1280px"
                    className="pointer-events-none relative z-[1] select-none object-contain object-center"
                  />
                </>
              ) : (
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  unoptimized
                  draggable={false}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  sizes="(max-width: 1024px) 100vw, 1280px"
                  className={`pointer-events-none select-none object-cover ${item.position || 'object-center'}`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Rich bottom-left gradient scrim for crisp text legibility */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#051f15]/90 via-[#051f15]/35 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-full sm:w-[75%] bg-gradient-to-r from-[#051f15]/70 via-[#051f15]/25 to-transparent" />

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

        {/* Bottom-left text overlay */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 p-4 sm:p-6 lg:p-8 sm:pr-32">
          <div className="max-w-2xl">
            <h2
              className={`font-display font-bold leading-[1.08] tracking-[-.035em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] ${
                compact ? 'text-xl sm:text-2xl lg:text-[30px]' : 'text-2xl sm:text-3xl lg:text-[38px]'
              }`}
            >
              {slide.title}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm lg:text-[15px] font-medium leading-relaxed text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] line-clamp-2 sm:line-clamp-none">
              {slide.subtitle}
            </p>

            {pills.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {pills.map(({ icon: PillIcon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/30 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-white backdrop-blur-sm"
                  >
                    <PillIcon size={13} className="shrink-0 text-[#a3efb0]" />
                    <span>{label}</span>
                  </span>
                ))}
              </div>
            )}

            {actions.length > 0 && (
              <div className="pointer-events-auto mt-4 flex flex-wrap gap-2.5">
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
                          ? 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#a3efb0] px-5 py-2 text-sm font-extrabold text-[#123625] transition hover:bg-white shadow-sm'
                          : 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/60 bg-black/30 px-5 py-2 text-sm font-extrabold text-white backdrop-blur-sm transition hover:bg-forest'
                      }
                    >
                      {ActionIcon && <ActionIcon size={16} />}
                      <span>{action.label}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bottom-right pagination dots */}
        {slides.length > 1 && (
          <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5 sm:bottom-6 sm:right-6" role="group" aria-label="Choose slide">
            {slides.map((s, i) => (
              <button
                key={`${s.image}-${i}`}
                type="button"
                onClick={() => {
                  setIndex(i)
                  const el = scrollerRef.current
                  if (el && el.clientWidth > 0) {
                    el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
                  }
                }}
                aria-label={`View slide ${i + 1}: ${s.badge}`}
                aria-current={i === index ? 'true' : undefined}
                className={`h-2 rounded-full transition-all duration-300 shadow-sm ${
                  i === index ? 'w-6 bg-[#a3efb0]' : 'w-2 bg-white/75 hover:bg-white'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

const visitFarmSlides = [
  {
    image: '/farmforus/visit-cycle-1.jpg',
    badge: 'Step 1 · Arrival & Welcome',
    title: 'Arrive at Real Working Farms.',
    subtitle: 'Bring your family to a warm welcome at the farm gate and step into a peaceful day close to nature.',
    position: 'object-[center_15%]',
  },
  {
    image: '/farmforus/visit-hero-farm.webp',
    badge: 'Step 2 · Meet the Farmer',
    title: 'Connect With Local Indian Growers.',
    subtitle: 'Meet the farmers who cultivate your food and learn their stories right in the sunlit green fields.',
    position: 'object-center',
  },
  {
    image: '/farmforus/visit-cycle-3.jpg',
    badge: 'Step 3 · Family Farm Walk',
    title: 'Explore Crops & Orchards Together.',
    subtitle: 'Walk sunlit trails with your loved ones through thriving vegetable beds and lush fruit orchards.',
    position: 'object-[center_18%]',
  },
  {
    image: '/farmforus/visit-cycle-4.jpg',
    badge: 'Step 4 · Hands-On Harvest',
    title: 'Pluck Fresh Produce & Help Out.',
    subtitle: 'Join real farm activities — harvesting ripe tomatoes and greens side-by-side with woven baskets.',
    position: 'object-[center_20%]',
  },
  {
    image: '/farmforus/visit-cycle-5.jpg',
    badge: 'Step 5 · Support the Hub',
    title: 'Carry Fresh Harvests to the Hub.',
    subtitle: 'Complete the cycle by supporting local farmers and bringing fresh crates directly to the Produce Hub.',
    position: 'object-[center_18%]',
  },
]

const farmStaySlides = [
  {
    image: '/farmforus/stay-guests-cabins.jpg',
    badge: 'Hosted Farm Stays',
    title: 'Weekend Escapes at Real Farms.',
    subtitle: 'Check into cozy wooden cabins and canvas glamping tents tucked beside sunlit orchards, hosted warmly by local farmers.',
    position: 'object-[center_40%]',
  },
  {
    image: '/farmforus/stay-cycle-bbq.jpg',
    badge: 'Sunset Grilling',
    title: 'Backyard Barbecue & Farm Flavors.',
    subtitle: 'Grill fresh corn, paneer, and garden vegetables at sunset while overlooking lush green fields.',
    position: 'object-[center_58%]',
  },
  {
    image: '/farmforus/stay-cycle-family.jpg',
    badge: 'Family Farm Stay',
    title: 'Happy Days on the Green Lawn.',
    subtitle: 'Multi-generational escapes where families relax over tea and kids play freely beside green hills.',
    position: 'object-[center_48%]',
  },
  {
    image: '/farmforus/home-hero-stay.jpg',
    badge: 'Sunrise Eco Cottage',
    title: 'Wake Up Closer to Nature.',
    subtitle: 'Start slow mornings on a wooden veranda overlooking misty orchards and terraced farmlands.',
    position: 'object-[center_55%]',
  },
  {
    image: '/farmforus/stay-guests-bonfire.jpg',
    badge: 'Eco Camp Bonfire',
    title: 'Starry Nights Around the Campfire.',
    subtitle: 'Unwind with fellow travelers in folding camp chairs beside glowing canvas tents and a warm farm bonfire.',
    position: 'object-[center_45%]',
  },
]

const produceHubSlides = [
  {
    image: '/farmforus/hub-live-dispatch.jpg',
    badge: 'Mini Warehouse & Dispatch',
    title: 'Fresh Produce Loaded Daily.',
    subtitle: 'Local farmers and hub teams load freshly graded crates directly into refrigerated containers for fast farm-to-city dispatch.',
    position: 'object-[center_38%]',
  },
  {
    image: '/farmforus/hub-live-coldstorage.jpg',
    badge: 'Cold Storage Facility',
    title: 'Peak Freshness Under Precision Cooling.',
    subtitle: 'Climate-controlled storage rooms where farmers and hub staff protect apples, tomatoes, carrots, and greens from spoilage.',
    position: 'object-[center_35%]',
  },
  {
    image: '/farmforus/home-hero-hub.jpg',
    badge: 'Local Produce Hub Store',
    title: 'Clean, Organized Produce Storage.',
    subtitle: 'Freshly sorted vegetables, greens, and seasonal staples kept neatly stocked by local hub teams for daily supply.',
    position: 'object-[center_30%]',
  },
  {
    image: '/farmforus/hub-live-direct.jpg',
    badge: 'Direct Farmer-to-Customer Hub',
    title: 'Buy Straight From Local Growers.',
    subtitle: 'Farmers sell freshly harvested vegetables and fruits directly to neighborhood families right at the produce hub.',
    position: 'object-[center_35%]',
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

const homeLiveSlides = [
  {
    image: '/farmforus/home-hero-visit.jpg',
    badge: 'Agritourism & Farm Visits',
    badgeIcon: Leaf,
    line1: 'Visit Real Farms.',
    line2: 'Stay in Nature.',
    subtitle: 'Book guided farm tours, orchard walks, and hands-on countryside experiences directly with verified local farmers.',
    primaryLabel: 'Visit Farms',
    primaryIcon: Sprout,
    primaryAction: 'visits',
    secondaryLabel: 'Farm Stays',
    secondaryIcon: BedDouble,
    secondaryAction: 'stays',
  },
  {
    image: '/farmforus/home-hero-stay.jpg',
    badge: 'Peaceful Farm Stays',
    badgeIcon: BedDouble,
    line1: 'Wake Up Closer.',
    line2: 'To Green Hills.',
    subtitle: 'Unwind in cozy farmhouse cottages, stone villas, eco tents, and hillside retreats with fresh morning tea and orchard views.',
    primaryLabel: 'Explore Stays',
    primaryIcon: BedDouble,
    primaryAction: 'stays',
    secondaryLabel: 'Visit Farms',
    secondaryIcon: Sprout,
    secondaryAction: 'visits',
  },
  {
    image: '/farmforus/home-hero-hub.jpg',
    badge: 'Local Produce Hub Stores',
    badgeIcon: Building2,
    line1: 'Fresh Harvests.',
    line2: 'Direct From Hubs.',
    subtitle: 'Discover clean neighborhood produce hubs stocked daily with vine tomatoes, crisp carrots, leafy greens, and farm fruits.',
    primaryLabel: 'Produce Hubs',
    primaryIcon: Building2,
    primaryAction: 'hubs',
    secondaryLabel: 'Visit Farms',
    secondaryIcon: Sprout,
    secondaryAction: 'visits',
  },
  {
    image: '/farmforus/home-hero-coldstorage.jpg',
    badge: 'Commercial Cold Storage',
    badgeIcon: Snowflake,
    line1: 'Precision Cooling.',
    line2: 'Zero Compromise.',
    subtitle: 'Climate-controlled storage rooms with ventilated crates locking in peak freshness from farm gate straight to your kitchen.',
    primaryLabel: 'Produce Hubs',
    primaryIcon: Snowflake,
    primaryAction: 'hubs',
    secondaryLabel: 'Farm Stays',
    secondaryIcon: BedDouble,
    secondaryAction: 'stays',
  },
]

export function HomeHero({ onVisitFarms, onFarmStays, onProduceHubs }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const scrollerRef = useRef(null)
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0 })

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => {
      setIndex((prevIdx) => {
        const nextIdx = (prevIdx + 1) % homeLiveSlides.length
        const el = scrollerRef.current
        if (el && el.clientWidth > 0) {
          el.scrollTo({ left: nextIdx * el.clientWidth, behavior: 'smooth' })
        }
        return nextIdx
      })
    }, 4500)
    return () => clearInterval(id)
  }, [paused])

  const handleScroll = () => {
    const el = scrollerRef.current
    if (!el || !el.clientWidth) return
    const nextIdx = Math.max(0, Math.min(homeLiveSlides.length - 1, Math.round(el.scrollLeft / el.clientWidth)))
    if (nextIdx !== index) setIndex(nextIdx)
  }

  const handleMouseDown = (e) => {
    const el = scrollerRef.current
    if (!el) return
    dragRef.current = { active: true, startX: e.pageX, startScroll: el.scrollLeft }
    setPaused(true)
  }

  const handleMouseMove = (e) => {
    const el = scrollerRef.current
    if (!dragRef.current.active || !el) return
    e.preventDefault()
    el.scrollLeft = dragRef.current.startScroll - (e.pageX - dragRef.current.startX)
  }

  const handleMouseUp = () => {
    dragRef.current.active = false
    setPaused(false)
  }

  const handleAction = (action) => {
    if (action === 'stays') onFarmStays?.()
    else if (action === 'hubs') {
      if (onProduceHubs) onProduceHubs()
      else onVisitFarms?.()
    } else {
      onVisitFarms?.()
    }
  }

  return (
    <section
      aria-labelledby="hero-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        dragRef.current.active = false
        setPaused(false)
      }}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      className="relative isolate overflow-hidden rounded-[24px] bg-[#143829] shadow-[0_8px_30px_#0b3b1e12]"
    >
      {/* Native horizontally scrollable track (swipe, trackpad, or drag) */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="flex w-full cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {homeLiveSlides.map((s, i) => {
          const BadgeIcon = s.badgeIcon
          const PrimaryIcon = s.primaryIcon
          const SecondaryIcon = s.secondaryIcon
          return (
            <div
              key={s.image}
              className="relative isolate flex min-h-[365px] w-full shrink-0 snap-center snap-always items-center overflow-hidden select-none sm:min-h-[380px]"
            >
              <Image
                src={s.image}
                alt={`${s.line1} ${s.line2}`}
                fill
                unoptimized
                draggable={false}
                loading={i === 0 ? 'eager' : 'lazy'}
                sizes="(max-width: 1024px) 100vw, 1280px"
                className="pointer-events-none select-none object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#062a20]/95 via-[#082b20]/[0.72] to-[#081f17]/15 sm:from-[#08281f]/[0.88] sm:via-[#08271c]/35 sm:to-transparent" />
              <div className="relative z-10 max-w-[650px] px-6 py-9 sm:px-12">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#b3eec3]/45 bg-[#123d2a]/90 px-3.5 py-1.5 text-xs font-extrabold tracking-[.13em] text-[#cef5d8] uppercase">
                  <BadgeIcon size={13} /> {s.badge}
                </div>
                {i === 0 ? (
                  <h1
                    id="hero-title"
                    className="mt-4 font-display text-[clamp(2.3rem,5.2vw,4.35rem)] leading-[1.0] font-bold tracking-[-.05em] text-white"
                  >
                    {s.line1}<br />
                    <span className="text-[#a9efae]">{s.line2}</span>
                  </h1>
                ) : (
                  <h2
                    className="mt-4 font-display text-[clamp(2.3rem,5.2vw,4.35rem)] leading-[1.0] font-bold tracking-[-.05em] text-white"
                  >
                    {s.line1}<br />
                    <span className="text-[#a9efae]">{s.line2}</span>
                  </h2>
                )}
                <p className="mt-3.5 max-w-[440px] text-sm leading-relaxed font-medium text-[#f2fbf3] sm:text-base">
                  {s.subtitle}
                </p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleAction(s.primaryAction)}
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#a9efae] px-5 py-2.5 text-sm font-extrabold text-[#123625] transition hover:bg-white"
                  >
                    <PrimaryIcon size={17} /> {s.primaryLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(s.secondaryAction)}
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/65 bg-[#102c21]/80 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-forest"
                  >
                    <SecondaryIcon size={17} /> {s.secondaryLabel}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {/* Bottom-center pagination dots */}
      {homeLiveSlides.length > 1 && (
        <div className="absolute bottom-3.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 sm:bottom-4" role="group" aria-label="Choose hero slide">
          {homeLiveSlides.map((s, i) => (
            <button
              key={s.image}
              type="button"
              onClick={() => {
                setIndex(i)
                const el = scrollerRef.current
                if (el && el.clientWidth > 0) {
                  el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
                }
              }}
              aria-label={`View slide ${i + 1}: ${s.badge}`}
              aria-current={i === index ? 'true' : undefined}
              className={`h-2 rounded-full transition-all duration-300 shadow-sm ${
                i === index ? 'w-6 bg-[#a9efae]' : 'w-2 bg-white/65 hover:bg-white'
              }`}
            />
          ))}
        </div>
      )}
    </section>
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
