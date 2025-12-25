import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Activity, LogIn, LogOut, UserPlus, UserMinus, Edit, Trash2, Plus, Eye } from 'lucide-react';

export interface AuditLog {
  id: string;
  user_id: string;
  activity_type: string;
  activity_description: string | null;
  metadata: any;
  created_at: string;
}

export const useAuditTrail = () => {
  const [activities, setActivities] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUserActivities = async (userId?: string, limit: number = 100) => {
    setLoading(true);
    try {
      let query = supabase
        .from('user_activity_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (userId) {
        query = query.eq('user_id', userId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setActivities(data || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  const logActivity = async (
    activityType: string,
    description?: string,
    metadata?: any
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('user_activity_logs')
        .insert({
          user_id: user.id,
          activity_type: activityType,
          activity_description: description,
          metadata: metadata || {}
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  };

  const getActivityIcon = (activityType: string) => {
    switch (activityType) {
      case 'login':
        return LogIn;
      case 'logout':
        return LogOut;
      case 'create_user':
      case 'create_contact':
        return UserPlus;
      case 'delete_user':
      case 'delete_contact':
        return UserMinus;
      case 'update_user':
      case 'update_contact':
        return Edit;
      case 'view_history':
        return Eye;
      default:
        return Activity;
    }
  };

  const getActivityColor = (activityType: string) => {
    switch (activityType) {
      case 'login':
        return 'text-green-600';
      case 'logout':
        return 'text-gray-600';
      case 'create_user':
      case 'create_contact':
        return 'text-blue-600';
      case 'delete_user':
      case 'delete_contact':
        return 'text-red-600';
      case 'update_user':
      case 'update_contact':
        return 'text-amber-600';
      case 'view_history':
        return 'text-purple-600';
      default:
        return 'text-primary';
    }
  };

  const formatActivityDetails = (activity: AuditLog): string => {
    const { activity_type, activity_description, metadata } = activity;
    
    // If we already have a good description, use it
    if (activity_description && !activity_description.includes('undefined')) {
      return activity_description;
    }
    
    // Build human-friendly descriptions based on activity type
    switch (activity_type) {
      case 'login':
        return `Logged in to the system`;
      
      case 'logout':
        return `Logged out from the system`;
      
      case 'create_contact':
        return `Created a new contact: ${metadata?.contactName || 'Unknown'}`;
      
      case 'update_contact':
        return `Updated contact: ${metadata?.contactName || 'Unknown'}${
          metadata?.changes ? ` (${Object.keys(metadata.changes).join(', ')})` : ''
        }`;
      
      case 'delete_contact':
        return `Deleted contact: ${metadata?.contactName || 'Unknown'}`;
      
      case 'create_user':
        return `Created new user account: ${metadata?.email || 'Unknown'}`;
      
      case 'update_user':
        return `Updated user account: ${metadata?.email || 'Unknown'}`;
      
      case 'delete_user':
        return `Deleted user account: ${metadata?.email || 'Unknown'}`;
      
      case 'password_change':
        return `Changed password for: ${metadata?.email || 'Unknown'}`;
      
      case 'view_history':
        return `Viewed activity history for: ${metadata?.userName || metadata?.email || 'a user'}`;
      
      default:
        return activity_description || `Performed ${activity_type.replace(/_/g, ' ')}`;
    }
  };

  const formatMetadataForDisplay = (metadata: any): string[] => {
    if (!metadata || typeof metadata !== 'object') return [];
    
    const details: string[] = [];
    
    // Extract meaningful details
    if (metadata.contactName) details.push(`Contact: ${metadata.contactName}`);
    if (metadata.email) details.push(`Email: ${metadata.email}`);
    if (metadata.userName) details.push(`User: ${metadata.userName}`);
    if (metadata.role) details.push(`Role: ${metadata.role}`);
    if (metadata.changes) {
      const changeList = Object.keys(metadata.changes).join(', ');
      details.push(`Modified fields: ${changeList}`);
    }
    
    return details;
  };

  return {
    activities,
    loading,
    fetchUserActivities,
    logActivity,
    getActivityIcon,
    getActivityColor,
    formatActivityDetails,
    formatMetadataForDisplay
  };
};
