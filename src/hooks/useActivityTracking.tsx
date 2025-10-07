import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ActivityLog {
  id: string;
  user: string;
  action: 'create' | 'update' | 'delete' | 'view';
  target: 'member' | 'news';
  targetName: string;
  timestamp: Date;
}

export const useActivityTracking = () => {
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  const fetchActivities = async () => {
    try {
      const { data, error } = await supabase
        .from('analytics_events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;

      const formattedActivities: ActivityLog[] = (data || []).map((event) => {
        const eventData = event.event_data as any;
        return {
          id: event.id,
          user: eventData?.userName || 'Unknown',
          action: eventData?.action || 'view',
          target: eventData?.target || 'member',
          targetName: eventData?.targetName || 'Unknown',
          timestamp: new Date(event.created_at),
        };
      });

      setActivities(formattedActivities);
    } catch (error) {
      console.error('Error fetching activities:', error);
    }
  };

  useEffect(() => {
    fetchActivities();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('analytics-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'analytics_events',
        },
        () => {
          fetchActivities();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { activities };
};
