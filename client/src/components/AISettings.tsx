import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getAvailableProviders, saveAPIConfig } from "@/lib/openrouter";
import { Eye, EyeOff, Settings, Check } from "lucide-react";

export function AISettings() {
  const [provider, setProvider] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const providers = getAvailableProviders();

  useEffect(() => {
    // Load existing configuration
    const storedConfig = localStorage.getItem('philo-ai-config');
    if (storedConfig) {
      try {
        const config = JSON.parse(storedConfig);
        setProvider(config.provider || '');
        setApiKey(config.apiKey || '');
        setModel(config.model || '');
      } catch (error) {
        console.error('Failed to load AI config:', error);
      }
    }
  }, []);

  const handleSave = () => {
    if (!provider || !apiKey) {
      setError('Please select a provider and enter an API key');
      return;
    }

    try {
      saveAPIConfig(provider, apiKey, model);
      setSaved(true);
      setError('');
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      setError('Failed to save configuration');
    }
  };

  const selectedProvider = provider ? providers[provider as keyof typeof providers] : null;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          AI Provider Configuration
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Configure your AI provider to enable philosophical dialogues
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {saved && (
          <Alert className="border-green-500 bg-green-50">
            <Check className="w-4 h-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Configuration saved successfully!
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <Label htmlFor="provider">AI Provider</Label>
          <Select value={provider} onValueChange={(value) => {
            setProvider(value);
            setModel(''); // Reset model when provider changes
          }}>
            <SelectTrigger>
              <SelectValue placeholder="Select your AI provider" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(providers).map(([key, providerData]) => (
                <SelectItem key={key} value={key}>
                  {providerData.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {provider && (
            <p className="text-xs text-muted-foreground">
              Get your API key from {selectedProvider?.name}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="api-key">API Key</Label>
          <div className="relative">
            <Input
              id="api-key"
              type={showApiKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your API key"
              className="pr-10"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
              onClick={() => setShowApiKey(!showApiKey)}
            >
              {showApiKey ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {selectedProvider && (
          <div className="space-y-2">
            <Label htmlFor="model">Model</Label>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger>
                <SelectValue placeholder="Select a model (optional)" />
              </SelectTrigger>
              <SelectContent>
                {selectedProvider.models.map((modelName) => (
                  <SelectItem key={modelName} value={modelName}>
                    {modelName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              If not selected, the default model will be used
            </p>
          </div>
        )}

        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
            How to get API keys:
          </h4>
          <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
            <li><strong>OpenRouter:</strong> Visit openrouter.ai and create an account</li>
            <li><strong>OpenAI:</strong> Go to platform.openai.com/api-keys</li>
            <li><strong>Anthropic:</strong> Visit console.anthropic.com</li>
          </ul>
        </div>

        <Button onClick={handleSave} className="w-full">
          Save Configuration
        </Button>
      </CardContent>
    </Card>
  );
}