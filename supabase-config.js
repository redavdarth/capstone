// Supabase Configuration and Client Setup
// This file contains the Supabase client configuration and database utilities

// Supabase client configuration
const SUPABASE_URL = 'https://your-project-ref.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key';

// Initialize Supabase client
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Database helper functions
class DatabaseService {
    constructor() {
        this.client = supabaseClient;
    }

    // Authentication methods
    async signUp(email, password, userData = {}) {
        try {
            const { data, error } = await this.client.auth.signUp({
                email,
                password,
                options: {
                    data: userData
                }
            });
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('SignUp error:', error);
            return { success: false, error: error.message };
        }
    }

    async signIn(email, password) {
        try {
            const { data, error } = await this.client.auth.signInWithPassword({
                email,
                password
            });
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('SignIn error:', error);
            return { success: false, error: error.message };
        }
    }

    async signOut() {
        try {
            const { error } = await this.client.auth.signOut();
            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('SignOut error:', error);
            return { success: false, error: error.message };
        }
    }

    async getCurrentUser() {
        try {
            const { data: { user }, error } = await this.client.auth.getUser();
            if (error) throw error;
            return { success: true, user };
        } catch (error) {
            console.error('Get user error:', error);
            return { success: false, error: error.message };
        }
    }

    async resetPassword(email) {
        try {
            const { error } = await this.client.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/reset-password`
            });
            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Reset password error:', error);
            return { success: false, error: error.message };
        }
    }

    // Products methods
    async getProducts() {
        try {
            const { data, error } = await this.client
                .from('products')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Get products error:', error);
            return { success: false, error: error.message };
        }
    }

    async getProduct(id) {
        try {
            const { data, error } = await this.client
                .from('products')
                .select('*')
                .eq('id', id)
                .single();
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Get product error:', error);
            return { success: false, error: error.message };
        }
    }

    async createProduct(productData) {
        try {
            const { data, error } = await this.client
                .from('products')
                .insert([productData])
                .select()
                .single();
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Create product error:', error);
            return { success: false, error: error.message };
        }
    }

    async updateProduct(id, productData) {
        try {
            const { data, error } = await this.client
                .from('products')
                .update(productData)
                .eq('id', id)
                .select()
                .single();
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Update product error:', error);
            return { success: false, error: error.message };
        }
    }

    async deleteProduct(id) {
        try {
            const { error } = await this.client
                .from('products')
                .delete()
                .eq('id', id);
            
            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Delete product error:', error);
            return { success: false, error: error.message };
        }
    }

    // Customers methods
    async getCustomers() {
        try {
            const { data, error } = await this.client
                .from('customers')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Get customers error:', error);
            return { success: false, error: error.message };
        }
    }

    async createCustomer(customerData) {
        try {
            const { data, error } = await this.client
                .from('customers')
                .insert([customerData])
                .select()
                .single();
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Create customer error:', error);
            return { success: false, error: error.message };
        }
    }

    async updateCustomer(id, customerData) {
        try {
            const { data, error } = await this.client
                .from('customers')
                .update(customerData)
                .eq('id', id)
                .select()
                .single();
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Update customer error:', error);
            return { success: false, error: error.message };
        }
    }

    // Orders methods
    async getOrders(filters = {}) {
        try {
            let query = this.client
                .from('orders')
                .select(`
                    *,
                    order_items (
                        *,
                        products (name, image)
                    ),
                    customers (*)
                `)
                .order('created_at', { ascending: false });

            if (filters.status) {
                query = query.eq('status', filters.status);
            }

            if (filters.customer_id) {
                query = query.eq('customer_id', filters.customer_id);
            }

            const { data, error } = await query;
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Get orders error:', error);
            return { success: false, error: error.message };
        }
    }

    async createOrder(orderData) {
        try {
            // Start a transaction
            const { data: order, error: orderError } = await this.client
                .from('orders')
                .insert([{
                    customer_id: orderData.customer_id,
                    total_amount: orderData.total_amount,
                    delivery_method: orderData.delivery_method,
                    delivery_fee: orderData.delivery_fee,
                    payment_method: orderData.payment_method,
                    payment_type: orderData.payment_type,
                    status: orderData.status || 'pending',
                    customer_data: orderData.customer_data,
                    delivery_data: orderData.delivery_data
                }])
                .select()
                .single();

            if (orderError) throw orderError;

            // Create order items
            const orderItems = orderData.items.map(item => ({
                order_id: order.id,
                product_id: item.product_id,
                quantity: item.quantity,
                size: item.size,
                unit_price: item.unit_price,
                total_price: item.total_price
            }));

            const { error: itemsError } = await this.client
                .from('order_items')
                .insert(orderItems);

            if (itemsError) throw itemsError;

            return { success: true, data: order };
        } catch (error) {
            console.error('Create order error:', error);
            return { success: false, error: error.message };
        }
    }

    async updateOrderStatus(orderId, status) {
        try {
            const { data, error } = await this.client
                .from('orders')
                .update({ status })
                .eq('id', orderId)
                .select()
                .single();
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Update order status error:', error);
            return { success: false, error: error.message };
        }
    }

    // Members methods (Admin users)
    async getMembers() {
        try {
            const { data, error } = await this.client
                .from('members')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Get members error:', error);
            return { success: false, error: error.message };
        }
    }

    async createMember(memberData) {
        try {
            const { data, error } = await this.client
                .from('members')
                .insert([memberData])
                .select()
                .single();
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Create member error:', error);
            return { success: false, error: error.message };
        }
    }

    // File upload methods
    async uploadFile(bucket, path, file) {
        try {
            const { data, error } = await this.client.storage
                .from(bucket)
                .upload(path, file, {
                    cacheControl: '3600',
                    upsert: false
                });
            
            if (error) throw error;
            return { success: true, data };
        } catch (error) {
            console.error('Upload file error:', error);
            return { success: false, error: error.message };
        }
    }

    async getPublicUrl(bucket, path) {
        try {
            const { data } = this.client.storage
                .from(bucket)
                .getPublicUrl(path);
            
            return { success: true, data };
        } catch (error) {
            console.error('Get public URL error:', error);
            return { success: false, error: error.message };
        }
    }

    // Real-time subscriptions
    subscribeToOrders(callback) {
        return this.client
            .channel('orders')
            .on('postgres_changes', 
                { event: '*', schema: 'public', table: 'orders' }, 
                callback
            )
            .subscribe();
    }

    subscribeToProducts(callback) {
        return this.client
            .channel('products')
            .on('postgres_changes', 
                { event: '*', schema: 'public', table: 'products' }, 
                callback
            )
            .subscribe();
    }

    // Utility methods
    formatError(error) {
        if (typeof error === 'string') return error;
        if (error?.message) return error.message;
        return 'An unexpected error occurred';
    }

    async testConnection() {
        try {
            const { data, error } = await this.client
                .from('products')
                .select('count')
                .limit(1);
            
            if (error) throw error;
            return { success: true, message: 'Database connection successful' };
        } catch (error) {
            console.error('Database connection test failed:', error);
            return { success: false, error: error.message };
        }
    }
}

// Initialize database service
const dbService = new DatabaseService();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DatabaseService, dbService, supabaseClient };
}

// Global availability
window.dbService = dbService;
window.supabaseClient = supabaseClient;