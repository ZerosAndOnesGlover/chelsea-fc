
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { showToast } from '@/components/ui/custom-toast';
import { User, Lock } from 'lucide-react';
import { Toaster } from 'sonner';

interface AuthScreenProps {
  onLogin: (username: string, role: 'admin' | 'manager' | 'member') => void;
}

const AuthScreen = ({ onLogin }: AuthScreenProps) => {
  const [loginData, setLoginData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState<string | null>(null);

  const handleLogin = () => {
    if (!loginData.username.trim() || !loginData.password.trim()) {
      setError('Please enter username and password.');
      showToast.error('Please fill in all fields');
      return;
    }

    // Simple authentication logic
    if (loginData.username === 'admin' && loginData.password === 'admin123') {
      setError(null);
      onLogin('Admin', 'admin');
      showToast.success('Welcome back, Admin!');
    } else if (loginData.username === 'manager' && loginData.password === 'manager123') {
      setError(null);
      onLogin('Manager', 'manager');
      showToast.success('Welcome back, Manager!');
    } else {
      setError('Invalid username or password.');
      showToast.error('Invalid credentials');
    }
  };

  const handleMemberAccess = () => {
    onLogin('Member', 'member');
    showToast.success('Welcome, Member!');
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-blue-100">
      <div className="bg-card rounded-lg shadow-lg p-8 w-full max-w-md border">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <span className="text-primary-foreground font-bold text-xl">FC</span>
          </div>
          <h1 className="text-2xl font-bold text-primary">Chelsea FC Reloaded</h1>
          <p className="text-muted-foreground">Welcome to your fan community</p>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="username">Username</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="username"
                type="text"
                value={loginData.username}
                onChange={(e) => setLoginData({...loginData, username: e.target.value})}
                placeholder="Enter username"
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                value={loginData.password}
                onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                placeholder="Enter password"
                className="pl-10"
              />
            </div>
            {error && (
              <p className="text-sm text-destructive mt-2">{error}</p>
            )}
          </div>

          <Button onClick={handleLogin} className="w-full">
            Sign In
          </Button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-card px-2 text-muted-foreground">or</span>
            </div>
          </div>

          <Button onClick={handleMemberAccess} variant="outline" className="w-full">
            Continue as Member
          </Button>

        </div>
      </div>
      <Toaster position="top-right" expand richColors closeButton />
    </div>
  );
};

export default AuthScreen;
