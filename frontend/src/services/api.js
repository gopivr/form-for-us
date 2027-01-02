// ============================================================================
// FresVeg API client. All requests go to the API gateway, which passes /api on
// to the marketplace service (backend/marketplace-service).
// ============================================================================

const TOKEN_KEY = 'fresveg_jwt_token';
const REFRESH_TOKEN_KEY = 'fresveg_refresh_token';

/** Sent on window when the session has ended and the person has to sign in again. */
export const SESSION_EXPIRED_EVENT = 'fresveg_session_expired';

export function storeTokens({ token, refreshToken }) {
  localStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function clearTokens() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export const hasSession = () => Boolean(localStorage.getItem(TOKEN_KEY));

/**
 * Generates an RFC-compliant correlation ID for end-to-end request tracing.
 * @returns {string} Unique correlation identifier (e.g., 'fresveg-l3x9a-9k2j4')
 */
function generateCorrelationId() {
  const timestamp = Date.now().toString(36);
  const randomSuffix = Math.random().toString(36).substring(2, 9);
  return `fresveg-${timestamp}-${randomSuffix}`;
}

async function send(path, options, token) {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json, application/problem+json',
      'X-Correlation-ID': generateCorrelationId(),
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    }
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => ({}));
    // The marketplace service sends "error", the gateway sends RFC 9457 problem details.
    const err = new Error(problem.error || problem.detail || problem.title || `HTTP ${response.status}: ${response.statusText}`);
    err.status = response.status;
    err.problem = problem;
    throw err;
  }
  return response.json();
}

let refreshing = null;

