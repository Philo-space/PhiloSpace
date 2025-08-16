import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Trash2, Download, Eye, Settings, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PrivacyManager, SecurityManager, SecurityAudit } from "@/lib/security";

interface ConsentPreferences {
  analytics: boolean;
  functional: boolean;
  marketing: boolean;
  timestamp: number;
}

export default function PrivacySettings() {
  const [preferences, setPreferences] = useState<ConsentPreferences | null>(null);
  const [dataSize, setDataSize] = useState<string>('0 KB');
  const [isClearing, setIsClearing] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  useEffect(() => {
    // Load current preferences
    const currentPrefs = PrivacyManager.getConsentPreferences();
    setPreferences(currentPrefs);

    // Calculate approximate data size
    calculateDataSize();
  }, []);

  const calculateDataSize = () => {
    try {
      let totalSize = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          totalSize += localStorage.getItem(key)?.length || 0;
        }
      }
      
      // Convert bytes to readable format
      const sizeKB = totalSize / 1024;
      if (sizeKB < 1024) {
        setDataSize(`${sizeKB.toFixed(1)} KB`);
      } else {
        setDataSize(`${(sizeKB / 1024).toFixed(1)} MB`);
      }
    } catch (error) {
      setDataSize('Unknown');
    }
  };

  const handlePreferenceChange = (key: keyof Omit<ConsentPreferences, 'timestamp'>, value: boolean) => {
    if (!preferences) return;

    const updatedPrefs = {
      analytics: key === 'analytics' ? value : preferences.analytics,
      functional: key === 'functional' ? value : preferences.functional,
      marketing: key === 'marketing' ? value : preferences.marketing
    };

    PrivacyManager.saveConsent(updatedPrefs);
    setPreferences({ ...updatedPrefs, timestamp: Date.now() });
    SecurityAudit.log('PRIVACY_PREFERENCES_UPDATED', { [key]: value });
  };

  const handleExportData = () => {
    try {
      const allData: any = {};
      
      // Collect all localStorage data
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          try {
            const value = localStorage.getItem(key);
            allData[key] = value ? JSON.parse(value) : value;
          } catch {
            allData[key] = localStorage.getItem(key);
          }
        }
      }

      // Create and download file
      const dataStr = JSON.stringify(allData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `philo-space-data-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);

      SecurityAudit.log('DATA_EXPORTED');
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const handleClearAllData = async () => {
    setIsClearing(true);
    
    try {
      // Clear all user data except privacy preferences
      PrivacyManager.clearAllData();
      
      // Log the action
      SecurityAudit.log('DATA_CLEARED', { reason: 'user_request' });
      
      // Recalculate data size
      calculateDataSize();
      
      setShowConfirmDelete(false);
    } catch (error) {
      console.error('Clear data failed:', error);
    } finally {
      setIsClearing(false);
    }
  };

  const dataRetentionDays = Math.ceil((PrivacyManager.getDataRetention() || Date.now()) / (24 * 60 * 60 * 1000));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Shield className="w-6 h-6 text-cyan-400" />
        <h2 className="text-xl font-semibold text-white" data-testid="title-privacy-settings">
          Privacy & Security Settings
        </h2>
      </div>

      {/* Privacy Consent Preferences */}
      <div className="modern-card">
        <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
          <Eye className="w-5 h-5 text-cyan-400" />
          Data Usage Preferences
        </h3>
        
        {preferences ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Analytics</p>
                <p className="text-sm text-gray-400">Anonymous usage statistics to improve the app</p>
              </div>
              <Switch
                checked={preferences.analytics}
                onCheckedChange={(checked) => handlePreferenceChange('analytics', checked)}
                data-testid="switch-analytics"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Essential Features</p>
                <p className="text-sm text-gray-400">Required for app functionality</p>
              </div>
              <Switch
                checked={preferences.functional}
                onCheckedChange={(checked) => handlePreferenceChange('functional', checked)}
                disabled={true}
                data-testid="switch-functional"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Personalization</p>
                <p className="text-sm text-gray-400">Customized recommendations and content</p>
              </div>
              <Switch
                checked={preferences.marketing}
                onCheckedChange={(checked) => handlePreferenceChange('marketing', checked)}
                data-testid="switch-marketing"
              />
            </div>
            
            <div className="text-xs text-gray-500 pt-2 border-t border-gray-700">
              Last updated: {new Date(preferences.timestamp).toLocaleDateString()}
            </div>
          </div>
        ) : (
          <p className="text-gray-400">No privacy preferences set</p>
        )}
      </div>

      {/* Data Management */}
      <div className="modern-card">
        <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-cyan-400" />
          Data Management
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">Stored Data Size</p>
              <p className="text-sm text-gray-400">Total local storage usage</p>
            </div>
            <span className="text-cyan-400 font-mono" data-testid="text-data-size">{dataSize}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">Data Retention</p>
              <p className="text-sm text-gray-400">Automatic cleanup after {dataRetentionDays} days</p>
            </div>
            <Button
              onClick={handleExportData}
              variant="outline"
              size="sm"
              className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
              data-testid="button-export-data"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </div>
        </div>
      </div>

      {/* Security Information */}
      <div className="modern-card">
        <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-cyan-400" />
          Security Information
        </h3>
        
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-300">Connection</span>
            <span className={`font-medium ${SecurityManager.isSecureContext() ? 'text-green-400' : 'text-red-400'}`}>
              {SecurityManager.isSecureContext() ? 'Secure (HTTPS)' : 'Insecure (HTTP)'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-300">Local Storage</span>
            <span className="text-green-400 font-medium">Encrypted</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-300">Session Data</span>
            <span className="text-green-400 font-medium">Browser Only</span>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="modern-card border-red-500/20">
        <h3 className="text-lg font-medium text-red-400 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          Danger Zone
        </h3>
        
        <Alert className="mb-4 border-red-500/30 bg-red-500/10">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-red-400">
            This action cannot be undone. All your journal entries, dialogue history, and settings will be permanently deleted.
          </AlertDescription>
        </Alert>

        {!showConfirmDelete ? (
          <Button
            onClick={() => setShowConfirmDelete(true)}
            variant="destructive"
            className="w-full"
            data-testid="button-delete-all-data"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete All My Data
          </Button>
        ) : (
          <div className="space-y-3">
            <p className="text-red-400 text-sm font-medium">
              Are you absolutely sure? This will delete all your data permanently.
            </p>
            <div className="flex gap-3">
              <Button
                onClick={handleClearAllData}
                variant="destructive"
                disabled={isClearing}
                className="flex-1"
                data-testid="button-confirm-delete"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                {isClearing ? 'Deleting...' : 'Yes, Delete Everything'}
              </Button>
              <Button
                onClick={() => setShowConfirmDelete(false)}
                variant="outline"
                className="flex-1 border-gray-600 text-gray-400"
                data-testid="button-cancel-delete"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}