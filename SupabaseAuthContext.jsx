
import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';

import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

const AuthContext = createContext(undefined);

// Helper for exponential backoff retry
const retryWithBackoff = async (operation, maxRetries = 3, baseDelay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      // If it's an RLS recursion error (42P17), do NOT retry. It won't fix itself.
      if (error.code === '42P17') {
        throw error;
      }
      
      // If it's the last retry, throw the error
      if (i === maxRetries - 1) throw error;

      // Wait with exponential backoff
      const delay = baseDelay * Math.pow(2, i);
      console.log(`[Auth] Retrying operation in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

export const AuthProvider = ({ children }) => {
  const { toast } = useToast();

  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = useCallback(async (currentUser) => {
    if (!currentUser) {
      setUserProfile(null);
      return;
    }

    try {
      // Wrap the fetch in retry logic
      await retryWithBackoff(async () => {
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', currentUser.id)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setUserProfile(data);
        } else {
          // Fallback if no data found
          throw new Error('No profile found');
        }
      });
    } catch (error) {
      // Handle specific RLS error gracefully
      if (error.code === '42P17') {
        console.warn('[Auth] RLS Policy Error (Infinite Recursion) in fetchUserProfile. Using fallback.');
      } else {
        console.error('Error fetching profile in SupabaseAuthContext:', error);
      }

      // Apply fallback profile
      setUserProfile({
        id: currentUser.id,
        email: currentUser.email,
        full_name: currentUser.user_metadata?.full_name,
        created_at: currentUser.created_at,
        balance: 0
      });
    }
  }, []);

  const checkAdminStatus = useCallback(async (currentUser) => {
    if (!currentUser) {
      setIsAdmin(false);
      return;
    }

    try {
      await retryWithBackoff(async () => {
        const { data, error } = await supabase
          .from('admin_users')
          .select('is_admin')
          .eq('user_id', currentUser.id)
          .maybeSingle();

        if (error) throw error;

        setIsAdmin(!!data?.is_admin);
      });
    } catch (error) {
      if (error.code === '42P17') {
        console.warn('[Auth] RLS Policy Error (Infinite Recursion) in checkAdminStatus. Defaulting to false.');
      } else {
        console.error('Error checking admin status:', error);
      }
      // Default to false on error for security
      setIsAdmin(false);
    }
  }, []);

  const handleSession = useCallback(async (session) => {
    setSession(session);
    setUser(session?.user ?? null);
    
    if (session?.user) {
      // Execute profile fetch and admin check in parallel
      await Promise.all([
        fetchUserProfile(session.user),
        checkAdminStatus(session.user)
      ]);
    } else {
      setUserProfile(null);
      setIsAdmin(false);
    }
    setLoading(false);
  }, [fetchUserProfile, checkAdminStatus]);

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      handleSession(session);
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        handleSession(session);
      }
    );

    return () => subscription.unsubscribe();
  }, [handleSession]);

  const signUp = useCallback(async (email, password, options) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options,
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Sign up Failed",
        description: error.message || "Something went wrong",
      });
    }

    return { data, error };
  }, [toast]);

  const signIn = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "Sign in Failed",
        description: error.message || "Something went wrong",
      });
    }

    return { data, error };
  }, [toast]);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      toast({
        variant: "destructive",
        title: "Sign out Failed",
        description: error.message || "Something went wrong",
      });
    }

    return { error };
  }, [toast]);

  const value = useMemo(() => ({
    user,
    session,
    userProfile,
    isAdmin,
    loading,
    signUp,
    signIn,
    signOut,
  }), [user, session, userProfile, isAdmin, loading, signUp, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
