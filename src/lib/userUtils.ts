import { supabase } from '@/integrations/supabase/client';

/**
 * Fetches user display name from profiles table
 * Priority: first_name > last_name > email > 'Unknown User'
 */
export const getUserDisplayName = async (userId: string): Promise<string> => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('first_name, last_name, email')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) {
      console.error('Error fetching user profile:', error);
      return 'Unknown User';
    }

    if (data.first_name) {
      return data.first_name;
    }
    
    if (data.last_name) {
      return data.last_name;
    }
    
    if (data.email) {
      return data.email;
    }

    return 'Unknown User';
  } catch (error) {
    console.error('Error in getUserDisplayName:', error);
    return 'Unknown User';
  }
};

/**
 * Fetches multiple user display names efficiently
 * Returns a record of userId -> displayName
 */
export const getUserDisplayNames = async (userIds: string[]): Promise<Record<string, string>> => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('user_id, first_name, last_name, email')
      .in('user_id', userIds);

    if (error || !data) {
      console.error('Error fetching user profiles:', error);
      return {};
    }

    return data.reduce((acc, profile) => {
      const name = profile.first_name || profile.last_name || profile.email || 'Unknown User';
      acc[profile.user_id] = name;
      return acc;
    }, {} as Record<string, string>);
  } catch (error) {
    console.error('Error in getUserDisplayNames:', error);
    return {};
  }
};
