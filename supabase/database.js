// Database Operations for Clever Clothing
class CleverDatabase {
  constructor() {
    this.client = supabaseClient;
  }

  // Products Management
  async getProducts() {
    try {
      const result = await this.client.select(TABLES.PRODUCTS);
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    } catch (error) {
      console.error('Error getting products:', error);
      return [];
    }
  }

  async getProductById(id) {
    try {
      const result = await this.client.select(TABLES.PRODUCTS, '*', { id });
      if (result.success && result.data.length > 0) {
        return result.data[0];
      }
      return null;
    } catch (error) {
      console.error('Error getting product:', error);
      return null;
    }
  }

  async addProduct(productData) {
    try {
      const product = {
        name: productData.name,
        price: parseFloat(productData.price),
        description: productData.description,
        category: productData.category,
        image_url: productData.image_url || null,
        stock_quantity: parseInt(productData.stock || 0),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const result = await this.client.insert(TABLES.PRODUCTS, product);
      if (result.success) {
        return result.data[0];
      }
      throw new Error(result.error);
    } catch (error) {
      console.error('Error adding product:', error);
      throw error;
    }
  }

  async updateProduct(id, productData) {
    try {
      const updateData = {
        ...productData,
        updated_at: new Date().toISOString()
      };

      const result = await this.client.update(TABLES.PRODUCTS, updateData, { id });
      if (result.success) {
        return result.data[0];
      }
      throw new Error(result.error);
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  }

  async deleteProduct(id) {
    try {
      const result = await this.client.delete(TABLES.PRODUCTS, { id });
      if (result.success) {
        return true;
      }
      throw new Error(result.error);
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  }

  // Customers Management
  async addCustomer(customerData) {
    try {
      const customer = {
        name: customerData.name,
        email: customerData.email,
        phone: customerData.phone,
        address: customerData.address,
        barangay: customerData.barangay,
        gender: customerData.gender,
        age: parseInt(customerData.age),
        alt_contact: customerData.alt_contact,
        gov_id_url: customerData.gov_id_url || null,
        selfie_url: customerData.selfie_url || null,
        verification_status: 'pending',
        created_at: new Date().toISOString()
      };

      const result = await this.client.insert(TABLES.CUSTOMERS, customer);
      if (result.success) {
        return result.data[0];
      }
      throw new Error(result.error);
    } catch (error) {
      console.error('Error adding customer:', error);
      throw error;
    }
  }

  async getCustomers() {
    try {
      const result = await this.client.select(TABLES.CUSTOMERS);
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    } catch (error) {
      console.error('Error getting customers:', error);
      return [];
    }
  }

  async getCustomerById(id) {
    try {
      const result = await this.client.select(TABLES.CUSTOMERS, '*', { id });
      if (result.success && result.data.length > 0) {
        return result.data[0];
      }
      return null;
    } catch (error) {
      console.error('Error getting customer:', error);
      return null;
    }
  }

  async updateCustomerVerification(customerId, status) {
    try {
      const result = await this.client.update(
        TABLES.CUSTOMERS,
        { verification_status: status, updated_at: new Date().toISOString() },
        { id: customerId }
      );
      if (result.success) {
        return result.data[0];
      }
      throw new Error(result.error);
    } catch (error) {
      console.error('Error updating customer verification:', error);
      throw error;
    }
  }

  // Orders Management
  async createOrder(orderData) {
    try {
      // Create the order
      const order = {
        customer_id: orderData.customer_id,
        order_number: orderData.order_number,
        total_amount: parseFloat(orderData.total),
        delivery_method: orderData.delivery.method,
        delivery_address: orderData.delivery.address || null,
        delivery_fee: parseFloat(orderData.delivery.fee),
        payment_method: orderData.payment.method,
        payment_type: orderData.payment.type || null,
        status: 'pending',
        notes: orderData.notes || null,
        estimated_delivery: orderData.delivery.estimatedDate || null,
        created_at: new Date().toISOString()
      };

      const orderResult = await this.client.insert(TABLES.ORDERS, order);
      if (!orderResult.success) {
        throw new Error(orderResult.error);
      }

      const createdOrder = orderResult.data[0];

      // Create order items
      const orderItems = orderData.items.map(item => ({
        order_id: createdOrder.id,
        product_id: item.id,
        quantity: item.quantity,
        size: item.size,
        price: parseFloat(item.price),
        subtotal: parseFloat(item.price * item.quantity)
      }));

      const itemsResult = await this.client.insert(TABLES.ORDER_ITEMS, orderItems);
      if (!itemsResult.success) {
        throw new Error(itemsResult.error);
      }

      return {
        ...createdOrder,
        items: itemsResult.data
      };
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  }

  async getOrders() {
    try {
      // Get orders with customer information and items
      const result = await this.client.supabase
        .from(TABLES.ORDERS)
        .select(`
          *,
          customers (name, email, phone, address),
          order_items (*, products (name, image_url))
        `)
        .order('created_at', { ascending: false });

      if (result.error) throw result.error;
      return result.data;
    } catch (error) {
      console.error('Error getting orders:', error);
      return [];
    }
  }

  async getOrderById(id) {
    try {
      const result = await this.client.supabase
        .from(TABLES.ORDERS)
        .select(`
          *,
          customers (*),
          order_items (*, products (*))
        `)
        .eq('id', id)
        .single();

      if (result.error) throw result.error;
      return result.data;
    } catch (error) {
      console.error('Error getting order:', error);
      return null;
    }
  }

  async updateOrderStatus(orderId, status) {
    try {
      const result = await this.client.update(
        TABLES.ORDERS,
        { status, updated_at: new Date().toISOString() },
        { id: orderId }
      );
      if (result.success) {
        return result.data[0];
      }
      throw new Error(result.error);
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  }

  // Admin Management
  async getAdminByCredentials(username, password) {
    try {
      const result = await this.client.select(
        TABLES.ADMINS,
        '*',
        { username, password } // In production, use hashed passwords
      );
      
      if (result.success && result.data.length > 0) {
        return result.data[0];
      }
      return null;
    } catch (error) {
      console.error('Error getting admin:', error);
      return null;
    }
  }

  async addAdmin(adminData) {
    try {
      const admin = {
        username: adminData.username,
        password: adminData.password, // In production, hash this
        role: adminData.role,
        status: 'active',
        created_at: new Date().toISOString()
      };

      const result = await this.client.insert(TABLES.ADMINS, admin);
      if (result.success) {
        return result.data[0];
      }
      throw new Error(result.error);
    } catch (error) {
      console.error('Error adding admin:', error);
      throw error;
    }
  }

  async getAdmins() {
    try {
      const result = await this.client.select(TABLES.ADMINS);
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error);
    } catch (error) {
      console.error('Error getting admins:', error);
      return [];
    }
  }

  // Inventory Management
  async updateInventory(productId, quantity) {
    try {
      // Check if inventory record exists
      const existing = await this.client.select(
        TABLES.INVENTORY,
        '*',
        { product_id: productId }
      );

      if (existing.success && existing.data.length > 0) {
        // Update existing record
        const result = await this.client.update(
          TABLES.INVENTORY,
          { 
            quantity,
            updated_at: new Date().toISOString()
          },
          { product_id: productId }
        );
        if (result.success) {
          return result.data[0];
        }
        throw new Error(result.error);
      } else {
        // Create new record
        const inventory = {
          product_id: productId,
          quantity,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        const result = await this.client.insert(TABLES.INVENTORY, inventory);
        if (result.success) {
          return result.data[0];
        }
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error updating inventory:', error);
      throw error;
    }
  }

  async getInventory() {
    try {
      const result = await this.client.supabase
        .from(TABLES.INVENTORY)
        .select(`
          *,
          products (name, price, category)
        `);

      if (result.error) throw result.error;
      return result.data;
    } catch (error) {
      console.error('Error getting inventory:', error);
      return [];
    }
  }

  // Invoice Management
  async createInvoice(invoiceData) {
    try {
      const invoice = {
        order_id: invoiceData.order_id,
        invoice_number: invoiceData.invoice_number,
        type: invoiceData.type, // 'pre' or 'real'
        amount: parseFloat(invoiceData.amount),
        status: invoiceData.status || 'pending',
        created_at: new Date().toISOString()
      };

      const result = await this.client.insert(TABLES.INVOICES, invoice);
      if (result.success) {
        return result.data[0];
      }
      throw new Error(result.error);
    } catch (error) {
      console.error('Error creating invoice:', error);
      throw error;
    }
  }

  async getInvoices() {
    try {
      const result = await this.client.supabase
        .from(TABLES.INVOICES)
        .select(`
          *,
          orders (order_number, customers (name))
        `)
        .order('created_at', { ascending: false });

      if (result.error) throw result.error;
      return result.data;
    } catch (error) {
      console.error('Error getting invoices:', error);
      return [];
    }
  }

  // File Upload Helper
  async uploadCustomerDocument(file, customerId, type) {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${customerId}_${type}_${Date.now()}.${fileExt}`;
      const filePath = `customer-documents/${fileName}`;

      const uploadResult = await this.client.uploadFile(
        STORAGE_BUCKETS.CUSTOMER_DOCUMENTS,
        filePath,
        file
      );

      if (uploadResult.success) {
        return this.client.getPublicUrl(STORAGE_BUCKETS.CUSTOMER_DOCUMENTS, filePath);
      }
      throw new Error(uploadResult.error);
    } catch (error) {
      console.error('Error uploading customer document:', error);
      throw error;
    }
  }

  // Settings Management
  async getSettings() {
    try {
      const result = await this.client.select(TABLES.SETTINGS);
      if (result.success) {
        // Convert array to object
        const settings = {};
        result.data.forEach(setting => {
          settings[setting.key] = setting.value;
        });
        return settings;
      }
      throw new Error(result.error);
    } catch (error) {
      console.error('Error getting settings:', error);
      return {};
    }
  }

  async updateSetting(key, value) {
    try {
      // Check if setting exists
      const existing = await this.client.select(TABLES.SETTINGS, '*', { key });

      if (existing.success && existing.data.length > 0) {
        // Update existing
        const result = await this.client.update(
          TABLES.SETTINGS,
          { value, updated_at: new Date().toISOString() },
          { key }
        );
        if (result.success) {
          return result.data[0];
        }
        throw new Error(result.error);
      } else {
        // Create new
        const setting = {
          key,
          value,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        const result = await this.client.insert(TABLES.SETTINGS, setting);
        if (result.success) {
          return result.data[0];
        }
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error updating setting:', error);
      throw error;
    }
  }
}

// Create global instance
const cleverDB = new CleverDatabase();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = cleverDB;
} else {
  window.cleverDB = cleverDB;
}