import { useState, useEffect } from 'react';
import { User, Palette, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { showToast } from '@/components/ui/custom-toast';
import { useAuth } from '@/hooks/useAuth';
import { useUserSettings } from '@/hooks/useUserSettings';
import { supabase } from '@/integrations/supabase/client';
import { useTheme } from 'next-themes';
import { z } from 'zod';

interface SettingsProps {
  userRole: 'admin' | 'manager' | 'member';
  currentUser: string;
}

const settingsSchema = z.object({
  email: z.string().email('Invalid email address').max(255),
  firstName: z.string().min(1).max(100),
  lastName: z.string().max(100),
  bio: z.string().max(500).optional(),
  location: z.string().max(200).optional(),
  theme: z.enum(['light', 'dark', 'system']),
});

const Settings = ({ userRole, currentUser }: SettingsProps) => {
  const { user, userProfile, updateProfile } = useAuth();
  const { settings, loading, updateSettings } = useUserSettings();
  const { setTheme } = useTheme();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    bio: '',
    location: '',
  });

  useEffect(() => {
    if (userProfile && settings) {
      setFormData({
        firstName: userProfile.first_name || '',
        lastName: userProfile.last_name || '',
        email: userProfile.email || user?.email || '',
        bio: settings.bio || '',
        location: settings.location || '',
      });
    }
  }, [userProfile, settings, user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleThemeChange = async (theme: string) => {
    setTheme(theme); // Apply theme immediately
    await updateSettings({ theme }); // Persist to database
  };


  const handleSaveSettings = async () => {
    try {
      // Validate input
      const validated = settingsSchema.parse({
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        bio: formData.bio || undefined,
        location: formData.location || undefined,
        theme: settings?.theme || 'system',
      });

      // Update email in auth if changed
      if (formData.email !== user?.email) {
        const { error: authError } = await supabase.auth.updateUser({
          email: formData.email,
        });
        if (authError) throw authError;
      }

      // Update profile
      await updateProfile({
        first_name: validated.firstName,
        last_name: validated.lastName,
        email: validated.email,
      });

      // Update settings
      await updateSettings({
        bio: validated.bio || null,
        location: validated.location || null,
      });

      showToast.success('Settings saved successfully!');
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        showToast.error('Validation error', error.errors[0].message);
      } else {
        console.error('Error saving settings:', error);
        showToast.error('Failed to save settings');
      }
    }
  };

  if (loading || !settings) {
    return (
      <div className="p-6">
        <div className="text-center text-muted-foreground">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Settings</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Profile Information
          </CardTitle>
          <CardDescription>Update your personal details.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="firstName" className="text-right">
              First Name
            </Label>
            <Input
              type="text"
              id="firstName"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="lastName" className="text-right">
              Last Name
            </Label>
            <Input
              type="text"
              id="lastName"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">
              Email
            </Label>
            <Input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="bio" className="text-right mt-2">
              Bio
            </Label>
            <Textarea
              id="bio"
              name="bio"
              value={formData.bio}
              onChange={handleInputChange}
              className="col-span-3"
              maxLength={500}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="location" className="text-right">
              Location
            </Label>
            <Input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              className="col-span-3"
              maxLength={200}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Appearance
          </CardTitle>
          <CardDescription>Customize the look and feel of the app.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="theme" className="text-right">
              Theme
            </Label>
            <Select value={settings.theme} onValueChange={handleThemeChange}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select theme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>


      <Button onClick={handleSaveSettings}>
        <Save className="mr-2 h-4 w-4" />
        Save Changes
      </Button>
    </div>
  );
};

export default Settings;
