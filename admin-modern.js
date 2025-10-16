// Modern Admin Dashboard with Supabase Integration
// This file replaces admin.js with database integration and real-time features

// Modern Admin Dashboard Class
class ModernAdminDashboard {
    constructor() {
        this.currentUser = null;
        this.currentSection = 'dashboard';
        this.supabase = null;
        this.db = null;
        this.realTimeSubscriptions = [];
        this.activityFeed = [];
        
        // Initialize when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeApp());
        } else {
            this.initializeApp();
        }
    }

    async initializeApp() {
        try {
            // Initialize Supabase
            await this.initializeSupabase();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Check database connection
            await this.checkDatabaseConnection();
            
            // Update current date
            this.updateCurrentDate();
            
            // Check authentication status
            await this.checkAuthStatus();
            
            console.log('Modern Admin Dashboard initialized successfully');
        } catch (error) {
            console.error('Failed to initialize admin dashboard:', error);
            this.showNotification('Failed to initialize dashboard', 'error');
        }
    }

    async initializeSupabase() {
        try {
            // Configuration (replace with your actual values)
            const supabaseUrl = 'https://your-project.supabase.co';
            const supabaseKey = 'your-anon-key';
            
            this.supabase = window.supabase.createClient(supabaseUrl, supabaseKey);
            
            // Create database service
            this.db = new ModernDatabaseService(this.supabase);
            
        } catch (error) {
            console.error('Supabase initialization failed:', error);
            throw error;
        }
    }

    async checkDatabaseConnection() {
        try {
            // Test database connection
            const { data, error } = await this.supabase
                .from('products')
                .select('count')
                .limit(1);
            
            const statusIcon = document.getElementById('statusIcon');
            const statusText = document.getElementById('statusText');
            const dbIndicator = document.getElementById('dbIndicator');
            
            if (error) {
                // Connection failed
                statusIcon.className = 'fas fa-circle text-danger';
                statusText.textContent = 'Database connection failed';
                if (dbIndicator) {
                    dbIndicator.className = 'fas fa-database text-danger';
                }
            } else {
                // Connection successful
                statusIcon.className = 'fas fa-circle text-success';
                statusText.textContent = 'Database connected';
                if (dbIndicator) {
                    dbIndicator.className = 'fas fa-database text-success';
                }
            }
        } catch (error) {
            console.error('Database connection test failed:', error);
            const statusIcon = document.getElementById('statusIcon');
            const statusText = document.getElementById('statusText');
            
            if (statusIcon && statusText) {
                statusIcon.className = 'fas fa-circle text-danger';
                statusText.textContent = 'Connection error';
            }
        }
    }

    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }

        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Global search
        const globalSearch = document.getElementById('globalSearch');
        if (globalSearch) {
            globalSearch.addEventListener('input', (e) => this.handleGlobalSearch(e.target.value));
        }

        // Modal close buttons
        document.querySelectorAll('.close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) this.closeModal(modal.id);
            });
        });

        // Modal background clicks
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });

        // Product form
        const productForm = document.getElementById('productForm');
        if (productForm) {
            productForm.addEventListener('submit', (e) => this.handleProductSubmit(e));
        }

        // Image upload handling
        const productImage = document.getElementById('productImage');
        if (productImage) {
            productImage.addEventListener('change', (e) => this.handleImageUpload(e));
        }

        // Filter controls
        this.setupFilterListeners();
        
        // Activity feed filters
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.filterActivity(e.target.dataset.filter));
        });
    }

    setupFilterListeners() {
        const filters = [
            'productCategoryFilter',
            'productStatusFilter', 
            'orderStatusFilter',
            'orderDateFilter'
        ];

        filters.forEach(filterId => {
            const element = document.getElementById(filterId);
            if (element) {
                element.addEventListener('change', () => this.applyFilters());
            }
        });
    }

    // Authentication
    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const loginBtn = document.querySelector('.login-btn');
        const errorDiv = document.getElementById('loginError');
        
        this.setLoadingState(loginBtn, true);
        errorDiv.style.display = 'none';
        
        try {
            // Sign in with Supabase Auth
            const { data, error } = await this.supabase.auth.signInWithPassword({
                email,
                password
            });
            
            if (error) throw error;
            
            // Check if user is admin/member
            const { data: memberData, error: memberError } = await this.supabase
                .from('members')
                .select('*')
                .eq('auth_id', data.user.id)
                .single();
            
            if (memberError || !memberData) {
                throw new Error('Access denied. Admin account required.');
            }
            
            this.currentUser = {
                ...data.user,
                role: memberData.role,
                username: memberData.username,
                member_id: memberData.id
            };
            
            // Update last login
            await this.supabase
                .from('members')
                .update({ last_login: new Date().toISOString() })
                .eq('id', memberData.id);
            
            await this.showDashboard();
            this.showNotification('Welcome back!', 'success');
            
        } catch (error) {
            console.error('Login error:', error);
            errorDiv.textContent = error.message || 'Login failed';
            errorDiv.style.display = 'block';
        } finally {
            this.setLoadingState(loginBtn, false);
        }
    }

    async handleLogout() {
        try {
            // Clean up real-time subscriptions
            this.cleanupSubscriptions();
            
            // Sign out from Supabase
            const { error } = await this.supabase.auth.signOut();
            if (error) throw error;
            
            this.currentUser = null;
            this.showLoginScreen();
            this.showNotification('Logged out successfully', 'info');
            
        } catch (error) {
            console.error('Logout error:', error);
            this.showNotification('Logout failed', 'error');
        }
    }

    async checkAuthStatus() {
        try {
            const { data: { user }, error } = await this.supabase.auth.getUser();
            
            if (error || !user) {
                this.showLoginScreen();
                return;
            }
            
            // Check if user is admin/member
            const { data: memberData, error: memberError } = await this.supabase
                .from('members')
                .select('*')
                .eq('auth_id', user.id)
                .single();
            
            if (memberError || !memberData) {
                this.showLoginScreen();
                return;
            }
            
            this.currentUser = {
                ...user,
                role: memberData.role,
                username: memberData.username,
                member_id: memberData.id
            };
            
            await this.showDashboard();
            
        } catch (error) {
            console.error('Auth check error:', error);
            this.showLoginScreen();
        }
    }

    showLoginScreen() {
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('dashboard').style.display = 'none';
    }

    async showDashboard() {
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('dashboard').style.display = 'flex';
        
        this.updateUserInfo();
        this.updateNavigationAccess();
        await this.loadDashboardData();
        this.setupRealTimeSubscriptions();
        this.showSection('dashboard');
    }

    updateUserInfo() {
        const usernameEl = document.getElementById('currentUser');
        const roleEl = document.getElementById('userRole');
        
        if (usernameEl && this.currentUser) {
            usernameEl.textContent = this.currentUser.username || this.currentUser.email;
        }
        
        if (roleEl && this.currentUser) {
            roleEl.textContent = this.currentUser.role === 'head_admin' ? 'Head Admin' : 'Reseller';
        }
    }

    updateNavigationAccess() {
        const isHeadAdmin = this.currentUser?.role === 'head_admin';
        
        // Show/hide navigation items based on role
        const navItems = {
            'customersNavItem': isHeadAdmin,
            'settingsNavItem': isHeadAdmin
        };
        
        Object.entries(navItems).forEach(([itemId, shouldShow]) => {
            const element = document.getElementById(itemId);
            if (element) {
                element.style.display = shouldShow ? 'block' : 'none';
            }
        });
    }

    // Dashboard Data Loading
    async loadDashboardData() {
        try {
            await Promise.all([
                this.updateStats(),
                this.loadRecentActivity(),
                this.updateItemCounts()
            ]);
        } catch (error) {
            console.error('Dashboard data loading error:', error);
        }
    }

    async updateStats() {
        try {
            // Load statistics from database
            const [ordersResult, revenueResult, customersResult, productsResult] = await Promise.all([
                this.supabase.from('orders').select('id', { count: 'exact' }),
                this.supabase.from('orders').select('total_amount'),
                this.supabase.from('customers').select('id', { count: 'exact' }),
                this.supabase.from('products').select('id', { count: 'exact' })
            ]);
            
            // Update order count
            if (ordersResult.count !== null) {
                document.getElementById('totalOrders').textContent = ordersResult.count;
            }
            
            // Update revenue
            if (revenueResult.data) {
                const totalRevenue = revenueResult.data.reduce((sum, order) => sum + order.total_amount, 0);
                document.getElementById('totalRevenue').textContent = `₱${totalRevenue.toFixed(2)}`;
            }
            
            // Update customer count
            if (customersResult.count !== null) {
                document.getElementById('totalCustomers').textContent = customersResult.count;
            }
            
            // Update product count
            if (productsResult.count !== null) {
                document.getElementById('totalProducts').textContent = productsResult.count;
            }
            
            // Check for low stock alerts
            await this.checkLowStockAlerts();
            
        } catch (error) {
            console.error('Stats update error:', error);
        }
    }

    async checkLowStockAlerts() {
        try {
            const { data: lowStockProducts } = await this.supabase
                .from('products')
                .select('*')
                .lt('stock', 10)
                .eq('is_active', true);
            
            const alertElement = document.getElementById('lowStockAlert');
            const inventoryAlert = document.getElementById('inventoryAlert');
            const stockAlert = document.getElementById('stockAlert');
            
            if (lowStockProducts && lowStockProducts.length > 0) {
                if (alertElement) alertElement.style.display = 'block';
                if (inventoryAlert) inventoryAlert.style.display = 'block';
                if (stockAlert) stockAlert.style.display = 'block';
            } else {
                if (alertElement) alertElement.style.display = 'none';
                if (inventoryAlert) inventoryAlert.style.display = 'none';
                if (stockAlert) stockAlert.style.display = 'none';
            }
        } catch (error) {
            console.error('Low stock check error:', error);
        }
    }

    async updateItemCounts() {
        try {
            const counts = await Promise.all([
                this.supabase.from('products').select('id', { count: 'exact' }),
                this.supabase.from('orders').select('id', { count: 'exact' }),
                this.supabase.from('customers').select('id', { count: 'exact' })
            ]);
            
            document.getElementById('productsCount').textContent = counts[0].count || 0;
            document.getElementById('ordersCount').textContent = counts[1].count || 0;
            document.getElementById('customersCount').textContent = counts[2].count || 0;
            
            // Update pending orders badge
            const { count: pendingCount } = await this.supabase
                .from('orders')
                .select('id', { count: 'exact' })
                .eq('status', 'pending');
            
            const badge = document.getElementById('pendingOrdersBadge');
            if (badge) {
                badge.textContent = pendingCount || 0;
                badge.style.display = pendingCount > 0 ? 'block' : 'none';
            }
            
        } catch (error) {
            console.error('Item counts update error:', error);
        }
    }

    // Real-time Features
    setupRealTimeSubscriptions() {
        try {
            // Subscribe to orders changes
            const ordersSubscription = this.supabase
                .channel('orders')
                .on('postgres_changes', 
                    { event: '*', schema: 'public', table: 'orders' }, 
                    (payload) => this.handleOrderChange(payload)
                )
                .subscribe();

            // Subscribe to products changes
            const productsSubscription = this.supabase
                .channel('products')
                .on('postgres_changes', 
                    { event: '*', schema: 'public', table: 'products' }, 
                    (payload) => this.handleProductChange(payload)
                )
                .subscribe();

            // Subscribe to customers changes
            const customersSubscription = this.supabase
                .channel('customers')
                .on('postgres_changes', 
                    { event: '*', schema: 'public', table: 'customers' }, 
                    (payload) => this.handleCustomerChange(payload)
                )
                .subscribe();

            this.realTimeSubscriptions = [ordersSubscription, productsSubscription, customersSubscription];

            // Update real-time indicator
            const indicator = document.getElementById('realTimeIndicator');
            if (indicator) {
                indicator.classList.add('active');
            }

        } catch (error) {
            console.error('Real-time setup error:', error);
        }
    }

    cleanupSubscriptions() {
        this.realTimeSubscriptions.forEach(subscription => {
            this.supabase.removeChannel(subscription);
        });
        this.realTimeSubscriptions = [];
        
        const indicator = document.getElementById('realTimeIndicator');
        if (indicator) {
            indicator.classList.remove('active');
        }
    }

    handleOrderChange(payload) {
        console.log('Order change:', payload);
        
        // Add to activity feed
        this.addActivity({
            type: 'order',
            event: payload.eventType,
            data: payload.new || payload.old,
            timestamp: new Date()
        });
        
        // Update stats
        this.updateStats();
        
        // Show notification for new orders
        if (payload.eventType === 'INSERT') {
            this.showNotification(`New order received: ${payload.new.order_number}`, 'info');
        }
    }

    handleProductChange(payload) {
        console.log('Product change:', payload);
        
        this.addActivity({
            type: 'product',
            event: payload.eventType,
            data: payload.new || payload.old,
            timestamp: new Date()
        });
        
        this.updateStats();
        
        // Reload products if on products page
        if (this.currentSection === 'products') {
            this.loadProductsData();
        }
    }

    handleCustomerChange(payload) {
        console.log('Customer change:', payload);
        
        this.addActivity({
            type: 'customer',
            event: payload.eventType,
            data: payload.new || payload.old,
            timestamp: new Date()
        });
        
        this.updateStats();
    }

    // Activity Feed
    addActivity(activity) {
        this.activityFeed.unshift(activity);
        
        // Keep only last 50 activities
        if (this.activityFeed.length > 50) {
            this.activityFeed = this.activityFeed.slice(0, 50);
        }
        
        this.updateActivityFeed();
    }

    updateActivityFeed() {
        const feedElement = document.getElementById('activityFeed');
        if (!feedElement) return;
        
        feedElement.innerHTML = this.activityFeed
            .slice(0, 10) // Show only last 10
            .map(activity => this.renderActivityItem(activity))
            .join('');
    }

    renderActivityItem(activity) {
        const icons = {
            order: 'fas fa-shopping-cart',
            product: 'fas fa-box',
            customer: 'fas fa-user'
        };
        
        const eventTexts = {
            INSERT: 'created',
            UPDATE: 'updated',
            DELETE: 'deleted'
        };
        
        const timeAgo = this.getTimeAgo(activity.timestamp);
        
        return `
            <div class="activity-item" data-type="${activity.type}">
                <div class="activity-icon">
                    <i class="${icons[activity.type]}"></i>
                </div>
                <div class="activity-content">
                    <p><strong>${activity.type.charAt(0).toUpperCase() + activity.type.slice(1)} ${eventTexts[activity.event]}</strong></p>
                    <p>${this.getActivityDescription(activity)}</p>
                    <small>${timeAgo}</small>
                </div>
            </div>
        `;
    }

    getActivityDescription(activity) {
        switch (activity.type) {
            case 'order':
                return `Order #${activity.data.order_number || 'N/A'}`;
            case 'product':
                return `${activity.data.name || 'Product'}`;
            case 'customer':
                return `${activity.data.name || 'Customer'}`;
            default:
                return 'Unknown activity';
        }
    }

    getTimeAgo(date) {
        const now = new Date();
        const diffInMinutes = Math.floor((now - date) / (1000 * 60));
        
        if (diffInMinutes < 1) return 'Just now';
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
        
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours}h ago`;
        
        const diffInDays = Math.floor(diffInHours / 24);
        return `${diffInDays}d ago`;
    }

    // Navigation
    handleNavigation(e) {
        e.preventDefault();
        const section = e.target.closest('.nav-link').dataset.section;
        this.showSection(section);
    }

    showSection(sectionName) {
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        const activeLink = document.querySelector(`[data-section="${sectionName}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });

        // Show target section
        const targetSection = document.getElementById(`${sectionName}Section`);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = sectionName;
            this.loadSectionData(sectionName);
        }
    }

    async loadSectionData(section) {
        switch (section) {
            case 'dashboard':
                await this.loadDashboardData();
                break;
            case 'products':
                await this.loadProductsData();
                break;
            case 'orders':
                await this.loadOrdersData();
                break;
            case 'customers':
                await this.loadCustomersData();
                break;
            case 'inventory':
                await this.loadInventoryData();
                break;
            case 'analytics':
                await this.loadAnalyticsData();
                break;
            case 'settings':
                await this.loadSettingsData();
                break;
        }
    }

    // Product Management
    async loadProductsData() {
        try {
            const grid = document.getElementById('productsGrid');
            grid.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i></div>';
            
            const { data: products, error } = await this.supabase
                .from('products')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            
            if (!products || products.length === 0) {
                grid.innerHTML = '<div class="no-data">No products found</div>';
                return;
            }
            
            grid.innerHTML = products.map(product => this.renderProductCard(product)).join('');
            
        } catch (error) {
            console.error('Load products error:', error);
            document.getElementById('productsGrid').innerHTML = 
                '<div class="error-message">Failed to load products</div>';
        }
    }

    renderProductCard(product) {
        const stockStatus = this.getStockStatus(product.stock);
        
        return `
            <div class="product-card ${stockStatus.class}">
                <div class="product-image">
                    <img src="${product.image_url || 'https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/2fd1f5f3-2d50-46c7-a56e-460d371eebf6.png'}" 
                         alt="${product.name}" 
                         onerror="this.src='https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/e70aa97d-1c9b-4790-9a70-002a11c903e8.png'">
                    <div class="product-overlay">
                        <button class="overlay-btn" onclick="adminDashboard.editProduct(${product.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="overlay-btn delete" onclick="adminDashboard.deleteProduct(${product.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                    <div class="product-meta">
                        <span class="price">₱${product.price.toFixed(2)}</span>
                        <span class="stock ${stockStatus.class}">
                            <i class="fas fa-box"></i>
                            ${product.stock} ${stockStatus.text}
                        </span>
                    </div>
                    <div class="product-category">
                        <i class="fas fa-tag"></i>
                        ${product.category}
                    </div>
                </div>
            </div>
        `;
    }

    getStockStatus(stock) {
        if (stock === 0) {
            return { class: 'out-of-stock', text: 'Out of stock' };
        } else if (stock <= 10) {
            return { class: 'low-stock', text: 'Low stock' };
        } else {
            return { class: 'in-stock', text: 'In stock' };
        }
    }

    // Modal Management
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    showAddProductModal() {
        document.getElementById('productModalTitle').textContent = 'Add Product';
        document.getElementById('productForm').reset();
        document.getElementById('productForm').dataset.editId = '';
        this.resetImageUpload();
        this.showModal('productModal');
    }

    // Image Upload Handling
    handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
            this.showNotification('Please select a valid image file', 'error');
            return;
        }
        
        // Validate file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
            this.showNotification('Image size must be less than 5MB', 'error');
            return;
        }
        
        // Show preview
        const reader = new FileReader();
        reader.onload = (e) => {
            const uploadArea = document.getElementById('imageUploadArea');
            const preview = document.getElementById('imagePreview');
            const previewImg = document.getElementById('previewImg');
            
            previewImg.src = e.target.result;
            uploadArea.querySelector('.upload-placeholder').style.display = 'none';
            preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }

    resetImageUpload() {
        const uploadArea = document.getElementById('imageUploadArea');
        const preview = document.getElementById('imagePreview');
        
        uploadArea.querySelector('.upload-placeholder').style.display = 'block';
        preview.style.display = 'none';
        document.getElementById('productImage').value = '';
    }

    removeImagePreview() {
        this.resetImageUpload();
    }

    // Product Form Handling
    async handleProductSubmit(e) {
        e.preventDefault();
        
        const submitBtn = e.target.querySelector('.primary-btn');
        this.setLoadingState(submitBtn, true);
        
        try {
            const formData = new FormData();
            const imageFile = document.getElementById('productImage').files[0];
            
            let imageUrl = null;
            
            // Upload image if provided
            if (imageFile) {
                const fileExt = imageFile.name.split('.').pop();
                const fileName = `product-${Date.now()}.${fileExt}`;
                
                const { data: uploadData, error: uploadError } = await this.supabase.storage
                    .from('product-images')
                    .upload(fileName, imageFile);
                
                if (uploadError) throw uploadError;
                
                const { data: urlData } = this.supabase.storage
                    .from('product-images')
                    .getPublicUrl(uploadData.path);
                
                imageUrl = urlData.publicUrl;
            }
            
            // Prepare product data
            const productData = {
                name: document.getElementById('productName').value,
                price: parseFloat(document.getElementById('productPrice').value),
                description: document.getElementById('productDescription').value,
                category: document.getElementById('productCategory').value,
                stock: parseInt(document.getElementById('productStock').value) || 0,
                image_url: imageUrl || 'https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/de2e51d2-72dc-4285-9a5f-65a7400795e9.png',
                is_active: true
            };
            
            const editId = e.target.dataset.editId;
            
            if (editId) {
                // Update existing product
                const { error } = await this.supabase
                    .from('products')
                    .update(productData)
                    .eq('id', editId);
                
                if (error) throw error;
                this.showNotification('Product updated successfully!', 'success');
            } else {
                // Create new product
                const { error } = await this.supabase
                    .from('products')
                    .insert([productData]);
                
                if (error) throw error;
                this.showNotification('Product added successfully!', 'success');
            }
            
            this.closeModal('productModal');
            await this.loadProductsData();
            
        } catch (error) {
            console.error('Product submit error:', error);
            this.showNotification(error.message || 'Failed to save product', 'error');
        } finally {
            this.setLoadingState(submitBtn, false);
        }
    }

    // Utility Functions
    setLoadingState(button, loading) {
        if (!button) return;
        
        const btnText = button.querySelector('.btn-text');
        const spinner = button.querySelector('.loading-spinner');
        
        if (loading) {
            if (btnText) btnText.style.display = 'none';
            if (spinner) spinner.style.display = 'block';
            button.disabled = true;
        } else {
            if (btnText) btnText.style.display = 'block';
            if (spinner) spinner.style.display = 'none';
            button.disabled = false;
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        if (!notification) return;
        
        notification.textContent = message;
        notification.className = `notification-toast ${type} show`;
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    updateCurrentDate() {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        
        const currentDateElement = document.getElementById('currentDate');
        if (currentDateElement) {
            currentDateElement.textContent = now.toLocaleDateString('en-US', options);
        }
    }

    // Placeholder methods for future implementation
    async loadOrdersData() {
        console.log('Loading orders data...');
    }

    async loadCustomersData() {
        console.log('Loading customers data...');
    }

    async loadInventoryData() {
        console.log('Loading inventory data...');
    }

    async loadAnalyticsData() {
        console.log('Loading analytics data...');
    }

    async loadSettingsData() {
        console.log('Loading settings data...');
    }

    async refreshDashboard() {
        await this.loadDashboardData();
        this.showNotification('Dashboard refreshed', 'success');
    }

    handleGlobalSearch(query) {
        console.log('Global search:', query);
        // Implement global search functionality
    }

    applyFilters() {
        console.log('Applying filters...');
        // Implement filtering functionality
    }

    filterActivity(filter) {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        
        // Filter activity feed
        const items = document.querySelectorAll('.activity-item');
        items.forEach(item => {
            if (filter === 'all' || item.dataset.type === filter) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    }

    async exportOrders() {
        this.showNotification('Export functionality coming soon!', 'info');
    }

    editProduct(productId) {
        console.log('Edit product:', productId);
        // Implement edit product functionality
    }

    async deleteProduct(productId) {
        if (!confirm('Are you sure you want to delete this product?')) return;
        
        try {
            const { error } = await this.supabase
                .from('products')
                .delete()
                .eq('id', productId);
            
            if (error) throw error;
            
            this.showNotification('Product deleted successfully!', 'success');
            await this.loadProductsData();
            
        } catch (error) {
            console.error('Delete product error:', error);
            this.showNotification('Failed to delete product', 'error');
        }
    }

    async loadRecentActivity() {
        // Load recent activity from database
        // This would typically come from an activity log table
        console.log('Loading recent activity...');
    }

    toggleNotifications() {
        const dropdown = document.getElementById('notificationDropdown');
        const isVisible = dropdown.style.display === 'block';
        
        if (isVisible) {
            dropdown.style.display = 'none';
        } else {
            dropdown.style.display = 'block';
            this.loadNotifications();
        }
    }

    loadNotifications() {
        // Load notifications from database
        console.log('Loading notifications...');
    }

    markAllRead() {
        // Mark all notifications as read
        console.log('Marking all notifications as read...');
    }
}

// Database Service Class
class ModernDatabaseService {
    constructor(supabase) {
        this.client = supabase;
    }

    async getProducts() {
        return await this.client.from('products').select('*').eq('is_active', true);
    }

    async createProduct(productData) {
        return await this.client.from('products').insert([productData]).select().single();
    }

    async updateProduct(id, productData) {
        return await this.client.from('products').update(productData).eq('id', id).select().single();
    }

    async deleteProduct(id) {
        return await this.client.from('products').delete().eq('id', id);
    }

    // Add more database methods as needed
}

// Password toggle function
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.getElementById('passwordToggleIcon');

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.classList.remove('fa-eye');
        toggleIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        toggleIcon.classList.remove('fa-eye-slash');
        toggleIcon.classList.add('fa-eye');
    }
}

function showForgotPassword() {
    alert('Password recovery functionality coming soon!');
}

function removeImagePreview() {
    if (window.adminDashboard) {
        window.adminDashboard.removeImagePreview();
    }
}

// Initialize the dashboard
const adminDashboard = new ModernAdminDashboard();

// Make dashboard globally available
window.adminDashboard = adminDashboard;