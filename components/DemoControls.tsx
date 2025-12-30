import React, { useState } from 'react';
import {
    Zap, Moon, Activity, RotateCcw, ChevronUp, ChevronDown,
    Flame, Clock, Users, AlertTriangle
} from 'lucide-react';

interface DemoControlsProps {
    onWorkloadIncrease: () => void;
    onNightShiftTrigger: () => void;
    onHighAcuity: () => void;
    onReset: () => void;
    currentScore: number;
}

export const DemoControls: React.FC<DemoControlsProps> = ({
    onWorkloadIncrease,
    onNightShiftTrigger,
    onHighAcuity,
    onReset,
    currentScore
}) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const [lastAction, setLastAction] = useState<string | null>(null);

    const showFeedback = (action: string) => {
        setLastAction(action);
        setTimeout(() => setLastAction(null), 2000);
    };

    const handleAction = (action: () => void, name: string) => {
        action();
        showFeedback(name);
    };

    return (
        <div className="fixed bottom-6 right-6 z-40">
            {/* Feedback Toast */}
            {lastAction && (
                <div className="absolute -top-12 right-0 bg-slate-900 text-white text-sm px-4 py-2 rounded-lg shadow-lg animate-fade-in">
                    ✓ {lastAction}
                </div>
            )}

            <div className={`bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transition-all duration-300 ${isExpanded ? 'w-72' : 'w-48'
                }`}>
                {/* Header */}
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-3 flex items-center justify-between"
                >
                    <div className="flex items-center gap-2">
                        <Zap size={18} className="text-yellow-300" />
                        <span className="font-bold text-sm">Scenario Simulator</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">
                            Score: {currentScore}
                        </span>
                        {isExpanded ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                    </div>
                </button>

                {/* Controls */}
                {isExpanded && (
                    <div className="p-4 space-y-3">
                        <p className="text-xs text-slate-500 mb-3">
                            Simulate scenarios to see real-time burnout changes
                        </p>

                        <button
                            onClick={() => handleAction(onWorkloadIncrease, 'Workload increased')}
                            className="w-full flex items-center gap-3 p-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 transition-all group"
                        >
                            <div className="p-2 bg-amber-200 rounded-lg group-hover:scale-110 transition-transform">
                                <Clock size={16} />
                            </div>
                            <div className="text-left">
                                <span className="font-medium text-sm block">Increase Workload</span>
                                <span className="text-xs text-amber-600">+8 hours this week</span>
                            </div>
                        </button>

                        <button
                            onClick={() => handleAction(onNightShiftTrigger, 'Night shift added')}
                            className="w-full flex items-center gap-3 p-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 transition-all group"
                        >
                            <div className="p-2 bg-indigo-200 rounded-lg group-hover:scale-110 transition-transform">
                                <Moon size={16} />
                            </div>
                            <div className="text-left">
                                <span className="font-medium text-sm block">Trigger Night Shift</span>
                                <span className="text-xs text-indigo-600">Add consecutive night</span>
                            </div>
                        </button>

                        <button
                            onClick={() => handleAction(onHighAcuity, 'High acuity triggered')}
                            className="w-full flex items-center gap-3 p-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 transition-all group"
                        >
                            <div className="p-2 bg-red-200 rounded-lg group-hover:scale-110 transition-transform">
                                <Flame size={16} />
                            </div>
                            <div className="text-left">
                                <span className="font-medium text-sm block">High Acuity Event</span>
                                <span className="text-xs text-red-600">Emergency surge +25%</span>
                            </div>
                        </button>

                        <hr className="border-slate-100" />

                        <button
                            onClick={() => handleAction(onReset, 'Reset to baseline')}
                            className="w-full flex items-center justify-center gap-2 p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all text-sm"
                        >
                            <RotateCcw size={14} />
                            Reset to Baseline
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
