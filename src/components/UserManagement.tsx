import { UserCog, Plus, Trash2, Edit2, Key, History } from 'lucide-react';
import { useState, useEffect } from 'react';
import { showToast } from '@/components/ui/custom-toast';
import { useAdminUsers, AdminUser } from '@/hooks/useAdminUsers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { trimFormData } from '@/lib/formUtils';
import { UserActivityDialog } from '@/components/UserActivityDialog';
import { useAuditTrail } from '@/hooks/useAuditTrail';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface UserManagementProps {
  currentUser: string;
}

const UserManagement = ({ currentUser }: UserManagementProps) => {
  const { users, loading, fetchUsers, createUser, updateUser, deleteUser } = useAdminUsers();
  const { logActivity } = useAuditTrail();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [passwordUserId, setPasswordUserId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [showActivityDialog, setShowActivityDialog] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserName, setSelectedUserName] = useState<string | null>(null);
  
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    userId: string | null;
    userEmail: string;
  }>({ isOpen: false, userId: null, userEmail: '' });
  
  const [formData, setFormData] = useState({ 
    email: '', 
    password: '', 
    firstName: '',
    lastName: '',
    role: 'manager' as 'admin' | 'manager'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAdd = async () => {
    if (!formData.email.trim() || !formData.password.trim() || !formData.firstName.trim()) {
      showToast.error('Missing required fields', 'Email, password, and first name are required');
      return;
    }

    // Trim form data
    const trimmedData = trimFormData(formData);

    const result = await createUser(
      trimmedData.email,
      trimmedData.password,
      trimmedData.firstName,
      trimmedData.lastName,
      trimmedData.role
    );
    
    if (result.success) {
      await logActivity('create_user', `Created user ${trimmedData.email}`, { 
        email: trimmedData.email, 
        role: trimmedData.role 
      });
      setFormData({ email: '', password: '', firstName: '', lastName: '', role: 'manager' });
      setShowAddForm(false);
    }
  };

  const handleEdit = async () => {
    if (!editingUser) return;

    // Trim form data
    const trimmedData = trimFormData(formData);

    await updateUser(editingUser.id, {
      email: trimmedData.email,
      firstName: trimmedData.firstName,
      lastName: trimmedData.lastName,
      role: trimmedData.role
    });

    await logActivity('update_user', `Updated user ${trimmedData.email}`, { 
      userId: editingUser.id,
      changes: { email: trimmedData.email, role: trimmedData.role }
    });
    
    setEditingUser(null);
    setFormData({ email: '', password: '', firstName: '', lastName: '', role: 'manager' });
  };

  const handleDelete = async () => {
    if (!deleteConfirmation.userId) return;
    
    const user = users.find(u => u.id === deleteConfirmation.userId);
    if (user?.email === currentUser) {
      showToast.error('Cannot delete own account', 'You cannot delete your own account');
      setDeleteConfirmation({ isOpen: false, userId: null, userEmail: '' });
      return;
    }
    
    await deleteUser(deleteConfirmation.userId);
    await logActivity('delete_user', `Deleted user ${user?.email}`, { userId: deleteConfirmation.userId, email: user?.email });
    setDeleteConfirmation({ isOpen: false, userId: null, userEmail: '' });
  };

  const handlePasswordChange = async () => {
    if (!passwordUserId || !newPassword) {
      showToast.error('Password required');
      return;
    }

    const result = await updateUser(passwordUserId, { password: newPassword });
    if (result.success) {
      setShowPasswordDialog(false);
      setPasswordUserId(null);
      setNewPassword('');
    }
  };

  const openEditDialog = (user: AdminUser) => {
    setEditingUser(user);
    setFormData({
      email: user.email,
      password: '',
      firstName: user.first_name || '',
      lastName: user.last_name || '',
      role: user.role
    });
  };

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <UserCog className="h-5 w-5 md:h-6 md:w-6 text-primary" />
          <h2 className="text-xl md:text-2xl font-bold">User Management</h2>
        </div>
        <Button onClick={() => setShowAddForm(true)} className="w-full sm:w-auto touch-manipulation min-h-[44px]">
          <Plus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </div>

      {/* Users List */}
      <div className="bg-card rounded-lg shadow-sm border">
        <div className="p-3 md:p-4 border-b">
          <h3 className="font-semibold text-sm md:text-base">System Users</h3>
          <p className="text-xs md:text-sm text-muted-foreground">Manage user accounts and permissions</p>
        </div>
        
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading users...</div>
        ) : (
          <div className="divide-y">
            {users.map(user => (
              <div key={user.id} className="p-3 md:p-4 space-y-3 md:space-y-0 md:flex md:items-center md:justify-between">
                <div className="flex items-center gap-3 md:gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0 ${
                    user.role === 'admin' 
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                      : user.role === 'manager'
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    {user.first_name?.charAt(0)?.toUpperCase() || user.email.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-sm md:text-base">{user.first_name} {user.last_name}</p>
                      {user.email === currentUser && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-xs md:text-sm text-muted-foreground truncate">
                      {user.email}
                    </p>
                    <p className="text-xs text-muted-foreground md:hidden">
                      {user.role} • {new Date(user.created_at).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-muted-foreground hidden md:block">
                      {user.role} • {new Date(user.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedUserId(user.id);
                      setSelectedUserName(`${user.first_name} ${user.last_name}`);
                      setShowActivityDialog(true);
                      logActivity('view_history', `Viewed activity history for ${user.email}`, { userId: user.id });
                    }}
                    title="View Activity History"
                    className="touch-manipulation min-h-[40px] min-w-[40px]"
                  >
                    <History className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPasswordUserId(user.id);
                      setShowPasswordDialog(true);
                    }}
                    className="touch-manipulation min-h-[40px] min-w-[40px]"
                  >
                    <Key className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(user)}
                    className="touch-manipulation min-h-[40px] min-w-[40px]"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  {user.email !== currentUser && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteConfirmation({
                        isOpen: true,
                        userId: user.id,
                        userEmail: user.email
                      })}
                      className="text-destructive hover:text-destructive touch-manipulation min-h-[40px] min-w-[40px]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add User Dialog */}
      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="user@example.com"
              />
            </div>
            
            <div>
              <Label>Password *</Label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="Enter password"
              />
            </div>

            <div>
              <Label>First Name *</Label>
              <Input
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                placeholder="First name"
              />
            </div>

            <div>
              <Label>Last Name</Label>
              <Input
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                placeholder="Last name"
              />
            </div>
            
            <div>
              <Label>Role</Label>
              <Select value={formData.role} onValueChange={(value: any) => setFormData({...formData, role: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="z-[100] bg-background">
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowAddForm(false);
              setFormData({ email: '', password: '', firstName: '', lastName: '', role: 'manager' });
            }}>Cancel</Button>
            <Button onClick={handleAdd}>Create User</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div>
              <Label>First Name</Label>
              <Input
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
              />
            </div>
            <div>
              <Label>Last Name</Label>
              <Input
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
              />
            </div>
            <div>
              <Label>Role</Label>
              <Select value={formData.role} onValueChange={(value: any) => setFormData({...formData, role: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingUser(null)}>Cancel</Button>
            <Button onClick={handleEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Password Change Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>New Password</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowPasswordDialog(false);
              setNewPassword('');
            }}>Cancel</Button>
            <Button onClick={handlePasswordChange}>Update Password</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Activity History Dialog */}
      <UserActivityDialog
        isOpen={showActivityDialog}
        onClose={() => setShowActivityDialog(false)}
        userId={selectedUserId || undefined}
        userName={selectedUserName || undefined}
      />

      <ConfirmationDialog
        isOpen={deleteConfirmation.isOpen}
        onClose={() => setDeleteConfirmation({ isOpen: false, userId: null, userEmail: '' })}
        onConfirm={handleDelete}
        title="Delete User Account"
        description={`Are you sure you want to delete the account for ${deleteConfirmation.userEmail}? This will remove all their data and cannot be undone.`}
        confirmText="Delete User"
      />
    </div>
  );
};

export default UserManagement;
