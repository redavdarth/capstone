// Configuration file for Clever Clothing Supabase Integration
// Replace these values with your actual Supabase project credentials

const CONFIG = {
    // Supabase Configuration
    SUPABASE: {
        URL: 'https://your-project-ref.supabase.co',
        ANON_KEY: 'your-anon-key-here',
        SERVICE_ROLE_KEY: 'your-service-role-key-here' // Only for admin operations
    },
    
    // Storage Buckets
    STORAGE: {
        PRODUCT_IMAGES: 'product-images',
        VERIFICATION_PHOTOS: 'verification-photos',
        INVOICE_DOCUMENTS: 'invoice-documents',
        REPORT_FILES: 'report-files'
    },
    
    // Application Settings
    APP: {
        NAME: 'Clever Clothing',
        VERSION: '2.0.0',
        CURRENCY: 'PHP',
        CURRENCY_SYMBOL: '₱',
        DEFAULT_DELIVERY_FEE: 50,
        RESELLER_COMMISSION: 15,
        MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
        ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp']
    },
    
    // Business Rules
    BUSINESS: {
        MIN_STOCK_ALERT: 10,
        MAX_HEAD_ADMINS: 2,
        ORDER_EXPIRY_DAYS: 30,
        INVOICE_VALIDITY_DAYS: 90,
        SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
        MAX_CART_ITEMS: 50
    },
    
    // API Endpoints (if using custom server)
    API: {
        BASE_URL: window.location.origin,
        ENDPOINTS: {
            HEALTH: '/api/health',
            PRODUCTS: '/api/products',
            ORDERS: '/api/orders',
            CUSTOMERS: '/api/customers',
            UPLOAD: '/api/upload',
            NOTIFICATIONS: '/api/notifications'
        }
    },
    
    // UI Configuration
    UI: {
        THEME: 'modern',
        ANIMATION_DURATION: 300,
        NOTIFICATION_TIMEOUT: 3000,
        LOADING_TIMEOUT: 30000,
        PAGINATION_SIZE: 20,
        SEARCH_DEBOUNCE: 500
    },
    
    // Feature Flags
    FEATURES: {
        REAL_TIME_UPDATES: true,
        PUSH_NOTIFICATIONS: false,
        EMAIL_NOTIFICATIONS: true,
        INVENTORY_ALERTS: true,
        ANALYTICS_DASHBOARD: true,
        EXPORT_FUNCTIONALITY: true,
        BULK_OPERATIONS: true,
        ADVANCED_SEARCH: true
    },
    
    // Development/Production Environment Detection
    ENVIRONMENT: {
        IS_PRODUCTION: window.location.hostname !== 'localhost',
        DEBUG_MODE: window.location.hostname === 'localhost',
        LOG_LEVEL: window.location.hostname === 'localhost' ? 'debug' : 'error'
    }
};

// Environment-specific configurations
if (CONFIG.ENVIRONMENT.IS_PRODUCTION) {
    // Production-specific settings
    CONFIG.APP.SESSION_TIMEOUT = 8 * 60 * 60 * 1000; // 8 hours in production
    CONFIG.UI.ANIMATION_DURATION = 200; // Faster animations in production
} else {
    // Development-specific settings
    CONFIG.FEATURES.PUSH_NOTIFICATIONS = false; // Disable in development
    CONFIG.UI.NOTIFICATION_TIMEOUT = 5000; // Longer notifications in development
}

// Validation functions
const ConfigValidator = {
    validateSupabaseConfig() {
        const required = ['URL', 'ANON_KEY'];
        const missing = required.filter(key => !CONFIG.SUPABASE[key] || CONFIG.SUPABASE[key].includes('your-'));
        
        if (missing.length > 0) {
            console.warn('⚠️ Missing Supabase configuration:', missing);
            return false;
        }
        
        return true;
    },
    
    validateStorageBuckets() {
        const buckets = Object.values(CONFIG.STORAGE);
        return buckets.every(bucket => bucket && bucket.length > 0);
    },
    
    validateConfiguration() {
        const supabaseValid = this.validateSupabaseConfig();
        const storageValid = this.validateStorageBuckets();
        
        if (!supabaseValid) {
            console.error('❌ Supabase configuration is incomplete');
        }
        
        if (!storageValid) {
            console.error('❌ Storage bucket configuration is incomplete');
        }
        
        return supabaseValid && storageValid;
    }
};

