import React, { useEffect, useState } from 'react'
import { BedDouble, Building2, ChevronLeft, ChevronRight, Leaf, ShieldCheck, Snowflake, Sprout, Trees } from 'lucide-react'
import Image from './NextImage'

export function SectionHeroCarousel({ slides, ariaLabel, compact = false, icon: BadgeIcon = Sprout, pills = [] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || slides.length <= 1) return
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(id)
  }, [paused, slides.length])

  const slide = slides[index] || slides[0]
  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length)
  const next = () => setIndex((i) => (i + 1) % slides.length)

  return (
    <section
      aria-label={ariaLabel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`relative isolate overflow-hidden rounded-[26px] border border-[#D5E5CE] bg-[#0B3B1E] shadow-[0_12px_36px_#0b3b1e1c] ${
        compact ? 'mb-6 min-h-[260px] sm:min-h-[300px]' : 'mb-7 min-h-[340px] sm:min-h-[400px]'
      } flex items-center`}
    >
      <Image
        key={slide.image}
        src={slide.image}
        alt={slide.title}
        fill
        unoptimized
        loading="eager"
        sizes="(max-width: 1024px) 100vw, 1280px"
        className={`object-cover ${slide.position || 'object-center'} transition-opacity duration-500`}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#062a20]/[0.92] via-[#082b20]/[0.68] to-[#081f17]/15" />

      <div className={`relative z-10 max-w-[660px] px-6 py-8 sm:px-10 ${compact ? 'sm:py-9' : 'sm:py-12'}`}>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#b3eec3]/45 bg-[#123d2a]/90 px-3 py-1.5 text-[11px] font-extrabold tracking-[.13em] text-[#cef5d8] uppercase">
          <BadgeIcon size={13} /> {slide.badge}
        </div>
        <h2
          className={`mt-3 font-display font-bold leading-[1.03] tracking-[-.04em] text-white ${
            compact ? 'text-2xl sm:text-4xl' : 'text-[clamp(2rem,4.6vw,3.6rem)]'
          }`}
        >
          {slide.title}
        </h2>
        <p className="mt-3 max-w-[480px] text-sm leading-relaxed font-medium text-[#eefaf0] sm:text-base">
          {slide.subtitle}
        </p>

        {pills.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {pills.map(({ icon: PillIcon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-[2px]"
              >
                <PillIcon size={13} className="text-[#a9efae]" /> {label}
              </span>
            ))}
          </div>
        )}
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="absolute top-1/2 left-3 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/50 bg-white/85 text-[#0B3B1E] shadow-md transition hover:bg-white"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className="absolute top-1/2 right-3 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/50 bg-white/85 text-[#0B3B1E] shadow-md transition hover:bg-white"
          >
            <ChevronRight size={20} />
          </button>
          <div className="absolute right-5 bottom-4 z-20 flex items-center gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.image}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`View slide ${i + 1}: ${s.badge}`}
                aria-current={i === index ? 'true' : undefined}
                className={`h-2 rounded-full transition-all ${
                  i === index ? 'w-7 bg-[#a9efae]' : 'w-2 bg-white/55 hover:bg-white/85'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}

const visitFarmSlides = [
  {
    image: '/farmforus/visit-hero-farm.webp',
    badge: 'Visit Real Farms',
    title: 'Walk the Fields. Meet the Growers.',
    subtitle: 'Spend a refreshing day touring working farms, green crop trails, and family-friendly countryside spaces.',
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
    image: '/farmforus/cold-storage-1.jpg',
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

export function VisitFarmsHero({ compact = false }) {
  return (
    <SectionHeroCarousel
      slides={visitFarmSlides}
      ariaLabel="Visit farms showcase"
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
