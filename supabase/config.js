// Supabase Configuration
// Replace these with your actual Supabase project credentials
const SUPABASE_CONFIG = {
  url: 'YOUR_SUPABASE_URL', // Replace with your Supabase URL
  anon_key: 'YOUR_SUPABASE_ANON_KEY', // Replace with your Supabase anon key
  service_role_key: 'YOUR_SUPABASE_SERVICE_ROLE_KEY' // Replace with your service role key (for admin operations)
};

// Database table names
const TABLES = {
  PRODUCTS: 'products',
  CUSTOMERS: 'customers', 
  ORDERS: 'orders',
  ORDER_ITEMS: 'order_items',
  ADMINS: 'admins',
  INVENTORY: 'inventory',
  INVOICES: 'invoices',
  REQUESTS: 'requests',
  REPORTS: 'reports',
  SETTINGS: 'settings'
};

// Storage bucket names
const STORAGE_BUCKETS = {
  PRODUCT_IMAGES: 'product-images',
  CUSTOMER_DOCUMENTS: 'customer-documents',
  INVOICES: 'invoices',
  REPORTS: 'reports'
};

// Export configuration
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SUPABASE_CONFIG, TABLES, STORAGE_BUCKETS };
} else {
  window.SUPABASE_CONFIG = SUPABASE_CONFIG;
  window.TABLES = TABLES;
  window.STORAGE_BUCKETS = STORAGE_BUCKETS;
}