// Helper functions for configuration
const ConfigHelpers = {
    getSupabaseClient() {
        if (window.supabase && ConfigValidator.validateSupabaseConfig()) {
            return window.supabase.createClient(CONFIG.SUPABASE.URL, CONFIG.SUPABASE.ANON_KEY);
        }
        return null;
    },
    
    getStorageBucket(type) {
        return CONFIG.STORAGE[type.toUpperCase()] || CONFIG.STORAGE.PRODUCT_IMAGES;
    },
    
    formatCurrency(amount) {
        return `${CONFIG.APP.CURRENCY_SYMBOL}${parseFloat(amount).toFixed(2)}`;
    },
    
    validateImageFile(file) {
        if (!file) return { valid: false, error: 'No file provided' };
        
        if (file.size > CONFIG.APP.MAX_IMAGE_SIZE) {
            return { valid: false, error: 'File size exceeds 5MB limit' };
        }
        
        if (!CONFIG.APP.ALLOWED_IMAGE_TYPES.includes(file.type)) {
            return { valid: false, error: 'Invalid file type. Only JPEG, PNG, and WebP are allowed.' };
        }
        
        return { valid: true };
    },
    
    isFeatureEnabled(featureName) {
        return CONFIG.FEATURES[featureName.toUpperCase()] || false;
    },
    
    log(level, message, data = null) {
        if (CONFIG.ENVIRONMENT.DEBUG_MODE || level === 'error') {
            const timestamp = new Date().toISOString();
            const logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
            
            switch (level) {
                case 'error':
                    console.error(logMessage, data);
                    break;
                case 'warn':
                    console.warn(logMessage, data);
                    break;
                case 'info':
                    console.info(logMessage, data);
                    break;
                default:
                    console.log(logMessage, data);
            }
        }
    }
};

// Environment Setup Instructions
const SETUP_INSTRUCTIONS = {
    SUPABASE_SETUP: `
        1. Create a new project at https://supabase.com/dashboard
        2. Go to Project Settings > API
        3. Copy your Project URL and anon public key
        4. Replace the values in CONFIG.SUPABASE
        5. Run the database-schema.sql file in the SQL Editor
        6. Create the required storage buckets in Storage section
        7. Configure RLS policies for security
    `,
    
    STORAGE_SETUP: `
        Required Storage Buckets:
        - product-images: For product photos (public access)
        - verification-photos: For customer ID/selfie uploads (private access)
        - invoice-documents: For generated invoices (private access)
        - report-files: For admin reports (private access)
    `,
    
    ENVIRONMENT_SETUP: `
        Development:
        - Set DEBUG_MODE to true
        - Use localhost URLs
        - Enable all logging
        
        Production:
        - Set IS_PRODUCTION to true
        - Use production URLs
        - Limit logging to errors only
        - Enable performance optimizations
    `
};

// Initialize configuration validation
document.addEventListener('DOMContentLoaded', () => {
    const isValid = ConfigValidator.validateConfiguration();
    
    if (!isValid) {
        console.group('🔧 Configuration Setup Required');
        console.log(SETUP_INSTRUCTIONS.SUPABASE_SETUP);
        console.log(SETUP_INSTRUCTIONS.STORAGE_SETUP);
        console.log(SETUP_INSTRUCTIONS.ENVIRONMENT_SETUP);
        console.groupEnd();
    } else {
        console.log('✅ Configuration validated successfully');
    }
    
    ConfigHelpers.log('info', 'Application configuration loaded', {
        environment: CONFIG.ENVIRONMENT.IS_PRODUCTION ? 'production' : 'development',
        features: Object.entries(CONFIG.FEATURES).filter(([_, enabled]) => enabled).map(([name]) => name)
    });
});

// Export configuration
window.CONFIG = CONFIG;
window.ConfigValidator = ConfigValidator;
window.ConfigHelpers = ConfigHelpers;

// For module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        CONFIG,
        ConfigValidator,
        ConfigHelpers,
        SETUP_INSTRUCTIONS
    };
}