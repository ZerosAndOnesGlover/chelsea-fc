import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { getUserDisplayNames } from '@/lib/userUtils';

interface OnlineStats {
  adminCount: number;
  memberCount: number;
  onlineUsers: any[];
}

const getBrowserInfo = () => {
  const ua = navigator.userAgent;
  let browserName = 'Unknown Browser';
  let osName = 'Unknown OS';
  
  if (ua.includes('Chrome') && !ua.includes('Edg')) browserName = 'Chrome';
  else if (ua.includes('Safari') && !ua.includes('Chrome')) browserName = 'Safari';
  else if (ua.includes('Firefox')) browserName = 'Firefox';
  else if (ua.includes('Edg')) browserName = 'Edge';
  
  if (ua.includes('Windows')) osName = 'Windows';
  else if (ua.includes('Mac')) osName = 'macOS';
  else if (ua.includes('Linux')) osName = 'Linux';
  else if (ua.includes('Android')) osName = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) osName = 'iOS';
  
  return `${browserName} - ${osName}`;
};

export const useOnlinePresence = () => {
  const [onlineStats, setOnlineStats] = useState<OnlineStats>({
    adminCount: 0,
    memberCount: 0,
    onlineUsers: [],
  });
  const { user } = useAuth();

  useEffect(() => {
    const channel = supabase.channel('online-users');

    channel
      .on('presence', { event: 'sync' }, async () => {
        const presenceState = channel.presenceState();
        
        let adminCount = 0;
        let memberCount = 0;
        const allPresences: any[] = [];

        const uniqueAdminIds = new Set<string>();
        
        Object.values(presenceState).forEach((presences: any) => {
          presences.forEach((presence: any) => {
            if (presence.isAuthenticated && presence.user_id) {
              uniqueAdminIds.add(presence.user_id);
            } else if (!presence.isAuthenticated) {
              memberCount++;
            }
            allPresences.push(presence);
          });
        });

        adminCount = uniqueAdminIds.size;

        // Fetch user display names for authenticated users
        const userIds = allPresences
          .filter(p => p.isAuthenticated && p.user_id)
          .map(p => p.user_id);
        
        const userNames = userIds.length > 0 ? await getUserDisplayNames(userIds) : {};

        // Enhance presence data with user names
        const enhancedPresences = allPresences.map(p => ({
          ...p,
          user_name: p.isAuthenticated && p.user_id ? userNames[p.user_id] : null,
        }));

        setOnlineStats({ adminCount, memberCount, onlineUsers: enhancedPresences });
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          // Track this user's presence
          await channel.track({
            online_at: new Date().toISOString(),
            isAuthenticated: !!user,
            user_id: user?.id,
            browser: getBrowserInfo(),
          });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return onlineStats;
};
