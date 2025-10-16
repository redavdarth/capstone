# Clever Clothing - Modern E-commerce Platform

A modern, database-powered e-commerce platform for Clever Clothing with real-time features, secure authentication, and comprehensive admin management.

## 🌟 Features

### Customer Features
- **Modern Authentication**: Secure sign-up/sign-in with email verification
- **Product Catalog**: Real-time product browsing with live inventory updates
- **Smart Cart & Wishlist**: Persistent cart and wishlist with real-time sync
- **Secure Checkout**: Complete order management with verification
- **Order Tracking**: Real-time order status updates
- **Profile Management**: Comprehensive customer profile system

### Admin Features
- **Real-time Dashboard**: Live statistics and activity monitoring
- **Product Management**: Complete CRUD operations with image upload
- **Order Management**: Advanced order processing and status tracking
- **Customer Management**: Comprehensive customer database with verification
- **Inventory Control**: Real-time stock tracking with low-stock alerts
- **Analytics & Reporting**: Business intelligence and insights
- **Multi-role Support**: Head Admin and Reseller role management
- **Notification System**: Real-time notifications for important events

### Technical Features
- **Supabase Integration**: PostgreSQL database with real-time subscriptions
- **Row-Level Security**: Advanced security policies for data protection
- **File Storage**: Secure image upload and management
- **Real-time Updates**: Live data synchronization across all users
- **Responsive Design**: Mobile-first design approach
- **Modern UI/UX**: Clean, intuitive interface with smooth animations

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Supabase Setup
1. Create a new project at [Supabase Dashboard](https://supabase.com/dashboard)
2. Run the SQL schema from `database-schema.sql` in the SQL Editor
3. Create the required storage buckets (see SETUP.md)
4. Copy your project credentials

### 3. Configuration
Update your Supabase credentials in:
- `config.js`
- `user-modern.js` 
- `admin-modern.js`

### 4. Run Application
```bash
npm start
```

## 📁 Key Files

- **index.html**: Modern customer interface
- **admin-dashboard.html**: Modern admin dashboard  
- **user-modern.js**: Customer JavaScript with Supabase
- **admin-modern.js**: Admin JavaScript with Supabase
- **api.js**: Comprehensive API layer
- **database-schema.sql**: Complete database schema
- **SETUP.md**: Detailed setup instructions

## 🔧 Technologies

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Real-time**: WebSocket subscriptions
- **Authentication**: Supabase Auth with JWT
- **Storage**: Supabase Storage for images
- **Styling**: Modern CSS with animations

## 📚 Documentation

- **SETUP.md**: Complete setup guide
- **TODO.md**: Implementation progress
- Database schema and API documentation included

## 🎯 Production Ready

- Row-Level Security configured
- File upload validation
- Input sanitization
- Error handling and logging
- Performance optimizations
- Mobile responsive design

## 📞 Contact

- Email: cleverclothing@gmail.com
- Phone: +63 123 456 7893
- Location: Tarlac City, Central Luzon, Philippines

---

**Built with ❤️ by the Clever Clothing Team**
*Powered by Supabase - The open source Firebase alternative*