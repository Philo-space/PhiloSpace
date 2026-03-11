import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronRight, Star, FileText, Info, Shield, Settings, Key, Eye, EyeOff } from "lucide-react";
import { PrivacySettings } from "@/components/privacy-settings";
import { PrivacyManager } from "@/lib/privacy";
import { BYOKManager, type ModelProvider } from "@/lib/byok";
import { UsageDisplay } from "@/components/usage-display";

export default function Profile() {
  const [, setLocation] = useLocation();
  const [appearance, setAppearance] = useState("system");
  const [showPrivacySettings, setShowPrivacySettings] = useState(false);

  // BYOK state
  const [selectedProvider, setSelectedProvider] = useState<ModelProvider>('anthropic');
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [customModelName, setCustomModelName] = useState('');
  const [customEndpoint, setCustomEndpoint] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);

  // Load BYOK settings on mount — getSettings() is async (decrypts the stored key)
  useEffect(() => {
    let cancelled = false;
    BYOKManager.getSettings().then((settings) => {
      if (cancelled) return;
      setSelectedProvider(settings.provider);
      setApiKey(settings.apiKey);
      setSelectedModel(settings.modelName || '');
      setCustomModelName(settings.customModelName || '');
      setCustomEndpoint(settings.customEndpoint || '');
    });
    return () => { cancelled = true; };
  }, []);

  // Save BYOK settings — updateSettings() is also async
  const handleSaveBYOK = async () => {
    await BYOKManager.updateSettings({
      provider: selectedProvider,
      apiKey: apiKey,
      modelName: selectedModel,
      customModelName: selectedProvider === 'custom' ? customModelName : '',
      customEndpoint: selectedProvider === 'custom' ? customEndpoint : ''
    });
  };

  // Auto-save when any BYOK field changes
  useEffect(() => {
    if (apiKey || selectedProvider !== 'anthropic') {
      handleSaveBYOK();
    }
  }, [selectedProvider, apiKey, selectedModel, customModelName, customEndpoint]);

  if (showPrivacySettings) {
    return <PrivacySettings onClose={() => setShowPrivacySettings(false)} />;
  }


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
    setLocation("/terms-of-service");
  };

  const handlePrivacyPolicy = () => {
    setLocation("/privacy-policy");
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
          {/* Privacy & Security - Primary Feature */}
          <Card className="bg-cosmic-blue/20 border-green-500/50 backdrop-blur-sm">
            <CardContent className="p-6">
              <button
                onClick={() => setShowPrivacySettings(true)}
                className="w-full flex items-center justify-between hover:bg-cosmic-blue/10 transition-colors rounded-lg p-2"
                data-testid="button-privacy-settings"
              >
                <div className="flex items-center space-x-3">
                  <Shield className="w-6 h-6 text-green-500" />
                  <div className="text-left">
                    <span className="text-soft-white font-medium block">Privacy & Security</span>
                    <span className="text-green-400 text-sm">{PrivacyManager.getDataRetentionInfo()}</span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-soft-white/50" />
              </button>
            </CardContent>
          </Card>


          {/* BYOK (Bring Your Own Key) Section */}
          <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Key className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-semibold text-cosmic-cyan" data-testid="title-byok">BYOK (Bring Your Own Key)</h3>
              </div>

              <div className="space-y-4">
                {/* Model Provider Selection */}
                <div className="space-y-2">
                  <label className="text-sm text-soft-white/70">Model Provider</label>
                  <Select value={selectedProvider} onValueChange={(value) => setSelectedProvider(value as ModelProvider)}>
                    <SelectTrigger className="bg-cosmic-blue/30 border-cosmic-cyan/30 text-soft-white hover:bg-cosmic-blue/40 focus:ring-cosmic-cyan/50">
                      <SelectValue placeholder="Select a provider" />
                    </SelectTrigger>
                    <SelectContent className="bg-cosmic-blue border-cosmic-cyan/30">
                      <SelectItem value="anthropic" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Anthropic</SelectItem>
                      <SelectItem value="google" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Google</SelectItem>
                      <SelectItem value="openai" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">OpenAI</SelectItem>
                      <SelectItem value="grok" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Grok</SelectItem>
                      <SelectItem value="llama" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">LLAMA</SelectItem>
                      <SelectItem value="custom" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Custom Model</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Model Selection (shown for non-custom providers) */}
                {selectedProvider !== 'custom' && (
                  <div className="space-y-2">
                    <label className="text-sm text-soft-white/70">Model</label>
                    <Select
                      value={selectedModel}
                      onValueChange={setSelectedModel}
                    >
                      <SelectTrigger className="bg-cosmic-blue/30 border-cosmic-cyan/30 text-soft-white hover:bg-cosmic-blue/40 focus:ring-cosmic-cyan/50">
                        <SelectValue placeholder="Select a model" />
                      </SelectTrigger>
                      <SelectContent className="bg-cosmic-blue border-cosmic-cyan/30 max-h-80 overflow-y-auto">
                        {selectedProvider === 'anthropic' && (
                          <>
                            <SelectItem value="claude-3-5-sonnet-20241022" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Claude 3.5 Sonnet</SelectItem>
                            <SelectItem value="claude-3-5-haiku-20241022" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Claude Haiku 3.5</SelectItem>
                            <SelectItem value="claude-3-opus-20240229" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Claude 3 Opus</SelectItem>
                            <SelectItem value="claude-sonnet-4" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Claude Sonnet 4</SelectItem>
                            <SelectItem value="claude-opus-4.1" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Claude Opus 4.1</SelectItem>
                            <SelectItem value="claude-sonnet-4.5" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Claude Sonnet 4.5</SelectItem>
                            <SelectItem value="claude-haiku-4.5" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Claude Haiku 4.5</SelectItem>
                            <SelectItem value="claude-opus-4.5" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Claude Opus 4.5</SelectItem>
                          </>
                        )}
                        {selectedProvider === 'google' && (
                          <>
                            <SelectItem value="gemini-1.5-pro" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Gemini 1.5 Pro</SelectItem>
                            <SelectItem value="gemini-1.5-flash" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Gemini 1.5 Flash</SelectItem>
                            <SelectItem value="gemini-2.5-flash" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Gemini 2.5 Flash</SelectItem>
                            <SelectItem value="gemini-2.5-flash-lite" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Gemini 2.5 Flash-Lite</SelectItem>
                            <SelectItem value="gemini-2.5-pro" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Gemini 2.5 Pro</SelectItem>
                            <SelectItem value="gemini-3-pro" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Gemini 3 Pro</SelectItem>
                          </>
                        )}
                        {selectedProvider === 'openai' && (
                          <>
                            <SelectItem value="gpt-4o" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">GPT-4o</SelectItem>
                            <SelectItem value="gpt-4o-mini" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">GPT-4o Mini</SelectItem>
                            <SelectItem value="gpt-4.1" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">GPT-4.1</SelectItem>
                            <SelectItem value="gpt-4-turbo" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">GPT-4 Turbo</SelectItem>
                            <SelectItem value="gpt-oss-120b" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">GPT-OSS-120b</SelectItem>
                            <SelectItem value="gpt-5" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">GPT-5</SelectItem>
                            <SelectItem value="gpt-5.1" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">GPT-5.1</SelectItem>
                            <SelectItem value="gpt-5-mini" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">GPT-5 Mini</SelectItem>
                            <SelectItem value="gpt-5-nano" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">GPT-5 Nano</SelectItem>
                            <SelectItem value="gpt-5-pro" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">GPT-5 Pro</SelectItem>
                          </>
                        )}
                        {selectedProvider === 'grok' && (
                          <>
                            <SelectItem value="grok-beta" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Grok Beta</SelectItem>
                            <SelectItem value="grok-2" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Grok 2</SelectItem>
                            <SelectItem value="grok-3" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Grok 3</SelectItem>
                            <SelectItem value="grok-3-mini" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Grok 3 Mini</SelectItem>
                            <SelectItem value="grok-4" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Grok 4</SelectItem>
                            <SelectItem value="grok-4-thinking" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Grok 4 Thinking</SelectItem>
                            <SelectItem value="grok-4-heavy" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Grok 4 Heavy</SelectItem>
                          </>
                        )}
                        {selectedProvider === 'llama' && (
                          <>
                            <SelectItem value="meta-llama/Llama-3.2" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Llama 3.2</SelectItem>
                            <SelectItem value="meta-llama/Llama-3.3-70B-Instruct-Turbo" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Llama 3.3</SelectItem>
                            <SelectItem value="meta-llama/Llama-4-Scout" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Llama 4 Scout</SelectItem>
                            <SelectItem value="meta-llama/Llama-4-Maverick" className="text-soft-white hover:bg-cosmic-cyan/20 focus:bg-cosmic-cyan/20">Llama 4 Maverick</SelectItem>
                          </>
                        )}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-soft-white/50">
                      {!selectedModel && 'Default model will be used if none selected'}
                    </p>
                  </div>
                )}

                {/* Custom Model Name (only shown for custom provider) */}
                {selectedProvider === 'custom' && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm text-soft-white/70">Custom Model Name</label>
                      <Input
                        type="text"
                        placeholder="e.g., gpt-4o"
                        value={customModelName}
                        onChange={(e) => setCustomModelName(e.target.value)}
                        className="bg-cosmic-blue/30 border-cosmic-cyan/30 text-soft-white placeholder:text-soft-white/40 focus:ring-cosmic-cyan/50"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm text-soft-white/70">Custom Endpoint (Optional)</label>
                      <Input
                        type="text"
                        placeholder="e.g., https://api.openai.com/v1"
                        value={customEndpoint}
                        onChange={(e) => setCustomEndpoint(e.target.value)}
                        className="bg-cosmic-blue/30 border-cosmic-cyan/30 text-soft-white placeholder:text-soft-white/40 focus:ring-cosmic-cyan/50"
                      />
                    </div>
                  </>
                )}

                {/* API Key Input */}
                <div className="space-y-2">
                  <label className="text-sm text-soft-white/70">API Key</label>
                  <div className="relative">
                    <Input
                      type={showApiKey ? "text" : "password"}
                      placeholder="Enter your API key"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      className="bg-cosmic-blue/30 border-cosmic-cyan/30 text-soft-white placeholder:text-soft-white/40 focus:ring-cosmic-cyan/50 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-soft-white/50 hover:text-soft-white transition-colors"
                    >
                      {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Status Indicator */}
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm text-soft-white/70">Status:</span>
                  <span className={`text-sm ${apiKey ? 'text-green-400' : 'text-soft-white/50'}`}>
                    {apiKey ? '✓ API Key Configured' : 'No API Key Set'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Usage Display - Only shown when API key is configured */}
          <UsageDisplay />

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
                    className={`w-full text-left p-3 rounded-lg transition-colors ${appearance === option.toLowerCase()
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
                  <span className="text-soft-white font-medium">Terms of Service</span>
                </div>
                <ChevronRight className="w-5 h-5 text-soft-white/50" />
              </button>
            </CardContent>
          </Card>

          {/* Privacy Policy */}
          <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm">
            <CardContent className="p-6">
              <button
                onClick={handlePrivacyPolicy}
                className="w-full flex items-center justify-between hover:bg-cosmic-blue/10 transition-colors rounded-lg p-2"
                data-testid="button-privacy-policy"
              >
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5 text-cosmic-cyan" />
                  <span className="text-soft-white font-medium">Privacy Policy</span>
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
