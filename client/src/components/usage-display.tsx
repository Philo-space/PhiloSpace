import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    BarChart3,
    TrendingUp,
    DollarSign,
    AlertTriangle,
    Check,
    Settings2,
    RotateCcw,
    Plus,
    Zap
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
    usageTracker,
    getUsageStats,
    getBudgetInfo,
    type UsageStats
} from "@/lib/usage-tracker";
import { BYOKManager } from "@/lib/byok";

type TimePeriod = 'today' | 'week' | 'month';

export function UsageDisplay() {
    const [stats, setStats] = useState<UsageStats>(getUsageStats());
    const [budgetInfo, setBudgetInfo] = useState(getBudgetInfo());
    const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('month');
    const [showSettings, setShowSettings] = useState(false);
    const [newBudgetLimit, setNewBudgetLimit] = useState(budgetInfo.limit.toString());
    const [addBudgetAmount, setAddBudgetAmount] = useState('');
    // BYOK display state — loaded async because getSettings() decrypts the key
    const [byokSettings, setByokSettings] = useState<{ provider: string; modelName: string } | null>(null);
    const [hasApiKey, setHasApiKey] = useState(false);

    // Load BYOK settings for display
    useEffect(() => {
        let cancelled = false;
        BYOKManager.getSettings().then((s) => {
            if (cancelled) return;
            setByokSettings({ provider: s.provider, modelName: s.modelName || '' });
        });
        BYOKManager.hasApiKey().then((v) => {
            if (cancelled) return;
            setHasApiKey(v);
        });
        return () => { cancelled = true; };
    }, []);
    // Subscribe to usage changes
    useEffect(() => {
        const updateData = () => {
            setStats(getUsageStats());
            setBudgetInfo(getBudgetInfo());
        };

        const unsubscribe = usageTracker.subscribe(updateData);
        return unsubscribe;
    }, []);

    // Update budget limit input when budgetInfo changes
    useEffect(() => {
        setNewBudgetLimit(budgetInfo.limit.toString());
    }, [budgetInfo.limit]);

    const getCurrentPeriodStats = () => {
        switch (selectedPeriod) {
            case 'today':
                return stats.today;
            case 'week':
                return stats.thisWeek;
            case 'month':
                return stats.thisMonth;
        }
    };

    const periodStats = getCurrentPeriodStats();

    const formatTokens = (tokens: number) => {
        if (tokens >= 1000000) return `${(tokens / 1000000).toFixed(1)}M`;
        if (tokens >= 1000) return `${(tokens / 1000).toFixed(1)}K`;
        return tokens.toString();
    };

    const formatCost = (cost: number) => {
        return `$${cost.toFixed(4)}`;
    };

    const getProgressColor = (percent: number) => {
        if (percent < 50) return 'from-green-500 to-emerald-400';
        if (percent < 80) return 'from-yellow-500 to-amber-400';
        return 'from-red-500 to-rose-400';
    };

    const getStatusIcon = () => {
        if (budgetInfo.percent >= 100) {
            return <AlertTriangle className="w-5 h-5 text-red-400" />;
        }
        if (budgetInfo.percent >= 80) {
            return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
        }
        return <Check className="w-5 h-5 text-green-400" />;
    };

    const getStatusText = () => {
        if (!budgetInfo.enabled) return 'Budget tracking disabled';
        if (budgetInfo.percent >= 100) return 'Budget exceeded';
        if (budgetInfo.percent >= 80) return 'Approaching limit';
        return 'Within budget';
    };

    const handleSaveBudget = () => {
        const limit = parseFloat(newBudgetLimit);
        if (!isNaN(limit) && limit >= 0) {
            usageTracker.updateBudgetSettings({ monthlyLimit: limit });
            setBudgetInfo(getBudgetInfo());
        }
        setShowSettings(false);
    };

    const handleAddBudget = () => {
        const amount = parseFloat(addBudgetAmount);
        if (!isNaN(amount) && amount > 0) {
            usageTracker.addBudget(amount);
            setBudgetInfo(getBudgetInfo());
            setAddBudgetAmount('');
        }
    };

    const handleResetStats = () => {
        if (confirm('Are you sure you want to reset all usage statistics? This cannot be undone.')) {
            usageTracker.resetStats();
            setStats(getUsageStats());
            setBudgetInfo(getBudgetInfo());
        }
    };

    const handleToggleBudget = (enabled: boolean) => {
        usageTracker.updateBudgetSettings({ enabled });
        setBudgetInfo(getBudgetInfo());
    };

    return (
        <Card className="bg-cosmic-blue/20 border-cosmic-cyan/30 backdrop-blur-sm">
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <BarChart3 className="w-5 h-5 text-cosmic-cyan" />
                        <CardTitle className="text-lg font-semibold text-cosmic-cyan" data-testid="title-usage">
                            AI Model Usage
                        </CardTitle>
                    </div>
                    <button
                        onClick={() => setShowSettings(!showSettings)}
                        className="p-2 rounded-lg hover:bg-cosmic-blue/30 transition-colors"
                        data-testid="button-usage-settings"
                    >
                        <Settings2 className="w-4 h-4 text-soft-white/70" />
                    </button>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* Settings Panel */}
                <AnimatePresence>
                    {showSettings && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="border border-cosmic-cyan/20 rounded-lg p-4 space-y-4 bg-cosmic-blue/10"
                        >
                            <div className="flex items-center justify-between">
                                <Label htmlFor="budget-enabled" className="text-soft-white">
                                    Enable Budget Limit
                                </Label>
                                <Switch
                                    id="budget-enabled"
                                    checked={budgetInfo.enabled}
                                    onCheckedChange={handleToggleBudget}
                                />
                            </div>

                            {budgetInfo.enabled && (
                                <>
                                    <div className="space-y-2">
                                        <Label className="text-sm text-soft-white/70">Monthly Budget Limit ($)</Label>
                                        <div className="flex space-x-2">
                                            <Input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={newBudgetLimit}
                                                onChange={(e) => setNewBudgetLimit(e.target.value)}
                                                className="bg-cosmic-blue/30 border-cosmic-cyan/30 text-soft-white"
                                            />
                                            <Button
                                                onClick={handleSaveBudget}
                                                size="sm"
                                                className="bg-cosmic-cyan/20 hover:bg-cosmic-cyan/30 text-cosmic-cyan"
                                            >
                                                Save
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-sm text-soft-white/70">Add to Budget ($)</Label>
                                        <div className="flex space-x-2">
                                            <Input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                placeholder="Amount to add"
                                                value={addBudgetAmount}
                                                onChange={(e) => setAddBudgetAmount(e.target.value)}
                                                className="bg-cosmic-blue/30 border-cosmic-cyan/30 text-soft-white placeholder:text-soft-white/40"
                                            />
                                            <Button
                                                onClick={handleAddBudget}
                                                size="sm"
                                                className="bg-green-600/20 hover:bg-green-600/30 text-green-400"
                                            >
                                                <Plus className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </>
                            )}

                            <Button
                                onClick={handleResetStats}
                                variant="outline"
                                size="sm"
                                className="w-full border-red-500/30 text-red-400 hover:bg-red-500/10"
                            >
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Reset All Statistics
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Budget Progress */}
                {budgetInfo.enabled && (
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center space-x-2">
                                {getStatusIcon()}
                                <span className="text-soft-white/70">{getStatusText()}</span>
                            </div>
                            <span className="text-soft-white font-medium">
                                {formatCost(budgetInfo.used)} / ${budgetInfo.limit.toFixed(2)}
                            </span>
                        </div>

                        <div className="h-3 bg-cosmic-blue/30 rounded-full overflow-hidden">
                            <motion.div
                                className={`h-full bg-gradient-to-r ${getProgressColor(budgetInfo.percent)} rounded-full`}
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(budgetInfo.percent, 100)}%` }}
                                transition={{ duration: 0.5, ease: "easeOut" }}
                            />
                        </div>

                        {budgetInfo.percent >= 100 && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center space-x-2 p-2 bg-red-500/10 border border-red-500/30 rounded-lg"
                            >
                                <AlertTriangle className="w-4 h-4 text-red-400" />
                                <span className="text-sm text-red-400">
                                    Budget exceeded. Add more budget to continue using AI.
                                </span>
                            </motion.div>
                        )}
                    </div>
                )}

                {/* Period Selector */}
                <div className="flex space-x-1 bg-cosmic-blue/20 rounded-lg p-1">
                    {(['today', 'week', 'month'] as TimePeriod[]).map((period) => (
                        <button
                            key={period}
                            onClick={() => setSelectedPeriod(period)}
                            className={`flex-1 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${selectedPeriod === period
                                ? 'bg-cosmic-cyan/20 text-cosmic-cyan'
                                : 'text-soft-white/60 hover:text-soft-white/80'
                                }`}
                            data-testid={`button-period-${period}`}
                        >
                            {period === 'today' ? 'Today' : period === 'week' ? 'This Week' : 'This Month'}
                        </button>
                    ))}
                </div>

                {/* Usage Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                    {/* Input Tokens */}
                    <div className="bg-cosmic-blue/10 rounded-lg p-3 space-y-1">
                        <div className="flex items-center space-x-2">
                            <TrendingUp className="w-4 h-4 text-blue-400" />
                            <span className="text-xs text-soft-white/60">Input Tokens</span>
                        </div>
                        <p className="text-lg font-semibold text-soft-white" data-testid="text-input-tokens">
                            {formatTokens(periodStats.inputTokens)}
                        </p>
                    </div>

                    {/* Output Tokens */}
                    <div className="bg-cosmic-blue/10 rounded-lg p-3 space-y-1">
                        <div className="flex items-center space-x-2">
                            <Zap className="w-4 h-4 text-purple-400" />
                            <span className="text-xs text-soft-white/60">Output Tokens</span>
                        </div>
                        <p className="text-lg font-semibold text-soft-white" data-testid="text-output-tokens">
                            {formatTokens(periodStats.outputTokens)}
                        </p>
                    </div>

                    {/* Total Cost */}
                    <div className="bg-cosmic-blue/10 rounded-lg p-3 space-y-1">
                        <div className="flex items-center space-x-2">
                            <DollarSign className="w-4 h-4 text-green-400" />
                            <span className="text-xs text-soft-white/60">Cost</span>
                        </div>
                        <p className="text-lg font-semibold text-soft-white" data-testid="text-cost">
                            {formatCost(periodStats.totalCost)}
                        </p>
                    </div>

                    {/* Request Count */}
                    <div className="bg-cosmic-blue/10 rounded-lg p-3 space-y-1">
                        <div className="flex items-center space-x-2">
                            <BarChart3 className="w-4 h-4 text-cyan-400" />
                            <span className="text-xs text-soft-white/60">Requests</span>
                        </div>
                        <p className="text-lg font-semibold text-soft-white" data-testid="text-requests">
                            {periodStats.requestCount}
                        </p>
                    </div>
                </div>

                {/* Current Provider Info */}
                <div className="flex items-center justify-between pt-2 border-t border-cosmic-blue/30 text-sm">
                    <span className="text-soft-white/60">Provider</span>
                    <span className="text-soft-white font-medium">
                        {byokSettings
                            ? `${BYOKManager.getProviderName(byokSettings.provider as any)}${byokSettings.modelName ? ` • ${byokSettings.modelName}` : ''}`
                            : '—'
                        }
                    </span>
                </div>
            </CardContent>
        </Card>
    );
}
