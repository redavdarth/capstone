// Supabase Client Setup
class SupabaseClient {
  constructor() {
    this.supabase = null;
    this.currentUser = null;
    this.init();
  }

  async init() {
    try {
      // Initialize Supabase client
      const { createClient } = supabase;
      this.supabase = createClient(
        SUPABASE_CONFIG.url,
        SUPABASE_CONFIG.anon_key
      );

      // Set up auth state listener
      this.supabase.auth.onAuthStateChange((event, session) => {
        this.currentUser = session?.user || null;
        this.handleAuthChange(event, session);
      });

      console.log('Supabase client initialized successfully');
    } catch (error) {
      console.error('Error initializing Supabase client:', error);
    }
  }

  handleAuthChange(event, session) {
    // Handle authentication state changes
    if (event === 'SIGNED_IN') {
      console.log('User signed in:', session.user);
    } else if (event === 'SIGNED_OUT') {
      console.log('User signed out');
    }
  }

  // Authentication methods
  async signIn(email, password) {
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) throw error;
      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async signUp(email, password, userData = {}) {
    try {
      const { data, error } = await this.supabase.auth.signUp({
        email,
        password,
        options: {
          data: userData
        }
      });
      
      if (error) throw error;
      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async signOut() {
    try {
      const { error } = await this.supabase.auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getCurrentUser() {
    try {
      const { data: { user }, error } = await this.supabase.auth.getUser();
      if (error) throw error;
      return user;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }

  // Database query methods
  async select(table, columns = '*', conditions = {}) {
    try {
      let query = this.supabase.from(table).select(columns);
      
      // Apply conditions
      Object.entries(conditions).forEach(([key, value]) => {
        if (typeof value === 'object' && value.operator) {
          query = query[value.operator](key, value.value);
        } else {
          query = query.eq(key, value);
        }
      });

      const { data, error } = await query;
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error(`Error selecting from ${table}:`, error);
      return { success: false, error: error.message };
    }
  }

  async insert(table, data) {
    try {
      const { data: result, error } = await this.supabase
        .from(table)
        .insert(data)
        .select();
      
      if (error) throw error;
      return { success: true, data: result };
    } catch (error) {
      console.error(`Error inserting into ${table}:`, error);
      return { success: false, error: error.message };
    }
  }

  async update(table, data, conditions = {}) {
    try {
      let query = this.supabase.from(table).update(data);
      
      // Apply conditions
      Object.entries(conditions).forEach(([key, value]) => {
        query = query.eq(key, value);
      });

      const { data: result, error } = await query.select();
      if (error) throw error;
      return { success: true, data: result };
    } catch (error) {
      console.error(`Error updating ${table}:`, error);
      return { success: false, error: error.message };
    }
  }

  async delete(table, conditions = {}) {
    try {
      let query = this.supabase.from(table).delete();
      
      // Apply conditions
      Object.entries(conditions).forEach(([key, value]) => {
        query = query.eq(key, value);
      });

      const { data, error } = await query;
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error(`Error deleting from ${table}:`, error);
      return { success: false, error: error.message };
    }
  }

  // File storage methods
  async uploadFile(bucket, path, file, options = {}) {
    try {
      const { data, error } = await this.supabase.storage
        .from(bucket)
        .upload(path, file, options);
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error uploading file:', error);
      return { success: false, error: error.message };
    }
  }

  async downloadFile(bucket, path) {
    try {
      const { data, error } = await this.supabase.storage
        .from(bucket)
        .download(path);
      
      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error('Error downloading file:', error);
      return { success: false, error: error.message };
    }
  }

  getPublicUrl(bucket, path) {
    return this.supabase.storage
      .from(bucket)
      .getPublicUrl(path).data.publicUrl;
  }

  // Real-time subscriptions
  subscribe(table, callback, filters = {}) {
    return this.supabase
      .channel(`${table}-changes`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: table,
          ...filters
        }, 
        callback
      )
      .subscribe();
  }

  unsubscribe(subscription) {
    return this.supabase.removeChannel(subscription);
  }
}

// Create global instance
const supabaseClient = new SupabaseClient();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = supabaseClient;
} else {
  window.supabaseClient = supabaseClient;
}