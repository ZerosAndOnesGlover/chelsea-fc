
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Mail, Phone, Shield, Key } from 'lucide-react';
import { showToast } from '@/components/ui/custom-toast';

interface User {
  id: number;
  username: string;
  role: 'admin' | 'manager';
  createdAt: string;
  email?: string;
  phone?: string;
  fullName?: string;
}

interface UserProfileDialogProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedUser: User) => void;
  canEditRole?: boolean;
}

const UserProfileDialog = ({ user, isOpen, onClose, onSave, canEditRole = false }: UserProfileDialogProps) => {
  const [formData, setFormData] = useState({
    username: user?.username || '',
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    role: user?.role || 'manager' as 'admin' | 'manager'
  });

  React.useEffect(() => {
    if (user) {
      setFormData({
        username: user.username,
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        role: user.role
      });
    }
  }, [user]);

  const handleSave = () => {
    if (!user) return;
    
    if (!formData.username.trim()) {
      showToast.error('Username is required');
      return;
    }

    const updatedUser: User = {
      ...user,
      ...formData
    };

    onSave(updatedUser);
    showToast.success('Profile updated successfully');
    onClose();
  };

  const handleResetPassword = () => {
    if (!user) return;
    
    // Simulate sending reset password
    showToast.success(
      'Password reset sent',
      `Reset link sent to ${formData.email || 'user\'s registered email'} and SMS to ${formData.phone || 'registered phone'}`
    );
  };

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Edit Profile
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="username">Username *</Label>
            <Input
              id="username"
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              placeholder="Username"
            />
          </div>

          <div>
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              value={formData.fullName}
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              placeholder="Full Name"
            />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="email@example.com"
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="phone">Phone</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                placeholder="+1 (555) 123-4567"
                className="pl-10"
              />
            </div>
          </div>

          {canEditRole && (
            <div>
              <Label htmlFor="role">Role</Label>
              <Select value={formData.role} onValueChange={(value: 'admin' | 'manager') => setFormData({...formData, role: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manager">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      Manager
                    </div>
                  </SelectItem>
                  <SelectItem value="admin">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      Admin
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="border-t pt-4">
            <Button
              onClick={handleResetPassword}
              variant="outline"
              className="w-full flex items-center gap-2"
            >
              <Key className="h-4 w-4" />
              Send Password Reset
            </Button>
            <p className="text-xs text-muted-foreground mt-1 text-center">
              Reset link will be sent to email and phone
            </p>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button onClick={handleSave} className="flex-1">
            Save Changes
          </Button>
          <Button onClick={onClose} variant="outline">
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UserProfileDialog;
