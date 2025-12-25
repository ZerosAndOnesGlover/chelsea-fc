import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { showToast } from '@/components/ui/custom-toast';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userRole: 'admin' | 'manager' | 'member' | 'guest';
  userProfile: any;
  loading: boolean;
  signUp: (email: string, password: string, firstName: string, lastName: string) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
  updateProfile: (data: any) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userRole, setUserRole] = useState<'admin' | 'manager' | 'member' | 'guest'>('guest');
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserRole = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching user role:', error);
        return 'member';
      }
      
      // Default to member if no role found, but admins and managers must have roles
      return data?.role || 'member';
    } catch (error) {
      console.error('Error fetching user role:', error);
      return 'member';
    }
  };

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      
      if (error) {
        console.error('Error fetching user profile:', error);
        return null;
      }
      
      return data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  };

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Defer role and profile fetching
          setTimeout(async () => {
            const role = await fetchUserRole(session.user.id);
            const profile = await fetchUserProfile(session.user.id);
            setUserRole(role);
            setUserProfile(profile);
          }, 0);
        } else {
          setUserRole('guest');
          setUserProfile(null);
        }
        
        setLoading(false);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        setTimeout(async () => {
          const role = await fetchUserRole(session.user.id);
          const profile = await fetchUserProfile(session.user.id);
          setUserRole(role);
          setUserProfile(profile);
          setLoading(false);
        }, 0);
      } else {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, firstName: string, lastName: string) => {
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            first_name: firstName,
            last_name: lastName,
          }
        }
      });

      if (error) throw error;

      return { data, error: null };
    } catch (error: any) {
      return { data: null, error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Log login activity
      if (data.user) {
        await supabase.from('user_activity_logs').insert({
          user_id: data.user.id,
          activity_type: 'login',
          activity_description: 'Logged in to the system',
          metadata: { email }
        });
      }

      return { data, error: null };
    } catch (error: any) {
      return { data: null, error };
    }
  };

  const signOut = async () => {
    try {
      // Log logout activity before signing out
      if (user) {
        await supabase.from('user_activity_logs').insert({
          user_id: user.id,
          activity_type: 'logout',
          activity_description: 'Logged out from the system',
          metadata: { email: user.email }
        });
      }

      const { error } = await supabase.auth.signOut();
      // Treat missing session as successful logout to keep UX smooth
      if (error && !`${error?.message || ''}`.toLowerCase().includes('session')) {
        throw error;
      }
    } catch (err: any) {
      const msg = `${err?.message || ''}`.toLowerCase();
      // Ignore typical "session not found" / 403 cases
      if (!msg.includes('session') && !msg.includes('403')) {
        console.error('Error signing out:', err);
      }
    } finally {
      // Always clear local auth state
      setUser(null);
      setSession(null);
      setUserRole('guest');
      setUserProfile(null);
    }
  };

  const updateProfile = async (profileData: any) => {
    if (!user) throw new Error('No user logged in');

    try {
      const { data, error } = await supabase
        .from('profiles')
        .update(profileData)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;

      setUserProfile(data);
      return { data, error: null };
    } catch (error: any) {
      return { data: null, error };
    }
  };

  const value = {
    user,
    session,
    userRole,
    userProfile,
    loading,
    signUp,
    signIn,
    signOut,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};