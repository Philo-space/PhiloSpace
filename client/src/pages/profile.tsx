import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronRight, Star, FileText, Info, Shield, Settings } from "lucide-react";
import PrivacySettings from "@/components/PrivacySettings";
import { AISettings } from "@/components/AISettings";

export default function Profile() {
  const [appearance, setAppearance] = useState("system");
  const [showPrivacySettings, setShowPrivacySettings] = useState(false);
  const [showAISettings, setShowAISettings] = useState(false);

  const handleRateApp = () => {
    // Detect platform and redirect to appropriate store
    const userAgent = navigator.userAgent;
    if (/iPhone|iPad|iPod/i.test(userAgent)) {
      // iOS - redirect to App Store
      window.open("https://apps.apple.com/app/philo-space", "_blank");
    } else if (/Android/i.test(userAgent)) {
      // Android - redirect to Play Store
      window.open("https://play.google.com/store/apps/details?id=com.philospace.app", "_blank");
    } else {
      // Web or other platforms
      window.open("https://philospace.app/rate", "_blank");
    }
  };

  const handleTermsAndConditions = () => {
    window.open("https://philospace.app/terms", "_blank");
  };

  return (
    <div className="min-h-screen cosmic-bg text-soft-white flex flex-col pb-24">
      {/* Header */}
      <header className="text-center py-8 px-6">
        <h2 className="text-2xl font-semibold text-cosmic-cyan mb-2" data-testid="title-profile">
          Profile
        </h2>
        <p className="text-soft-white/70" data-testid="text-profile-subtitle">
          Customize your philosophical journey
        </p>
      </header>
      
      {/* Settings Content */}
      <div className="flex-1 max-w-2xl mx-auto w-full px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          {/* Appearance Settings */}
          <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-cosmic-cyan mb-4" data-testid="title-appearance">
                Appearance
              </h3>
              <div className="space-y-3">
                {["Dark", "Light", "System"].map((option) => (
                  <button
                    key={option}
                    onClick={() => setAppearance(option.toLowerCase())}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      appearance === option.toLowerCase()
                        ? "bg-cosmic-cyan/20 border border-cosmic-cyan/50"
                        : "bg-cosmic-blue/10 hover:bg-cosmic-blue/20"
                    }`}
                    data-testid={`button-appearance-${option.toLowerCase()}`}
                  >
                    <span className="text-soft-white">{option}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Rate App */}
          <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <button
                onClick={handleRateApp}
                className="w-full flex items-center justify-between hover:bg-cosmic-blue/10 transition-colors rounded-lg p-2"
                data-testid="button-rate"
              >
                <div className="flex items-center space-x-3">
                  <Star className="w-5 h-5 text-cosmic-cyan" />
                  <span className="text-soft-white font-medium">Rate</span>
                </div>
                <ChevronRight className="w-5 h-5 text-soft-white/50" />
              </button>
            </CardContent>
          </Card>

          {/* AI Configuration */}
          <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <button
                onClick={() => setShowAISettings(!showAISettings)}
                className="w-full flex items-center justify-between hover:bg-cosmic-blue/10 transition-colors rounded-lg p-2"
                data-testid="button-ai-settings"
              >
                <div className="flex items-center space-x-3">
                  <Settings className="w-5 h-5 text-cosmic-cyan" />
                  <span className="text-soft-white font-medium">AI Configuration</span>
                </div>
                <ChevronRight className="w-5 h-5 text-soft-white/50" />
              </button>
            </CardContent>
          </Card>

          {/* AI Settings Panel */}
          {showAISettings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <AISettings />
            </motion.div>
          )}

          {/* Privacy & Security */}
          <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <button
                onClick={() => setShowPrivacySettings(!showPrivacySettings)}
                className="w-full flex items-center justify-between hover:bg-cosmic-blue/10 transition-colors rounded-lg p-2"
                data-testid="button-privacy"
              >
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5 text-cosmic-cyan" />
                  <span className="text-soft-white font-medium">Privacy & Security</span>
                </div>
                <ChevronRight className="w-5 h-5 text-soft-white/50" />
              </button>
            </CardContent>
          </Card>

          {/* Privacy Settings Panel */}
          {showPrivacySettings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm">
                <CardContent className="p-6">
                  <PrivacySettings />
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Terms and Conditions */}
          <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <button
                onClick={handleTermsAndConditions}
                className="w-full flex items-center justify-between hover:bg-cosmic-blue/10 transition-colors rounded-lg p-2"
                data-testid="button-terms"
              >
                <div className="flex items-center space-x-3">
                  <FileText className="w-5 h-5 text-cosmic-cyan" />
                  <span className="text-soft-white font-medium">Terms and Conditions</span>
                </div>
                <ChevronRight className="w-5 h-5 text-soft-white/50" />
              </button>
            </CardContent>
          </Card>

          {/* About Section */}
          <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Info className="w-5 h-5 text-cosmic-cyan" />
                <h3 className="text-lg font-semibold text-cosmic-cyan" data-testid="title-about">About</h3>
              </div>
              
              <div className="space-y-2 text-soft-white/80">
                <p className="font-medium text-soft-white" data-testid="text-app-name">
                  Philo Space app
                </p>
                <p data-testid="text-developer">
                  Developed by a curious Mongolian man.
                </p>
                <p data-testid="text-year">
                  2025
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
