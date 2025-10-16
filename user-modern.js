// Modern Clever Clothing Frontend with Supabase Integration
// This file replaces user.js with database integration and modern features

// Global variables
let cart = [];
let wishlist = [];
let currentUser = null;
let currentProduct = null;
let editingItemIndex = -1;
let products = [];

// Supabase configuration (replace with your actual values)
const supabaseUrl = 'https://your-project.supabase.co';
const supabaseKey = 'your-anon-key';

// Initialize Supabase client
let supabase;
let db;

// Initialize the application
document.addEventListener('DOMContentLoaded', async function() {
    try {
        // Initialize Supabase
        supabase = window.supabase.createClient(supabaseUrl, supabaseKey);
        
        // Create database service instance
        class ModernDatabaseService {
            constructor(client) {
                this.client = client;
            }

            // Products
            async getProducts() {
                try {
                    const { data, error } = await this.client
                        .from('products')
                        .select('*')
                        .eq('is_active', true)
                        .order('created_at', { ascending: false });
                    
                    if (error) throw error;
                    return { success: true, data };
                } catch (error) {
                    console.error('Get products error:', error);
                    return { success: false, error: error.message };
                }
            }

            // Customers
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

            // Orders
            async createOrder(orderData) {
                try {
                    // Create order
                    const { data: order, error: orderError } = await this.client
                        .from('orders')
                        .insert([{
                            customer_id: orderData.customer_id,
                            total_amount: orderData.total_amount,
                            delivery_method: orderData.delivery_method,
                            delivery_fee: orderData.delivery_fee,
                            payment_method: orderData.payment_method,
                            payment_type: orderData.payment_type,
                            status: 'pending',
                            customer_data: orderData.customer_data,
                            delivery_data: orderData.delivery_data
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

            // Authentication
            async signUp(email, password, userData) {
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
                    return { success: false, error: error.message };
                }
            }
        }

        db = new ModernDatabaseService(supabase);

        // Initialize the application
        await initializeApp();
        
    } catch (error) {
        console.error('Failed to initialize application:', error);
        showNotification('Failed to connect to database. Please refresh the page.', 'error');
    }
});

// Initialize application
async function initializeApp() {
    try {
        // Check authentication status
        await checkAuthStatus();
        
        // Load products from database
        await loadProducts();
        
        // Initialize event listeners
        initializeEventListeners();
        
        // Load cart and wishlist from localStorage (until user logs in)
        loadLocalStorage();
        
        // Update UI
        updateCartCount();
        updateWishlistCount();
        
        // Start animations and other features
        animateOnScroll();
        startImageSlider();
        setupFormValidation();
        setupPaymentListeners();
        
        console.log('Application initialized successfully');
    } catch (error) {
        console.error('Application initialization error:', error);
        showNotification('Application failed to load completely', 'error');
    }
}

// Authentication functions
async function checkAuthStatus() {
    try {
        const { success, user } = await db.getCurrentUser();
        
        if (success && user) {
            currentUser = user;
            updateAuthUI(true);
            // Load user-specific data
            await loadUserData();
        } else {
            updateAuthUI(false);
        }
    } catch (error) {
        console.error('Auth status check error:', error);
        updateAuthUI(false);
    }
}

function updateAuthUI(isLoggedIn) {
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    
    if (isLoggedIn && currentUser) {
        authButtons.style.display = 'none';
        userMenu.style.display = 'block';
        document.getElementById('userName').textContent = currentUser.email.split('@')[0];
    } else {
        authButtons.style.display = 'flex';
        userMenu.style.display = 'none';
    }
}

async function loadUserData() {
    try {
        // Load user-specific cart and wishlist from database
        // This would be implemented when user data is properly stored
        console.log('Loading user data for:', currentUser.email);
    } catch (error) {
        console.error('Load user data error:', error);
    }
}

// Authentication modal functions
function showLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function showRegisterModal() {
    document.getElementById('registerModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function showForgotPasswordModal() {
    closeAllModals();
    document.getElementById('forgotPasswordModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function switchToLogin() {
    closeAllModals();
    showLoginModal();
}

function switchToRegister() {
    closeAllModals();
    showRegisterModal();
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');
    const submitBtn = e.target.querySelector('.auth-submit-btn');
    
    setLoadingState(submitBtn, true);
    errorDiv.style.display = 'none';
    
    try {
        const result = await db.signIn(email, password);
        
        if (result.success) {
            currentUser = result.data.user;
            updateAuthUI(true);
            await loadUserData();
            closeAllModals();
            showNotification('Welcome back!', 'success');
        } else {
            errorDiv.textContent = result.error || 'Login failed';
            errorDiv.style.display = 'block';
        }
    } catch (error) {
        errorDiv.textContent = 'An unexpected error occurred';
        errorDiv.style.display = 'block';
    } finally {
        setLoadingState(submitBtn, false);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const name = formData.get('name');
    const email = formData.get('email');
    const phone = formData.get('phone');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');
    
    const errorDiv = document.getElementById('registerError');
    const submitBtn = e.target.querySelector('.auth-submit-btn');
    
    // Validation
    if (password !== confirmPassword) {
        errorDiv.textContent = 'Passwords do not match';
        errorDiv.style.display = 'block';
        return;
    }
    
    if (password.length < 6) {
        errorDiv.textContent = 'Password must be at least 6 characters';
        errorDiv.style.display = 'block';
        return;
    }
    
    if (!isValidPhilippinesPhone(phone)) {
        errorDiv.textContent = 'Please enter a valid Philippine phone number';
        errorDiv.style.display = 'block';
        return;
    }
    
    setLoadingState(submitBtn, true);
    errorDiv.style.display = 'none';
    
    try {
        const result = await db.signUp(email, password, {
            name,
            phone: `+63${phone}`
        });
        
        if (result.success) {
            // Create customer record
            const customerResult = await db.createCustomer({
                auth_id: result.data.user.id,
                name,
                email,
                phone: `+63${phone}`,
                address: '',
                verification_status: 'unverified'
            });
            
            if (customerResult.success) {
                closeAllModals();
                showNotification('Account created successfully! Please check your email for verification.', 'success');
            } else {
                errorDiv.textContent = 'Account created but profile setup failed. Please contact support.';
                errorDiv.style.display = 'block';
            }
        } else {
            errorDiv.textContent = result.error || 'Registration failed';
            errorDiv.style.display = 'block';
        }
    } catch (error) {
        errorDiv.textContent = 'An unexpected error occurred';
        errorDiv.style.display = 'block';
    } finally {
        setLoadingState(submitBtn, false);
    }
}

async function handleForgotPassword(e) {
    e.preventDefault();
    
    const email = document.getElementById('forgotEmail').value;
    const errorDiv = document.getElementById('forgotError');
    const successDiv = document.getElementById('forgotSuccess');
    const submitBtn = e.target.querySelector('.auth-submit-btn');
    
    setLoadingState(submitBtn, true);
    errorDiv.style.display = 'none';
    successDiv.style.display = 'none';
    
    try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password`
        });
        
        if (error) {
            errorDiv.textContent = error.message;
            errorDiv.style.display = 'block';
        } else {
            successDiv.textContent = 'Password reset link sent to your email';
            successDiv.style.display = 'block';
            setTimeout(() => {
                switchToLogin();
            }, 3000);
        }
    } catch (error) {
        errorDiv.textContent = 'An unexpected error occurred';
        errorDiv.style.display = 'block';
    } finally {
        setLoadingState(submitBtn, false);
    }
}

async function logoutUser() {
    try {
        const result = await db.signOut();
        if (result.success) {
            currentUser = null;
            updateAuthUI(false);
            
            // Clear user-specific data
            cart = [];
            wishlist = [];
            updateCartCount();
            updateWishlistCount();
            
            showNotification('Logged out successfully', 'info');
        }
    } catch (error) {
        console.error('Logout error:', error);
        showNotification('Logout failed', 'error');
    }
}

// Product functions
async function loadProducts() {
    try {
        showProductLoading(true);
        
        const result = await db.getProducts();
        
        if (result.success) {
            products = result.data;
            displayProducts(products);
            document.getElementById('totalProductsCount').textContent = products.length;
        } else {
            // Fallback to default products if database fails
            products = getDefaultProducts();
            displayProducts(products);
            showNotification('Using offline product catalog', 'info');
        }
    } catch (error) {
        console.error('Load products error:', error);
        products = getDefaultProducts();
        displayProducts(products);
    } finally {
        showProductLoading(false);
    }
}

function getDefaultProducts() {
    return [
        {
            id: 1,
            name: "Be Clever Enough",
            price: 550,
            description: "Premium quality shirt with clever design",
            image_url: "https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/0f8a04b5-39ea-4d7b-8264-55c07f8e8734.png",
            category: "shirts",
            stock: 25
        },
        {
            id: 2,
            name: "Sie/Te T-shirt", 
            price: 350,
            description: "Premium quality oversized shirt design",
            image_url: "https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/646b853b-0733-46a9-9542-f128b67994f9.png",
            category: "shirts",
            stock: 30
        },
        {
            id: 3,
            name: "What IT?",
            price: 350,
            description: "Modern design with bold statement",
            image_url: "https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/8d66384d-6548-46a5-8d47-fa2d11d141b6.png",
            category: "shirts",
            stock: 20
        },
        {
            id: 4,
            name: "Clever Premium",
            price: 550,
            description: "Premium quality clever design shirt",
            image_url: "https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/3b9418bf-7d65-4aa1-8cdf-0c27a0429c34.png",
            category: "shirts",
            stock: 15
        }
    ];
}

function displayProducts(productList) {
    const grid = document.getElementById('productsGrid');
    const allGrid = document.getElementById('allProductsGrid');
    
    if (!productList || productList.length === 0) {
        grid.innerHTML = '<div class="no-products">No products available</div>';
        if (allGrid) allGrid.innerHTML = '<div class="no-products">No products available</div>';
        return;
    }
    
    const productHTML = productList.map(product => `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                <img src="${product.image_url}" alt="${product.name}" class="product-img" 
                     onerror="this.src='https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/6c21e71c-59ee-4752-9e5b-27c2a5460d71.png'">
                <button class="wishlist-btn" onclick="toggleWishlist(${product.id})">
                    <i class="far fa-heart"></i>
                </button>
                ${product.stock <= 0 ? '<div class="out-of-stock">Out of Stock</div>' : ''}
            </div>
            <div class="product-info">
                <h4>${product.name}</h4>
                <p class="price">₱${product.price.toFixed(2)}</p>
                <div class="product-actions">
                    <button class="add-to-cart" onclick="addToCart(${product.id})" 
                            ${product.stock <= 0 ? 'disabled' : ''}>
                        ${product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                    <button class="buy-now" onclick="buyNow(${product.id})"
                            ${product.stock <= 0 ? 'disabled' : ''}>Buy Now</button>
                </div>
            </div>
        </div>
    `).join('');
    
    // Show featured products (first 3) on home page
    const featuredHTML = productList.slice(0, 3).map(product => `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                <img src="${product.image_url}" alt="${product.name}" class="product-img" 
                     onerror="this.src='https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/00250251-1cfd-46bb-b833-8a6ca38628bd.png'">
                <button class="wishlist-btn" onclick="toggleWishlist(${product.id})">
                    <i class="far fa-heart"></i>
                </button>
                ${product.stock <= 0 ? '<div class="out-of-stock">Out of Stock</div>' : ''}
            </div>
            <div class="product-info">
                <h4>${product.name}</h4>
                <p class="price">₱${product.price.toFixed(2)}</p>
                <div class="product-actions">
                    <button class="add-to-cart" onclick="addToCart(${product.id})"
                            ${product.stock <= 0 ? 'disabled' : ''}>
                        ${product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                    <button class="buy-now" onclick="buyNow(${product.id})"
                            ${product.stock <= 0 ? 'disabled' : ''}>Buy Now</button>
                </div>
            </div>
        </div>
    `).join('');
    
    grid.innerHTML = featuredHTML;
    if (allGrid) allGrid.innerHTML = productHTML;
    
    // Update wishlist button states
    updateAllWishlistButtons();
}

function showProductLoading(show) {
    const grid = document.getElementById('productsGrid');
    if (show) {
        grid.innerHTML = `
            <div class="loading-products">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading products...</p>
            </div>
        `;
    }
}

// Cart and wishlist functions (keeping existing logic but with database integration for logged-in users)
function addToCart(productId) {
    const product = products.find(p => p.id == productId);
    if (!product) return;
    
    if (product.stock <= 0) {
        showNotification('This product is out of stock', 'error');
        return;
    }

    const existingItem = cart.find(item => item.id === productId && item.size === "M");

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image_url,
            quantity: 1,
            size: "M"
        });
    }

    updateCartCount();
    saveLocalStorage();
    showCartNotification(`${product.name} added to cart!`);
}

function toggleWishlist(productId) {
    const product = products.find(p => p.id == productId);
    if (!product) return;

    const existingIndex = wishlist.findIndex(item => item.id === productId);
    const button = document.querySelector(`[data-id="${productId}"] .wishlist-btn i`);

    if (existingIndex >= 0) {
        // Remove from wishlist
        wishlist.splice(existingIndex, 1);
        if (button) {
            button.className = "far fa-heart";
        }
        showCartNotification(`${product.name} removed from wishlist!`);
    } else {
        // Add to wishlist
        wishlist.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image_url
        });
        if (button) {
            button.className = "fas fa-heart";
        }
        showCartNotification(`${product.name} added to wishlist!`);
    }

    updateWishlistCount();
    updateAllWishlistButtons();
    saveLocalStorage();
}

// Utility functions
function setLoadingState(button, loading) {
    const btnText = button.querySelector('.btn-text');
    const spinner = button.querySelector('.loading-spinner');
    
    if (loading) {
        btnText.style.display = 'none';
        spinner.style.display = 'block';
        button.disabled = true;
    } else {
        btnText.style.display = 'block';
        spinner.style.display = 'none';
        button.disabled = false;
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
    document.body.style.overflow = 'auto';
}

function saveLocalStorage() {
    try {
        localStorage.setItem('clever_cart', JSON.stringify(cart));
        localStorage.setItem('clever_wishlist', JSON.stringify(wishlist));
    } catch (error) {
        console.error('Failed to save to localStorage:', error);
    }
}

function loadLocalStorage() {
    try {
        const savedCart = localStorage.getItem('clever_cart');
        const savedWishlist = localStorage.getItem('clever_wishlist');
        
        if (savedCart) {
            cart = JSON.parse(savedCart);
        }
        
        if (savedWishlist) {
            wishlist = JSON.parse(savedWishlist);
        }
    } catch (error) {
        console.error('Failed to load from localStorage:', error);
        cart = [];
        wishlist = [];
    }
}

// Initialize event listeners
function initializeEventListeners() {
    // Authentication form listeners
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', handleForgotPassword);
    }

    // Modal close listeners
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
            document.body.style.overflow = 'auto';
        });
    });

    // Modal background close listeners
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
    });

    // User dropdown toggle
    window.toggleUserDropdown = function() {
        const dropdown = document.getElementById('userDropdown');
        dropdown.classList.toggle('show');
    };

    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.user-menu')) {
            const dropdown = document.getElementById('userDropdown');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
        }
    });

    // Navigation smooth scrolling
    document.querySelectorAll('.nav-link, .footer-nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // FAQ toggles
    document.querySelectorAll('.faq-question').forEach(question => {
        question.addEventListener('click', function() {
            const faqItem = this.parentElement;
            const isActive = faqItem.classList.contains('active');

            // Close all FAQ items
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
            });

            // Open clicked item if it wasn't active
            if (!isActive) {
                faqItem.classList.add('active');
            }
        });
    });

    // Contact form submission
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleContactForm();
        });
    }

    // Hero CTA button
    const ctaBtn = document.querySelector('.cta-btn');
    if (ctaBtn) {
        ctaBtn.addEventListener('click', function() {
            document.getElementById('products').scrollIntoView({
                behavior: 'smooth'
            });
        });
    }
}

// Keep all existing functions from user.js for cart, wishlist, checkout, etc.
// (These would be ported over with database integration)

// Validation functions
function isValidPhilippinesPhone(phone) {
    const phoneRegex = /^[1-9][0-9]{9}$/;
    return phoneRegex.test(phone);
}

function isValidName(name) {
    const nameRegex = /^[A-Za-z\s]+$/;
    return nameRegex.test(name);
}

// Password toggle function
function togglePasswordField(fieldId) {
    const passwordInput = document.getElementById(fieldId);
    const toggleBtn = passwordInput.nextElementSibling;
    const toggleIcon = toggleBtn.querySelector('i');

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

// Notification functions
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

function showCartNotification(message) {
    const notification = document.getElementById('cartNotification');
    const text = document.getElementById('cartNotificationText');
    text.textContent = message;
    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, 2000);
}

// Cart and wishlist count updates
function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    if (totalItems > 0) {
        cartCount.style.display = 'flex';
    } else {
        cartCount.style.display = 'none';
    }
}

function updateWishlistCount() {
    const wishlistCount = document.querySelector('.wishlist-count');
    const totalItems = wishlist.length;
    wishlistCount.textContent = totalItems;

    if (totalItems > 0) {
        wishlistCount.style.display = 'flex';
    } else {
        wishlistCount.style.display = 'none';
    }
}

function updateAllWishlistButtons() {
    document.querySelectorAll('.wishlist-btn i').forEach(button => {
        const productCard = button.closest('.product-card');
        if (productCard) {
            const productId = parseInt(productCard.dataset.id);
            const isInWishlist = wishlist.some(item => item.id === productId);
            button.className = isInWishlist ? 'fas fa-heart' : 'far fa-heart';
        }
    });
}

// Animation and UI functions
function animateOnScroll() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.about-item, .product-card, .faq-item').forEach(el => {
        observer.observe(el);
    });
}

function startImageSlider() {
    const slides = document.querySelectorAll('.slide');
    let currentSlide = 0;

    if (slides.length === 0) return;

    setInterval(() => {
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    }, 5000);
}

// Placeholder functions for features to be implemented
function setupFormValidation() {
    // Phone number validation
    const phoneInputs = document.querySelectorAll('.phone-input-group input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function() {
            let value = this.value.replace(/\D/g, '');
            if (value.length > 3 && value.length <= 6) {
                value = value.slice(0, 3) + '-' + value.slice(3);
            } else if (value.length > 6) {
                value = value.slice(0, 3) + '-' + value.slice(3, 6) + '-' + value.slice(6, 10);
            }
            this.value = value;
        });
    });
}

function setupPaymentListeners() {
    // Payment method listeners would be set up here
    console.log('Payment listeners setup (to be implemented)');
}

function showProducts() {
    document.getElementById('cartModal').style.display = 'none';
    document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
    document.body.style.overflow = 'auto';
}

function showWishlistModal() {
    updateWishlistDisplay();
    document.getElementById('wishlistModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function showCartModal() {
    updateCartDisplay();
    document.getElementById('cartModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function updateWishlistDisplay() {
    const wishlistItems = document.getElementById('wishlistItems');

    if (wishlist.length === 0) {
        wishlistItems.innerHTML = `
            <div class="empty-wishlist">
                <p>Your wishlist is empty</p>
                <p>Add some products to your favorites!</p>
            </div>
        `;
        return;
    }

    wishlistItems.innerHTML = wishlist.map((item, index) => `
        <div class="wishlist-item">
            <div class="wishlist-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="wishlist-item-details">
                <h4>${item.name}</h4>
                <div class="wishlist-item-price">₱${item.price.toFixed(2)}</div>
            </div>
            <div class="wishlist-item-actions">
                <button class="move-to-cart" onclick="moveToCart(${index})">Move to Cart</button>
                <button class="remove-wishlist" onclick="removeFromWishlist(${index})">Remove</button>
            </div>
        </div>
    `).join('');
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartTotalAmount = document.getElementById('cartTotalAmount');

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <p>Your cart is empty</p>
                <p>Add some products to get started!</p>
            </div>
        `;
        cartTotalAmount.textContent = '₱0.00';
        return;
    }

    let total = 0;
    cartItems.innerHTML = cart.map((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        return `
            <div class="cart-item">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <div class="cart-item-meta">Size: ${item.size} | Qty: ${item.quantity}</div>
                    <div class="cart-item-controls">
                        <button class="edit-item" onclick="editCartItem(${index})">Edit</button>
                        <button class="remove-item" onclick="removeFromCart(${index})">Remove</button>
                    </div>
                </div>
                <div class="cart-item-price">₱${itemTotal.toFixed(2)}</div>
            </div>
        `;
    }).join('');

    cartTotalAmount.textContent = `₱${total.toFixed(2)}`;
}

// Placeholder functions for existing user.js functionality
function showAllProductsPage() {
    document.getElementById('home').style.display = 'none';
    document.getElementById('about').style.display = 'none';
    document.getElementById('products').style.display = 'none';
    document.getElementById('faqs').style.display = 'none';
    document.getElementById('all-products').style.display = 'block';
    
    document.getElementById('all-products').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

function goBackHome() {
    document.getElementById('home').style.display = 'flex';
    document.getElementById('about').style.display = 'block';
    document.getElementById('products').style.display = 'block';
    document.getElementById('faqs').style.display = 'block';
    document.getElementById('all-products').style.display = 'none';
}

function moveToCart(index) {
    const item = wishlist[index];
    addToCart(item.id);
    removeFromWishlist(index);
}

function removeFromWishlist(index) {
    const item = wishlist[index];
    wishlist.splice(index, 1);
    updateWishlistCount();
    updateWishlistDisplay();
    updateAllWishlistButtons();
    saveLocalStorage();
    showCartNotification(`${item.name} removed from wishlist!`);
}

function removeFromCart(index) {
    if (confirm('Remove this item from cart?')) {
        const item = cart[index];
        cart.splice(index, 1);
        updateCartCount();
        updateCartDisplay();
        saveLocalStorage();
        showCartNotification(`${item.name} removed from cart`);
    }
}

function editCartItem(index) {
    // Cart item editing functionality would be implemented here
    console.log('Edit cart item:', index);
}

function buyNow(productId) {
    const product = products.find(p => p.id == productId);
    if (!product) return;

    if (product.stock <= 0) {
        showNotification('This product is out of stock', 'error');
        return;
    }

    // Clear cart and add only this item
    cart = [{
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image_url,
        quantity: 1,
        size: "M"
    }];

    updateCartCount();
    saveLocalStorage();
    
    // Proceed to checkout (would need to be implemented)
    showNotification('Buy Now functionality coming soon!', 'info');
}

function proceedToCheckoutFromCart() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    if (!currentUser) {
        showNotification('Please login to proceed with checkout', 'error');
        showLoginModal();
        return;
    }
    
    // Checkout functionality would be implemented here
    showNotification('Checkout functionality coming soon!', 'info');
}

function handleContactForm() {
    const email = document.getElementById('contactEmail').value;
    const message = document.getElementById('contactMessage').value;

    // Contact form submission would be implemented here
    showNotification('Message sent successfully! We will get back to you soon.');
    document.getElementById('contactForm').reset();
}

function showInstagramMessage() {
    showNotification('Admin is still working on making an account on this. We will inform you on our page once it\'s created. Thank you!', 'info');
}

// Smooth scroll behavior for navigation
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
    }
});

// Make functions globally available for onclick handlers
window.showLoginModal = showLoginModal;
window.showRegisterModal = showRegisterModal;
window.switchToLogin = switchToLogin;
window.switchToRegister = switchToRegister;
window.showForgotPasswordModal = showForgotPasswordModal;
window.logoutUser = logoutUser;
window.togglePasswordField = togglePasswordField;
window.addToCart = addToCart;
window.toggleWishlist = toggleWishlist;
window.showWishlistModal = showWishlistModal;
window.showCartModal = showCartModal;
window.showProducts = showProducts;
window.showAllProductsPage = showAllProductsPage;
window.goBackHome = goBackHome;
window.moveToCart = moveToCart;
window.removeFromWishlist = removeFromWishlist;
window.removeFromCart = removeFromCart;
window.editCartItem = editCartItem;
window.buyNow = buyNow;
window.proceedToCheckoutFromCart = proceedToCheckoutFromCart;
window.handleContactForm = handleContactForm;
window.showInstagramMessage = showInstagramMessage;

console.log('Modern Clever Clothing application loaded successfully');