import { api, clearTokens, hasSession, storeTokens } from '../services/api'
import { indiaPhone } from './farmModel'

function normalizeViewer(user) {
  if (!user) return null
  const primaryAddress =
    Array.isArray(user.addresses) && user.addresses.length > 0
      ? typeof user.addresses[0] === 'string'
        ? user.addresses[0]
        : user.addresses[0]?.street || user.addresses[0]?.address || ''
      : ''
  return {
    id: user.id || user.uid,
    name: user.displayName || user.name || user.email || 'farmforus User',
    email: user.email || '',
    phone: user.phone || '',
    role: user.role || 'customer',
    approved: true,
    emailVerified: Boolean(user.emailVerified),
    phoneVerified: Boolean(user.phoneVerified),
    address: primaryAddress,
    shops: Array.isArray(user.shops) ? user.shops : [],
  }
}

function pickImageUrl(val, fallback = '/farmforus/farm-visit.webp') {
  if (typeof val === 'string' && val.trim()) return val.trim()
  if (Array.isArray(val) && val.length > 0) return pickImageUrl(val[0], fallback)
  if (val && typeof val === 'object') {
    const candidate = val.url || val.src || val.image || val.imageUrl || val.photo
    if (typeof candidate === 'string' && candidate.trim()) return candidate.trim()
  }
  return fallback
}

function extractCoordinates(raw) {
  if (raw?.coordinates && Number.isFinite(Number(raw.coordinates.lat)) && Number.isFinite(Number(raw.coordinates.lng))) {
    return { lat: Number(raw.coordinates.lat), lng: Number(raw.coordinates.lng) }
  }
  if (Number.isFinite(Number(raw?.lat)) && Number.isFinite(Number(raw?.lng)) && (raw.lat !== null && raw.lng !== null)) {
    return { lat: Number(raw.lat), lng: Number(raw.lng) }
  }
  const text = `${raw?.location || ''} ${raw?.area || ''} ${raw?.address || ''}`
  const match = text.match(/(-?\d{1,3}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/)
  if (match) {
    const lat = Number(match[1])
    const lng = Number(match[2])
    if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return { lat, lng }
    }
  }
  return undefined
}