/** Gets a new access token. Requests that fail at the same time share one refresh, because a refresh token works only once. */
function refreshSession() {
  refreshing ??= (async () => {
    try {
      const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
      if (!refreshToken) {
        throw Object.assign(new Error('Please sign in to continue.'), { status: 401 });
      }
      const tokens = await send('/api/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) });
      storeTokens(tokens);
      return tokens.token;
    } catch (err) {
      if (err.status === 401) {
        clearTokens();
        window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      }
      throw err;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

/** Sends a request with the access token, and renews the token once when it has expired. */
async function request(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  try {
    try {
      return await send(path, options, token);
    } catch (err) {
      if (err.status !== 401 || !token) throw err;
      const current = localStorage.getItem(TOKEN_KEY);
      return await send(path, options, current && current !== token ? current : await refreshSession());
    }
  } catch (err) {
    console.error(`API Error [${options.method || 'GET'} ${path}]:`, err.message);
    throw err;
  }
}

/** For signing in and resetting a password, where an old token must not get in the way. */
const requestWithoutToken = (path, body) => send(path, { method: 'POST', body: JSON.stringify(body) });

/**
 * Normalizes backend product schema into a consistent shape for UI components.
 * @param {object} item - Raw product object from backend
 * @returns {object} Normalized product
 */
function normalizeProduct(item) {
  if (!item) return item;
  const id = item.productId || item.id || `prod-${Date.now()}`;
  const rawStock = item.stockQuantity !== undefined ? item.stockQuantity : item.stock_quantity;
  const rawInitial = item.initialStock !== undefined ? item.initialStock : item.initial_stock;
  const stockQuantity = rawStock !== undefined && rawStock !== null ? Number(rawStock) : 100;
  const initialStock = rawInitial !== undefined && rawInitial !== null ? Math.max(stockQuantity, Number(rawInitial)) : Math.max(stockQuantity, 100);
  const rawMinQty = item.minOrderQty !== undefined ? item.minOrderQty : item.min_order_qty;
  const minOrderQty = rawMinQty !== undefined && rawMinQty !== null && Number(rawMinQty) > 0 ? Math.max(1, Math.floor(Number(rawMinQty))) : 1;

  return {
    ...item,
    id,
    productId: id,
    name: item.name || 'Fresh Produce',
    description: item.description || '',
    category: item.categoryName || item.category || 'Vegetables',
    price: Number(item.price || item.basePrice || 4.99),
    mrp: Number(item.mrp || (item.price ? (item.price * 1.25).toFixed(2) : 6.99)),
    unit: item.unit || item.baseUnit || 'kg',
    stockQuantity,
    initialStock,
    minOrderQty,
    image: (item.images && item.images.length > 0 ? item.images[0] : item.image) || '/cherry_tomatoes.png',
    vendor: item.vendorName || item.vendor || 'FarmForUs Direct Farm',
    organic: item.organic !== undefined ? item.organic : true,
    rating: Number(item.rating || 4.8)
  };
}

/**
 * Normalizes category object structure.
 * @param {object} cat - Raw category object from backend
 * @returns {object} Normalized category
 */
function normalizeCategory(cat) {
  if (!cat) return cat;
  return {
    ...cat,
    id: cat.categoryId || cat.id || cat.code,
    name: cat.name || cat.code || 'Produce',
    image: cat.imageUrl || cat.image || '/cherry_tomatoes.png',
    description: cat.description || ''
  };
}

export const api = {
  // --- Accounts ---
  getAuthMe: () => request('/api/auth/me'),
  loginUser: (identifier, password, method = 'email') => {
    const value = (identifier || '').trim();
    const isPhone = method === 'phone' || (method !== 'email' && !value.includes('@'));
    return requestWithoutToken('/api/auth/login', isPhone ? { phone: value, password } : { email: value, password });
  },
  registerUser: (userData) => requestWithoutToken('/api/auth/register', userData),
  forgotPassword: (email) => requestWithoutToken('/api/auth/forgot-password', { email }),
  resetPassword: ({ email, otp, newPassword }) => requestWithoutToken('/api/auth/reset-password', { email, otp, newPassword }),
  sendVerificationOtp: (payload) => request('/api/auth/send-verification', { method: 'POST', body: JSON.stringify(payload) }),
  verifyContactOtp: (payload) => request('/api/auth/verify-contact', { method: 'POST', body: JSON.stringify(payload) }),
  updateUserProfile: (uid, profileData) => request(`/api/auth/user/${encodeURIComponent(uid)}`, { method: 'PUT', body: JSON.stringify(profileData) }),
  getPublicShops: () => request('/api/auth/public-shops').then(byVendor => Object.values(byVendor).flat()).catch(() => []),
  getVendorBankDetails: async ({ vendorId, shopName, vendorEmail } = {}) => {
    const query = new URLSearchParams(Object.entries({ vendorId, shopName, vendorEmail }).filter(([, value]) => value));
    return request(`/api/auth/vendor-bank-details?${query}`).catch(() => null);
  },

  // --- Administration ---
  getUsers: () => request('/api/auth/users').catch(() => []),
  updateUserRole: (uid, role) => request(`/api/auth/users/${encodeURIComponent(uid)}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),
  updateUserPermissions: (uid, permissions) => request(`/api/auth/users/${encodeURIComponent(uid)}/permissions`, { method: 'PUT', body: JSON.stringify({ permissions }) }),
  getRolesPermissions: () => request('/api/auth/roles-permissions'),
  updateRolesPermissions: (rolePermissions) => request('/api/auth/roles-permissions', { method: 'PUT', body: JSON.stringify({ rolePermissions }) }),
  getAdminAnalytics: () => request('/api/auth/admin/analytics'),

  // --- Products and categories ---
  getProducts: async () => (await request('/api/products')).map(normalizeProduct),
  addProduct: (productData) => request('/api/products', { method: 'POST', body: JSON.stringify(productData) }),
  updateProduct: (id, productData) => request(`/api/products/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(productData) }),
  updateProductStock: (id, stockData) => request(`/api/products/${encodeURIComponent(id)}/stock`, { method: 'PATCH', body: JSON.stringify(stockData) }),
  deleteProduct: (id) => request(`/api/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getCategories: async () => (await request('/api/products/categories')).map(normalizeCategory),
  addCategory: (name, image) => request('/api/products/categories', { method: 'POST', body: JSON.stringify({ name, image }) }),
  updateCategory: (oldName, name, image) => request(`/api/products/categories/${encodeURIComponent(oldName)}`, { method: 'PUT', body: JSON.stringify({ name, image }) }),
  deleteCategory: (name) => request(`/api/products/categories/${encodeURIComponent(name)}`, { method: 'DELETE' }),

  // --- Cart and orders ---
  getCart: (userId) => request(`/api/carts/${encodeURIComponent(userId)}`),
  saveCart: (userId, items, address, deliveryCoords = null) => request(`/api/carts/${encodeURIComponent(userId)}`, {
    method: 'POST',
    body: JSON.stringify({ items, address, deliveryCoords })
  }),
  getAllOrders: () => request('/api/orders').catch(() => []),
  getUserOrders: (userId) => request(`/api/orders/user/${encodeURIComponent(userId)}`).catch(() => []),
  getOrderById: (orderId) => request(`/api/orders/${encodeURIComponent(orderId)}`),
  placeOrder: (orderData) => request('/api/orders', { method: 'POST', body: JSON.stringify(orderData) }),
  updateOrderStatus: (orderId, status, extraFields = {}) => request(`/api/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status, ...extraFields })
  }),
  verifyOrderPayment: (orderId) => request(`/api/orders/${encodeURIComponent(orderId)}/verify-payment`, { method: 'PUT', body: '{}' }),
  updateDeliveryLocation: (orderId, lat, lng, meta = {}) => request(`/api/orders/${encodeURIComponent(orderId)}/location`, {
    method: 'PUT',
    body: JSON.stringify({ lat, lng, ...meta })
  }),

  // --- Notifications API ---
  getNotifications: (userId) => request(`/api/notifications/user/${userId}`).catch(() => []),
  createNotification: (notifData) => request('/api/notifications', { method: 'POST', body: JSON.stringify(notifData) }).catch(() => ({})),
  markNotificationRead: (id) => request(`/api/notifications/${id}/read`, { method: 'PUT' }).catch(() => ({})),
  markAllNotificationsRead: (userId) => request(`/api/notifications/user/${userId}/read-all`, { method: 'PUT' }).catch(() => ({})),
  deleteNotification: (id) => request(`/api/notifications/${id}`, { method: 'DELETE' }).catch(() => ({})),

  // --- Farms & Agri-Tourism API ---
  getFarms: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/farms${query ? `?${query}` : ''}`).catch(() => []);
  },
  saveFarm: (farmData) => request('/api/farms', { method: 'POST', body: JSON.stringify(farmData) }),
  deleteFarm: (id) => request(`/api/farms/${id}`, { method: 'DELETE' }),
  getFarmBookings: () => request('/api/farms/bookings/all').catch(() => []),
  createFarmBooking: (bookingData) => request('/api/farms/bookings', { method: 'POST', body: JSON.stringify(bookingData) }),
  cancelFarmBooking: (bookingId, reason) => request(`/api/farms/bookings/${encodeURIComponent(bookingId)}/cancel`, {
    method: 'POST',
    body: JSON.stringify({ reason })
  }),
  deleteFarmBooking: (bookingId) => request(`/api/farms/bookings/${bookingId}`, { method: 'DELETE' }),
  getFarmReviews: (farmId) => request(`/api/farms/${farmId}/reviews`).catch(() => []),
  createFarmReview: (reviewData) => request(`/api/farms/${reviewData.farmId || reviewData.farm_id}/reviews`, { method: 'POST', body: JSON.stringify(reviewData) }),
  deleteFarmReview: (reviewId) => request(`/api/farms/reviews/${reviewId}`, { method: 'DELETE' }),

  // --- Farm Subscription Plans API (1 Mo, 3 Mos, 6 Mos) ---
  getSubscriptionPlans: () => request('/api/subscriptions/plans'),
  getVendorSubscriptionStatus: (vendorId) => request(`/api/subscriptions/status/${encodeURIComponent(vendorId)}`),
  getSubscriptionHistory: (vendorId) => request(`/api/subscriptions/history/${encodeURIComponent(vendorId)}`).catch(() => ({ history: [] })),
  subscribeToFarmPlan: (data) => request('/api/subscriptions/subscribe', { method: 'POST', body: JSON.stringify(data) }),
  cancelFarmSubscription: (vendorId) => request('/api/subscriptions/cancel', { method: 'POST', body: JSON.stringify({ vendorId }) }),

  // Bank transfers that an administrator has to look for on the account.
  getPendingSubscriptions: () => request('/api/subscriptions/admin/pending'),
  decideSubscription: (id, paid) => request(`/api/subscriptions/admin/${encodeURIComponent(id)}/${paid ? 'approve' : 'reject'}`, { method: 'POST', body: '{}' }),

  // --- Paystack Payment Gateway API ---
  initiatePaystackPayment: (paymentData) => request('/api/payment/paystack/initialize', {
    method: 'POST',
    body: JSON.stringify(paymentData)
  }),
  verifyPaystackPayment: (reference) => request(`/api/payment/paystack/verify/${encodeURIComponent(reference)}`),

  // --- Vendor Payouts & Platform Commission Ledger API ---
  getVendorPayouts: (vendorId) => request(`/api/payouts/vendor/${encodeURIComponent(vendorId)}`),
  getAdminPayoutSummary: () => request('/api/payouts/admin/summary'),
  getAllPayouts: (status) => request(`/api/payouts/admin/all${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  disbursePayout: (payoutId, data = {}) => request(`/api/payouts/${encodeURIComponent(payoutId)}/disburse`, {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  getCommissionSettings: () => request('/api/payouts/settings'),
  updateCommissionSettings: (defaultRate) => request('/api/payouts/settings', {
    method: 'PUT',
    body: JSON.stringify({ defaultRate })
  })
};

