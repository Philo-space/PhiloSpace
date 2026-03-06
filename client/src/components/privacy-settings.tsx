import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Lock, Database, Settings, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PrivacyManager, type PrivacySettings } from "@/lib/privacy";
import { BYOKManager } from "@/lib/byok";

interface PrivacySettingsProps {
  onClose: () => void;
}

export function PrivacySettings({ onClose }: PrivacySettingsProps) {
  const [settings, setSettings] = useState<PrivacySettings>(PrivacyManager.getDefaultSettings());
  // AI provider display info — loaded async because BYOK getSettings() decrypts the key
  const [aiProviderLabel, setAiProviderLabel] = useState<string | null>(null);

  useEffect(() => {
    setSettings(PrivacyManager.getSettings());
  }, []);

  // Load BYOK info for the status card
  useEffect(() => {
    let cancelled = false;
    Promise.all([BYOKManager.hasApiKey(), BYOKManager.getSettings()]).then(([hasKey, s]) => {
      if (cancelled) return;
      setAiProviderLabel(
        hasKey
          ? `${BYOKManager.getProviderName(s.provider)}${s.modelName ? ` (${s.modelName})` : ''}`
          : null
      );
    });
    return () => { cancelled = true; };
  }, []);

  const updateSetting = (key: keyof PrivacySettings, value: any) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    PrivacyManager.updateSettings({ [key]: value });
  };

  const clearAllData = () => {
    PrivacyManager.clearAllData();
    setSettings({ ...settings, dataRetention: 'none' });
  };

  return (
    <div className="fixed inset-0 cosmic-bg flex flex-col z-50">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-cosmic-blue/30">
        <Button
          variant="ghost"
          onClick={onClose}
          className="flex items-center text-cosmic-cyan hover:text-cosmic-teal transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-semibold text-cosmic-cyan" data-testid="title-privacy">
          Privacy & Security
        </h1>
        <div className="w-20"></div>
      </header>

      {/* Content */}
      <main className="flex-1 p-6 pb-24 overflow-y-auto">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Privacy Status Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Shield className="w-6 h-6 text-green-500" />
                  <CardTitle className="text-soft-white">App Status: Independent</CardTitle>
                </div>
                <CardDescription className="text-cosmic-cyan">
                  Your data is stored locally on your device only. No external servers or tracking.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-soft-white/70">Data Storage:</span>
                  <span className="text-green-400">Local Device Only</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-soft-white/70">Analytics:</span>
                  <span className="text-green-400">Disabled</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-soft-white/70">Third-party Tracking:</span>
                  <span className="text-green-400">None</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-soft-white/70">AI Provider:</span>
                  <span className={aiProviderLabel ? "text-green-400" : "text-yellow-400"}>
                    {aiProviderLabel ?? 'Not Configured'}
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Data Retention Settings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Database className="w-6 h-6 text-cosmic-cyan" />
                  <CardTitle className="text-soft-white">Data Retention</CardTitle>
                </div>
                <CardDescription className="text-cosmic-cyan">
                  {PrivacyManager.getDataRetentionInfo()}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="data-retention" className="text-soft-white">
                      Keep conversation history
                    </Label>
                    <Switch
                      id="conversation-history"
                      checked={settings.aiConversationHistory}
                      onCheckedChange={(checked) => updateSetting('aiConversationHistory', checked)}
                      data-testid="switch-conversation-history"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="journal-backup" className="text-soft-white">
                      Keep journal entries
                    </Label>
                    <Switch
                      id="journal-backup"
                      checked={settings.journalBackup}
                      onCheckedChange={(checked) => updateSetting('journalBackup', checked)}
                      data-testid="switch-journal-backup"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-soft-white">Data Retention Policy</Label>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name="dataRetention"
                          value="local-only"
                          checked={settings.dataRetention === 'local-only'}
                          onChange={(e) => updateSetting('dataRetention', e.target.value)}
                          className="text-cosmic-cyan"
                        />
                        <span className="text-soft-white text-sm">Keep until manually deleted</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name="dataRetention"
                          value="session-only"
                          checked={settings.dataRetention === 'session-only'}
                          onChange={(e) => updateSetting('dataRetention', e.target.value)}
                          className="text-cosmic-cyan"
                        />
                        <span className="text-soft-white text-sm">Delete when browser closes</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name="dataRetention"
                          value="none"
                          checked={settings.dataRetention === 'none'}
                          onChange={(e) => updateSetting('dataRetention', e.target.value)}
                          className="text-cosmic-cyan"
                        />
                        <span className="text-soft-white text-sm">Don't store any data</span>
                      </label>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Security Settings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Lock className="w-6 h-6 text-cosmic-cyan" />
                  <CardTitle className="text-soft-white">Security Features</CardTitle>
                </div>
                <CardDescription className="text-cosmic-cyan">
                  Additional security and privacy controls
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="analytics" className="text-soft-white">
                    Anonymous usage analytics
                  </Label>
                  <Switch
                    id="analytics"
                    checked={settings.analytics}
                    onCheckedChange={(checked) => updateSetting('analytics', checked)}
                    data-testid="switch-analytics"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="crash-reporting" className="text-soft-white">
                    Crash reporting
                  </Label>
                  <Switch
                    id="crash-reporting"
                    checked={settings.crashReporting}
                    onCheckedChange={(checked) => updateSetting('crashReporting', checked)}
                    data-testid="switch-crash-reporting"
                  />
                </div>

                <div className="pt-4 border-t border-cosmic-blue/30">
                  <Button
                    onClick={clearAllData}
                    variant="destructive"
                    className="w-full bg-red-600 hover:bg-red-700"
                    data-testid="button-clear-data"
                  >
                    Clear All Data
                  </Button>
                  <p className="text-xs text-soft-white/60 mt-2 text-center">
                    This will permanently delete all conversations and journal entries
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Privacy Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Settings className="w-6 h-6 text-cosmic-cyan" />
                  <CardTitle className="text-soft-white">Privacy Information</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-soft-white/80">
                <p>
                  <strong>Data Storage:</strong> All your conversations and journal entries are stored locally on your device. Nothing is sent to external servers except AI conversation requests.
                </p>
                <p>
                  <strong>AI Conversations:</strong> When you chat with philosophers, your messages are sent to Together AI to generate responses. These are not stored by the app beyond your local device.
                </p>
                <p>
                  <strong>No Tracking:</strong> This app does not use cookies, analytics, or any tracking mechanisms. Your philosophical journey is private.
                </p>
                <p>
                  <strong>Independent Operation:</strong> The app works completely independently without relying on external databases or cloud services.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}