function normalizeFarm(raw) {
  const id = raw.id || raw.farmId
  const price = Number(raw.costPerPerson ?? raw.pricePerPerson ?? 0)
  const stayPrice = Number(raw.accommodationPrice ?? 0)
  const rawStays = Array.isArray(raw.stayList) && raw.stayList.length > 0
    ? raw.stayList
    : Array.isArray(raw.accommodations) && raw.accommodations.length > 0
      ? raw.accommodations
      : []

  const cleanStayTitle = (rawTitle) => {
    const str = String(rawTitle || '').trim()
    const priceMatch = str.match(/\((?:₦|₹|rs\.?|inr)?\s*([0-9,]+(?:\.[0-9]+)?)\s*(?:\/\s*night|per\s*night)?\)/i)
    const cleanName = str.replace(/\s*\((?:₦|₹|rs\.?|inr)?\s*[0-9,]+(?:\.[0-9]+)?\s*(?:\/\s*night|per\s*night)?\)/gi, '').trim()
    const extractedPrice = priceMatch ? Number(priceMatch[1].replace(/,/g, '')) : NaN
    return { cleanName: cleanName || str || 'Farm Stay', extractedPrice }
  }

  const stays = rawStays.map((s, idx) => {
    if (typeof s === 'string') {
      const { cleanName, extractedPrice } = cleanStayTitle(s)
      const fallbackImg = (Array.isArray(raw.accommodationPhotos) && raw.accommodationPhotos[idx]) || raw.image || '/farmforus/harvest.webp'
      const effectivePrice = Number.isFinite(extractedPrice) && extractedPrice > 0 ? extractedPrice : (stayPrice > 0 ? stayPrice : undefined)
      return {
        id: `${id}-stay-${idx}`,
        name: cleanName,
        description: `Comfortable ${cleanName.toLowerCase()} experience at ${raw.farmName || raw.name}.`,
        image: fallbackImg,
        images: [fallbackImg],
        pricePerNight: effectivePrice,
        available: true,
      }
    }
    const { cleanName, extractedPrice } = cleanStayTitle(s.title || s.name || 'Farm Stay')
    const parsedPrice = Number(String(s.price ?? s.pricePerNight ?? stayPrice ?? '').replace(/[^0-9.]/g, ''))
    const finalPrice = Number.isFinite(parsedPrice) && parsedPrice > 0
      ? parsedPrice
      : (Number.isFinite(extractedPrice) && extractedPrice > 0 ? extractedPrice : undefined)
    const coverImg = pickImageUrl(s.image || (Array.isArray(raw.accommodationPhotos) && raw.accommodationPhotos[idx]) || raw.image, '/farmforus/harvest.webp')
    const extraImages = Array.isArray(s.images) ? s.images : Array.isArray(s.photos) ? s.photos : Array.isArray(s.gallery) ? s.gallery : []
    const allImages = Array.from(new Set([coverImg, ...extraImages.map((img) => pickImageUrl(img, '')).filter(Boolean)]))
    const totalSlots = Number(String(s.roomQuantity ?? s.totalSlots ?? '').replace(/[^0-9]/g, '')) || undefined
    return {
      id: s.id || `${id}-stay-${idx}`,
      name: cleanName,
      description: s.description || `Comfortable ${cleanName.toLowerCase()} experience at ${raw.farmName || raw.name}.`,
      image: allImages[0] || coverImg,
      images: allImages.length > 0 ? allImages : [coverImg],
      pricePerNight: finalPrice,
      available: s.available !== false,
      totalSlots,
      availableSlots: Number.isFinite(Number(s.availableSlots)) ? Number(s.availableSlots) : totalSlots,
      roomQuantity: s.roomQuantity || (totalSlots ? `${totalSlots} ${totalSlots === 1 ? 'Room' : 'Rooms'}` : undefined),
      roomCapacity: s.roomCapacity || undefined,
      providesLocalFood: Boolean(s.providesLocalFood),
      localFoodSchedule: s.localFoodSchedule && typeof s.localFoodSchedule === 'object' ? s.localFoodSchedule : undefined,
      amenities: Array.isArray(s.amenities) ? s.amenities : undefined,
    }
  })

  const toActivityList = (val) => {
    if (Array.isArray(val)) {
      return val.map((a) => (typeof a === 'string' ? a.trim() : a?.title || a?.name || '')).filter(Boolean)
    }
    if (typeof val === 'string' && val.trim()) {
      return val.split(',').map((s) => s.trim()).filter(Boolean)
    }
    return []
  }

  const rawActivities = toActivityList(raw.activities)
  const rawIncludedActivities = toActivityList(raw.includedActivities)
  const rawKidsActivities = toActivityList(raw.kidsActivities)
  const activities = Array.from(new Set([...rawActivities, ...rawIncludedActivities, ...rawKidsActivities]))

  const crops = Array.isArray(raw.crops)
    ? raw.crops.map((c, idx) =>
      typeof c === 'string'
        ? {
          name: c,
          kind: 'Crop',
          image: (Array.isArray(raw.cropPhotos) && raw.cropPhotos[idx]) || raw.image || '/farmforus/farm-visit.webp',
        }
        : {
          name: c.name || c.title || 'Crop',
          kind: c.kind || 'Crop',
          image: c.image || raw.image || '/farmforus/farm-visit.webp',
          note: c.note,
        }
    )
    : []

  const livestock = Array.isArray(raw.livestock)
    ? raw.livestock.map((l, idx) =>
      typeof l === 'string'
        ? {
          name: l,
          type: 'Farm Animal',
          description: '',
          image: (Array.isArray(raw.livestockPhotos) && raw.livestockPhotos[idx]) || raw.image || '/farmforus/farm-visit.webp',
        }
        : {
          name: l.name || 'Animal',
          type: l.type || 'Farm Animal',
          description: l.description || '',
          image: l.image || raw.image || '/farmforus/farm-visit.webp',
        }
    )
    : []

  const coverImage = pickImageUrl(raw.image, '')
  const rawGalleryUrls = Array.isArray(raw.gallery)
    ? raw.gallery
      .map((g) => (typeof g === 'string' ? g.trim() : pickImageUrl(g, '')))
      .filter((u) => typeof u === 'string' && u.length > 0)
    : []
  const mergedGallery = []
  if (coverImage) mergedGallery.push(coverImage)
  rawGalleryUrls.forEach((url) => {
    if (!mergedGallery.includes(url)) mergedGallery.push(url)
  })
  const gallery = mergedGallery.length > 0 ? mergedGallery : ['/farmforus/farm-visit.webp']

  const rawAcres = Number(String(raw.acres ?? '').replace(/[^0-9.]/g, ''))

  const rawFarmProducts = Array.isArray(raw.farmProducts) && raw.farmProducts.length > 0
    ? raw.farmProducts
    : Array.isArray(raw.products) && raw.products.length > 0
      ? raw.products
      : Array.isArray(raw.produce) && raw.produce.length > 0
        ? raw.produce
        : Array.isArray(raw.crops) && raw.crops.length > 0
          ? raw.crops
          : []
  const showcaseProducts = rawFarmProducts
    .filter((item) => item && (typeof item === 'string' || item.name || item.title))
    .map((item, idx) => {
      if (typeof item === 'string') {
        return {
          name: item,
          subheading: 'Fresh farm produce',
          image: pickImageUrl(raw.image || gallery[0], '/farmforus/harvest.webp'),
        }
      }
      return {
        name: item.name || item.title || `Farm Produce ${idx + 1}`,
        subheading: item.category || item.description || item.unit || 'Grown at this farm',
        image: pickImageUrl(item.image || item.photo || raw.image || gallery[0], '/farmforus/harvest.webp'),
      }
    })

  const rawSecurityTypes = Array.isArray(raw.securityTypes)
    ? raw.securityTypes.map((s) => String(s).trim()).filter(Boolean)
    : typeof raw.securityTypes === 'string' && raw.securityTypes.trim()
      ? raw.securityTypes.split(',').map((s) => s.trim()).filter(Boolean)
      : []

  return {
    id,
    name: raw.farmName || raw.name || 'Local Farm',
    area: raw.location || raw.area || 'India',
    description: raw.description || 'Experience a real working farm and connect with local growers.',
    experience: activities[0] || 'Guided farm tour',
    price,
    capacity: Number(raw.capacity ?? 25),
    acres: Number.isFinite(rawAcres) && rawAcres > 0 ? rawAcres : undefined,
    image: pickImageUrl(raw.image || gallery[0], '/farmforus/farm-visit.webp'),
    gallery: gallery.map((g) => pickImageUrl(g, '')).filter(Boolean),
    sample: false,
    owner: raw.vendorName || 'Farm Owner',
    verified: Boolean(raw.isPublished ?? true),
    entryType: raw.costType === 'free' || price === 0 ? 'free' : 'paid',
    ticketPricing: { adult: price, infantFree: true },
    visitDays: raw.visitDays || 'Weekends Only',
    visitTimings: raw.visitTimings || undefined,
    openingTime: raw.openingTime || undefined,
    closingTime: raw.closingTime || undefined,
    isOpen: raw.isOpen !== false,
    securityAvailable: raw.securityAvailable !== undefined ? Boolean(raw.securityAvailable) : rawSecurityTypes.length > 0 || Boolean(raw.securityDetails),
    securityTypes: rawSecurityTypes,
    securityDetails: raw.securityDetails || '',
    activities,
    includedActivities: rawIncludedActivities,
    kidsActivities: rawKidsActivities,
    crops,
    livestock,
    stays,
    showcaseProducts,
    rating: Number(raw.rating ?? 4.8),
    reviewCount: Number(raw.reviewCount ?? 0),
    coordinates: extractCoordinates(raw),
    address: raw.location || raw.address || raw.area || 'India',
    reviews: [],
  }
}

