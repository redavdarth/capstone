# Clever Clothing Supabase Integration Setup Guide

This guide will walk you through setting up the Clever Clothing e-commerce application with Supabase database integration.

## Prerequisites

- A Supabase account (free tier available at https://supabase.com)
- Modern web browser with JavaScript enabled
- Basic understanding of HTML/CSS/JavaScript
- Text editor for configuration

## Step 1: Create Supabase Project

1. **Sign up/Login to Supabase**
   - Go to https://supabase.com/dashboard
   - Create a new account or login to existing account

2. **Create New Project**
   - Click "New Project"
   - Choose your organization
   - Enter project name: "clever-clothing"
   - Create a secure database password
   - Choose a region closest to your users
   - Click "Create new project"

3. **Wait for Setup**
   - Project creation takes 2-3 minutes
   - You'll see a progress indicator

## Step 2: Database Schema Setup

1. **Access SQL Editor**
   - In your Supabase dashboard, go to "SQL Editor"
   - Click "New query"

2. **Run Database Schema**
   - Copy the contents of `database-schema.sql` file
   - Paste into the SQL Editor
   - Click "Run" to execute
   - Wait for completion (all statements should execute successfully)

3. **Verify Tables Created**
   - Go to "Table Editor" in the sidebar
   - You should see these tables:
     - products
     - customers
     - members
     - orders
     - order_items
     - invoices
     - stock_requests
     - report_requests
     - reports
     - notifications
     - settings

## Step 3: Storage Setup

1. **Create Storage Buckets**
   - Go to "Storage" in the sidebar
   - Click "New bucket" for each:

   **Bucket 1: product-images**
   - Name: `product-images`
   - Public bucket: ✅ Yes
   - File size limit: 5MB
   - Allowed MIME types: `image/jpeg,image/png,image/webp`

   **Bucket 2: verification-photos**
   - Name: `verification-photos` 
   - Public bucket: ❌ No
   - File size limit: 5MB
   - Allowed MIME types: `image/jpeg,image/png`

   **Bucket 3: invoice-documents**
   - Name: `invoice-documents`
   - Public bucket: ❌ No
   - File size limit: 10MB
   - Allowed MIME types: `application/pdf`

   **Bucket 4: report-files**
   - Name: `report-files`
   - Public bucket: ❌ No
   - File size limit: 10MB
   - Allowed MIME types: `application/pdf,text/csv`

2. **Configure Bucket Policies**
   - For `product-images`: Allow public read access
   - For other buckets: Restrict to authenticated users only

## Step 4: Authentication Setup

1. **Configure Auth Settings**
   - Go to "Authentication" > "Settings"
   - Enable "Enable email confirmations"
   - Set "Site URL" to your domain (e.g., `https://your-domain.com`)
   - Configure email templates (optional)

2. **Set up Admin Users**
   - Go to "Authentication" > "Users"
   - Click "Add user"
   - Create admin account:
     - Email: `admin@cleverclothing.com`
     - Password: Create secure password
     - Confirm email: ✅ Yes

## Step 5: Get Project Credentials

1. **Get Project URL and Keys**
   - Go to "Settings" > "API"
   - Copy these values:
     - Project URL
     - anon public key
     - service_role secret key (for admin operations)

2. **Update Configuration Files**
   
   **Update config.js:**
   ```javascript
   const CONFIG = {
       SUPABASE: {
           URL: 'https://your-actual-project-ref.supabase.co',
           ANON_KEY: 'your-actual-anon-key',
           SERVICE_ROLE_KEY: 'your-actual-service-role-key'
       },
       // ... rest of config
   };
   ```

   **Update user-modern.js:**
   ```javascript
   const supabaseUrl = 'https://your-actual-project-ref.supabase.co';
   const supabaseKey = 'your-actual-anon-key';
   ```

   **Update admin-modern.js:**
   ```javascript
   const supabaseUrl = 'https://your-actual-project-ref.supabase.co';
   const supabaseKey = 'your-actual-anon-key';
   ```

## Step 6: Row Level Security (RLS) Configuration

The database schema already includes RLS policies, but verify they're enabled:

1. **Check RLS Status**
   - Go to "Table Editor"
   - For each table, click the settings icon
   - Ensure "Enable Row Level Security" is checked

2. **Verify Policies**
   - Go to "Authentication" > "Policies"
   - You should see policies for each table
   - Test policies by creating a test user and checking access

## Step 7: Test the Setup

1. **Test Database Connection**
   - Open `admin-dashboard.html` in your browser
   - Check the database status indicator
   - Should show "Connected" with green indicator

2. **Test Authentication**
   - Try logging in with admin credentials
   - Create a test customer account
   - Verify user creation in Supabase dashboard

3. **Test Product Management**
   - Add a new product through admin dashboard
   - Verify it appears in the database
   - Test product display on customer side

4. **Test File Upload**
   - Try uploading a product image
   - Verify it appears in the `product-images` bucket
   - Check the public URL works

## Step 8: Environment Configuration

1. **Development Environment**
   - Use the configuration as-is
   - Enable debug mode for detailed logging
   - Use localhost URLs

2. **Production Environment**
   - Update `CONFIG.ENVIRONMENT.IS_PRODUCTION` to `true`
   - Set proper domain URLs
   - Disable debug mode
   - Enable performance optimizations

## Step 9: Deploy the Application

### Option A: Static Hosting (Netlify, Vercel)
1. Push code to GitHub repository
2. Connect repository to hosting provider
3. Set environment variables if needed
4. Deploy and test

### Option B: Traditional Web Hosting
1. Upload all files to web server
2. Ensure HTTPS is enabled
3. Test all functionality
4. Monitor for errors

## Default Credentials

After setup, use these default admin credentials:

- **Email:** `admin@cleverclothing.com`
- **Password:** (the one you created during admin user setup)

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Verify PROJECT_URL and ANON_KEY are correct
   - Check network connectivity
   - Ensure Supabase project is active

2. **RLS Permission Denied**
   - Verify RLS policies are properly configured
   - Check user authentication status
   - Ensure user has proper role assignments

3. **File Upload Fails**
   - Check storage bucket exists and is properly configured
   - Verify file size and type restrictions
   - Ensure user has upload permissions

4. **Authentication Issues**
   - Verify auth settings in Supabase dashboard
   - Check email confirmation requirements
   - Ensure proper redirect URLs

### Error Codes

- `PGRST116`: Table doesn't exist - run database schema
- `42501`: Permission denied - check RLS policies  
- `23505`: Unique constraint violation - duplicate data
- `42703`: Column doesn't exist - schema mismatch

### Debug Mode

Enable debug mode by setting:
```javascript
CONFIG.ENVIRONMENT.DEBUG_MODE = true;
```

This will:
- Enable detailed console logging
- Show additional error information
- Display performance metrics
- Show database query details

## Support

For additional help:
1. Check Supabase documentation: https://supabase.com/docs
2. Review the console logs for detailed error messages
3. Verify all configuration steps were completed
4. Test individual components to isolate issues

## Security Checklist

Before going live:

- [ ] Change all default passwords
- [ ] Enable RLS on all tables
- [ ] Configure proper storage policies
- [ ] Enable email confirmations
- [ ] Set up proper CORS origins
- [ ] Review and test all access permissions
- [ ] Enable audit logging
- [ ] Set up monitoring and alerts
- [ ] Configure backup strategies
- [ ] Test disaster recovery procedures

## Performance Optimization

For production:

- [ ] Enable connection pooling
- [ ] Configure CDN for static assets
- [ ] Optimize image sizes and formats
- [ ] Implement proper caching strategies
- [ ] Monitor database performance
- [ ] Set up read replicas if needed
- [ ] Optimize database queries
- [ ] Enable compression
- [ ] Configure monitoring and alerting

## Next Steps

After successful setup:

1. **Customize Design**: Modify CSS to match your brand
2. **Add Features**: Implement additional e-commerce features
3. **Configure Payments**: Integrate payment processors
4. **Email Setup**: Configure transactional emails
5. **Analytics**: Set up Google Analytics or similar
6. **SEO**: Optimize for search engines
7. **Testing**: Implement comprehensive testing
8. **Monitoring**: Set up error tracking and performance monitoring

## Version History

- **v2.0.0**: Supabase integration with real-time features
- **v1.0.0**: Original localStorage-based version

---

**Note:** Replace all placeholder URLs and keys with your actual Supabase project credentials before deploying to production.