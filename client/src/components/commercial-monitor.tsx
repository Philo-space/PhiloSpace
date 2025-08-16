import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getCommercialAIStatus } from "@/lib/ai-commercial";
import { Activity, Server, Clock, AlertCircle, CheckCircle, Zap } from "lucide-react";

interface AIStatus {
  totalCapacity: number;
  currentUsage: number;
  utilizationPercent: number;
  queueLength: number;
  cacheSize: number;
  availableProviders: number;
}

export function CommercialMonitor() {
  const [status, setStatus] = useState<AIStatus>({
    totalCapacity: 0,
    currentUsage: 0,
    utilizationPercent: 0,
    queueLength: 0,
    cacheSize: 0,
    availableProviders: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const updateStatus = () => {
      try {
        const currentStatus = getCommercialAIStatus();
        setStatus(currentStatus);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to get AI status:', error);
        setIsLoading(false);
      }
    };

    // Update immediately
    updateStatus();

    // Update every 5 seconds for real-time monitoring
    const interval = setInterval(updateStatus, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (percent: number) => {
    if (percent < 50) return 'text-green-400';
    if (percent < 80) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getStatusIcon = (percent: number) => {
    if (percent < 50) return <CheckCircle className="w-5 h-5 text-green-400" />;
    if (percent < 80) return <AlertCircle className="w-5 h-5 text-yellow-400" />;
    return <AlertCircle className="w-5 h-5 text-red-400" />;
  };

  if (isLoading) {
    return (
      <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30">
        <CardContent className="p-6">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-cosmic-cyan rounded-full animate-pulse" />
            <span className="text-soft-white">Loading AI status...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Status Overview */}
      <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-cosmic-cyan flex items-center space-x-2">
              <Server className="w-5 h-5" />
              <span>Commercial AI System Status</span>
            </CardTitle>
            {getStatusIcon(status.utilizationPercent)}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className={`text-2xl font-bold ${getStatusColor(status.utilizationPercent)}`}>
                {Math.round(status.utilizationPercent)}%
              </div>
              <div className="text-xs text-soft-white/60">Utilization</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-cosmic-cyan">
                {status.currentUsage.toLocaleString()}
              </div>
              <div className="text-xs text-soft-white/60">Current RPM</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">
                {status.totalCapacity.toLocaleString()}
              </div>
              <div className="text-xs text-soft-white/60">Max Capacity</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">
                {status.availableProviders}
              </div>
              <div className="text-xs text-soft-white/60">Providers</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-soft-white/70">System Load</span>
              <span className={getStatusColor(status.utilizationPercent)}>
                {status.currentUsage} / {status.totalCapacity} RPM
              </span>
            </div>
            <div className="w-full bg-cosmic-blue/40 rounded-full h-2">
              <motion.div
                className={`h-2 rounded-full ${
                  status.utilizationPercent < 50
                    ? 'bg-green-400'
                    : status.utilizationPercent < 80
                    ? 'bg-yellow-400'
                    : 'bg-red-400'
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(status.utilizationPercent, 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Queue Status */}
        <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30">
          <CardHeader>
            <CardTitle className="text-soft-white flex items-center space-x-2 text-sm">
              <Clock className="w-4 h-4" />
              <span>Request Queue</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-soft-white/70 text-sm">Pending:</span>
                <Badge variant={status.queueLength > 100 ? 'destructive' : 'secondary'}>
                  {status.queueLength}
                </Badge>
              </div>
              <div className="text-xs text-soft-white/60">
                {status.queueLength === 0 ? 'All requests processed' : `${status.queueLength} requests queued`}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cache Performance */}
        <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30">
          <CardHeader>
            <CardTitle className="text-soft-white flex items-center space-x-2 text-sm">
              <Zap className="w-4 h-4" />
              <span>Response Cache</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-soft-white/70 text-sm">Cached:</span>
                <Badge variant="outline">
                  {status.cacheSize}
                </Badge>
              </div>
              <div className="text-xs text-soft-white/60">
                {status.cacheSize > 0 ? 'Responses cached for faster delivery' : 'Cache empty'}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* System Health */}
        <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30">
          <CardHeader>
            <CardTitle className="text-soft-white flex items-center space-x-2 text-sm">
              <Activity className="w-4 h-4" />
              <span>System Health</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-soft-white/70 text-sm">Status:</span>
                <Badge 
                  variant={status.availableProviders > 0 ? 'default' : 'destructive'}
                  className={status.availableProviders > 0 ? 'bg-green-600' : ''}
                >
                  {status.availableProviders > 0 ? 'Healthy' : 'Degraded'}
                </Badge>
              </div>
              <div className="text-xs text-soft-white/60">
                {status.availableProviders > 0 
                  ? `${status.availableProviders} AI providers online` 
                  : 'All providers rate limited'}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Capacity Estimate */}
      <Card className="bg-cosmic-blue/20 border-green-500/30">
        <CardHeader>
          <CardTitle className="text-green-400 text-sm">Commercial Capacity Estimate</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-soft-white/70">Concurrent Conversations:</span>
              <span className="text-green-400 font-medium">
                ~{Math.floor((status.totalCapacity * 0.7) / 2)} users
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-soft-white/70">Peak Burst Capacity:</span>
              <span className="text-green-400 font-medium">
                ~{Math.floor(status.totalCapacity / 1.5)} requests/min
              </span>
            </div>
            <div className="text-xs text-soft-white/60 border-t border-cosmic-blue/30 pt-2">
              * Estimates based on average conversation patterns and response caching
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}