function normalizeHub(shop, idx) {
  return {
    id: shop.id || `hub-${idx}`,
    name: shop.shopName || shop.name || 'Produce Hub',
    location: shop.location || 'India',
    address: shop.location || '',
    ownerName: shop.vendorName || shop.ownerName || 'Produce Hub Owner',
    description: shop.description || 'Fresh farm produce hub connecting local growers directly with customers.',
    image: pickImageUrl(shop.image, '/farmforus/harvest.webp'),
    rating: Number(shop.rating ?? 4.8),
    reviewCount: Number(shop.reviewCount ?? 0),
    published: true,
    openingHours: shop.openingHours || '7:00 AM – 8:00 PM',
    connectedFarms: Number(shop.connectedFarms ?? 0),
  }
}

function normalizeBooking(b) {
  const rawState = String(b.status || 'confirmed').toLowerCase()
  const state =
    rawState === 'confirmed'
      ? 'Confirmed'
      : rawState === 'cancelled'
        ? 'Cancelled'
        : rawState === 'declined'
          ? 'Declined'
          : 'Requested'
  return {
    id: b.id || b.bookingId,
    name: b.farmName || b.farm_name || 'Farm Visit',
    farmName: b.farmName || b.farm_name || 'Farm Visit',
    date: b.date || b.visitDate || new Date().toISOString().slice(0, 10),
    guests: Number(b.visitorsCount ?? b.guests ?? 1),
    state,
    status: rawState,
    customerName: b.customerName || b.userName || b.visitorName || '',
    customerEmail: b.customerEmail || b.userEmail || b.email || '',
    customerPhone: b.customerPhone || b.userPhone || b.phone || '',
    customerImage: b.customerImage || b.customerPhotoUrl || b.userPhoto || b.photoUrl || '',
    includeStay: Boolean(b.includeStay),
    accommodationTitle: b.accommodationTitle || b.stayName || b.room || '',
    roomsBooked: Number(b.roomsBooked ?? 0),
    totalAmount: Number(b.totalAmount ?? b.amount ?? 0),
    paymentMethod: b.paymentMethod || '',
    paymentStatus: b.paymentStatus || '',
    cancellationReason: b.cancellationReason || b.cancellation_reason || '',
    cancelledAt: b.cancelledAt || b.cancelled_at || null,
    timeSlot: b.timeSlot || '',
    notes: b.notes || b.specialRequests || '',
    createdAt: b.createdAt || '',
  }
}

