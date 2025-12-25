import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { showToast } from '@/components/ui/custom-toast';
import { useAuth } from './useAuth';

export interface UserSettings {
  id: string;
  user_id: string;
  theme: string;
  notifications_email: boolean;
  notifications_push: boolean;
  privacy_profile_visible: boolean;
  privacy_location_visible: boolean;
  bio: string | null;
  location: string | null;
  created_at: string;
  updated_at: string;
}

export const useUserSettings = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchSettings();
    }
  }, [user]);

  const fetchSettings = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      // If no settings exist, create default
      if (!data) {
        const { data: newSettings, error: insertError } = await supabase
          .from('user_settings')
          .insert({ user_id: user.id })
          .select()
          .single();

        if (insertError) throw insertError;
        setSettings(newSettings);
      } else {
        setSettings(data);
      }
    } catch (error: any) {
      console.error('Error fetching settings:', error);
      showToast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (updates: Partial<Omit<UserSettings, 'id' | 'user_id' | 'created_at' | 'updated_at'>>) => {
    if (!user || !settings) return { success: false };

    try {
      const { data, error } = await supabase
        .from('user_settings')
        .update(updates)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;

      setSettings(data);
      return { success: true };
    } catch (error: any) {
      console.error('Error updating settings:', error);
      showToast.error('Failed to update settings');
      return { success: false, error };
    }
  };

  return {
    settings,
    loading,
    fetchSettings,
    updateSettings,
  };
};
