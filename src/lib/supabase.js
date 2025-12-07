import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Auth helper functions
export const auth = {
  // Sign up with email and password
  signUp: async (email, password, userData) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: userData.full_name,
            age: userData.age
          }
        }
      })

      if (error) throw error

      // Create user profile in users table
      if (data.user) {
        const { error: profileError } = await supabase
          .from('users')
          .insert({
            id: data.user.id,
            email: data.user.email,
            full_name: userData.full_name,
            age: userData.age,
            plan: 'free',
            credits: 5,
            is_active: true
          })

        if (profileError) {
          console.error('Error creating user profile:', profileError)
          // Delete auth user if profile creation fails
          await supabase.auth.admin.deleteUser(data.user.id)
          throw profileError
        }
      }

      return { success: true, user: data.user }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  // Sign in with email and password
  signIn: async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error

      // Update last login
      await supabase
        .from('users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', data.user.id)

      // Log activity
      await logActivity(data.user.id, 'login')

      return { success: true, user: data.user }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  // Sign in with Google
  signInWithGoogle: async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  // Sign out
  signOut: async () => {
    try {
      const user = await getCurrentUser()
      if (user) {
        await logActivity(user.id, 'logout')
      }

      const { error } = await supabase.auth.signOut()
      if (error) throw error

      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  // Get current user
  getCurrentUser: async () => {
    const { data: { user } } = await supabase.auth.getUser()
    return user
  },

  // Get user session
  getSession: async () => {
    const { data: { session } } = await supabase.auth.getSession()
    return session
  },

  // Listen to auth changes
  onAuthStateChange: (callback) => {
    return supabase.auth.onAuthStateChange(callback)
  }
}

// Database helper functions
export const db = {
  // User profile
  getUserProfile: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  updateUserProfile: async (userId, updates) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)

      if (error) throw error
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  // Analysis history
  saveAnalysis: async (userId, analysisData) => {
    try {
      const { data, error } = await supabase
        .from('analyses')
        .insert({
          user_id: userId,
          defects: analysisData.defects || [],
          prescription: analysisData.prescription || {},
          metrics: analysisData.metrics || {},
          confidence: analysisData.confidence || 0,
          metadata: analysisData.metadata || {},
          is_deleted: false
        })
        .select()
        .single()

      if (error) throw error

      // Log activity
      await logActivity(userId, 'analysis_completed', {
        analysis_id: data.id,
        confidence: analysisData.confidence
      })

      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  getAnalyses: async (userId, limit = 20) => {
    try {
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('user_id', userId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error
      return { success: true, data: data || [] }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  getAnalysisById: async (analysisId) => {
    try {
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('id', analysisId)
        .eq('is_deleted', false)
        .single()

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  // Credits management
  deductCredits: async (userId, amount = 1) => {
    try {
      // Get current credits
      const { data: user } = await supabase
        .from('users')
        .select('credits')
        .eq('id', userId)
        .single()

      if (!user) throw new Error('User not found')

      if (user.credits < amount) {
        throw new Error('Insufficient credits')
      }

      const newCredits = user.credits - amount

      // Update credits
      const { error: updateError } = await supabase
        .from('users')
        .update({ credits: newCredits })
        .eq('id', userId)

      if (updateError) throw updateError

      // Log transaction
      await logTransaction(userId, {
        type: 'debit',
        amount,
        description: 'Eye analysis',
        balance: newCredits
      })

      return { success: true, remaining: newCredits }
    } catch (error) {
      return { success: false, error: error.message }
    }
  },

  addCredits: async (userId, amount) => {
    try {
      // Get current credits
      const { data: user } = await supabase
        .from('users')
        .select('credits')
        .eq('id', userId)
        .single()

      if (!user) throw new Error('User not found')

      const newCredits = user.credits + amount

      // Update credits
      const { error: updateError } = await supabase
        .from('users')
        .update({ credits: newCredits })
        .eq('id', userId)

      if (updateError) throw updateError

      // Log transaction
      await logTransaction(userId, {
        type: 'credit',
        amount,
        description: 'Credits purchase',
        balance: newCredits
      })

      return { success: true, total: newCredits }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}

// Storage helper functions
export const storage = {
  uploadImage: async (userId, file) => {
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${userId}/${Date.now()}.${fileExt}`
      
      const { data, error } = await supabase.storage
        .from('eye-images')
        .upload(fileName, file)

      if (error) throw error

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('eye-images')
        .getPublicUrl(fileName)

      return { success: true, url: publicUrl, path: fileName }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}

// Helper functions
async function logActivity(userId, activity, metadata = {}) {
  try {
    await supabase.from('activities').insert({
      user_id: userId,
      activity,
      metadata,
      created_at: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error logging activity:', error)
  }
}

async function logTransaction(userId, transactionData) {
  try {
    await supabase.from('transactions').insert({
      user_id: userId,
      type: transactionData.type,
      amount: transactionData.amount,
      description: transactionData.description,
      balance: transactionData.balance,
      created_at: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error logging transaction:', error)
  }
}

export default {
  supabase,
  auth,
  db,
  storage
}