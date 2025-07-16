import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Users, MessageCircle, MapPin } from "lucide-react";
import logoPath from "@assets/ChatGPT Image May 18, 2025, 10_25_49 PM_1751742972979.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-bg-cream flex flex-col">
      {/* Header */}
      <header className="px-6 py-8 text-center">
        <div className="flex items-center justify-center space-x-4 mb-4">
          <img 
            src={logoPath} 
            alt="Kiddies Flea Market" 
            className="h-24 w-24 object-contain"
          />
          <h1 className="text-2xl font-bold text-primary-teal">Kiddies Flea Market</h1>
        </div>
        <p className="text-lg text-text-secondary max-w-md mx-auto">
          The Swiss marketplace for kids' items in your neighborhood
        </p>
      </header>

      {/* Features */}
      <div className="flex-1 px-6 py-8">
        <div className="grid gap-6 max-w-md mx-auto">
          <Card className="border-0 shadow-sm bg-white/80">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-teal/10 rounded-xl flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-primary-teal" />
                </div>
                <div>
                  <h3 className="font-semibold text-text-dark">Local Focus</h3>
                  <p className="text-sm text-text-secondary">
                    Find items in your neighborhood
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white/80">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-accent-coral/10 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-accent-coral" />
                </div>
                <div>
                  <h3 className="font-semibold text-text-dark">Community Driven</h3>
                  <p className="text-sm text-text-secondary">
                    Connect with local parents and families
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-white/80">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-teal/10 rounded-xl flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-primary-teal" />
                </div>
                <div>
                  <h3 className="font-semibold text-text-dark">Easy Communication</h3>
                  <p className="text-sm text-text-secondary">
                    Simple messaging between buyers and sellers
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CTA */}
      <div className="px-6 py-8">
        <div className="max-w-md mx-auto space-y-4">
          <Button 
            className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white py-6 text-lg rounded-2xl"
            onClick={() => window.location.href = "/api/login"}
          >
            Get Started
          </Button>
          <p className="text-xs text-text-secondary text-center">
            Join the local kids' items community today
          </p>
        </div>
      </div>
    </div>
  );
}
