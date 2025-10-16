# Clever Clothing - E-commerce Platform with Supabase Integration

A modern e-commerce platform for Clever Clothing with comprehensive database integration, admin management, and real-time features powered by Supabase.

## 🚀 Features

### Customer Features
- **Product Catalog**: Dynamic product listing with database integration
- **Shopping Cart**: Persistent cart with localStorage backup
- **Wishlist**: Save favorite products with real-time sync
- **Order Processing**: Complete checkout with customer verification
- **Identity Verification**: Government ID and selfie capture for security
- **Invoice Generation**: Pre-invoices for pickup orders with PDF export
- **Responsive Design**: Mobile-first design with modern UI

### Admin Features
- **Dashboard**: Real-time analytics and overview
- **Product Management**: CRUD operations for products with image uploads
- **Order Management**: Track and manage customer orders
- **Customer Database**: Complete customer profiles and verification
- **Inventory Tracking**: Stock management with low-stock alerts
- **Member Management**: Role-based admin system (Head Admin, Reseller)
- **Invoice System**: Pre-invoice and real invoice generation
- **Reports & Analytics**: Sales reports and business insights

### Technical Features
- **Database Integration**: Full Supabase integration with PostgreSQL
- **Real-time Updates**: Live data synchronization
- **File Storage**: Secure document and image storage
- **Authentication**: Admin authentication with role-based access
- **Row Level Security**: Comprehensive data protection
- **Backup & Recovery**: Automatic database backups

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Edge Functions)
- **Database**: PostgreSQL with Row Level Security
- **File Storage**: Supabase Storage with CDN
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime subscriptions
- **PDF Generation**: jsPDF + html2canvas
- **Styling**: Modern CSS with responsive design

## 📦 Installation & Setup

### 1. Clone Repository
```bash
git clone https://github.com/redavdarth/capstone.git
cd capstone
```

### 2. Set up Supabase Project

