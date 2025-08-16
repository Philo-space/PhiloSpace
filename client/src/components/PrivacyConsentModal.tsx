import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Shield, Eye, Target, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PrivacyManager, SecurityAudit } from "@/lib/security";

interface ConsentPreferences {
  analytics: boolean;
  functional: boolean;
  marketing: boolean;
}

interface PrivacyConsentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConsent: (preferences: ConsentPreferences) => void;
}

export default function PrivacyConsentModal({ isOpen, onClose, onConsent }: PrivacyConsentModalProps) {
  const [preferences, setPreferences] = useState<ConsentPreferences>({
    analytics: false,
    functional: true, // Always required for basic functionality
    marketing: false
  });
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    // Load existing preferences if any
    const existingPreferences = PrivacyManager.getConsentPreferences();
    if (existingPreferences) {
      setPreferences({
        analytics: existingPreferences.analytics,
        functional: existingPreferences.functional,
        marketing: existingPreferences.marketing
      });
    }
  }, []);

  const handleAcceptAll = () => {
    const allAccepted = {
      analytics: true,
      functional: true,
      marketing: true
    };
    
    PrivacyManager.saveConsent(allAccepted);
    SecurityAudit.log('PRIVACY_CONSENT', { action: 'accept_all', preferences: allAccepted });
    onConsent(allAccepted);
    onClose();
  };

  const handleAcceptSelected = () => {
    PrivacyManager.saveConsent(preferences);
    SecurityAudit.log('PRIVACY_CONSENT', { action: 'accept_selected', preferences });
    onConsent(preferences);
    onClose();
  };

  const handleRejectAll = () => {
    const minimal = {
      analytics: false,
      functional: true, // Keep functional for basic app operation
      marketing: false
    };
    
    PrivacyManager.saveConsent(minimal);
    SecurityAudit.log('PRIVACY_CONSENT', { action: 'reject_all', preferences: minimal });
    onConsent(minimal);
    onClose();
  };

  const privacyCategories = [
    {
      id: 'functional' as keyof ConsentPreferences,
      name: 'Essential',
      icon: Shield,
      description: 'Required for the app to work properly. Cannot be disabled.',
      details: 'These cookies are essential for the philosophical dialogue features, journal storage, and basic navigation.',
      required: true
    },
    {
      id: 'analytics' as keyof ConsentPreferences,
      name: 'Analytics',
      icon: Eye,
      description: 'Help us understand how you use the app to improve your experience.',
      details: 'Anonymous usage statistics, performance metrics, and error reporting to enhance the philosophical journey.',
      required: false
    },
    {
      id: 'marketing' as keyof ConsentPreferences,
      name: 'Marketing',
      icon: Target,
      description: 'Personalized content and features based on your philosophical interests.',
      details: 'Personalized philosopher recommendations and customized philosophical content suggestions.',
      required: false
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          data-testid="privacy-consent-modal"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="bg-gray-900 border border-cyan-500/30 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-cyan-400" />
                <h2 className="text-xl font-semibold text-white" data-testid="title-privacy-consent">
                  Your Privacy & Data
                </h2>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors"
                data-testid="button-close-privacy"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Introduction */}
            <div className="mb-6">
              <p className="text-gray-300 text-sm leading-relaxed mb-4">
                Philo Space respects your privacy and gives you control over your data. 
                We use minimal data collection to enhance your philosophical journey while 
                keeping your personal information secure.
              </p>
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="text-cyan-400 text-sm hover:text-cyan-300 transition-colors"
                data-testid="button-toggle-details"
              >
                {showDetails ? 'Hide' : 'Show'} detailed information
              </button>
            </div>

            {/* Privacy Categories */}
            <div className="space-y-4 mb-6">
              {privacyCategories.map((category) => {
                const Icon = category.icon;
                return (
                  <div key={category.id} className="border border-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <Icon className="w-5 h-5 text-cyan-400" />
                        <div>
                          <h3 className="font-medium text-white">{category.name}</h3>
                          {category.required && (
                            <span className="text-xs text-cyan-400">Required</span>
                          )}
                        </div>
                      </div>
                      <Switch
                        checked={preferences[category.id]}
                        onCheckedChange={(checked) => {
                          if (!category.required) {
                            setPreferences(prev => ({
                              ...prev,
                              [category.id]: checked
                            }));
                          }
                        }}
                        disabled={category.required}
                        data-testid={`switch-${category.id}`}
                      />
                    </div>
                    <p className="text-gray-400 text-sm mb-2">{category.description}</p>
                    {showDetails && (
                      <p className="text-gray-500 text-xs">{category.details}</p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Data Retention Notice */}
            <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <Check className="w-5 h-5 text-cyan-400 mt-0.5" />
                <div>
                  <h4 className="font-medium text-white mb-1">Data Protection Promise</h4>
                  <p className="text-gray-300 text-sm">
                    Your philosophical journal entries and dialogue history are stored locally on your device and encrypted. 
                    We never store your personal conversations on our servers. You can delete all data at any time in Settings.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={handleAcceptAll}
                className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white flex-1"
                data-testid="button-accept-all"
              >
                Accept All
              </Button>
              <Button
                onClick={handleAcceptSelected}
                variant="outline"
                className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 flex-1"
                data-testid="button-accept-selected"
              >
                Save Preferences
              </Button>
              <Button
                onClick={handleRejectAll}
                variant="outline"
                className="border-gray-600 text-gray-400 hover:bg-gray-800 flex-1"
                data-testid="button-reject-all"
              >
                Essential Only
              </Button>
            </div>

            {/* Footer Links */}
            <div className="mt-6 pt-4 border-t border-gray-700">
              <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                <button 
                  className="hover:text-cyan-400 transition-colors"
                  onClick={() => window.open('/privacy-policy', '_blank')}
                  data-testid="link-privacy-policy"
                >
                  Privacy Policy
                </button>
                <button 
                  className="hover:text-cyan-400 transition-colors"
                  onClick={() => window.open('/terms', '_blank')}
                  data-testid="link-terms"
                >
                  Terms of Service
                </button>
                <span className="text-gray-600">•</span>
                <span>Last updated: {new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}