function normalizeProduct(p) {
  return {
    id: p.id || p.productId,
    name: p.name || 'Fresh Produce',
    category: p.category || p.categoryName || 'Vegetables',
    farm: p.vendor || p.vendorName || 'Local Farm',
    area: p.shopLocation || 'India',
    price: Number(p.price ?? 0),
    stock: Number(p.stockQuantity ?? 0),
    unit: p.unit || 'kg',
    description: p.description || '',
    image: pickImageUrl(p.image, '/farmforus/harvest.webp'),
    sample: false,
    cash: true,
    rating: Number(p.rating ?? 4.8),
  }
}

export function createBackendAdapter() {
  let cachedViewer = null

  return {
    async load() {
      let viewer = null
      if (hasSession()) {
        try {
          const me = await api.getAuthMe()
          viewer = normalizeViewer(me.user || me)
          cachedViewer = viewer
        } catch {
          clearTokens()
          cachedViewer = null
        }
      } else {
        cachedViewer = null
      }

      const [rawFarms, rawShops, rawBookings, rawProducts] = await Promise.all([
        api.getFarms().catch(() => []),
        api.getPublicShops().catch(() => []),
        viewer ? api.getFarmBookings().catch(() => []) : Promise.resolve([]),
        api.getProducts().catch(() => []),
      ])

      const farms = Array.isArray(rawFarms) ? rawFarms.filter(Boolean).map((r) => { try { return normalizeFarm(r) } catch { return null } }).filter(Boolean) : []
      const hubs = Array.isArray(rawShops) ? rawShops.filter(Boolean).map((s, i) => { try { return normalizeHub(s, i) } catch { return null } }).filter(Boolean) : []
      const bookings = Array.isArray(rawBookings)
        ? rawBookings.filter((b) => b && (b.id || b.bookingId)).map((b) => { try { return normalizeBooking(b) } catch { return null } }).filter(Boolean)
        : []
      const products = Array.isArray(rawProducts) ? rawProducts.filter(Boolean).map((p) => { try { return normalizeProduct(p) } catch { return null } }).filter(Boolean) : []

      let listings = []
      if (viewer && (viewer.role === 'farm_owner' || viewer.role === 'vendor' || viewer.role === 'admin')) {
        const ownFarms = await api.getFarms({ vendorId: viewer.id }).catch(() => [])
        listings = Array.isArray(ownFarms) ? ownFarms.map(normalizeFarm) : []
      }

      return {
        products,
        farms,
        hubs,
        viewer,
        orders: [],
        bookings,
        inventory: products,
        listings,
      }
    },

    async post(payload) {
      const action = payload.action

      if (action === 'login') {
        const method = payload.authMethod === 'phone' ? 'phone' : payload.authMethod === 'email' ? 'email' : undefined
        const identifier = String(
          method === 'phone'
            ? payload.phone || payload.identifier || ''
            : payload.email || payload.identifier || ''
        ).trim()
        const password = String(payload.password || '')
        if (!identifier || !password) {
          throw new Error(method === 'phone' ? 'Please enter your mobile number and password.' : 'Please enter your email address and password.')
        }
        const resolvedMethod = method ?? (identifier.includes('@') ? 'email' : 'phone')
        const phoneOrEmail = resolvedMethod === 'email' ? identifier : indiaPhone(identifier) || identifier
        const res = await api.loginUser(phoneOrEmail, password, resolvedMethod)
        if (!res?.token) {
          throw new Error('Login failed: no token received from server.')
        }
        storeTokens(res)
        cachedViewer = normalizeViewer(res.user)
        try {
          localStorage.setItem('farmforus:onboarded', '1')
        } catch { /* ignore */ }
        return { ok: true, role: cachedViewer.role, approved: true, user: cachedViewer }
      }

      if (action === 'signup') {
        const email = String(payload.email || '').trim().toLowerCase()
        const rawPhone = String(payload.phone || '').trim()
        const phone = rawPhone ? (indiaPhone(rawPhone) || rawPhone) : ''
        const password = String(payload.password || '')
        const displayName = String(payload.name || '').trim()
        const role = String(payload.role || 'customer')
        const verificationChannel = payload.authMethod === 'phone' ? 'phone' : 'email'

        if (!email || !email.includes('@')) {
          throw new Error('Please enter a valid email address.')
        }
        if (verificationChannel === 'phone' && !phone) {
          throw new Error('Please enter a valid mobile number.')
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters long.')
        }

        const res = await api.registerUser({
          displayName,
          email,
          phone,
          password,
          role,
          verificationChannel,
        })
        if (!res?.token) {
          throw new Error('Registration failed: no token received from server.')
        }
        storeTokens(res)
        cachedViewer = normalizeViewer(res.user)

        // Save initial address / business shop info if provided during registration
        const businessName = String(payload.businessName || '').trim()
        const streetAddress = String(payload.streetAddress || '').trim()
        const city = String(payload.city || '').trim()
        const state = String(payload.state || '').trim()
        const fullAddress = [streetAddress, city, state].filter(Boolean).join(', ')

        if (cachedViewer.id && (fullAddress || businessName)) {
          const profilePatch = {}
          if (fullAddress) {
            profilePatch.addresses = [{ label: 'Primary', address: fullAddress, city, state }]
          }
          if (businessName && (role === 'hub_owner' || role === 'vendor')) {
            profilePatch.shops = [{ shopName: businessName, location: fullAddress || city || state }]
          }
          try {
            await api.updateUserProfile(cachedViewer.id, profilePatch)
          } catch {
            // Non-blocking: user account is already created & stored in DB
          }
        }

        try {
          localStorage.setItem('farmforus:onboarded', '1')
        } catch { /* ignore */ }

        return { ok: true, role: cachedViewer.role, approved: true, user: cachedViewer }
      }

      if (action === 'logout') {
        clearTokens()
        cachedViewer = null
        return { ok: true }
      }

      if (action === 'profile') {
        if (!cachedViewer?.id) throw new Error('Please sign in first.')
        const patch = {}
        if (payload.name) patch.displayName = String(payload.name).trim()
        if (payload.address !== undefined) {
          const addr = String(payload.address).trim()
          patch.addresses = addr ? [{ label: 'Primary', address: addr }] : []
        }
        const updated = await api.updateUserProfile(cachedViewer.id, patch)
        cachedViewer = normalizeViewer(updated.user || updated)
        return { ok: true, user: cachedViewer }
      }

      if (action === 'application') {
        return { ok: true }
      }

      if (action === 'book') {
        if (!hasSession()) throw new Error('Please sign in to book a farm visit.')
        const res = await api.createFarmBooking({
          farmId: payload.id,
          date: payload.date,
          visitDate: payload.date,
          guests: Number(payload.guests || 1),
          visitorsCount: Number(payload.guests || 1),
        })
        return { ok: true, booking: res }
      }

      if (action === 'booking-state') {
        if (payload.state === 'Cancelled') {
          await api.cancelFarmBooking(payload.id, payload.reason || 'Cancelled by customer')
        } else if (payload.state === 'Declined') {
          await api.deleteFarmBooking(payload.id)
        }
        return { ok: true }
      }

      if (action === 'farm') {
        if (!hasSession()) throw new Error('Please sign in to manage farms.')
        const res = await api.saveFarm({
          id: payload.id || undefined,
          name: payload.name,
          farmName: payload.name,
          location: payload.area,
          description: payload.description,
          costPerPerson: Number(payload.price || 0),
          pricePerPerson: Number(payload.price || 0),
          activities: payload.experience ? [payload.experience] : undefined,
        })
        return { ok: true, farm: res }
      }

      return { ok: true }
    },
  }
}
