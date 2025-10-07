import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { showToast } from '@/components/ui/custom-toast';
import { useAuth } from './useAuth';

export interface AdminUser {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role: 'admin' | 'manager';
  created_at: string;
}

export const useAdminUsers = () => {
  const { session } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('admin-users', {
        body: { action: 'list' }
      });

      if (error) throw error;

      setUsers(data.users || []);
    } catch (error: any) {
      console.error('Error fetching users:', error);
      showToast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (email: string, password: string, firstName: string, lastName: string, role: 'admin' | 'manager') => {
    try {
      const { data, error } = await supabase.functions.invoke('admin-users', {
        body: { 
          action: 'create',
          email,
          password,
          firstName,
          lastName,
          role
        }
      });

      if (error) throw error;

      showToast.success('User created successfully');
      await fetchUsers();
      return { success: true };
    } catch (error: any) {
      console.error('Error creating user:', error);
      showToast.error('Failed to create user');
      return { success: false, error };
    }
  };

  const updateUser = async (userId: string, updates: {
    email?: string;
    firstName?: string;
    lastName?: string;
    role?: 'admin' | 'manager';
    password?: string;
  }) => {
    try {
      const { data, error } = await supabase.functions.invoke('admin-users', {
        body: { 
          action: 'update',
          userId,
          ...updates
        }
      });

      if (error) throw error;

      showToast.success('User updated successfully');
      await fetchUsers();
      return { success: true };
    } catch (error: any) {
      console.error('Error updating user:', error);
      showToast.error('Failed to update user');
      return { success: false, error };
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('admin-users', {
        body: { 
          action: 'delete',
          userId
        }
      });

      if (error) throw error;

      showToast.success('User deleted successfully');
      await fetchUsers();
      return { success: true };
    } catch (error: any) {
      console.error('Error deleting user:', error);
      showToast.error('Failed to delete user');
      return { success: false, error };
    }
  };

  return {
    users,
    loading,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
  };
};
