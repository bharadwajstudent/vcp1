import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Heart, Mail } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useLocation } from 'wouter';

export default function Login() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    try {
      await apiRequest('POST', '/api/login', { email });

      // Login successful - apiRequest would throw on error
        toast({
          title: "Welcome to Vitacure!",
          description: "You have successfully logged in.",
        });
        // Refresh the page to reload auth state
        window.location.href = '/';
    } catch (error: any) {
      toast({
        title: "Login Failed", 
        description: error.message || "Invalid email address",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const demoUsers = [
    { email: 'demo@vitacure.com', role: 'Caretaker Demo' },
    { email: 'doctor@vitacure.com', role: 'Doctor Demo' },
    { email: 'admin@vitacure.com', role: 'Admin Demo' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo and branding */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="bg-green-500 p-2 rounded-full">
              <Heart className="h-6 w-6 text-white fill-current" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Vitacure Partner</h1>
          </div>
          <p className="text-gray-600">Healthcare Management Platform</p>
        </div>

        {/* Login form */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-xl">Welcome Back</CardTitle>
            <CardDescription>
              Enter your email address to sign in
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="demo@vitacure.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                    data-testid="input-email"
                  />
                </div>
              </div>
              
              <Button 
                type="submit" 
                className="w-full bg-green-500 hover:bg-green-600" 
                disabled={isLoading}
                data-testid="button-login"
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Demo accounts */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg">Demo Accounts</CardTitle>
            <CardDescription>
              Click any email below to quick login
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {demoUsers.map((user) => (
                <button
                  key={user.email}
                  onClick={() => setEmail(user.email)}
                  className="w-full text-left p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                  data-testid={`button-demo-${user.role.toLowerCase().replace(' ', '-')}`}
                >
                  <div className="font-medium text-gray-900">{user.email}</div>
                  <div className="text-sm text-gray-500">{user.role}</div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500">
          <p>Connecting caretakers with healthcare professionals</p>
        </div>
      </div>
    </div>
  );
}