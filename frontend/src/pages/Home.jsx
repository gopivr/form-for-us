import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowDown, Leaf, ShieldCheck, Truck, Tag, Percent, Sprout, Box, MapPin, Star, Quote, Flame, Sparkles, ShoppingBag, Eye, TrendingUp, ChevronLeft, ChevronRight, Store, UserCheck } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { useI18n } from '../context/I18nContext';
import { getProductSlug } from './ProductDetails';

export default function Home() {
   const navigate = useNavigate();
   const { userProfile } = useAuth();
   const { products = [] } = useProducts();
   const { t } = useI18n();
   const [selectedCategory, setSelectedCategory] = useState('all');
   const heroCarouselRef = useRef(null);
   const [activeHeroSlide, setActiveHeroSlide] = useState(0);
   const [isHeroPaused, setIsHeroPaused] = useState(false);

   const scrollToHeroSlide = (index) => {
      const container = heroCarouselRef.current;
      if (!container) return;
      const next = ((index % 2) + 2) % 2;
      container.scrollTo({ left: next * container.clientWidth, behavior: 'smooth' });
      setActiveHeroSlide(next);
   };

   const handleHeroCarouselScroll = () => {
      const container = heroCarouselRef.current;
      if (!container || !container.clientWidth) return;
      const nextIndex = Math.round(container.scrollLeft / container.clientWidth);
      if (nextIndex !== activeHeroSlide) {
         setActiveHeroSlide(Math.max(0, Math.min(1, nextIndex)));
      }
   };

   useEffect(() => {
      if (isHeroPaused) return;
      const timer = setInterval(() => {
         const container = heroCarouselRef.current;
         if (!container || !container.clientWidth) return;
         setActiveHeroSlide((prev) => {
            const next = (prev + 1) % 2;
            container.scrollTo({ left: next * container.clientWidth, behavior: 'smooth' });
            return next;
         });
      }, 5000);
      return () => clearInterval(timer);
   }, [isHeroPaused]);

   const fallbackBestSellers = [
      { id: 1, name: 'Fresh Red Tomatoes', price: 4.99, mrp: 6.99, unit: 'kg', category: 'Tomatoes', type: 'veggies', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&q=80', vendor: 'Green Valley Farm', rating: 4.9 },
      { id: 32, name: 'Fresh Strawberries', price: 5.00, mrp: 7.25, unit: 'box', category: 'Strawberries', type: 'fruits', image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500&q=80', vendor: 'Orchard Farms', rating: 4.9 },
      { id: 5, name: 'Sweet Potatoes', price: 3.20, mrp: 4.50, unit: 'kg', category: 'Potatoes', type: 'veggies', image: '/sweet_potatoes.png', vendor: 'Root Essentials', rating: 4.8 },
      { id: 10, name: 'Farm Fresh Milk', price: 3.20, mrp: 4.20, unit: 'L', category: 'Milk', type: 'dairy', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&q=80', vendor: 'Happy Cows Dairy', rating: 4.9 },
      { id: 16, name: 'Fuji Apples', price: 4.00, mrp: 5.80, unit: 'kg', category: 'Apples', type: 'fruits', image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6faa6?w=500&q=80', vendor: 'Orchard Farms', rating: 4.8 },
      { id: 12, name: 'Fresh Farm Butter', price: 4.50, mrp: 6.00, unit: '250g', category: 'Butter', type: 'dairy', image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=500&q=80', vendor: 'Meadow Farms', rating: 4.9 },
      { id: 18, name: 'Sweet Bananas', price: 1.99, mrp: 2.99, unit: 'bunch', category: 'Bananas', type: 'fruits', image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&q=80', vendor: 'Sunshine Produce', rating: 4.8 },
      { id: 20, name: 'Fresh Spinach', price: 2.00, mrp: 2.80, unit: 'bunch', category: 'Spinach', type: 'veggies', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80', vendor: 'Green Valley Farm', rating: 4.9 }
   ];

   // Top Offer Farm Markets Data
   const [selectedMarketFilter, setSelectedMarketFilter] = useState('all');
   const [publicShopsList, setPublicShopsList] = useState([]);
   const [farmsList, setFarmsList] = useState([]);
   const [farmsLoading, setFarmsLoading] = useState(true);

   useEffect(() => {
      let mounted = true;
      api.getFarms()
         .then((data) => {
            if (mounted && Array.isArray(data)) {
               setFarmsList(data);
            }
         })
         .catch(() => {
            if (mounted) setFarmsList([]);
         })
         .finally(() => {
            if (mounted) setFarmsLoading(false);
         });
      api.getPublicShops()
         .then((shops) => {
            if (mounted && Array.isArray(shops)) {
               setPublicShopsList(shops);
            }
         })
         .catch(() => {
            if (mounted) setPublicShopsList([]);
         });
      return () => { mounted = false; };
   }, []);

   const displayedFarms = farmsList.slice(0, 4);

   const fallbackOfferMarkets = [
      {
         id: 'green-valley-farm',
         name: 'Green Valley Farm Store',
         location: 'Epe, Lagos State',
         distance: '3.5 km away',
         rating: 4.9,
         discountText: '35% OFF SPECIAL',
         offerTagline: 'Get 35% OFF on all fresh heirloom tomato & veggie baskets today!',
         tags: ['Fresh Veggies', 'Fresh Dairy', 'Fast Delivery'],
         image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80'
      },
      {
         id: 'sunshine-produce',
         name: 'Sunshine Farm Market',
         location: 'Jos, Plateau State',
         distance: '14.2 km away',
         rating: 4.8,
         discountText: '30% OFF FRUITS',
         offerTagline: 'Flat 30% OFF on seasonal Ogbomoso mangoes & fresh strawberries.',
         tags: ['Farm Fruits', 'Juices & Jams', 'Farm Certified'],
         image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=600&q=80'
      },
      {
         id: 'root-essentials',
         name: 'Root Essentials Hub',
         location: 'Ibadan, Oyo State',
         distance: '8.5 km away',
         rating: 4.8,
         discountText: '25% OFF BULK',
         offerTagline: 'Buy 2kg Sweet Potatoes & Onions and get 25% extra discount.',
         tags: ['Root Veggies', 'Bulk Boxes', 'Farm Direct'],
         image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&q=80'
      },
      {
         id: 'orchard-farms-store',
         name: 'Jos Berry & Honey Store',
         location: 'Plateau Highlands, Jos',
         distance: '4.8 km away',
         rating: 4.9,
         discountText: '30% OFF HONEY',
         offerTagline: 'Special 30% discount on raw forest honey & fresh berry preserves.',
         tags: ['Wild Honey', 'Berry Preserves', 'Hill Harvest'],
         image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&q=80'
      }
   ];

   // Native IntersectionObserver to trigger scroll-reveal animations on scroll
   useEffect(() => {
      const observerCallback = (entries) => {
         entries.forEach(entry => {
            if (entry.isIntersecting) {
               entry.target.classList.add('reveal-visible');
            }
         });
      };

      const observerOptions = {
         threshold: 0.1,
         rootMargin: '0px 0px -50px 0px'
      };

      const observer = new IntersectionObserver(observerCallback, observerOptions);
      const elements = document.querySelectorAll('.reveal-on-scroll');
      elements.forEach(el => observer.observe(el));

      return () => observer.disconnect();
   }, [selectedCategory, products]);

   // Only products provided directly by farm owners (linked to their individual farm pages)
   const ownerFarmProducts = farmsList.flatMap((farm) => {
      const list = Array.isArray(farm?.farmProducts) ? farm.farmProducts : [];
      return list
         .filter((item) => item && (typeof item === 'string' || item.name))
         .map((item, idx) => {
            const obj = typeof item === 'string' ? { name: item } : item;
            return {
               id: `${farm.id}-${obj.id || idx}`,
               farmId: farm.id,
               farmName: farm.name || farm.farmName || 'Local Farm',
               name: obj.name || 'Farm Produce',
               category: obj.category || 'Farm Produce',
               unit: obj.unit || 'pack',
               image: obj.image || farm.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&q=80',
               vendor: farm.name || farm.farmName || farm.vendorName || 'Local Farm',
               rating: farm.rating || 4.8
            };
         });
   });

   const displayedBestSellers = ownerFarmProducts.filter(p => {
      if (selectedCategory === 'all') return true;
      const catLower = `${p.category || ''} ${p.name || ''}`.toLowerCase();
      if (selectedCategory === 'veggies') return catLower.includes('tomato') || catLower.includes('potato') || catLower.includes('spinach') || catLower.includes('onion') || catLower.includes('brinjal') || catLower.includes('carrot') || catLower.includes('broccoli') || catLower.includes('veg');
      if (selectedCategory === 'fruits') return catLower.includes('apple') || catLower.includes('banana') || catLower.includes('strawberry') || catLower.includes('orange') || catLower.includes('mango') || catLower.includes('fruit');
      if (selectedCategory === 'dairy') return catLower.includes('milk') || catLower.includes('butter') || catLower.includes('cheese') || catLower.includes('yogurt') || catLower.includes('paneer') || catLower.includes('honey') || catLower.includes('dairy');
      return true;
   }).slice(0, 8);
   const [homeContent, setHomeContent] = useState({
      // Hero
      heroHeadline: "Fresh fruits & Vegetables Directly From Farms",
      heroDescription: "Connect directly with local farmers. Freshly harvested vegetables, fruits, and pure dairy products delivered to your door in hours.",
      heroImage: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80",

      // Special Offers & Banners
      promo1Title: "Fresh Fruit Harvest Box",
      promo1Desc: "Get a handpicked assortment of fresh seasonal fruits including strawberries, apples, and oranges.",
      promo1Code: "FRUIT20",
      promo2Title: "Bulk Veggies Discount",
      promo2Desc: "Stock up your kitchen with potatoes, onions, tomatoes, and greens. Harvested fresh and shipped in bulk.",
      promo2Code: "BULK15",

      // Why Choose FarmForUs?
      whyTitle: "Why Choose FarmForUs?",
      whySubtitle: "We bridge the gap between farmers and consumers, ensuring you get the freshest produce while supporting local vendors.",
      why1Title: "Premium Fresh",
      why1Desc: "Sourced directly from local farmers ensuring maximum freshness, nutritional value, and unbelievable taste.",
      why2Title: "Fast Delivery",
      why2Desc: "Lightning fast delivery straight to your doorstep within hours of harvesting from the nearest farms.",
      why3Title: "Quality Assured",
      why3Desc: "Rigorous quality checks at every step to ensure you get only the finest and safest selection of produce.",

      // Farm-to-Table Process
      processTitle: "Our Farm-to-Table Process",
      processSubtitle: "We maintain a clean, temperature-controlled, and highly efficient network to ship fresh products from local soil directly to your shelf.",
      process1Title: "1. Fresh Harvest",
      process1Desc: "Farmers pick fresh produce only after you place your order to ensure peak flavor.",
      process2Title: "2. Eco Packaging",
      process2Desc: "Items are sorted and wrapped in plastic-free biodegradable packets to protect the planet.",
      process3Title: "3. Swift Transit",
      process3Desc: "Delivery partners collect your box immediately and run optimized routes using maps.",
      process4Title: "4. Doorstep Joy",
      process4Desc: "Get contact-free drop off in under 4 hours, and scan farm codes for origin tracing.",

      // What Our Customers Say
      testimonialsTitle: "What Our Customers Say",
      testimonialsSubtitle: "Read verified feedback from home cooks and families who enjoy fresh farm deliveries weekly.",
      test1Quote: "The strawberries are exceptionally sweet and fresh, nothing like the supermarket ones. Plus, knowing it supports local farmers directly makes every order feel great.",
      test1Name: "Sarah J.",
      test1Role: "Home Cook",
      test2Quote: "The bulk veggie box is a life saver for my meal prep. Everything stays crisp for over a week, and delivery is consistently quick. Highly recommended!",
      test2Name: "David K.",
      test2Role: "Fitness Enthusiast",
      test3Quote: "We booked a farm tour weekend slots via 'Visit Farms' link, and our kids absolutely loved picking fruits and seeing cows. A perfect weekend refreshment setup!",
      test3Name: "Emma L.",
      test3Role: "Parent",

      // About FarmForUs
      aboutHeadline: "About FarmForUs",
      aboutText1: "We are committed to providing the freshest, highest quality produce directly from our farms to your table. Our mission is to support local farmers while delivering exceptional products that nourish your family.",
      aboutText2: "Every product is carefully selected, harvested at peak ripeness, and delivered with care to ensure you receive only the best nature has to offer.",
      aboutImage: "https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?w=600&q=80"
   });

   useEffect(() => {
      // Home content defaults set in state
   }, []);

   // Only real hubs created by farm owners (no hardcoded mock stores)
   const displayedOfferMarkets = (Array.isArray(publicShopsList) ? publicShopsList : []).map((shop, idx) => ({
      id: shop.id || `hub-${idx}`,
      name: shop.shopName || shop.name || 'Local Farm Hub',
      location: shop.location || 'Local Community',
      image: shop.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80',
      rating: shop.rating || 4.8,
      ownerName: shop.vendorName || shop.ownerName || 'Farm Owner'
   })).slice(0, 4);

   return (
      <div className="flex flex-col min-h-screen">

         {/* Hero Section — Organic Green Wave Design with Micro-Animations */}
         {!homeContent.hiddenSections?.hero && (
            <section
               className="relative overflow-hidden bg-[#FAFBF7] lg:min-h-[calc(100vh-64px)] flex flex-col justify-center pt-4 pb-12 sm:pt-5 sm:pb-14 lg:py-8"
               style={{
                  backgroundImage: "url('/hero-bg.jpg')",
                  backgroundSize: 'cover',
                  backgroundPosition: 'center bottom',
                  backgroundRepeat: 'no-repeat'
               }}
               onMouseEnter={() => setIsHeroPaused(true)}
               onMouseLeave={() => setIsHeroPaused(false)}
               onTouchStart={() => setIsHeroPaused(true)}
               onTouchEnd={() => setIsHeroPaused(false)}
            >
               <div className="relative z-10">
                  {/* Subtle Arrow Controls */}
                  <button
                     type="button"
                     onClick={() => scrollToHeroSlide(activeHeroSlide - 1)}
                     aria-label="Previous slide"
                     className="hidden lg:flex absolute left-3 xl:left-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/95 border border-slate-200/80 shadow-sm items-center justify-center text-slate-600 hover:text-[#0B4F2A] hover:border-emerald-300 transition-colors cursor-pointer"
                  >
                     <ChevronLeft size={18} />
                  </button>
                  <button
                     type="button"
                     onClick={() => scrollToHeroSlide(activeHeroSlide + 1)}
                     aria-label="Next slide"
                     className="hidden lg:flex absolute right-3 xl:right-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/95 border border-slate-200/80 shadow-sm items-center justify-center text-slate-600 hover:text-[#0B4F2A] hover:border-emerald-300 transition-colors cursor-pointer"
                  >
                     <ChevronRight size={18} />
                  </button>

                  {/* Auto-scrolling Horizontal Snap Track */}
                  <div
                     ref={heroCarouselRef}
                     onScroll={handleHeroCarouselScroll}
                     className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                  >
                     {/* Slide 1: Direct From Farms (Adapted from design — NO ratings box) */}
                     <div className="w-full min-w-full flex-shrink-0 snap-start">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-14 xl:px-20 py-2">
                           <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                              {/* Left Copy Column */}
                              <div className="lg:col-span-6 space-y-5 text-left py-1">
                                 <h1 className="text-3xl sm:text-5xl lg:text-[46px] xl:text-[52px] font-black text-[#0F261D] leading-[1.08] tracking-tight font-headings">
                                    Fresh Fruits &<br />
                                    Vegetables{' '}
                                    <span className="text-[#147A3E]">Directly</span><br />
                                    From Farms
                                 </h1>
                                 <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-md font-body">
                                    {homeContent.heroDescription}
                                 </p>

                                 {/* Pill CTA Buttons */}
                                 <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
                                    {userProfile?.role !== 'vendor' && userProfile?.role !== 'delivery_person' && (
                                       <Link
                                          to="/visit-farms"
                                          className="inline-flex items-center justify-center gap-2.5 bg-[#0D4F2B] hover:bg-[#093D21] text-white px-7 py-3.5 rounded-full font-bold text-sm shadow-md shadow-emerald-950/15 transition-all hover:-translate-y-0.5"
                                       >
                                          <Leaf size={16} />
                                          <span>{t('home.heroExploreFarms', 'Explore Farms')}</span>
                                          <ArrowRight size={16} />
                                       </Link>
                                    )}
                                    {userProfile?.role !== 'vendor' && userProfile?.role !== 'delivery_person' && (
                                       <Link
                                          to="/auth?redirect=profile"
                                          className="inline-flex items-center justify-center gap-2.5 bg-white hover:bg-emerald-50 text-[#0F261D] border border-[#0D4F2B]/40 px-7 py-3.5 rounded-full font-bold text-sm transition-all hover:-translate-y-0.5"
                                       >
                                          <UserCheck size={16} className="text-[#0D4F2B]" />
                                          <span>{t('home.heroBecomeOwner', 'Become a Farm Owner')}</span>
                                       </Link>
                                    )}
                                 </div>
                              </div>

                              {/* Right Visual Column — Exact Framed Farm + Overlapping Harvest Crate + Animated Leaves (NO ratings box, NO background wave) */}
                              <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
                                 <div className="relative w-full max-w-[540px] py-3 sm:py-5">
                                    {/* Floating Animated Leaf — Top Left */}
                                    <svg
                                       className="pointer-events-none absolute -top-1 left-1 sm:-left-5 z-20 w-12 h-12 sm:w-16 sm:h-16 drop-shadow-md animate-leaf-float-a"
                                       viewBox="0 0 64 64"
                                       fill="none"
                                       aria-hidden="true"
                                    >
                                       <path d="M12 52 C14 26 30 10 54 10 C52 36 36 52 12 52 Z" fill="#2E8540" />
                                       <path d="M12 52 C24 38 38 24 52 12" stroke="#8BD17C" strokeWidth="2.5" strokeLinecap="round" />
                                    </svg>

                                    {/* Floating Animated Leaf — Bottom Left */}
                                    <svg
                                       className="pointer-events-none absolute bottom-10 -left-2 sm:-left-7 z-20 w-10 h-10 sm:w-14 sm:h-14 drop-shadow-md animate-leaf-float-b"
                                       viewBox="0 0 64 64"
                                       fill="none"
                                       aria-hidden="true"
                                    >
                                       <path d="M10 50 C14 24 32 10 54 14 C50 38 34 54 10 50 Z" fill="#469F3C" />
                                       <path d="M12 48 C26 36 38 24 50 16" stroke="#B6E59F" strokeWidth="2.2" strokeLinecap="round" />
                                    </svg>

                                    {/* Crisp Tilted Green Farm Landscape Frame */}
                                    <div className="relative overflow-hidden rounded-[34px] shadow-2xl shadow-emerald-950/20 border-4 border-white bg-[#0B4F2A] transform -skew-x-2">
                                       <img
                                          src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=85"
                                          alt="Sunlit green farmland and neat crop rows"
                                          className="w-full h-56 sm:h-72 lg:h-[300px] object-cover transform skew-x-2 scale-110 animate-hero-ken-burns"
                                          data-no-modal="true"
                                       />
                                    </div>

                                    {/* Floating Overlapping Fresh Produce Harvest Card */}
                                    <div className="absolute -bottom-3 right-1 sm:-bottom-4 sm:-right-2 z-20 w-44 sm:w-56 rounded-2xl overflow-hidden shadow-xl shadow-emerald-950/25 border-4 border-white bg-white animate-hero-float">
                                       <img
                                          src="https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?auto=format&fit=crop&w=600&q=85"
                                          alt="Freshly harvested vegetables, tomatoes, lettuce, and carrots"
                                          className="w-full h-28 sm:h-32 object-cover"
                                          data-no-modal="true"
                                       />
                                    </div>
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>

                     {/* Slide 2: Local Hubs & Fresh Harvests */}
                     <div className="w-full min-w-full flex-shrink-0 snap-start">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-14 xl:px-20 py-2">
                           <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                              <div className="lg:col-span-6 space-y-6 text-left">
                                 <span className="inline-flex items-center gap-1.5 text-[#147A3E] text-xs font-extrabold uppercase tracking-[0.14em]">
                                    <Store size={14} /> Neighborhood hubs
                                 </span>
                                 <h2 className="text-4xl sm:text-5xl lg:text-[54px] font-black text-[#0F261D] leading-[1.06] tracking-tight font-headings">
                                    Fresh hubs near you,{' '}
                                    <span className="text-[#147A3E]">grown with care.</span>
                                 </h2>
                                 <p className="text-slate-600 text-sm sm:text-base lg:text-[17px] leading-relaxed max-w-md font-body">
                                    Discover daily harvests and local farm centers set up directly by farm owners in your community.
                                 </p>
                                 <div className="flex flex-col sm:flex-row flex-wrap gap-3.5 pt-1">
                                    <Link to="/visit-farms" className="inline-flex items-center justify-center gap-2.5 bg-[#0D4F2B] hover:bg-[#093D21] text-white px-7 py-3.5 rounded-full font-bold text-sm shadow-md transition-all hover:-translate-y-0.5">
                                       <Sprout size={16} />
                                       <span>Explore Farms</span>
                                       <ArrowRight size={16} />
                                    </Link>
                                    <Link to="/farm-stays" className="inline-flex items-center justify-center gap-2.5 bg-white hover:bg-emerald-50 text-[#0F261D] border border-[#0D4F2B]/40 px-7 py-3.5 rounded-full font-bold text-sm transition-all hover:-translate-y-0.5">
                                       <span>Farms Stay</span>
                                    </Link>
                                 </div>
                              </div>
                              <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
                                 <div className="relative w-full max-w-[540px] py-4 sm:py-6">
                                    <svg
                                       className="pointer-events-none absolute -top-2 left-0 sm:-left-6 z-20 w-12 h-12 sm:w-16 sm:h-16 drop-shadow-md animate-leaf-float-a"
                                       viewBox="0 0 64 64"
                                       fill="none"
                                       aria-hidden="true"
                                    >
                                       <path d="M12 52 C14 26 30 10 54 10 C52 36 36 52 12 52 Z" fill="#2E8540" />
                                       <path d="M12 52 C24 38 38 24 52 12" stroke="#8BD17C" strokeWidth="2.5" strokeLinecap="round" />
                                    </svg>
                                    <div className="relative overflow-hidden rounded-[36px] shadow-2xl shadow-emerald-950/20 border-4 border-white/80 bg-[#0B4F2A] transform -skew-x-3">
                                       <img
                                          src={homeContent.heroImage}
                                          alt="Freshly stocked vegetable and produce market stalls"
                                          className="w-full h-56 sm:h-72 lg:h-[300px] object-cover transform skew-x-3 scale-110 animate-hero-ken-burns"
                                          data-no-modal="true"
                                       />
                                    </div>
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>

                  </div>

                  {/* Centered Slide Indicators */}
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-3 flex items-center justify-center gap-2">
                     {[0, 1].map((idx) => (
                        <button
                           key={idx}
                           type="button"
                           onClick={() => scrollToHeroSlide(idx)}
                           aria-label={`Go to slide ${idx + 1}`}
                           className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${activeHeroSlide === idx ? 'w-8 bg-[#0D4F2B]' : 'w-2 bg-slate-300 hover:bg-slate-400'}`}
                        />
                     ))}
                  </div>
               </div>
            </section>
         )}

         {/* Community Highlights (Seamless continuation of Hero — NO discount codes, exact forest/sage palette) */}
         {!homeContent.hiddenSections?.specialOffers && userProfile?.role !== 'vendor' && userProfile?.role !== 'delivery_person' && userProfile?.role !== 'delivery_boy' && (
            <section className="py-12 sm:py-16 bg-[#FAFBF7] relative">
               <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-left mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 reveal-on-scroll">
                     <div>
                        <span className="inline-flex items-center gap-1.5 text-[#147A3E] text-xs font-extrabold uppercase tracking-[0.14em] mb-1.5">
                           <Leaf size={13} /> Community Services
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-black text-[#0F261D] tracking-tight font-headings">
                           Experience Countryside Living
                        </h2>
                        <p className="text-slate-600 text-xs sm:text-sm mt-1 font-body">
                           Connect directly with local farm owners for guided visits, hands-on farming, and peaceful stays.
                        </p>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     {/* Card 1: Deep Forest Green */}
                     <div className="relative rounded-3xl reveal-on-scroll reveal-left overflow-hidden bg-gradient-to-br from-[#0D4F2B] to-[#0B3D22] text-white p-7 sm:p-9 text-left shadow-lg shadow-emerald-950/10 group hover:shadow-xl transition-all duration-300 border border-[#0D4F2B]">
                        <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-[#2E8540]/30 rounded-full blur-2xl group-hover:scale-110 transition-transform pointer-events-none" />
                        <div className="relative z-10 space-y-4">
                           <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-[#D5E5CE]">
                              <Sprout size={12} /> Guided Tours
                           </span>
                           <h3 className="text-2xl font-black font-headings leading-tight text-white">Visit Local Farms</h3>
                           <p className="text-[#D5E5CE] text-xs sm:text-sm max-w-sm font-medium font-body leading-relaxed">
                              Walk through sunlit crop fields, meet farm owners, check active crops, and explore agricultural equipment in person.
                           </p>
                           <div className="pt-2">
                              <Link to="/visit-farms" className="inline-flex items-center gap-2 bg-white text-[#0F261D] hover:bg-[#E4EFE0] px-6 py-2.5 rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 font-headings">
                                 <span>Explore Farms</span>
                                 <ArrowRight size={13} />
                              </Link>
                           </div>
                        </div>
                     </div>

                     {/* Card 2: Soft Sage Green */}
                     <div className="relative rounded-3xl reveal-on-scroll reveal-right overflow-hidden bg-gradient-to-br from-[#E4EFE0] to-[#D5E5CE] text-[#0F261D] p-7 sm:p-9 text-left shadow-sm group hover:shadow-md transition-all duration-300 border border-[#C6DABF]">
                        <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-white/40 rounded-full blur-2xl group-hover:scale-110 transition-transform pointer-events-none" />
                        <div className="relative z-10 space-y-4">
                           <span className="inline-flex items-center gap-1.5 bg-[#0D4F2B]/10 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-[#0D4F2B]">
                              <Leaf size={12} /> Peaceful Retreats
                           </span>
                           <h3 className="text-2xl font-black font-headings leading-tight text-[#0F261D]">Farms Stay &amp; Local Food</h3>
                           <p className="text-[#0F261D]/75 text-xs sm:text-sm max-w-sm font-medium font-body leading-relaxed">
                              Relax overnight in rustic cottages, huts, or eco-tents with farm-fresh local meals scheduled throughout the day.
                           </p>
                           <div className="pt-2">
                              <Link to="/farm-stays" className="inline-flex items-center gap-2 bg-[#0D4F2B] hover:bg-[#093D21] text-white px-6 py-2.5 rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 font-headings">
                                 <span>Explore Farms Stay</span>
                                 <ArrowRight size={13} />
                              </Link>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </section>
         )}

         {/* ── Featured Farms & Agritourism Section (Recreated from reference) ── */}
         {!homeContent.hiddenSections?.farms && userProfile?.role !== 'vendor' && userProfile?.role !== 'delivery_person' && userProfile?.role !== 'delivery_boy' && userProfile?.role !== 'admin' && (
            <section className="relative overflow-hidden py-16 sm:py-20 bg-[#FAFBF7]">
               {/* Soft Translucent Sage Corner Shapes */}
               <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#E3F0DE]/65" aria-hidden="true" />
               <div className="pointer-events-none absolute -top-20 -right-20 w-96 h-96 rounded-full bg-[#D9ECD3]/75" aria-hidden="true" />
               <div className="pointer-events-none absolute top-1/2 -left-20 w-64 h-64 rounded-full bg-[#EAF4E6]/80" aria-hidden="true" />
               <div className="pointer-events-none absolute -bottom-24 right-10 w-80 h-80 rounded-full bg-[#E3F0DE]/60" aria-hidden="true" />

               {/* Floating Animated Leaves */}
               <svg
                  className="pointer-events-none hidden sm:block absolute top-28 left-8 lg:left-16 z-10 w-12 h-12 drop-shadow-md animate-leaf-float-a"
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden="true"
               >
                  <path d="M12 52 C14 26 30 10 54 10 C52 36 36 52 12 52 Z" fill="#2E8540" />
                  <path d="M12 52 C24 38 38 24 52 12" stroke="#8BD17C" strokeWidth="2.5" strokeLinecap="round" />
               </svg>
               <svg
                  className="pointer-events-none hidden sm:block absolute top-24 right-8 lg:right-16 z-10 w-12 h-12 drop-shadow-md animate-leaf-float-b"
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden="true"
               >
                  <path d="M10 50 C14 24 32 10 54 14 C50 38 34 54 10 50 Z" fill="#469F3C" />
                  <path d="M12 48 C26 36 38 24 50 16" stroke="#B6E59F" strokeWidth="2.2" strokeLinecap="round" />
               </svg>
               <svg
                  className="pointer-events-none hidden sm:block absolute bottom-12 right-4 lg:right-10 z-10 w-11 h-11 drop-shadow-md animate-leaf-float-a"
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden="true"
               >
                  <path d="M10 50 C14 24 32 10 54 14 C50 38 34 54 10 50 Z" fill="#2E8540" />
                  <path d="M12 48 C26 36 38 24 50 16" stroke="#8BD17C" strokeWidth="2.2" strokeLinecap="round" />
               </svg>

               <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
                  {/* Centered Header */}
                  <div className="text-center max-w-3xl mx-auto space-y-3.5">
                     <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#0B4F2A] tracking-tight font-headings leading-tight">
                        {t('home.visitFarmsTitle', 'Featured Farms & Agritourism')}
                     </h2>
                     <p className="text-sm sm:text-base text-slate-600 font-medium font-body">
                        {t('home.visitFarmsSubtitle', 'Meet the growers behind your food. Explore open farms for day tours, fresh harvests, and family visits.')}
                     </p>
                     <div className="pt-1">
                        <Link
                           to="/visit-farms"
                           className="inline-flex items-center gap-2.5 bg-[#0D4F2B] hover:bg-[#093D21] text-white px-7 py-3 rounded-full text-sm font-bold shadow-md shadow-emerald-950/15 transition-all hover:-translate-y-0.5 font-headings"
                        >
                           <span>{t('home.exploreAllFarms', 'Explore All Farms')}</span>
                           <ArrowRight size={15} />
                        </Link>
                     </div>
                  </div>

                  {/* 3-Column Farms Cards Grid */}
                  {farmsLoading ? (
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                        {[0, 1, 2].map((n) => (
                           <div key={n} className="bg-white rounded-[24px] border border-[#E4EFE0] h-96 animate-pulse shadow-sm" />
                        ))}
                     </div>
                  ) : displayedFarms.length === 0 ? (
                     <div className="bg-white border border-[#D5E5CE] rounded-[24px] p-10 text-center space-y-3 shadow-sm">
                        <div className="w-12 h-12 rounded-2xl bg-[#E4EFE0] text-[#0D4F2B] flex items-center justify-center mx-auto">
                           <Sprout size={22} />
                        </div>
                        <h3 className="text-base font-bold text-[#0F261D] font-headings">No published farms yet</h3>
                        <p className="text-xs text-slate-500 max-w-md mx-auto font-body">
                           Once local farm owners publish their farms, they will appear here for you to explore and book visits.
                        </p>
                        <Link
                           to="/visit-farms"
                           className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D4F2B] hover:underline pt-1"
                        >
                           <span>Go to Visit Farms</span>
                           <ArrowRight size={13} />
                        </Link>
                     </div>
                  ) : (
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-7 text-left">
                        {displayedFarms.slice(0, 3).map((farm) => {
                           const farmTitle = farm.name || farm.farmName || 'Local Farm';
                           const entryPrice = Number(farm.costPerPerson ?? farm.pricePerPerson ?? 0);
                           const isFree = farm.costType === 'free' || entryPrice <= 0;

                           return (
                              <div
                                 key={farm.id}
                                 onClick={() => navigate(`/farm/${farm.id}`)}
                                 className="bg-white rounded-[24px] border border-[#E4EFE0] shadow-lg shadow-emerald-950/[0.06] hover:shadow-xl hover:shadow-emerald-950/[0.1] hover:-translate-y-1.5 transition-all duration-300 overflow-hidden flex flex-col group cursor-pointer"
                              >
                                 {/* Clean Top Farm Image */}
                                 <div className="relative h-52 overflow-hidden bg-[#E4EFE0]">
                                    <img
                                       src={farm.image || 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=900&q=85'}
                                       alt={farmTitle}
                                       className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />

                                    {/* Top-Left Status Pill */}
                                    <div className={`absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold shadow-sm ${
                                       isFree
                                          ? 'bg-[#E3F3DF] text-[#0D4F2B]'
                                          : 'bg-[#1E6B3A] text-white'
                                    }`}>
                                       <Leaf size={12} />
                                       <span>{isFree ? 'Open for Visits' : 'Paid Entry'}</span>
                                    </div>

                                    {/* Top-Right Rating Pill */}
                                    <div className="absolute top-3.5 right-3.5 bg-white text-[#0F261D] px-2.5 py-1 rounded-full text-xs font-extrabold shadow-sm flex items-center gap-1">
                                       <Star size={12} className="fill-[#147A3E] text-[#147A3E]" />
                                       <span>{Number(farm.rating || 4.8).toFixed(1)}</span>
                                    </div>
                                 </div>

                                 {/* Clean White Card Body */}
                                 <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                                    <div className="space-y-2">
                                       <h3 className="text-lg font-black text-[#0F261D] font-headings leading-snug line-clamp-1 group-hover:text-[#147A3E] transition-colors">
                                          {farmTitle}
                                       </h3>

                                       <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 font-semibold">
                                          <span className="inline-flex items-center gap-1 truncate max-w-[55%]">
                                             <MapPin size={13} className="text-[#0D4F2B] shrink-0" />
                                             <span className="truncate">{farm.location || 'Local Farm'}</span>
                                          </span>
                                          <span className="text-slate-300">|</span>
                                          <span className="inline-flex items-center gap-1 text-[#0D4F2B] shrink-0">
                                             {isFree ? <Sprout size={13} /> : <Tag size={13} />}
                                             <span>{isFree ? 'Free Entry' : `₦${entryPrice.toLocaleString()} Entry`}</span>
                                          </span>
                                       </div>

                                       <p className="text-xs text-slate-500 font-medium line-clamp-1 font-body">
                                          {farm.description || 'Explore open farms and enjoy fresh local produce.'}
                                       </p>

                                       {(farm.acres || farm.currentCrop) && (
                                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[#0D4F2B] bg-[#EEF4EB] border border-[#D5E5CE] rounded-lg px-2.5 py-1">
                                             {farm.acres && <span>🌾 {farm.acres}</span>}
                                             {farm.currentCrop && (
                                                <span>
                                                   🌱 {farm.currentCrop}
                                                   {farm.currentCropDate ? ` (${farm.currentCropDate})` : ''}
                                                </span>
                                             )}
                                          </div>
                                       )}
                                    </div>

                                    {/* Bottom Row: View Details -> + Circular Chevron */}
                                    <div className="pt-2 flex items-center justify-between">
                                       <button
                                          type="button"
                                          onClick={(e) => {
                                             e.stopPropagation();
                                             navigate(`/farm/${farm.id}`);
                                          }}
                                          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0D4F2B] hover:text-[#147A3E] transition-colors cursor-pointer"
                                       >
                                          <span>View Details</span>
                                          <ArrowRight size={13} />
                                       </button>
                                       <button
                                          type="button"
                                          onClick={(e) => {
                                             e.stopPropagation();
                                             navigate(`/farm/${farm.id}`);
                                          }}
                                          aria-label={`Open ${farmTitle}`}
                                          className="w-8 h-8 rounded-full bg-[#DCF0D7] hover:bg-[#0D4F2B] text-[#0D4F2B] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                                       >
                                          <ChevronRight size={16} />
                                       </button>
                                    </div>
                                 </div>
                              </div>
                           );
                        })}
                     </div>
                  )}
               </div>
            </section>
         )}

         {/* ── Best Selling Farm Produce Section (Recreated from dark forest-green reference) ── */}
         {!homeContent.hiddenSections?.bestSelling && userProfile?.role !== 'vendor' && userProfile?.role !== 'delivery_person' && userProfile?.role !== 'delivery_boy' && userProfile?.role !== 'admin' && (
            <section className="py-16 sm:py-20 relative overflow-hidden bg-[#0B3B1E]">
               <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                  {/* Header Row */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10 text-left">
                     <div className="space-y-2 max-w-xl">
                        <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black font-headings text-white tracking-tight leading-tight">
                           {t('home.farmProduceTitle', 'Best Selling Farm Produce')}
                        </h2>
                        <p className="text-[#C8DEC9] text-sm font-body leading-relaxed">
                           {t('home.farmProduceSubtitle', "Directly shared by local farm owners. Click any item to get that farm's fresh produce.")}
                        </p>
                     </div>

                     <Link
                        to="/visit-farms"
                        className="inline-flex items-center gap-2 border border-white/60 hover:bg-white/10 text-white px-6 py-2.5 rounded-full font-bold text-xs transition-all font-headings shrink-0"
                     >
                        <span>Explore Products</span>
                        <ArrowRight size={14} />
                     </Link>
                  </div>

                  {/* Farm Owner Products Grid */}
                  {displayedBestSellers.length === 0 ? (
                     <div className="bg-[#1B6030]/60 border border-white/15 rounded-[24px] p-10 text-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-white/10 text-[#C8ECC5] flex items-center justify-center mx-auto">
                           <Sprout size={22} />
                        </div>
                        <h3 className="text-base font-bold text-white font-headings">
                           {t('home.emptyFarmProductsTitle', 'No farm produce published yet')}
                        </h3>
                        <p className="text-xs text-[#C8DEC9] max-w-md mx-auto font-body">
                           {t('home.emptyFarmProductsDesc', 'When farm owners add products to their farms, they will appear here and link directly to their farm page.')}
                        </p>
                     </div>
                  ) : (
                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
                        {displayedBestSellers.slice(0, 4).map((product, idx) => {
                           const badges = ['Fresh & Local', 'Popular', 'Organic', 'Farm Fresh'];
                           const badgeText = badges[idx % badges.length];
                           return (
                              <div
                                 key={product.id}
                                 onClick={() => navigate(`/farm/${product.farmId}`)}
                                 className="group bg-[#1B6030] rounded-[24px] p-4 border border-white/10 shadow-xl shadow-black/20 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between cursor-pointer"
                              >
                                 {/* Top Pills Row */}
                                 <div className="flex items-center justify-between gap-2 mb-3">
                                    <span className="inline-flex items-center gap-1 bg-[#C8ECC5] text-[#0D4F2B] text-[10px] font-extrabold px-2.5 py-1 rounded-full">
                                       <Leaf size={11} /> {badgeText}
                                    </span>
                                    <span className="inline-flex items-center gap-1 bg-[#0B3B1E] text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full">
                                       <Star size={10} className="fill-white text-white" /> {Number(product.rating || 4.8).toFixed(1)}
                                    </span>
                                 </div>

                                 {/* Product Image */}
                                 <div className="relative h-40 w-full rounded-2xl overflow-hidden bg-[#154E26] mb-4">
                                    <img
                                       src={product.image}
                                       alt={product.name}
                                       className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                 </div>

                                 {/* Name & Category */}
                                 <div className="space-y-2 mb-4">
                                    <h3 className="font-extrabold text-white text-lg font-headings line-clamp-1">
                                       {product.name}
                                    </h3>
                                    <span className="inline-flex items-center gap-1.5 bg-white/15 text-[#E4F4E5] text-[11px] font-semibold px-2.5 py-1 rounded-full">
                                       <Leaf size={11} /> {product.category || 'Farm Produce'}
                                    </span>
                                 </div>

                                 {/* Centered Visit Farm Button */}
                                 <button
                                    type="button"
                                    onClick={(e) => {
                                       e.stopPropagation();
                                       navigate(`/farm/${product.farmId}`);
                                    }}
                                    className="w-full bg-[#0A3A1C] hover:bg-[#072B14] border border-white/30 text-white py-2.5 rounded-full text-xs font-extrabold transition-colors cursor-pointer"
                                 >
                                    Visit Farm
                                 </button>
                              </div>
                           );
                        })}
                     </div>
                  )}

               </div>
            </section>
         )}

         {/* ── Farm Owner Hubs Section ── */}
         {!homeContent.hiddenSections?.topOfferMarkets && userProfile?.role !== 'vendor' && userProfile?.role !== 'delivery_person' && userProfile?.role !== 'delivery_boy' && userProfile?.role !== 'admin' && (
            <section className="py-14 sm:py-20 bg-[#EEF4EB] relative border-y border-[#D5E5CE]">
               <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

                  {/* Header Container */}
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 text-left">
                     <div className="space-y-2">
                        <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-800 px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border border-emerald-500/20 font-headings">
                           <Store size={13} className="text-emerald-600" /> {t('home.hubsBadge', 'Community Hubs')}
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight font-headings">
                           {t('home.hubsTitle', 'Local Hubs & Farm Centers')}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-2xl font-body">
                           {t('home.hubsSubtitle', 'Verified local hubs created directly by farm owners to connect communities with fresh harvests.')}
                        </p>
                     </div>

                     <Link
                        to="/visit-farms"
                        className="inline-flex items-center gap-2 bg-white hover:bg-emerald-600 text-slate-800 hover:text-white px-5 py-3 rounded-2xl border border-slate-200 text-xs font-black shadow-xs hover:shadow-md transition-all duration-300 font-headings shrink-0 cursor-pointer self-start md:self-auto"
                     >
                        <span>{t('home.exploreAllFarms', 'Explore All Farms')}</span>
                        <ArrowRight size={14} />
                     </Link>
                  </div>

                  {/* Hubs Cards Grid (strictly from farm owners) */}
                  {displayedOfferMarkets.length === 0 ? (
                     <div className="bg-white border border-slate-200/70 rounded-3xl p-10 text-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                           <Store size={22} />
                        </div>
                        <h3 className="text-base font-bold text-slate-900 font-headings">
                           {t('home.emptyHubsTitle', 'No hubs published yet')}
                        </h3>
                        <p className="text-xs text-slate-500 max-w-md mx-auto font-body">
                           {t('home.emptyHubsDesc', 'Once farm owners set up their hubs in the dashboard, they will appear here.')}
                        </p>
                     </div>
                  ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
                     {displayedOfferMarkets.map((market) => (
                        <div
                           key={market.id}
                           className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-emerald-950/[0.05] hover:-translate-y-1.5 transition-all duration-300 overflow-hidden flex flex-col group"
                        >
                           {/* Cover Image & Badges */}
                           <div className="relative h-44 overflow-hidden bg-slate-900">
                              <img
                                 src={market.image}
                                 alt={market.name}
                                 className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                              <div className="absolute top-3 left-3 bg-emerald-600 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-xl shadow-md font-mono flex items-center gap-1">
                                 <Store size={11} /> Farm Hub
                              </div>

                              <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-amber-300 text-[10px] font-black uppercase px-2.5 py-1 rounded-xl shadow-sm font-mono flex items-center gap-1">
                                 <Star size={11} className="fill-amber-300" /> {Number(market.rating || 4.8).toFixed(1)}
                              </div>

                              <div className="absolute bottom-3 left-3 right-3 text-white">
                                 <h3 className="font-black text-base font-headings leading-tight drop-shadow-sm text-white line-clamp-1">
                                    {market.name}
                                 </h3>
                                 <p className="flex items-center gap-1 text-[11px] text-slate-200 font-medium mt-1 truncate">
                                    <MapPin size={11} className="text-emerald-400 shrink-0" /> {market.location}
                                 </p>
                              </div>
                           </div>

                           <div className="p-4 flex items-center justify-between border-t border-slate-100 mt-auto">
                              <span className="text-[11px] font-extrabold text-slate-500 truncate">{market.ownerName}</span>
                              <button
                                 type="button"
                                 onClick={() => navigate('/visit-farms')}
                                 className="bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-300 flex items-center gap-1 font-headings active:scale-95 shadow-xs cursor-pointer"
                              >
                                 <span>{t('home.visitHubBtn', 'View Hub')}</span>
                                 <ArrowRight size={12} />
                              </button>
                           </div>
                        </div>
                     ))}
                  </div>
                  )}

               </div>
            </section>
         )}

         {/* About FarmForUs Section */}
         {!homeContent.hiddenSections?.about && (
            <section className="py-16 sm:py-20 relative bg-[#FAFBF7]">
               <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center text-left">

                     {/* Text Column on Left */}
                     <div className="lg:col-span-7 space-y-6 reveal-on-scroll reveal-left">
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight font-headings flex items-center gap-2">
                           {homeContent.aboutHeadline || 'About FarmForUs'} <span className="w-2.5 h-2.5 rounded-full bg-brand inline-block"></span>
                        </h2>

                        <div className="space-y-4 text-gray-500 text-sm sm:text-base leading-relaxed font-body">
                           <p>
                              {homeContent.aboutText1 || 'We are committed to providing the freshest, highest quality produce directly from our farms to your table. Our mission is to support local farmers while delivering exceptional products that nourish your family.'}
                           </p>
                           <p>
                              {homeContent.aboutText2 || 'Every product is carefully selected, harvested at peak ripeness, and delivered with care to ensure you receive only the best nature has to offer.'}
                           </p>
                        </div>

                        <div className="pt-2">
                           <Link
                              to="/marketplace"
                              className="bg-brand hover:bg-brand-dark text-white px-7 py-3.5 rounded-full font-bold text-sm tracking-wide shadow-md shadow-brand/20 transition-all hover:-translate-y-0.5 active:translate-y-0 inline-flex items-center gap-2 font-headings"
                           >
                              Shop Now <ArrowRight size={16} />
                           </Link>
                        </div>
                     </div>

                     {/* Image Column on Right */}
                     <div className="lg:col-span-5 relative flex justify-center reveal-on-scroll reveal-right">
                        <div className="w-full h-72 sm:h-80 lg:h-96 rounded-[2rem] overflow-hidden shadow-xl border-4 border-white bg-white">
                           <img
                              src="https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=800&q=80"
                              alt="About FarmForUs Farms"
                              className="w-full h-full object-cover"
                           />
                        </div>
                     </div>

                  </div>
               </div>
            </section>
         )}

         {/* Why Choose FarmForUs? */}
         {!homeContent.hiddenSections?.whyChoose && (
            <section className="py-20 relative bg-[#EEF4EB] border-y border-[#D5E5CE]">
               <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center mb-16">
                     <h2 className="text-3xl font-extrabold text-gray-900 mb-4 tracking-tight reveal-on-scroll">{homeContent.whyTitle || "Why Choose FarmForUs?"}</h2>
                     <p className="text-gray-500 max-w-xl mx-auto text-sm">{homeContent.whySubtitle || "We bridge the gap between farmers and consumers, ensuring you get the freshest produce while supporting local vendors."}</p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-8 reveal-on-scroll">
                     <div className="p-8 rounded-3xl bg-white/60 backdrop-blur-sm border border-white shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group text-left">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand to-brand-dark shadow-md text-white flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                           <Leaf size={24} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">{homeContent.why1Title || "Premium Fresh"}</h3>
                        <p className="text-gray-500 text-sm leading-relaxed">{homeContent.why1Desc || "Sourced directly from local farmers ensuring maximum freshness, nutritional value, and unbelievable taste."}</p>
                     </div>
                     <div className="p-8 rounded-3xl bg-white/60 backdrop-blur-sm border border-white shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group text-left">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand to-brand-dark shadow-md text-white flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                           <Truck size={24} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">{homeContent.why2Title || "Fast Delivery"}</h3>
                        <p className="text-gray-500 text-sm leading-relaxed">{homeContent.why2Desc || "Lightning fast delivery straight to your doorstep within hours of harvesting from the nearest farms."}</p>
                     </div>
                     <div className="p-8 rounded-3xl bg-white/60 backdrop-blur-sm border border-white shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group text-left">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand to-brand-dark shadow-md text-white flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                           <ShieldCheck size={24} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">{homeContent.why3Title || "Quality Assured"}</h3>
                        <p className="text-gray-500 text-sm leading-relaxed">{homeContent.why3Desc || "Rigorous quality checks at every step to ensure you get only the finest and safest selection of produce."}</p>
                     </div>
                  </div>
               </div>
            </section>
         )}

         {/* What Our Customers Say */}
         {!homeContent.hiddenSections?.testimonials && (
            <section className="py-20 relative overflow-hidden bg-[#FAFBF7]">
               <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 reveal-on-scroll">
                  <div className="text-center">
                     <h2 className="text-3xl font-extrabold text-gray-900 mb-4 tracking-tight">{homeContent.testimonialsTitle || "What Our Customers Say"}</h2>
                     <p className="text-gray-500 max-w-xl mx-auto text-sm">{homeContent.testimonialsSubtitle || "Read verified feedback from home cooks, families, and chef partners who enjoy fresh farm deliveries weekly."}</p>
                  </div>
               </div>

               {/* Scrolling Marquee Container */}
               <div className="relative w-full overflow-hidden py-4 group">
                  {/* Subtle gradient side masks for smooth edge fade */}
                  <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-r from-[#f5f9f4] to-transparent z-20 pointer-events-none"></div>
                  <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-l from-[#f5f9f4] to-transparent z-20 pointer-events-none"></div>

                  <div className="animate-scroll-marquee flex gap-6 px-4 reveal-on-scroll">
                     {[
                        {
                           name: homeContent.test1Name || "Sarah Jenkins",
                           role: homeContent.test1Role || "Home Chef & Foodie",
                           quote: homeContent.test1Quote || "The strawberries and fresh spinach are exceptionally sweet and fresh! Plus, knowing it supports local farmers directly makes every order feel great.",
                           image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80",
                           rating: 5
                        },
                        {
                           name: homeContent.test2Name || "David K. Sharma",
                           role: homeContent.test2Role || "Fitness Enthusiast",
                           quote: homeContent.test2Quote || "The bulk veggie box is a life saver for my meal prep. Everything stays crisp for over a week, and delivery is consistently quick. Highly recommended!",
                           image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80",
                           rating: 5
                        },
                        {
                           name: homeContent.test3Name || "Emma L. Davis",
                           role: homeContent.test3Role || "Parent & Nutritionist",
                           quote: homeContent.test3Quote || "We booked a farm tour weekend slot via 'Visit Farms', and our kids absolutely loved picking fresh apples and seeing the cows. A perfect family weekend setup!",
                           image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80",
                           rating: 5
                        },
                        {
                           name: homeContent.test4Name || "Rajesh V. Patel",
                           role: homeContent.test4Role || "Local Restaurant Owner",
                           quote: homeContent.test4Quote || "Ordering farm-fresh vegetables directly through FarmForUs saved our kitchen over 20% on wholesale costs while improving our dish quality tremendously.",
                           image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80",
                           rating: 5
                        },
                        {
                           name: homeContent.test5Name || "Anita Roy",
                           role: homeContent.test5Role || "Healthy Living Advocate",
                           quote: homeContent.test5Quote || "Pure cow ghee and raw honey jars from local farms are unbeatable in quality. You can taste the genuine purity in every single spoonful!",
                           image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&q=80",
                           rating: 5
                        },
                        {
                           name: homeContent.test6Name || "Michael Rodriguez",
                           role: homeContent.test6Role || "Daily Shopper",
                           quote: homeContent.test6Quote || "The live order tracking map and rider contact details give me total peace of mind. Delivery always arrives right on time before breakfast!",
                           image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80",
                           rating: 5
                        },
                        /* Duplicated array sequence to form 100% seamless infinite loop */
                        {
                           name: homeContent.test1Name || "Sarah Jenkins",
                           role: homeContent.test1Role || "Home Chef & Foodie",
                           quote: homeContent.test1Quote || "The strawberries and fresh spinach are exceptionally sweet and fresh! Plus, knowing it supports local farmers directly makes every order feel great.",
                           image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80",
                           rating: 5
                        },
                        {
                           name: homeContent.test2Name || "David K. Sharma",
                           role: homeContent.test2Role || "Fitness Enthusiast",
                           quote: homeContent.test2Quote || "The bulk veggie box is a life saver for my meal prep. Everything stays crisp for over a week, and delivery is consistently quick. Highly recommended!",
                           image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80",
                           rating: 5
                        },
                        {
                           name: homeContent.test3Name || "Emma L. Davis",
                           role: homeContent.test3Role || "Parent & Nutritionist",
                           quote: homeContent.test3Quote || "We booked a farm tour weekend slot via 'Visit Farms', and our kids absolutely loved picking fresh apples and seeing the cows. A perfect family weekend setup!",
                           image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80",
                           rating: 5
                        },
                        {
                           name: homeContent.test4Name || "Rajesh V. Patel",
                           role: homeContent.test4Role || "Local Restaurant Owner",
                           quote: homeContent.test4Quote || "Ordering farm-fresh vegetables directly through FarmForUs saved our kitchen over 20% on wholesale costs while improving our dish quality tremendously.",
                           image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80",
                           rating: 5
                        },
                        {
                           name: homeContent.test5Name || "Anita Roy",
                           role: homeContent.test5Role || "Healthy Living Advocate",
                           quote: homeContent.test5Quote || "Pure cow ghee and raw honey jars from local farms are unbeatable in quality. You can taste the genuine purity in every single spoonful!",
                           image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&q=80",
                           rating: 5
                        },
                        {
                           name: homeContent.test6Name || "Michael Rodriguez",
                           role: homeContent.test6Role || "Daily Shopper",
                           quote: homeContent.test6Quote || "The live order tracking map and rider contact details give me total peace of mind. Delivery always arrives right on time before breakfast!",
                           image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80",
                           rating: 5
                        }
                     ].map((test, index) => (
                        <div
                           key={index}
                           className="w-[275px] sm:w-[360px] shrink-0 bg-white/80 backdrop-blur-md rounded-3xl p-5 sm:p-7 border border-white shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between text-left relative"
                        >
                           <Quote className="absolute right-6 top-6 text-emerald-100/80" size={36} />
                           <div className="space-y-3 relative z-10">
                              <div className="flex items-center gap-0.5 text-amber-400">
                                 {[...Array(test.rating)].map((_, i) => <Star key={i} size={14} className="fill-current" />)}
                              </div>
                              <p className="text-gray-600 text-xs leading-relaxed italic font-body">"{test.quote}"</p>
                           </div>
                           <div className="flex items-center gap-3 mt-5 border-t border-slate-100 pt-4">
                              <div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden shrink-0 border border-slate-200/60">
                                 <img src={test.image} alt={test.name} className="w-full h-full object-cover" />
                              </div>
                              <div className="min-w-0">
                                 <h4 className="font-extrabold text-gray-900 text-xs truncate font-headings">{test.name}</h4>
                                 <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider truncate font-body">{test.role}</p>
                              </div>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </section>
         )}
      </div>
   );
}
