import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="text-center space-y-6">
            {/* Logo */}
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
                <span className="text-white font-bold text-2xl" data-testid="logo-text">V</span>
              </div>
            </div>
            
            {/* Title */}
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-gray-900" data-testid="title">
                Vitacure Partner
              </h1>
              <p className="text-gray-600" data-testid="subtitle">
                Healthcare management platform for caretakers and medical professionals
              </p>
            </div>

            {/* Features */}
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span>Real-time request management</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span>Seamless patient referrals</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span>Professional healthcare network</span>
              </div>
            </div>

            {/* Login Button */}
            <Button 
              className="w-full bg-primary hover:bg-primary-600 text-white font-medium py-3 rounded-2xl transition-colors duration-150"
              onClick={() => window.location.href = '/api/login'}
              data-testid="button-login"
            >
              Sign In to Continue
            </Button>

            <p className="text-xs text-gray-500">
              Secure authentication powered by Replit
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
