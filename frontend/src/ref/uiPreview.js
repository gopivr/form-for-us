import { fulfillment } from './farmModel';
const seedProducts = [
  {
    id: "preview-prod-1",
    name: "Organic Vine Tomatoes",
    category: "Vegetables",
    farm: "Green Acres Farm",
    area: "Bengaluru, Karnataka",
    price: 500,
    stock: 28,
    unit: "basket",
    shortHeading: "Picked ripe at sunrise \xB7 Rich, low-acid flesh for stews & salads",
    description: "Sun-ripened red tomatoes picked fresh this morning from Green Acres Farm in Bengaluru. Packed carefully in breathable baskets to keep every tomato firm and juicy on its way to your kitchen.",
    image: "/farmforus/harvest.webp",
    gallery: ["/farmforus/harvest.webp", "/farmforus/farm-visit.webp", "/farmforus/courier.webp", "/farmforus/harvest.webp"],
    badge: "Fresh Today",
    sample: false,
    cash: true,
    harvest: "2026-12-28",
    certification: "Naturally Grown",
    rating: 4.9,
    reviewCount: 128,
    reviews: [
      { id: "rev-1", author: "Chioma N.", rating: 5, date: "2026-12-26", comment: "Super firm and sweet! Made Sunday jollof with these and the flavor was noticeably richer than market tomatoes.", verified: true },
      { id: "rev-2", author: "Tobi A.", rating: 5, date: "2026-12-22", comment: "Arrived well-packed with zero bruised pieces. Will definitely reorder every week.", verified: true },
      { id: "rev-3", author: "Hauwa M.", rating: 4, date: "2026-12-18", comment: "Fresh harvest smell right out of the basket. Delivery was quick too.", verified: true }
    ]
  },
  {
    id: "preview-prod-2",
    name: "Sweet Garden Plantains",
    category: "Fruits",
    farm: "Coorg Valley Harvest",
    area: "Bengaluru, Karnataka",
    price: 4200,
    stock: 16,
    unit: "bunch",
    shortHeading: "Firm coastal-grown bunch \xB7 Perfect for dodo, roasting, or boiling",
    description: "Firm, ripe plantain bunches grown in rich coastal soil at Coorg Valley Harvest. Naturally sweet with thick golden flesh that fries crisp without soaking up excess oil.",
    image: "/farmforus/farm-visit.webp",
    gallery: ["/farmforus/farm-visit.webp", "/farmforus/harvest.webp", "/farmforus/courier.webp", "/farmforus/farm-visit.webp"],
    badge: "Popular",
    sample: false,
    cash: true,
    harvest: "2026-12-27",
    rating: 4.8,
    reviewCount: 94,
    reviews: [
      { id: "rev-4", author: "Bola O.", rating: 5, date: "2026-12-25", comment: "Generous bunch size and just the right stage of ripeness.", verified: true },
      { id: "rev-5", author: "Emeka K.", rating: 5, date: "2026-12-20", comment: "Every finger was clean and sweet when fried. Great value for the price.", verified: true }
    ]
  },
  {
    id: "preview-prod-3",
    name: "Free-Range Farm Eggs",
    category: "Eggs & Dairy",
    farm: "Sunrise Poultry",
    area: "Bengaluru, Karnataka",
    price: 6800,
    stock: 12,
    unit: "crate",
    shortHeading: "30 brown eggs per crate \xB7 Deep golden yolks from pasture-raised hens",
    description: "Thirty brown eggs from pasture-raised hens fed on clean local grains at Sunrise Poultry. Hand-candled and cushioned inside sturdy recycled crates for safe doorstep delivery.",
    image: "/farmforus/courier.webp",
    gallery: ["/farmforus/courier.webp", "/farmforus/harvest.webp", "/farmforus/farm-visit.webp", "/farmforus/courier.webp"],
    sample: false,
    cash: true,
    harvest: "2026-12-28",
    rating: 4.7,
    reviewCount: 76,
    reviews: [
      { id: "rev-6", author: "Kemi D.", rating: 5, date: "2026-12-24", comment: "Not a single cracked egg in the crate, and the yolks are bright orange!", verified: true },
      { id: "rev-7", author: "Sadiq B.", rating: 4, date: "2026-12-19", comment: "Large size eggs and fast morning delivery.", verified: true }
    ]
  },
  {
    id: "preview-prod-4",
    name: "Fresh Scent Leaf Bundle",
    category: "Herbs & Spices",
    farm: "Green Acres Farm",
    area: "Bengaluru, Karnataka",
    price: 900,
    stock: 40,
    unit: "bundle",
    shortHeading: "Aromatic morning-cut efirin \xB7 Essential for pepper soup & native dishes",
    description: "Aromatic efirin leaves harvested before sunrise and tied in eco-friendly twine. Vibrant, crisp, and chemical-free \u2014 ready to rinse and cook the same day.",
    image: "/farmforus/harvest.webp",
    gallery: ["/farmforus/harvest.webp", "/farmforus/courier.webp", "/farmforus/farm-visit.webp", "/farmforus/harvest.webp"],
    sample: false,
    cash: true,
    harvest: "2026-12-28",
    rating: 4.9,
    reviewCount: 62,
    reviews: [
      { id: "rev-8", author: "Ngozi I.", rating: 5, date: "2026-12-27", comment: "Smelled amazing before I even opened the bag! Very fresh leaves.", verified: true }
    ]
  },
  {
    id: "preview-prod-5",
    name: "Ofada Local Brown Rice",
    category: "Grains & Staples",
    farm: "Ogun Millers Co-op",
    area: "Pune, Maharashtra",
    price: 12500,
    stock: 9,
    unit: "5kg bag",
    shortHeading: "Stone-free unpolished grains \xB7 Classic nutty aroma straight from Ogun",
    description: "Stone-free unpolished Ofada rice milled locally with its signature nutty aroma. Double-sorted and sealed in breathable woven sacks to preserve natural flavor.",
    image: "/farmforus/farm-visit.webp",
    gallery: ["/farmforus/farm-visit.webp", "/farmforus/harvest.webp", "/farmforus/courier.webp", "/farmforus/farm-visit.webp"],
    badge: "Local Staple",
    sample: false,
    cash: true,
    rating: 4.8,
    reviewCount: 83,
    reviews: [
      { id: "rev-9", author: "Damilola S.", rating: 5, date: "2026-12-21", comment: "Cleanest Ofada I have bought in a long time \u2014 zero stones and cooks evenly.", verified: true }
    ]
  },
  {
    id: "preview-prod-6",
    name: "Smoked Catfish Pack",
    category: "Meat & Fish",
    farm: "Kochi Lagoon Fisheries",
    area: "Hyderabad, Telangana",
    price: 9500,
    stock: 7,
    unit: "pack",
    shortHeading: "Oven-dried & lightly seasoned \xB7 Vacuum-packed for freshness",
    description: "Oven-dried catfish lightly seasoned and vacuum-packed for longer shelf life. Clean, sand-free, and smoky \u2014 great for soups, stews, and quick weeknight cooking.",
    image: "/farmforus/courier.webp",
    gallery: ["/farmforus/courier.webp", "/farmforus/farm-visit.webp", "/farmforus/harvest.webp", "/farmforus/courier.webp"],
    sample: false,
    cash: true,
    rating: 4.6,
    reviewCount: 51,
    reviews: [
      { id: "rev-10", author: "Uche P.", rating: 5, date: "2026-12-17", comment: "Properly dried with no grit at all. Made a delicious pot of egusi.", verified: true }
    ]
  }
];
const seedFarms = [
  {
    id: "preview-farm-1",
    name: "Green Acres Heritage Farm",
    owner: "Bharath Suriya",
    area: "Bengaluru, Karnataka",
    address: "Plot 14, Devanahalli Agritourism Corridor, Bengaluru, Karnataka, India",
    verified: true,
    entryType: "free",
    fullDayAccess: true,
    shortHeading: "Explore fruit orchards, Gir cows & organic harvest beds",
    description: "Walk through organic vegetable beds, taste seasonal fruit straight off the vine, and learn practical composting with our growers. Ideal for weekend family outings, school groups, and anyone curious about where fresh Indian food begins.",
    experience: "Guided farm tour",
    price: 0,
    capacity: 20,
    acres: 18,
    image: "/farmforus/farm-visit.webp",
    gallery: ["/farmforus/farm-visit.webp", "/farmforus/harvest.webp", "/farmforus/courier.webp", "/farmforus/farm-visit.webp"],
    galleryItems: [
      { src: "/farmforus/farm-visit.webp", caption: "Morning pathway through organic vegetable rows", category: "Farm" },
      { src: "/farmforus/harvest.webp", caption: "Freshly picked tomatoes & seasonal orchard harvest", category: "Crops" },
      { src: "/farmforus/courier.webp", caption: "Farm-to-door eco crate dispatch", category: "Farm" },
      { src: "/farmforus/farm-visit.webp", caption: "Palm-shaded walking trail & courtyard", category: "Landscape" },
      { src: "/farmforus/harvest.webp", caption: "Chemical-free herbs & spice beds", category: "Crops" },
      { src: "/farmforus/farm-visit.webp", caption: "Rustic shaded pavilion for guests", category: "Stays" },
      { src: "/farmforus/courier.webp", caption: "Fresh produce sorting & morning pickup", category: "Farm" },
      { src: "/farmforus/harvest.webp", caption: "Sun-ripened heirloom produce basket", category: "Crops" },
      { src: "/farmforus/farm-visit.webp", caption: "Golden hour across the coastal farm fields", category: "Landscape" }
    ],
    visitDays: "Mon \u2013 Sun (Open Daily)",
    openingTime: "8:00 AM",
    closingTime: "5:30 PM",
    timeSlots: ["9:00 AM", "11:30 AM", "2:00 PM", "4:00 PM"],
    includedActivities: ["Guided farm walks", "Orchard tasting stop", "Composting demo"],
    activities: ["Guided tours", "Animal feeding", "Fruit picking", "Farm walks", "Children\u2019s activities", "Organic farming workshop"],
    crops: [
      { name: "Papaya", kind: "Fruit Orchard", image: "/farmforus/showcase-papaya.jpg", note: "Sweet red-flesh orchard grove" },
      { name: "Guava", kind: "Fruit Orchard", image: "/farmforus/showcase-guava.jpg", note: "Seed-soft pink & white varieties" },
      { name: "Apple Trees", kind: "Fruit Orchard", image: "/farmforus/showcase-apples.jpg", note: "Experimental tropical orchard rows" },
      { name: "Vine Tomatoes", kind: "Crop", image: "/farmforus/showcase-tomatoes.jpg", note: "Harvested ripe every morning" },
      { name: "Scent Leaf", kind: "Harvest", image: "/farmforus/showcase-herbs.jpg", note: "Aromatic chemical-free herb beds" }
    ],
    livestock: [
      { name: "Pure Gir Cows", type: "Cattle", badge: "100% Farm Raised", description: "Pasture-grazed dairy cattle cared for with clean fodder, fresh water, and open shaded paddocks.", image: "/farmforus/farm-visit.webp" },
      { name: "Free-Range Poultry", type: "Poultry", badge: "Natural Feed", description: "Healthy heritage hens producing golden-yolk farm eggs daily across grassy runs.", image: "/farmforus/courier.webp" }
    ],
    stays: [
      { id: "stay-1", name: "Farmhouse Rooms", description: "Airy veranda suites overlooking the orchard garden with breakfast included.", image: "/farmforus/farm-visit.webp", pricePerNight: 3500, adultPricePerNight: 3500, childPricePerNight: 1500, available: true, availableSlots: 3, totalSlots: 5 },
      { id: "stay-2", name: "Eco Camping Tents", description: "Canvas tents under shaded palms with evening bonfire access.", image: "/farmforus/courier.webp", pricePerNight: 1800, adultPricePerNight: 1800, childPricePerNight: 900, available: true, availableSlots: 2, totalSlots: 4 },
      { id: "stay-3", name: "Mud Huts", description: "Naturally cool earthen cottages crafted with local timber and woven roofs.", image: "/farmforus/harvest.webp", pricePerNight: 2600, adultPricePerNight: 2600, childPricePerNight: 1200, available: true, availableSlots: 1, totalSlots: 3 },
      { id: "stay-4", name: "Treehouse Stay", description: "Elevated wooden retreat with panoramic sunrise views over the fields.", image: "/farmforus/farm-visit.webp", pricePerNight: 5200, adultPricePerNight: 5200, childPricePerNight: 2200, available: false, availableSlots: 0, totalSlots: 2 }
    ],
    foodProvided: true,
    showcaseProducts: [
      { name: "Apples", subheading: "Crisp orchard-grown fruit", image: "/farmforus/showcase-apples.jpg" },
      { name: "Sweet Papaya", subheading: "Sun-ripened red-flesh grove", image: "/farmforus/showcase-papaya.jpg" },
      { name: "Vine Tomatoes", subheading: "Handpicked organic beds", image: "/farmforus/showcase-tomatoes.jpg" },
      { name: "Fresh Guava", subheading: "Pink & white orchard trees", image: "/farmforus/showcase-guava.jpg" },
      { name: "Aromatic Herbs", subheading: "Chemical-free morning greens", image: "/farmforus/showcase-herbs.jpg" }
    ],
    coordinates: { lat: 13.2493, lng: 77.713 },
    farmStoreName: "Green Acres Farm",
    sample: false,
    rating: 0,
    reviewCount: 0,
    reviews: []
  },
  {
    id: "preview-farm-2",
    name: "Coorg Citrus & Spice Orchard",
    owner: "Adebayo Ogunleye",
    area: "Coorg, Karnataka",
    address: "Km 8, Madikeri\u2013Kushalnagar Orchard Road, Kodagu, Karnataka, India",
    verified: true,
    entryType: "paid",
    ticketPricing: { adult: 350, child: 180, infantFree: true },
    shortHeading: "Pick fresh citrus beneath palm-shaded orchard paths",
    description: "Spend a relaxed Saturday harvesting sweet oranges and plantains alongside local orchardists, followed by chilled citrus refreshments under the palms.",
    experience: "Orchard visit",
    price: 350,
    capacity: 15,
    acres: 25,
    image: "/farmforus/harvest.webp",
    gallery: ["/farmforus/harvest.webp", "/farmforus/farm-visit.webp", "/farmforus/courier.webp", "/farmforus/harvest.webp"],
    galleryItems: [
      { src: "/farmforus/harvest.webp", caption: "Fresh orchard harvest baskets", category: "Crops" },
      { src: "/farmforus/farm-visit.webp", caption: "Shaded plantain & citrus paths", category: "Landscape" },
      { src: "/farmforus/courier.webp", caption: "Harvest packing and bike dispatch", category: "Farm" },
      { src: "/farmforus/harvest.webp", caption: "Morning citrus sorting table", category: "Crops" }
    ],
    visitDays: "Wed \u2013 Sun",
    openingTime: "9:00 AM",
    closingTime: "5:00 PM",
    timeSlots: ["9:30 AM", "12:00 PM", "3:00 PM"],
    activities: ["Fruit picking", "Guided orchard walk", "Fresh juice tasting"],
    crops: [
      { name: "Sweet Oranges", kind: "Fruit Orchard", image: "/farmforus/showcase-oranges.jpg", note: "Peak sweetness in dry season" },
      { name: "Garden Plantains", kind: "Harvest", image: "/farmforus/showcase-plantains.jpg", note: "Coastal-grown thick bunches" }
    ],
    foodProvided: false,
    showcaseProducts: [
      { name: "Coorg Oranges", subheading: "Sweet seasonal citrus grove", image: "/farmforus/showcase-oranges.jpg" },
      { name: "Plantains", subheading: "Thick orchard-grown bunches", image: "/farmforus/showcase-plantains.jpg" },
      { name: "Black Pepper", subheading: "Shade-grown spice vines", image: "/farmforus/showcase-pepper.jpg" },
      { name: "Green Cardamom", subheading: "Aromatic misty-hill pods", image: "/farmforus/showcase-cardamom.jpg" },
      { name: "Filter Coffee", subheading: "Sun-dried estate berries", image: "/farmforus/showcase-coffee.jpg" }
    ],
    coordinates: { lat: 12.4244, lng: 75.7382 },
    farmStoreName: "Coorg Valley Harvest",
    sample: false,
    rating: 4.8,
    reviewCount: 2,
    reviews: [
      { id: "frev-3", author: "Chidinma O.", rating: 5, date: "2026-12-19", comment: "The orchard smelled incredible and the fresh orange juice at the end made the trip unforgettable.", verified: true, photos: ["/farmforus/harvest.webp"] },
      { id: "frev-3b", author: "Babatunde R.", rating: 5, date: "2026-12-10", comment: "Well-organized family morning with plenty of ripe plantains to take home.", verified: true }
    ]
  },
  {
    id: "preview-farm-3",
    name: "Wayanad Highland Eco Camp",
    owner: "Nnenna Danjuma",
    area: "Wayanad, Kerala",
    address: "Meppadi Ridge Lane, Kalpetta Highlands, Wayanad, Kerala, India",
    verified: true,
    entryType: "paid",
    ticketPricing: { adult: 500, child: 250, infantFree: true },
    shortHeading: "Cool highland nights overlooking terraced green hills",
    description: "Overnight countryside tents overlooking terraced fields with morning farm breakfast, crisp highland air, and guided sunrise walks.",
    experience: "Eco camping",
    price: 500,
    capacity: 10,
    acres: 12,
    image: "/farmforus/courier.webp",
    gallery: ["/farmforus/courier.webp", "/farmforus/farm-visit.webp", "/farmforus/harvest.webp", "/farmforus/courier.webp"],
    galleryItems: [
      { src: "/farmforus/courier.webp", caption: "Highland farm produce run", category: "Farm" },
      { src: "/farmforus/farm-visit.webp", caption: "Terraced fields at golden hour", category: "Landscape" },
      { src: "/farmforus/harvest.webp", caption: "Cool-climate highland vegetables", category: "Crops" },
      { src: "/farmforus/farm-visit.webp", caption: "Morning campfire clearing", category: "Stays" }
    ],
    visitDays: "Fri \u2013 Sun",
    openingTime: "7:30 AM",
    closingTime: "6:00 PM",
    timeSlots: ["8:00 AM", "11:00 AM", "3:30 PM"],
    activities: ["Sunrise ridge walk", "Farm breakfast", "Campfire storytelling"],
    crops: [
      { name: "Irish Potatoes", kind: "Crop", image: "/farmforus/showcase-potatoes.jpg" },
      { name: "Carrots & Greens", kind: "Crop", image: "/farmforus/showcase-carrots.jpg" }
    ],
    livestock: [
      { name: "Highland Layers", type: "Poultry", badge: "Pasture Raised", description: "Free-roaming hens providing eggs for every camper breakfast.", image: "/farmforus/courier.webp" }
    ],
    stays: [
      { id: "stay-jos-1", name: "Eco Camping Tents", description: "Weather-sealed canvas tents overlooking the terraced valley.", image: "/farmforus/farm-visit.webp", pricePerNight: 2800, adultPricePerNight: 2800, childPricePerNight: 1400, available: true, availableSlots: 4, totalSlots: 6 },
      { id: "stay-jos-2", name: "Stone Mud Cottage", description: "Cozy highland cottage built for cool Wayanad evenings.", image: "/farmforus/harvest.webp", pricePerNight: 4200, adultPricePerNight: 4200, childPricePerNight: 2e3, available: true, availableSlots: 1, totalSlots: 2 }
    ],
    foodProvided: true,
    showcaseProducts: [
      { name: "Hill Apples", subheading: "Cool-climate orchard fruit", image: "/farmforus/showcase-apples.jpg" },
      { name: "Terrace Carrots", subheading: "Sweet highland root beds", image: "/farmforus/showcase-carrots.jpg" },
      { name: "Farm Potatoes", subheading: "Freshly dug valley soil", image: "/farmforus/showcase-potatoes.jpg" },
      { name: "Wild Honey", subheading: "Collected from forest hives", image: "/farmforus/showcase-honey.jpg" },
      { name: "Leafy Greens", subheading: "Crisp morning mist harvest", image: "/farmforus/showcase-herbs.jpg" }
    ],
    coordinates: { lat: 11.6854, lng: 76.132 },
    sample: false,
    rating: 4.9,
    reviewCount: 1,
    reviews: [
      { id: "frev-4", author: "David K.", rating: 5, date: "2026-12-11", comment: "Waking up to cool weather and farm-fresh eggs right outside the tent was amazing.", verified: true }
    ]
  },
  {
    id: "preview-farm-4",
    name: "Nashik Vineyard & Honey Homestead",
    owner: "Toluwani Adesina",
    area: "Nashik, Maharashtra",
    address: "Trimbak Road, Gangapur Valley, Nashik, Maharashtra, India",
    verified: true,
    entryType: "free",
    fullDayAccess: true,
    shortHeading: "Farm-to-cup cocoa walk & raw wildflower honey tasting",
    description: "Explore shaded cocoa groves in Nashik, watch traditional drying racks in action, and taste warm raw honey harvested right from our homestead hives.",
    experience: "Farmhouse stay",
    price: 0,
    capacity: 12,
    acres: 30,
    image: "/farmforus/farm-visit.webp",
    gallery: ["/farmforus/farm-visit.webp", "/farmforus/courier.webp", "/farmforus/harvest.webp", "/farmforus/farm-visit.webp"],
    galleryItems: [
      { src: "/farmforus/farm-visit.webp", caption: "Shaded cocoa walk at sunrise", category: "Landscape" },
      { src: "/farmforus/harvest.webp", caption: "Sun-drying cocoa beans", category: "Crops" },
      { src: "/farmforus/courier.webp", caption: "Homestead honey delivery crate", category: "Farm" },
      { src: "/farmforus/farm-visit.webp", caption: "Courtyard farmhouse veranda", category: "Stays" }
    ],
    visitDays: "Tue \u2013 Sun",
    openingTime: "8:30 AM",
    closingTime: "5:00 PM",
    timeSlots: ["9:00 AM", "12:30 PM", "3:00 PM"],
    includedActivities: ["Cocoa drying tour", "Honey tasting sample", "Courtyard tea"],
    activities: ["Guided tours", "Honey tasting", "Farm walks", "Farm-to-cup workshop"],
    crops: [
      { name: "Cocoa Pods", kind: "Fruit Orchard", image: "/farmforus/showcase-cocoa.jpg", note: "Traditional fermentation & sun-drying" },
      { name: "Wildflower Honey", kind: "Harvest", image: "/farmforus/showcase-honey.jpg", note: "Unfiltered raw homestead jars" }
    ],
    stays: [
      { id: "stay-ib-1", name: "Farmhouse Rooms", description: "Quiet courtyard rooms with breakfast and morning cocoa tea.", image: "/farmforus/farm-visit.webp", pricePerNight: 3200, adultPricePerNight: 3200, childPricePerNight: 1500, available: true, availableSlots: 2, totalSlots: 4 }
    ],
    foodProvided: true,
    showcaseProducts: [
      { name: "Table Grapes", subheading: "Sun-drenched vineyard rows", image: "/farmforus/showcase-grapes.jpg" },
      { name: "Cocoa Pods", subheading: "Shaded homestead groves", image: "/farmforus/showcase-cocoa.jpg" },
      { name: "Raw Honey", subheading: "Unfiltered wildflower jars", image: "/farmforus/showcase-honey.jpg" },
      { name: "Figs", subheading: "Sweet seasonal orchard trees", image: "/farmforus/showcase-figs.jpg" },
      { name: "Culinary Herbs", subheading: "Fresh courtyard kitchen beds", image: "/farmforus/showcase-herbs.jpg" }
    ],
    coordinates: { lat: 19.9975, lng: 73.7898 },
    sample: false,
    rating: 4.8,
    reviewCount: 1,
    reviews: [
      { id: "frev-5", author: "Seyi T.", rating: 5, date: "2026-12-14", comment: "Loved the cocoa tasting and peaceful courtyard stay. Very welcoming hosts.", verified: true }
    ]
  }
];
const seedOrders = [
  {
    id: "preview-ord-1001",
    state: "Out for Delivery",
    total: 7700,
    area: "Bengaluru, Karnataka",
    address: "Indiranagar, Bengaluru, Karnataka",
    code: "482913",
    createdAt: "2026-12-28T07:30:00.000Z",
    date: "2026-12-28",
    assigned: true,
    items: [
      { product: "preview-prod-1", name: "Organic Vine Tomatoes", quantity: 1 },
      { product: "preview-prod-2", name: "Sweet Garden Plantains", quantity: 1 }
    ]
  },
  {
    id: "preview-ord-1002",
    state: "Ready for Pickup",
    total: 6800,
    area: "Bengaluru, Karnataka",
    address: "HSR Layout, Bengaluru, Karnataka",
    createdAt: "2026-12-28T08:15:00.000Z",
    assigned: false,
    items: [{ product: "preview-prod-3", name: "Free-Range Farm Eggs", quantity: 1 }]
  },
  {
    id: "preview-ord-1003",
    state: "Order Placed",
    total: 4400,
    area: "Bengaluru, Karnataka",
    address: "Whitefield, Bengaluru, Karnataka",
    createdAt: "2026-12-28T09:05:00.000Z",
    assigned: false,
    items: [
      { product: "preview-prod-1", name: "Organic Vine Tomatoes", quantity: 1 },
      { product: "preview-prod-4", name: "Fresh Scent Leaf Bundle", quantity: 1 }
    ]
  }
];
const seedBookings = [
  {
    id: "preview-book-1",
    name: "Green Acres Heritage Farm",
    date: "2027-01-10",
    guests: 4,
    state: "Requested"
  }
];
const seedHubs = [
  {
    id: "hub-1",
    name: "Green Roots Farm Center",
    location: "Bengaluru, Karnataka",
    address: "Plot 12, Community Agrarian Way, Devanahalli, Bengaluru",
    ownerName: "Bharath Suriya",
    description: "A welcoming neighborhood farm center connecting residents with morning-picked harvests and weekend grower meetups.",
    image: "/farmforus/harvest.webp",
    rating: 4.9,
    reviewCount: 42,
    published: true,
    openingHours: "Mon \u2013 Sun \xB7 7:30 AM \u2013 6:00 PM",
    connectedFarms: 14
  },
  {
    id: "hub-2",
    name: "Coorg Valley Growers Hub",
    location: "Coorg, Karnataka",
    address: "Km 4, Madikeri Orchard Corridor, Kodagu, Karnataka",
    ownerName: "Adebayo Ogunleye",
    description: "A cooperative farm hub showcasing orchard fruit, plantain harvests, and local farm tours from nearby growers.",
    image: "/farmforus/farm-visit.webp",
    rating: 4.8,
    reviewCount: 28,
    published: true,
    openingHours: "Tue \u2013 Sun \xB7 8:00 AM \u2013 5:30 PM",
    connectedFarms: 19
  },
  {
    id: "hub-3",
    name: "Anantapur Heritage Collectives",
    location: "Anantapur, Andhra Pradesh",
    address: "NH-44 Agricultural Road, Anantapur, Andhra Pradesh",
    ownerName: "Toluwani Adesina",
    description: "A peaceful countryside gathering point linking smallholder cocoa farms, apiaries, and community visitors.",
    image: "/farmforus/courier.webp",
    rating: 4.7,
    reviewCount: 19,
    published: true,
    openingHours: "Mon \u2013 Sat \xB7 8:00 AM \u2013 5:00 PM",
    connectedFarms: 11
  },
  {
    id: "hub-4",
    name: "Wayanad Highland Farm Exchange",
    location: "Wayanad, Kerala",
    address: "Meppadi Terrace Drive, Kalpetta, Wayanad, Kerala",
    ownerName: "Nnenna Danjuma",
    description: "A highland community center celebrating cool-climate produce, sustainable farming demos, and eco-farm visits.",
    image: "/farmforus/farm-visit.webp",
    rating: 4.9,
    reviewCount: 31,
    published: true,
    openingHours: "Wed \u2013 Sun \xB7 7:30 AM \u2013 5:30 PM",
    connectedFarms: 16
  }
];
export const DEMO_SESSION_KEY = "farmforus:demo-session";
const displayNameFromIdentifier = (identifier, role) => {
  const trimmed = identifier.trim();
  if (trimmed.includes("@")) {
    const local = trimmed.split("@")[0]?.replace(/[._-]+/g, " ").trim();
    if (local) {
      return local.split(/\s+/).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
    }
  }
  if (trimmed) return trimmed;
  return role === "vendor" ? "Demo Vendor" : role === "rider" ? "Demo Rider" : "Demo Customer";
};
const viewerForRole = (role, approved = true) => ({
  name: role === "vendor" ? "Amara Okafor" : role === "rider" ? "Chidi Eze" : "Tunde Adeyemi",
  email: `${role}@demo.local`,
  role,
  approved: role === "customer" ? true : approved,
  address: "Indiranagar, Bengaluru, Karnataka",
  online: role === "rider",
  application: role !== "customer" && !approved ? "Demo application submitted." : void 0
});
function readStoredDemoViewer() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (parsed.role !== "customer" && parsed.role !== "vendor" && parsed.role !== "rider") return null;
    return {
      name: typeof parsed.name === "string" && parsed.name.trim() ? parsed.name : viewerForRole(parsed.role).name,
      email: typeof parsed.email === "string" && parsed.email.trim() ? parsed.email : `${parsed.role}@demo.local`,
      role: parsed.role,
      approved: parsed.role === "customer" ? true : parsed.approved !== false,
      address: typeof parsed.address === "string" ? parsed.address : void 0,
      online: Boolean(parsed.online),
      application: typeof parsed.application === "string" ? parsed.application : void 0
    };
  } catch {
    return null;
  }
}
function writeStoredDemoViewer(next) {
  if (typeof window === "undefined") return;
  try {
    if (next) window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(next));
    else window.localStorage.removeItem(DEMO_SESSION_KEY);
  } catch {
  }
}
export function createPreviewStore(initialRole = null, options) {
  const persist = Boolean(options?.persist);
  let viewer = persist ? readStoredDemoViewer() : initialRole ? viewerForRole(initialRole, true) : null;
  let products = seedProducts.map((p) => ({ ...p }));
  let farms = seedFarms.map((f) => ({ ...f }));
  let hubs = seedHubs.map((h) => ({ ...h }));
  let orders = seedOrders.map((o) => ({ ...o, items: o.items.map((i) => ({ ...i })) }));
  let bookings = seedBookings.map((b) => ({ ...b }));
  const setViewer = (next) => {
    viewer = next;
    if (persist) writeStoredDemoViewer(next);
  };
  const snapshot = () => ({
    products: products.map((p) => ({ ...p })),
    farms: farms.map((f) => ({ ...f })),
    hubs: hubs.filter((h) => h.published).map((h) => ({ ...h })),
    orders: orders.map((o) => ({ ...o, items: o.items.map((i) => ({ ...i })) })),
    bookings: bookings.map((b) => ({ ...b })),
    inventory: viewer?.role === "vendor" ? products.slice(0, 4).map((p) => ({ ...p })) : [],
    listings: viewer?.role === "vendor" ? farms.slice(0, 2).map((f) => ({ ...f })) : [],
    viewer: viewer ? { ...viewer } : null
  });
  const adapter = {
    async load() {
      return snapshot();
    },
    async post(payload) {
      const action = String(payload.action ?? "");
      if (action === "logout") {
        setViewer(null);
        return { ok: true };
      }
      if (action === "login") {
        const requestedRole = payload.role;
        const nextRole = requestedRole === "vendor" || requestedRole === "rider" || requestedRole === "customer" ? requestedRole : viewer?.role ?? "customer";
        const identifier = String(payload.identifier ?? payload.email ?? "").trim();
        const email = identifier.includes("@") ? identifier.toLowerCase() : `${nextRole}@demo.local`;
        setViewer({
          ...viewerForRole(nextRole, true),
          name: identifier ? displayNameFromIdentifier(identifier, nextRole) : viewerForRole(nextRole, true).name,
          email,
          approved: true
        });
        return { ok: true, role: viewer.role, approved: viewer.approved };
      }
      if (action === "signup") {
        const role = payload.role === "vendor" || payload.role === "rider" ? payload.role : "customer";
        setViewer({
          name: String(payload.name || displayNameFromIdentifier("", role)),
          email: String(payload.email || `${role}@demo.local`).toLowerCase(),
          role,
          approved: persist ? true : role === "customer",
          address: String(payload.streetAddress || ""),
          online: role === "rider"
        });
        return { ok: true, role: viewer.role, approved: viewer.approved };
      }
      if (action === "application" && viewer) {
        setViewer({ ...viewer, application: String(payload.application || "Demo application submitted.") });
        return { ok: true };
      }
      if (action === "availability" && viewer) {
        setViewer({ ...viewer, online: Boolean(payload.online) });
        return { ok: true };
      }
      if (action === "profile" && viewer) {
        setViewer({ ...viewer, name: String(payload.name || viewer.name), address: String(payload.address || "") });
        return { ok: true };
      }
      if (action === "order") {
        const items = Array.isArray(payload.items) ? payload.items : [];
        const mapped = items.map((entry) => {
          const found = products.find((p) => p.id === entry.product);
          return { product: String(entry.product ?? ""), name: found?.name ?? "Farm item", quantity: Number(entry.quantity ?? 1) };
        });
        const total = mapped.reduce((sum, item) => {
          const found = products.find((p) => p.id === item.product);
          return sum + (found?.price ?? 0) * item.quantity;
        }, 0);
        orders = [
          {
            id: `preview-ord-${Date.now().toString().slice(-4)}`,
            state: "Order Placed",
            total,
            area: String(payload.area || "Bengaluru, Karnataka"),
            address: String(payload.address || ""),
            date: payload.date ? String(payload.date) : void 0,
            createdAt: (/* @__PURE__ */ new Date()).toISOString(),
            assigned: false,
            items: mapped
          },
          ...orders
        ];
        return { ok: true };
      }
      if (action === "order-state") {
        const id = String(payload.id ?? "");
        const state = String(payload.state ?? "");
        orders = orders.map((o) => {
          if (o.id !== id) return o;
          const assigned = payload.claim === true ? true : o.assigned;
          const code = state === "Out for Delivery" ? o.code ?? "482913" : o.code;
          const nextState = fulfillment.includes(state) || state === "Cancelled" ? state : o.state;
          return { ...o, state: nextState, assigned, code };
        });
        return { ok: true };
      }
      if (action === "book") {
        const farm = farms.find((f) => f.id === payload.id);
        bookings = [
          {
            id: `preview-book-${Date.now().toString().slice(-4)}`,
            name: farm?.name ?? "Farm visit",
            date: String(payload.date || "2027-01-15"),
            guests: Number(payload.guests || 1),
            state: "Requested"
          },
          ...bookings
        ];
        return { ok: true };
      }
      if (action === "booking-state") {
        const id = String(payload.id ?? "");
        const state = String(payload.state ?? "Cancelled");
        bookings = bookings.map((b) => b.id === id ? { ...b, state } : b);
        return { ok: true };
      }
      if (action === "product") {
        const id = String(payload.id ?? "");
        const next = {
          id: id || `preview-prod-${Date.now().toString().slice(-4)}`,
          name: String(payload.name || "New product"),
          category: String(payload.category || "Vegetables"),
          farm: String(payload.farm || "Green Acres Farm"),
          area: String(payload.area || "Bengaluru, Karnataka"),
          price: Number(payload.price || 1e3),
          stock: Number(payload.stock || 0),
          unit: String(payload.unit || "unit"),
          description: String(payload.description || ""),
          image: "/farmforus/harvest.webp",
          sample: false,
          cash: Boolean(payload.cash),
          harvest: payload.harvest ? String(payload.harvest) : void 0,
          certification: payload.certification ? String(payload.certification) : void 0
        };
        products = id ? products.map((p) => p.id === id ? { ...p, ...next } : p) : [next, ...products];
        return { ok: true };
      }
      if (action === "farm") {
        const id = String(payload.id ?? "");
        const next = {
          id: id || `preview-farm-${Date.now().toString().slice(-4)}`,
          name: String(payload.name || "New farm"),
          area: String(payload.area || "Bengaluru, Karnataka"),
          description: String(payload.description || ""),
          experience: String(payload.experience || "Guided farm tour"),
          price: Number(payload.price || 0),
          capacity: Number(payload.capacity || 1),
          image: "/farmforus/farm-visit.webp",
          sample: false
        };
        farms = id ? farms.map((f) => f.id === id ? { ...f, ...next } : f) : [next, ...farms];
        return { ok: true };
      }
      return { ok: true };
    }
  };
  return {
    adapter,
    setViewerRole(role, approved = true) {
      viewer = role ? viewerForRole(role, approved) : null;
    }
  };
}
