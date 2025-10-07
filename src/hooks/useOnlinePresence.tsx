import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface OnlineStats {
  adminCount: number;
  memberCount: number;
}

export const useOnlinePresence = () => {
  const [onlineStats, setOnlineStats] = useState<OnlineStats>({
    adminCount: 0,
    memberCount: 0,
  });
  const { user } = useAuth();

  useEffect(() => {
    const channel = supabase.channel('online-users');

    channel
      .on('presence', { event: 'sync' }, () => {
        const presenceState = channel.presenceState();
        
        let adminCount = 0;
        let memberCount = 0;

        Object.values(presenceState).forEach((presences: any) => {
          presences.forEach((presence: any) => {
            if (presence.isAuthenticated) {
              adminCount++;
            } else {
              memberCount++;
            }
          });
        });

        setOnlineStats({ adminCount, memberCount });
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          // Track this user's presence
          await channel.track({
            online_at: new Date().toISOString(),
            isAuthenticated: !!user,
          });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return onlineStats;
};