1. **Create Supabase Account**
   - Go to [https://supabase.com](https://supabase.com)
   - Sign up or log in
   - Create a new project

2. **Get Project Credentials**
   - Go to Project Settings > API
   - Copy your:
     - Project URL
     - Anon Key
     - Service Role Key (for admin operations)

3. **Configure Database**
   - Go to SQL Editor in your Supabase dashboard
   - Copy and paste the contents of `supabase-schema.sql`
   - Execute the SQL to create all tables, triggers, and policies

4. **Set up Storage Buckets**
   - Go to Storage in your Supabase dashboard
   - Create the following buckets:
     - `product-images` (public)
     - `customer-documents` (private)
     - `invoices` (private)
     - `reports` (private)

### 3. Configure Application

1. **Update Configuration**
   - Open `supabase/config.js`
   - Replace placeholder values with your actual Supabase credentials:
   ```javascript
   const SUPABASE_CONFIG = {
     url: 'YOUR_SUPABASE_URL',
     anon_key: 'YOUR_SUPABASE_ANON_KEY',
     service_role_key: 'YOUR_SUPABASE_SERVICE_ROLE_KEY'
   };
   ```

2. **Update HTML Files**
   - Ensure both `user.html` and `admin.html` include Supabase scripts
   - Scripts are loaded in this order:
     ```html
     <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
     <script src="supabase/config.js"></script>
     <script src="supabase/client.js"></script>
     <script src="supabase/database.js"></script>
     ```

### 4. Serve the Application

Since this is a client-side application with Supabase backend, you can serve it using any static file server:

**Option 1: Simple HTTP Server (Python)**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

**Option 2: Node.js HTTP Server**
```bash
npx http-server
```

**Option 3: Live Server (VS Code Extension)**
- Install Live Server extension in VS Code
- Right-click on `user.html` or `admin.html`
- Select "Open with Live Server"

### 5. Access the Application

- **Customer Interface**: Open `user.html` in your browser
- **Admin Dashboard**: Open `admin.html` in your browser
  - Default admin credentials: `admin` / `admin123`
  - **Important**: Change default password in production

## 🗄️ Database Schema

The application uses the following main tables:

- **products**: Product catalog with pricing and inventory
- **customers**: Customer information and verification status
- **orders**: Order records with delivery and payment details
- **order_items**: Individual items within orders
- **admins**: Admin users with role-based access
- **inventory**: Stock tracking with automatic updates
- **invoices**: Pre-invoices and real invoices
- **requests**: Stock requests and report requests between admins
- **reports**: Generated business reports
- **settings**: Application configuration

## 🔒 Security Features

### Row Level Security (RLS)
- All tables have RLS enabled
- Customers can only access their own data
- Admins have role-based access controls
- Public read access for products only

### Authentication
- Secure admin authentication with Supabase Auth
- Role-based permissions (Head Admin, Reseller)
- Session management with automatic expiration

### Data Protection
- Customer document encryption
- Secure file uploads with validation
- API rate limiting and request validation

## 🚀 Deployment

### Static Hosting (Recommended)
Deploy to any static hosting service:

1. **Netlify**
   - Connect your GitHub repository
   - Set build command: `echo "No build required"`
   - Set publish directory: `./`
   - Deploy automatically on git push

2. **Vercel**
   - Import your GitHub repository
   - No build configuration needed
   - Automatic deployments

3. **GitHub Pages**
   - Enable GitHub Pages in repository settings
   - Select source branch (usually `main`)
   - Access via `username.github.io/capstone`

### Environment Variables
For production deployment, consider using environment variables for sensitive configuration:

```javascript
// In production, use environment variables
const SUPABASE_CONFIG = {
  url: process.env.SUPABASE_URL || 'YOUR_SUPABASE_URL',
  anon_key: process.env.SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY',
  service_role_key: process.env.SUPABASE_SERVICE_ROLE_KEY || 'YOUR_SERVICE_ROLE_KEY'
};
```

## 🎯 Usage

### For Customers
1. Browse products on the main page
2. Add items to cart or wishlist
3. Proceed to checkout with complete information
4. Complete identity verification (ID + selfie)
5. Choose delivery or pickup option
6. Complete payment and receive confirmation

### For Admins
1. Access admin dashboard via `admin.html`
2. Login with admin credentials
3. Manage products, orders, and customers
4. Generate reports and invoices
5. Handle stock requests and inventory
6. Monitor real-time analytics

## 🔧 Development

### Project Structure
```
capstone/
├── user.html              # Customer interface
├── admin.html             # Admin dashboard
├── user.js                # Customer functionality (original)
├── admin.js               # Admin functionality
├── user-supabase.js       # Enhanced user functionality with Supabase
├── user.css               # Customer styles
├── admin.css              # Admin styles
├── supabase/
│   ├── config.js          # Supabase configuration
│   ├── client.js          # Database client wrapper
│   └── database.js        # Database operations
├── supabase-schema.sql    # Database schema and setup
├── TODO.md               # Development progress tracker
└── README.md             # This file
```

### Key Integration Points

1. **Database Operations**: All CRUD operations use `cleverDB` wrapper
2. **Real-time Updates**: Automatic UI updates when data changes
3. **File Uploads**: Customer documents stored in Supabase Storage
4. **Authentication**: Admin login integrated with Supabase Auth
5. **Persistent Cart**: Cart data saved to localStorage with database sync option

## 📝 API Documentation

### Database Operations

```javascript
// Products
await cleverDB.getProducts()
await cleverDB.getProductById(id)
await cleverDB.addProduct(productData)
await cleverDB.updateProduct(id, productData)

// Orders
await cleverDB.createOrder(orderData)
await cleverDB.getOrders()
await cleverDB.updateOrderStatus(orderId, status)

// Customers
await cleverDB.addCustomer(customerData)
await cleverDB.getCustomers()
await cleverDB.updateCustomerVerification(customerId, status)

// File Uploads
await cleverDB.uploadCustomerDocument(file, customerId, type)
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is part of a capstone project and is for educational purposes.

## 🆘 Support

For support and questions:
- Check the TODO.md file for implementation status
- Review the database schema in supabase-schema.sql
- Examine the console for detailed error messages
- Ensure all Supabase credentials are correctly configured

## 🎉 Acknowledgments

- Supabase team for excellent backend-as-a-service platform
- Font Awesome for icons
- jsPDF and html2canvas for PDF generation
- Modern CSS techniques for responsive design