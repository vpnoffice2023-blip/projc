
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { isRateLimitError } from '@/lib/rateLimitHandler';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  // Cache for admin status to prevent redundant checks
  const adminCheckCache = useRef({});

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      console.log('[Auth] Initializing...');
      try {
        // Check active session
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('[Auth] Error getting session:', error);
          throw error;
        }

        if (mounted) {
          if (session?.user) {
            console.log('[Auth] Session found for user:', session.user.id);
            setUser(session.user);
            // Run checks in parallel for speed, but handle errors individually
            await Promise.all([
              checkAdminStatus(session.user.id),
              fetchUserProfile(session.user)
            ]);
          } else {
            console.log('[Auth] No active session found.');
            setUser(null);
            setUserProfile(null);
            setIsAdmin(false);
          }
        }
      } catch (error) {
        console.error('[Auth] Initialization error:', error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log(`[Auth] Auth state changed: ${event}`);
      if (mounted) {
        if (session?.user) {
          setUser(session.user);
          // Only re-fetch if we don't have the data or if the user changed
          if (user?.id !== session.user.id) {
             await checkAdminStatus(session.user.id);
             await fetchUserProfile(session.user);
          }
        } else {
          setUser(null);
          setUserProfile(null);
          setIsAdmin(false);
          adminCheckCache.current = {}; // Clear cache on logout
        }
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const fetchUserProfile = async (currentUser) => {
    console.log('[Auth] Fetching user profile for:', currentUser.id);
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', currentUser.id)
        .maybeSingle();

      if (error) {
        // Handle Infinite Recursion (RLS Policy Error)
        if (error.code === '42P17') {
          console.warn('[Auth] RLS Policy Error (Infinite Recursion) detected in fetchUserProfile. Using fallback profile.');
          // Fallback logic below will handle this
        } else {
          console.error('[Auth] Error fetching profile:', error);
        }
      }

      if (data) {
        console.log('[Auth] Profile loaded successfully');
        setUserProfile(data);
      } else {
        console.warn('[Auth] No profile found in "users" table or RLS error occurred. Using metadata fallback.');
        const profile = {
          id: currentUser.id,
          email: currentUser.email,
          full_name: currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0],
          created_at: currentUser.created_at,
          balance: 0
        };
        setUserProfile(profile);
      }
    } catch (error) {
      console.error('[Auth] Unexpected error in fetchUserProfile:', error);
      // Ensure we always have a profile object to prevent UI crashes
      setUserProfile({
        id: currentUser.id,
        email: currentUser.email,
        full_name: currentUser.email?.split('@')[0],
        balance: 0
      });
    }
  };

  const checkAdminStatus = async (userId) => {
    console.log('[Auth] Checking admin status for:', userId);
    try {
      if (!userId) {
        setIsAdmin(false);
        return;
      }

      // Check cache first
      if (adminCheckCache.current[userId] !== undefined) {
        console.log('[Auth] Using cached admin status for:', userId, adminCheckCache.current[userId]);
        setIsAdmin(adminCheckCache.current[userId]);
        return;
      }

      // Use RPC 'is_admin' instead of querying the table directly.
      // This avoids RLS recursion because the function is SECURITY DEFINER.
      const { data: isUserAdmin, error } = await supabase.rpc('is_admin');

      if (error) {
        console.error('[Auth] Error checking admin status via RPC:', error);
        // Fallback to false on error
        setIsAdmin(false);
        return;
      }

      console.log('[Auth] Admin status resolved via RPC:', isUserAdmin);
      setIsAdmin(!!isUserAdmin);
      
      // Update cache
      adminCheckCache.current[userId] = !!isUserAdmin;

    } catch (error) {
      console.error('[Auth] Unexpected error in checkAdminStatus:', error);
      setIsAdmin(false);
    }
  };

  const register = async (email, password, fullName) => {
    console.log('[Auth] Attempting registration for:', email);
    try {
      if (!email || !password) throw new Error('Email and password are required');
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        }
      });

      if (error) throw error;

      console.log('[Auth] Registration successful');
      return { data, error: null };
    } catch (error) {
      console.error('[Auth] Registration error:', error);
      
      if (isRateLimitError(error)) {
        return { 
          data: null, 
          error: {
            message: "Too many attempts. Please wait.",
            isRateLimit: true,
            originalError: error
          } 
        };
      }

      toast({
        title: "Registration Failed",
        description: error.message,
        variant: "destructive",
      });
      return { data: null, error };
    }
  };

  const login = async (email, password) => {
    console.log('[Auth] Attempting login for:', email);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('[Auth] Supabase login error:', error.message, error.code);
        throw error;
      }
      
      console.log('[Auth] Login successful for user:', data.user.id);
      
      // Force admin check immediately after login
      await checkAdminStatus(data.user.id);
      
      toast({
        title: "Login Successful",
        description: "Welcome back!",
      });
      return { data, error: null };
    } catch (error) {
      console.error('[Auth] Login exception:', error);
      
      let errorMessage = error.message;
      if (errorMessage === "Invalid login credentials") {
        errorMessage = "Invalid email or password.";
      } else if (errorMessage === "Failed to fetch") {
        errorMessage = "Network error. Please check your internet connection or CORS configuration.";
      }

      return { data: null, error: { message: errorMessage, ...error } };
    }
  };

  const resetPassword = async (email) => {
    console.log('[Auth] Requesting password reset for:', email);
    try {
      const redirectTo = window.location.origin + '/reset-password';
      
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectTo,
      });

      if (error) throw error;

      toast({
        title: "Reset Link Sent",
        description: "Check your email for the password reset link.",
      });
      return { data, error: null };
    } catch (error) {
      console.error('[Auth] Reset password error:', error);
      return { data: null, error };
    }
  };

  const logout = async () => {
    console.log('[Auth] Logging out...');
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      setUser(null);
      setUserProfile(null);
      setIsAdmin(false);
      adminCheckCache.current = {}; // Clear cache
      
      toast({
        title: "Logged Out",
        description: "See you next time!",
      });
    } catch (error) {
      console.error('[Auth] Logout error:', error);
      toast({
        title: "Logout Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const value = {
    user,
    userProfile,
    isAdmin,
    loading,
    register,
    login,
    logout,
    resetPassword
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
