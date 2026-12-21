export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/AuthApi/login',
    REGISTER: '/api/AuthApi/register',
    ASSIGN_ROLE: '/api/AuthApi/AssignRole',
    REFRESH_TOKEN: '/api/AuthApi/refresh-token',
    FORGOT_PASSWORD: '/api/AuthApi/forgot-password',
    VERIFY_OTP: '/api/AuthApi/verify-otp',
    RESET_PASSWORD: '/api/AuthApi/reset-password',
  },
  PRODUCTS: {
    GET_ALL: '/api/Products',
    GET_BY_ID: (id: number | string): string => `/api/Products/${id}`,
    CREATE: '/api/Products/Create',
    UPDATE: '/api/Products/Update',
    DELETE: (id: number | string): string => `/api/Products/${id}`,
  },
  COUPONS: {
    GET_ALL: '/api/coupon',
    GET_BY_ID: (id: number | string): string => `/api/coupon/${id}`,
    GET_BY_CODE: '/api/coupon/GetByCouponCode',
    CREATE: '/api/coupon/Create',
    UPDATE: '/api/coupon/Update',
    DELETE: (id: number | string): string => `/api/coupon/${id}`,
  },
  CART: {
    GET_BY_USER: (userId: string): string => `/api/CartApi/GetCartByUserId/${userId}`,
    UPSERT: '/api/CartApi/CartUpsert',
    REMOVE: '/api/CartApi/RemoveCart',
    APPLY_COUPON: '/api/CartApi/ApplyCoupon',
    REMOVE_COUPON: '/api/CartApi/RemoveCoupon',
    CLEAR_CHECKOUT: '/api/CartApi/RemoveCartWhenCheckout',
  },
  ORDERS: {
    GET_ALL: '/api/OrderApi/GetAllOrder',
    GET_BY_ID: (id: number | string): string => `/api/OrderApi/GetOrder/${id}`,
    CREATE: '/api/OrderApi/CreateOrders',
    UPDATE_STATUS: (orderId: number | string): string => `/api/OrderApi/UpdateOrderStatus/${orderId}`,
  },
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'shopkart_access_token',
  REFRESH_TOKEN: 'shopkart_refresh_token',
  USER: 'shopkart_user',
  WISHLIST: 'shopkart_wishlist',
  REVIEWS: 'shopkart_reviews',
  PROFILE_ADDRESSES: 'shopkart_profile_addresses',
} as const;

export const ROUTE_PATHS = {
  HOME: '/',
  PRODUCTS: '/products',
  PRODUCT_DETAIL: '/products/:id',
  CART: '/cart',
  CHECKOUT: '/checkout',
  WISHLIST: '/wishlist',
  ORDERS: '/orders',
  PROFILE: '/profile',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  VERIFY_OTP: '/verify-otp',
  RESET_PASSWORD: '/reset-password',
  ADMIN_DASHBOARD: '/admin',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_COUPONS: '/admin/coupons',
  ADMIN_ORDERS: '/admin/orders',
} as const;
