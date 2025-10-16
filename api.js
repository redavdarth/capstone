// API Layer for Clever Clothing with Supabase Integration
// This file provides a comprehensive API interface for all application operations

class CleverClothingAPI {
    constructor(supabaseClient) {
        this.supabase = supabaseClient;
        this.currentUser = null;
        
        // Listen for auth changes
        this.supabase.auth.onAuthStateChange((event, session) => {
            this.currentUser = session?.user || null;
            this.handleAuthChange(event, session);
        });
    }

    handleAuthChange(event, session) {
        console.log('Auth state changed:', event, session?.user?.email);
        
        // Emit custom event for UI updates
        const authEvent = new CustomEvent('authStateChange', {
            detail: { event, session }
        });
        document.dispatchEvent(authEvent);
    }

    // Utility Methods
    handleError(error) {
        console.error('API Error:', error);
        
        if (error.message) {
            return { success: false, error: error.message };
        }
        
        return { success: false, error: 'An unexpected error occurred' };
    }

    validateRequired(data, fields) {
        for (const field of fields) {
            if (!data[field]) {
                throw new Error(`${field} is required`);
            }
        }
    }

    // Authentication API
    async signUp(userData) {
        try {
            this.validateRequired(userData, ['email', 'password', 'name', 'phone']);
            
            // Create auth user
            const { data: authData, error: authError } = await this.supabase.auth.signUp({
                email: userData.email,
                password: userData.password,
                options: {
                    data: {
                        name: userData.name,
                        phone: userData.phone
                    }
                }
            });

            if (authError) throw authError;

            // Create customer profile
            if (authData.user) {
                const { error: profileError } = await this.supabase
                    .from('customers')
                    .insert([{
                        auth_id: authData.user.id,
                        name: userData.name,
                        email: userData.email,
                        phone: userData.phone,
                        address: '',
                        verification_status: 'unverified'
                    }]);

                if (profileError) {
                    console.error('Profile creation error:', profileError);
                    // Continue anyway - user can complete profile later
                }
            }

            return { success: true, data: authData };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async signIn(email, password) {
        try {
            const { data, error } = await this.supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async signOut() {
        try {
            const { error } = await this.supabase.auth.signOut();
            if (error) throw error;
            return { success: true };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async resetPassword(email) {
        try {
            const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/reset-password.html`
            });

            if (error) throw error;
            return { success: true };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async getCurrentUser() {
        try {
            const { data: { user }, error } = await this.supabase.auth.getUser();
            if (error) throw error;
            return { success: true, user };
        } catch (error) {
            return this.handleError(error);
        }
    }

    // Products API
    async getProducts(filters = {}) {
        try {
            let query = this.supabase
                .from('products')
                .select('*')
                .eq('is_active', true);

            if (filters.category && filters.category !== 'all') {
                query = query.eq('category', filters.category);
            }

            if (filters.inStock) {
                query = query.gt('stock', 0);
            }

            query = query.order('created_at', { ascending: false });

            const { data, error } = await query;
            if (error) throw error;

            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async getProduct(id) {
        try {
            const { data, error } = await this.supabase
                .from('products')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async createProduct(productData) {
        try {
            this.validateRequired(productData, ['name', 'price', 'description', 'category']);

            const { data, error } = await this.supabase
                .from('products')
                .insert([{
                    ...productData,
                    is_active: true,
                    stock: productData.stock || 0
                }])
                .select()
                .single();

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async updateProduct(id, productData) {
        try {
            const { data, error } = await this.supabase
                .from('products')
                .update(productData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async deleteProduct(id) {
        try {
            // Soft delete by setting is_active to false
            const { error } = await this.supabase
                .from('products')
                .update({ is_active: false })
                .eq('id', id);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async updateProductStock(id, stock) {
        try {
            const { data, error } = await this.supabase
                .from('products')
                .update({ stock })
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    // Customers API
    async getCustomers(filters = {}) {
        try {
            let query = this.supabase
                .from('customers')
                .select('*')
                .eq('is_active', true);

            if (filters.search) {
                query = query.or(`name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`);
            }

            query = query.order('created_at', { ascending: false });

            const { data, error } = await query;
            if (error) throw error;

            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async getCustomer(id) {
        try {
            const { data, error } = await this.supabase
                .from('customers')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async createCustomer(customerData) {
        try {
            this.validateRequired(customerData, ['name', 'email', 'phone']);

            const { data, error } = await this.supabase
                .from('customers')
                .insert([{
                    ...customerData,
                    is_active: true,
                    verification_status: 'unverified'
                }])
                .select()
                .single();

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async updateCustomer(id, customerData) {
        try {
            const { data, error } = await this.supabase
                .from('customers')
                .update(customerData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    // Orders API
    async getOrders(filters = {}) {
        try {
            let query = this.supabase
                .from('orders')
                .select(`
                    *,
                    order_items (
                        *,
                        products (name, image_url)
                    ),
                    customers (name, email, phone)
                `);

            if (filters.status && filters.status !== 'all') {
                query = query.eq('status', filters.status);
            }

            if (filters.customer_id) {
                query = query.eq('customer_id', filters.customer_id);
            }

            if (filters.date_from) {
                query = query.gte('created_at', filters.date_from);
            }

            if (filters.date_to) {
                query = query.lte('created_at', filters.date_to);
            }

            query = query.order('created_at', { ascending: false });

            const { data, error } = await query;
            if (error) throw error;

            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async getOrder(id) {
        try {
            const { data, error } = await this.supabase
                .from('orders')
                .select(`
                    *,
                    order_items (
                        *,
                        products (name, image_url)
                    ),
                    customers (*)
                `)
                .eq('id', id)
                .single();

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async createOrder(orderData) {
        try {
            this.validateRequired(orderData, ['customer_id', 'total_amount', 'delivery_method', 'payment_method', 'items']);

            // Generate order number
            const orderNumber = `CC${Date.now()}`;

            // Create the order
            const { data: order, error: orderError } = await this.supabase
                .from('orders')
                .insert([{
                    order_number: orderNumber,
                    customer_id: orderData.customer_id,
                    total_amount: orderData.total_amount,
                    delivery_method: orderData.delivery_method,
                    delivery_fee: orderData.delivery_fee || 0,
                    payment_method: orderData.payment_method,
                    payment_type: orderData.payment_type,
                    customer_data: orderData.customer_data,
                    delivery_data: orderData.delivery_data,
                    status: 'pending'
                }])
                .select()
                .single();

            if (orderError) throw orderError;

            // Create order items
            const orderItems = orderData.items.map(item => ({
                order_id: order.id,
                product_id: item.id,
                quantity: item.quantity,
                size: item.size,
                unit_price: item.price,
                total_price: item.price * item.quantity
            }));

            const { error: itemsError } = await this.supabase
                .from('order_items')
                .insert(orderItems);

            if (itemsError) throw itemsError;

            // Update product stock
            for (const item of orderData.items) {
                await this.updateProductStock(item.id, -item.quantity);
            }

            return { success: true, data: order };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async updateOrderStatus(id, status) {
        try {
            const { data, error } = await this.supabase
                .from('orders')
                .update({ status })
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    // File Upload API
    async uploadFile(bucket, file, path = null) {
        try {
            if (!file) throw new Error('File is required');
            
            // Generate unique filename if path not provided
            if (!path) {
                const fileExt = file.name.split('.').pop();
                path = `${bucket}-${Date.now()}.${fileExt}`;
            }

            const { data, error } = await this.supabase.storage
                .from(bucket)
                .upload(path, file, {
                    cacheControl: '3600',
                    upsert: false
                });

            if (error) throw error;

            // Get public URL
            const { data: urlData } = this.supabase.storage
                .from(bucket)
                .getPublicUrl(data.path);

            return { 
                success: true, 
                data: { 
                    path: data.path, 
                    publicUrl: urlData.publicUrl 
                } 
            };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async deleteFile(bucket, path) {
        try {
            const { error } = await this.supabase.storage
                .from(bucket)
                .remove([path]);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            return this.handleError(error);
        }
    }

    // Admin/Member API
    async getMembers() {
        try {
            const { data, error } = await this.supabase
                .from('members')
                .select('*')
                .eq('is_active', true)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async createMember(memberData) {
        try {
            this.validateRequired(memberData, ['username', 'email', 'password', 'role']);

            // Check head admin limit
            if (memberData.role === 'head_admin') {
                const { count } = await this.supabase
                    .from('members')
                    .select('id', { count: 'exact' })
                    .eq('role', 'head_admin')
                    .eq('is_active', true);

                if (count >= 2) {
                    throw new Error('Maximum 2 Head Admins allowed');
                }
            }

            // Create auth user
            const { data: authData, error: authError } = await this.supabase.auth.admin.createUser({
                email: memberData.email,
                password: memberData.password,
                email_confirm: true
            });

            if (authError) throw authError;

            // Create member record
            const { data, error } = await this.supabase
                .from('members')
                .insert([{
                    auth_id: authData.user.id,
                    username: memberData.username,
                    email: memberData.email,
                    role: memberData.role,
                    is_active: true
                }])
                .select()
                .single();

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async adminSignIn(email, password) {
        try {
            // Sign in with Supabase
            const { data: authData, error: authError } = await this.supabase.auth.signInWithPassword({
                email,
                password
            });

            if (authError) throw authError;

            // Verify admin status
            const { data: memberData, error: memberError } = await this.supabase
                .from('members')
                .select('*')
                .eq('auth_id', authData.user.id)
                .eq('is_active', true)
                .single();

            if (memberError || !memberData) {
                throw new Error('Access denied. Admin account required.');
            }

            // Update last login
            await this.supabase
                .from('members')
                .update({ last_login: new Date().toISOString() })
                .eq('id', memberData.id);

            return { 
                success: true, 
                data: {
                    user: authData.user,
                    member: memberData
                }
            };
        } catch (error) {
            return this.handleError(error);
        }
    }

    // Notifications API
    async createNotification(notificationData) {
        try {
            this.validateRequired(notificationData, ['title', 'message']);

            const { data, error } = await this.supabase
                .from('notifications')
                .insert([notificationData])
                .select()
                .single();

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async getNotifications(userId = null, role = null) {
        try {
            let query = this.supabase
                .from('notifications')
                .select('*')
                .eq('is_read', false);

            if (userId) {
                query = query.eq('specific_user', userId);
            } else if (role) {
                query = query.eq('target_role', role).is('specific_user', null);
            }

            query = query.order('created_at', { ascending: false });

            const { data, error } = await query;
            if (error) throw error;

            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async markNotificationRead(id) {
        try {
            const { error } = await this.supabase
                .from('notifications')
                .update({ is_read: true })
                .eq('id', id);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            return this.handleError(error);
        }
    }

    // Settings API
    async getSettings() {
        try {
            const { data, error } = await this.supabase
                .from('settings')
                .select('key, value');

            if (error) throw error;

            // Convert to key-value object
            const settings = {};
            data.forEach(setting => {
                settings[setting.key] = setting.value;
            });

            return { success: true, data: settings };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async updateSetting(key, value) {
        try {
            const { data, error } = await this.supabase
                .from('settings')
                .upsert([{
                    key,
                    value,
                    updated_by: this.currentUser?.id
                }])
                .select()
                .single();

            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            return this.handleError(error);
        }
    }

    // Analytics API
    async getDashboardStats(dateRange = {}) {
        try {
            const results = await Promise.all([
                this.getOrderStats(dateRange),
                this.getRevenueStats(dateRange),
                this.getCustomerStats(dateRange),
                this.getProductStats()
            ]);

            return {
                success: true,
                data: {
                    orders: results[0].data,
                    revenue: results[1].data,
                    customers: results[2].data,
                    products: results[3].data
                }
            };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async getOrderStats(dateRange = {}) {
        try {
            let query = this.supabase.from('orders').select('id, status, created_at');

            if (dateRange.start) {
                query = query.gte('created_at', dateRange.start);
            }
            if (dateRange.end) {
                query = query.lte('created_at', dateRange.end);
            }

            const { data, error } = await query;
            if (error) throw error;

            const stats = {
                total: data.length,
                pending: data.filter(o => o.status === 'pending').length,
                processing: data.filter(o => o.status === 'processing').length,
                completed: data.filter(o => o.status === 'completed').length,
                cancelled: data.filter(o => o.status === 'cancelled').length
            };

            return { success: true, data: stats };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async getRevenueStats(dateRange = {}) {
        try {
            let query = this.supabase.from('orders').select('total_amount, created_at');

            if (dateRange.start) {
                query = query.gte('created_at', dateRange.start);
            }
            if (dateRange.end) {
                query = query.lte('created_at', dateRange.end);
            }

            const { data, error } = await query;
            if (error) throw error;

            const total = data.reduce((sum, order) => sum + order.total_amount, 0);

            return { success: true, data: { total, orders: data } };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async getCustomerStats(dateRange = {}) {
        try {
            let query = this.supabase.from('customers').select('id, created_at');

            if (dateRange.start) {
                query = query.gte('created_at', dateRange.start);
            }
            if (dateRange.end) {
                query = query.lte('created_at', dateRange.end);
            }

            const { data, error } = await query;
            if (error) throw error;

            return { success: true, data: { total: data.length, customers: data } };
        } catch (error) {
            return this.handleError(error);
        }
    }

    async getProductStats() {
        try {
            const { data, error } = await this.supabase
                .from('products')
                .select('id, stock, is_active')
                .eq('is_active', true);

            if (error) throw error;

            const stats = {
                total: data.length,
                inStock: data.filter(p => p.stock > 0).length,
                lowStock: data.filter(p => p.stock > 0 && p.stock <= 10).length,
                outOfStock: data.filter(p => p.stock === 0).length
            };

            return { success: true, data: stats };
        } catch (error) {
            return this.handleError(error);
        }
    }

    // Real-time subscriptions
    subscribeToTableChanges(tableName, callback) {
        return this.supabase
            .channel(tableName)
            .on('postgres_changes', 
                { event: '*', schema: 'public', table: tableName }, 
                callback
            )
            .subscribe();
    }

    unsubscribe(subscription) {
        if (subscription) {
            this.supabase.removeChannel(subscription);
        }
    }

    // Helper method to check if database is available
    async testConnection() {
        try {
            const { data, error } = await this.supabase
                .from('products')
                .select('count')
                .limit(1);

            if (error) throw error;
            return { success: true, message: 'Database connection successful' };
        } catch (error) {
            return this.handleError(error);
        }
    }
}

// Initialize API when Supabase is available
let cleverAPI = null;

// Wait for Supabase to be available
function initializeAPI() {
    if (window.supabase) {
        const supabaseUrl = 'https://your-project.supabase.co';
        const supabaseKey = 'your-anon-key';
        const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);
        
        cleverAPI = new CleverClothingAPI(supabaseClient);
        
        // Test connection
        cleverAPI.testConnection().then(result => {
            if (result.success) {
                console.log('✅ Database connected successfully');
            } else {
                console.error('❌ Database connection failed:', result.error);
            }
        });
        
        return true;
    }
    return false;
}

// Try to initialize immediately or wait for DOMContentLoaded
if (!initializeAPI()) {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (!initializeAPI()) {
                console.error('Failed to initialize Supabase API');
            }
        }, 100);
    });
}

// Export API for global use
window.cleverAPI = cleverAPI;

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CleverClothingAPI, cleverAPI };
}