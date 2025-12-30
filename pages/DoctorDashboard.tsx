import React, { useState, useEffect, useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import {
  AlertTriangle, Moon, Clock, FileText, ToggleLeft, ToggleRight, Lock,
  Activity, Calendar, MessageSquare, Shield, Brain, Zap, ChevronRight, UserCheck,
  History, X, FileClock, Terminal, Smile, Meh, Frown, Heart, Lightbulb
} from 'lucide-react';
import {
  ConsentSetting, AuditLogEntry, MoodSelection, HistoryPeriod,
  BurnoutScore, SentimentResult, DoctorActivity
} from '../types';
import { computeBurnoutScore, getRiskBadgeColors } from '../services/burnoutEngine';
import { analyzeSentimentWithGemini } from '../services/sentimentAnalyzer';
import {
  generateTrendData, getDoctorBaseline,
  activityBreakdown, defaultConsents
} from '../services/mockDataService';
import { DemoControls } from '../components/DemoControls';

// --- Components ---

const RiskGauge = ({ value }: { value: number }) => {
  const getColor = (v: number) => {
    if (v < 40) return 'text-emerald-500';
    if (v < 70) return 'text-amber-500';
    return 'text-red-500';
  };

  return (
    <div className="relative w-48 h-24 overflow-hidden flex justify-center items-end mx-auto mb-2">
      <div className="absolute top-0 w-40 h-40 rounded-full border-[12px] border-slate-100 box-border"></div>
      <svg viewBox="0 0 100 50" className="w-full h-full absolute top-0 left-0">
        <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#f1f5f9" strokeWidth="10" strokeLinecap="round" />
        <path
          d="M 10 50 A 40 40 0 0 1 90 50"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeDasharray="126"
          strokeDashoffset={126 - (126 * (value / 100))}
          strokeLinecap="round"
          className={`${getColor(value)} transition-all duration-1000`}
        />
      </svg>
      <div className="absolute bottom-0 text-center">
        <span className={`text-4xl font-bold ${getColor(value)}`}>{value}</span>
        <span className="text-xs text-slate-400 block font-medium uppercase tracking-wider">Risk Score</span>
      </div>
    </div>
  );
};

const MoodSelector = ({
  selected,
  onSelect
}: {
  selected: MoodSelection;
  onSelect: (mood: MoodSelection) => void
}) => {
  const moods = [
    { value: 'good' as const, icon: Smile, label: '🙂', color: 'green' },
    { value: 'neutral' as const, icon: Meh, label: '😐', color: 'yellow' },
    { value: 'bad' as const, icon: Frown, label: '😞', color: 'red' }
  ];

  return (
    <div className="flex gap-2 mb-3">
      <span className="text-xs text-slate-400 self-center mr-2">Quick mood:</span>
      {moods.map(({ value, label, color }) => (
        <button
          key={value}
          onClick={() => onSelect(selected === value ? null : value)}
          className={`text-xl p-2 rounded-lg transition-all transform hover:scale-110 ${selected === value
            ? `bg-${color}-500/30 ring-2 ring-${color}-400 scale-110`
            : 'bg-white/10 hover:bg-white/20'
            }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

const HistoryToggle = ({
  period,
  onToggle
}: {
  period: HistoryPeriod;
  onToggle: (p: HistoryPeriod) => void
}) => (
  <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
    <button
      onClick={() => onToggle(7)}
      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${period === 7
        ? 'bg-white text-teal-700 shadow-sm'
        : 'text-slate-500 hover:text-slate-700'
        }`}
    >
      7 Days
    </button>
    <button
      onClick={() => onToggle(30)}
      className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${period === 30
        ? 'bg-white text-teal-700 shadow-sm'
        : 'text-slate-500 hover:text-slate-700'
        }`}
    >
      30 Days
    </button>
  </div>
);

const AuditLogModal = ({ isOpen, onClose, logs }: { isOpen: boolean; onClose: () => void; logs: AuditLogEntry[] }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col border border-slate-200">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <FileClock className="text-teal-600" />
            <div>
              <h3 className="font-bold text-slate-800">System Audit Log</h3>
              <p className="text-xs text-slate-500">Immutable record of inputs & consent events</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-0">
          {logs.length === 0 ? (
            <div className="p-8 text-center text-slate-400">No logs recorded yet.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-3 font-semibold text-slate-600 border-b border-slate-100">Time</th>
                  <th className="px-6 py-3 font-semibold text-slate-600 border-b border-slate-100">Type</th>
                  <th className="px-6 py-3 font-semibold text-slate-600 border-b border-slate-100">Action & Payload</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-mono text-xs">
                      {log.timestamp}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                         ${log.type === 'user_input' ? 'bg-blue-100 text-blue-800' :
                          log.type === 'consent' ? 'bg-purple-100 text-purple-800' :
                            log.type === 'alert' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-800'}`}>
                        {log.type === 'user_input' && <Terminal size={10} />}
                        {log.type === 'consent' && <Lock size={10} />}
                        {log.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{log.action}</div>
                      <div className="text-slate-500 text-xs mt-1 font-mono bg-slate-50 p-1.5 rounded border border-slate-100 inline-block max-w-xs break-words">
                        {log.details}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl text-center text-xs text-slate-400">
          🔒 Cryptographically signed & immutable (Simulated)
        </div>
      </div>
    </div>
  );
};

// Icon mapping for dynamic insights
const iconMap: Record<string, React.FC<{ size?: number; className?: string }>> = {
  Moon, FileText, AlertTriangle, UserCheck, Calendar, Clock, MessageSquare
};

export const DoctorDashboard: React.FC = () => {
  const [consents, setConsents] = useState<ConsentSetting[]>(defaultConsents);
  const [journalText, setJournalText] = useState('');
  const [selectedMood, setSelectedMood] = useState<MoodSelection>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<SentimentResult | null>(null);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [historyPeriod, setHistoryPeriod] = useState<HistoryPeriod>(7);
  const [lastSentimentPolarity, setLastSentimentPolarity] = useState<number>(0);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);

  // Demo state for simulating scenarios
  const [demoActivity, setDemoActivity] = useState<DoctorActivity>({
    workHours: 52,
    nightShiftsLast7d: 3,
    consecutiveWorkingDays: 5,
    patientEncounters: 142,
    notesWritten: 128,
    lastNoteTime: '23:45'
  });

  const [logs, setLogs] = useState<AuditLogEntry[]>([
    { id: 'init-1', timestamp: new Date(Date.now() - 1000000).toLocaleTimeString(), action: 'System Init', details: 'Dashboard loaded successfully', type: 'system' },
    { id: 'init-2', timestamp: new Date(Date.now() - 500000).toLocaleTimeString(), action: 'HealthLake Sync', details: 'Pulled 142 encounter records', type: 'system' }
  ]);

  // Compute burnout score dynamically based on demo activity
  const burnoutScore: BurnoutScore = useMemo(() => {
    const baseline = getDoctorBaseline();
    return computeBurnoutScore(demoActivity, baseline, lastSentimentPolarity);
  }, [demoActivity, lastSentimentPolarity]);

  // Demo control handlers
  const handleWorkloadIncrease = () => {
    setDemoActivity(prev => ({
      ...prev,
      workHours: prev.workHours + 15,
      patientEncounters: prev.patientEncounters + 30,
      notesWritten: prev.notesWritten + 25,
      consecutiveWorkingDays: Math.min(prev.consecutiveWorkingDays + 1, 10)
    }));
    addLog('Scenario', 'Workload surge: +15 hours, +30 patients', 'system');
  };

  const handleNightShiftTrigger = () => {
    setDemoActivity(prev => ({
      ...prev,
      nightShiftsLast7d: prev.nightShiftsLast7d + 3,
      consecutiveWorkingDays: Math.min(prev.consecutiveWorkingDays + 2, 12),
      lastNoteTime: '03:15'
    }));
    setLastSentimentPolarity(prev => Math.max(prev - 0.2, -0.8));
    addLog('Scenario', 'Night shift block: +3 nights, fatigue building', 'system');
  };

  const handleHighAcuity = () => {
    setDemoActivity(prev => ({
      ...prev,
      patientEncounters: prev.patientEncounters + 50,
      workHours: prev.workHours + 18,
      notesWritten: prev.notesWritten + 40,
      lastNoteTime: '02:30'
    }));
    setLastSentimentPolarity(prev => Math.max(prev - 0.3, -0.9));
    addLog('Scenario', 'Critical surge: mass casualty event', 'alert');
  };

  const handleReset = () => {
    setDemoActivity({
      workHours: 52,
      nightShiftsLast7d: 3,
      consecutiveWorkingDays: 5,
      patientEncounters: 142,
      notesWritten: 128,
      lastNoteTime: '23:45'
    });
    setLastSentimentPolarity(0);
    setNudgeDismissed(false);
    addLog('Demo Event', 'Reset to baseline values', 'system');
  };

  // Generate gentle nudge message based on burnout score and drivers
  const nudgeMessage = useMemo(() => {
    if (burnoutScore.total < 40) return null;

    if (burnoutScore.total >= 70) {
      return {
        icon: AlertTriangle,
        message: "Your stress levels are elevated. Consider speaking with a colleague or taking a short break today.",
        bg: 'bg-gradient-to-r from-red-50 to-rose-50',
        border: 'border-red-200',
        iconBg: 'bg-red-100',
        iconColor: 'text-red-500'
      };
    }
    if (burnoutScore.drivers.some(d => d.toLowerCase().includes('night'))) {
      return {
        icon: Moon,
        message: "You've had several night shifts recently. Your recovery time may be limited—try to protect your sleep this weekend.",
        bg: 'bg-gradient-to-r from-indigo-50 to-purple-50',
        border: 'border-indigo-200',
        iconBg: 'bg-indigo-100',
        iconColor: 'text-indigo-500'
      };
    }
    if (burnoutScore.drivers.some(d => d.toLowerCase().includes('hours') || d.toLowerCase().includes('working'))) {
      return {
        icon: Clock,
        message: "Your workload has been unusually high this week. Consider a lighter schedule next cycle.",
        bg: 'bg-gradient-to-r from-amber-50 to-orange-50',
        border: 'border-amber-200',
        iconBg: 'bg-amber-100',
        iconColor: 'text-amber-500'
      };
    }
    if (burnoutScore.drivers.some(d => d.toLowerCase().includes('patient'))) {
      return {
        icon: UserCheck,
        message: "High patient volume detected. Remember to take micro-breaks between consultations.",
        bg: 'bg-gradient-to-r from-blue-50 to-cyan-50',
        border: 'border-blue-200',
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-500'
      };
    }
    // Default for medium risk
    return {
      icon: Heart,
      message: "You're managing well, but keep an eye on your workload. Self-care matters.",
      bg: 'bg-gradient-to-r from-teal-50 to-emerald-50',
      border: 'border-teal-200',
      iconBg: 'bg-teal-100',
      iconColor: 'text-teal-500'
    };
  }, [burnoutScore]);

  // Generate trend data based on history period
  const trendData = useMemo(() => generateTrendData(historyPeriod), [historyPeriod]);

  // Generate dynamic insights based on burnout score
  const insights = useMemo(() => {
    const dynamic = [];

    if (burnoutScore.drivers.some(d => d.includes('night'))) {
      dynamic.push({ icon: 'Moon', color: 'text-indigo-600', bg: 'bg-indigo-50', title: 'Sleep Debt Detected', text: 'Consecutive night shifts have reduced your recovery window by 40%.' });
    }
    if (burnoutScore.drivers.some(d => d.includes('documentation'))) {
      dynamic.push({ icon: 'FileText', color: 'text-amber-600', bg: 'bg-amber-50', title: 'Documentation Spike', text: 'EHR time exceeded 4 hours yesterday. Consider using voice dictation.' });
    }
    if (burnoutScore.total >= 70) {
      dynamic.push({ icon: 'AlertTriangle', color: 'text-red-600', bg: 'bg-red-50', title: 'High Risk Alert', text: 'Your burnout score is in the high range. Please consider taking action.' });
    }
    if (burnoutScore.drivers.some(d => d.includes('patient'))) {
      dynamic.push({ icon: 'UserCheck', color: 'text-blue-600', bg: 'bg-blue-50', title: 'Patient Load High', text: 'Patient encounters are above your usual baseline this week.' });
    }

    // Ensure at least 2 insights
    if (dynamic.length < 2) {
      dynamic.push({ icon: 'Calendar', color: 'text-slate-700', bg: 'bg-slate-50', title: 'Schedule Block', text: 'Block 2 hours on Friday for administrative catch-up.' });
    }
    if (dynamic.length < 2) {
      dynamic.push({ icon: 'MessageSquare', color: 'text-slate-700', bg: 'bg-slate-50', title: 'Peer Support', text: 'Connect anonymously with a senior resident for mentorship.' });
    }

    return dynamic.slice(0, 4);
  }, [burnoutScore]);

  const addLog = (action: string, details: string, type: AuditLogEntry['type']) => {
    const newLog: AuditLogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      action,
      details,
      type
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const toggleConsent = (id: string) => {
    const target = consents.find(c => c.id === id);
    if (target) {
      const newState = !target.isEnabled;
      setConsents(consents.map(c => c.id === id ? { ...c, isEnabled: newState } : c));
      addLog(
        'Consent Modified',
        `'${target.label}' changed to ${newState ? 'ENABLED' : 'DISABLED'}`,
        'consent'
      );
    }
  };

  const handleJournalAnalyze = async () => {
    if (!journalText && !selectedMood) return;

    const inputText = journalText || (selectedMood ? `Feeling ${selectedMood} today` : '');

    // Log the user input immediately
    addLog('User Journal Entry', `Input: "${inputText}"${selectedMood ? ` | Mood: ${selectedMood}` : ''}`, 'user_input');

    setIsAnalyzing(true);

    try {
      // Use Gemini API for sentiment analysis
      const result = await analyzeSentimentWithGemini(inputText, selectedMood);

      setAnalysisResult(result);
      setLastSentimentPolarity(result.polarity);

      // Log the AI Output
      addLog(
        'AI Processing Complete',
        `Sentiment: ${result.sentiment} (${(result.polarity * 100).toFixed(0)}%) | Tags: [${result.emotionTags.join(', ')}]`,
        'system'
      );

      // If high risk detected, add an alert
      if (result.polarity < -0.5) {
        addLog('Risk Alert', 'Negative sentiment detected - consider intervention', 'alert');
      }
    } catch (error) {
      console.error('Analysis error:', error);
      addLog('Analysis Error', 'Failed to analyze sentiment', 'system');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const badgeColors = getRiskBadgeColors(burnoutScore.band);

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans">
      <AuditLogModal isOpen={isLogOpen} onClose={() => setIsLogOpen(false)} logs={logs} />

      {/* Privacy Header */}
      <header className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-lg border-2 border-white shadow-sm">
                SV
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">Dr. Sarah Verma</h1>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span>Cardiology</span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                  <span>Apollo Spectra</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Privacy Status</span>
                <span className="text-xs text-green-600 font-bold flex items-center gap-1">
                  <Shield size={10} /> Protected via ZKP
                </span>
              </div>
              <button
                onClick={() => setIsLogOpen(true)}
                className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
              >
                <History size={16} />
                View Logs
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">

        {/* Top Row: KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Main Risk Gauge Card */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
              <Activity size={80} />
            </div>
            <h3 className="text-slate-500 font-medium text-sm mb-4">Current Burnout Risk</h3>
            <RiskGauge value={burnoutScore.total} />
            <div className="text-center mt-2">
              <span className={`${badgeColors.bg} ${badgeColors.text} text-xs px-2 py-1 rounded-full font-bold`}>
                {burnoutScore.band} Risk
              </span>
            </div>
          </div>

          {/* Stat Card 1 */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-slate-500 font-medium text-sm">Shift Hours (Week)</h3>
                <span className="text-3xl font-bold text-slate-800 block mt-2">52h</span>
              </div>
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <Clock size={20} />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs">
              <span className="text-red-500 font-bold flex items-center">
                +8h vs Contract
              </span>
              <span className="text-slate-400">Overworked</span>
            </div>
          </div>

          {/* Stat Card 2 */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-slate-500 font-medium text-sm">Patient Encounters</h3>
                <span className="text-3xl font-bold text-slate-800 block mt-2">142</span>
              </div>
              <div className="p-2 bg-teal-50 text-teal-600 rounded-lg">
                <UserCheck size={20} />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs">
              <span className="text-green-600 font-bold flex items-center">
                Within Limits
              </span>
            </div>
          </div>

          {/* Stat Card 3 */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-slate-500 font-medium text-sm">Rest Quality Score</h3>
                <span className="text-3xl font-bold text-slate-800 block mt-2">4/10</span>
              </div>
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                <Moon size={20} />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs">
              <span className="text-red-500 font-bold flex items-center">
                Critical Low
              </span>
              <span className="text-slate-400">Due to night shifts</span>
            </div>
          </div>
        </div>

        {/* Gentle Nudge - Wellness Suggestion */}
        {nudgeMessage && !nudgeDismissed && (
          <div className={`${nudgeMessage.bg} ${nudgeMessage.border} border rounded-2xl p-4 flex items-start gap-4 animate-fade-in`}>
            <div className={`p-3 ${nudgeMessage.iconBg} rounded-xl shadow-sm ${nudgeMessage.iconColor} flex-shrink-0`}>
              <Lightbulb size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-semibold text-slate-700 text-sm">Wellness Suggestion</h4>
                <span className="text-xs bg-white/60 text-slate-500 px-2 py-0.5 rounded-full">For You Only</span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{nudgeMessage.message}</p>
            </div>
            <button
              onClick={() => setNudgeDismissed(true)}
              className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-white/50 rounded-lg flex-shrink-0"
              title="Dismiss"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Middle Row: Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Trend Chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">Burnout Correlations</h3>
                <p className="text-sm text-slate-400">Risk Score vs Workload Events</p>
              </div>
              <div className="flex items-center gap-4">
                <HistoryToggle period={historyPeriod} onToggle={setHistoryPeriod} />
                <div className="hidden sm:flex gap-2">
                  <span className="flex items-center gap-1 text-xs text-slate-500"><div className="w-2 h-2 rounded-full bg-teal-500"></div> Score</span>
                  <span className="flex items-center gap-1 text-xs text-slate-500"><div className="w-2 h-2 rounded-full bg-slate-300"></div> Events</span>
                </div>
              </div>
            </div>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d9488" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} domain={[0, 100]} />
                  <RechartsTooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    labelStyle={{ color: '#64748b' }}
                    formatter={(value: number, name: string) => [value, name === 'score' ? 'Risk Score' : name]}
                  />
                  <Area type="monotone" dataKey="score" stroke="#0d9488" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Activity Breakdown */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col">
            <h3 className="font-bold text-slate-800 text-lg mb-2">Time Distribution</h3>
            <p className="text-sm text-slate-400 mb-6">Where your time goes during shifts</p>

            <div className="flex-grow relative">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={activityBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {activityBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
              {/* Center Text Overlay */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                <span className="text-2xl font-bold text-slate-800">55%</span>
                <span className="block text-[10px] text-slate-400 uppercase tracking-wide">Clinical</span>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {activityBreakdown.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-slate-600">{item.name}</span>
                  </div>
                  <span className="font-semibold text-slate-800">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Section: AI Journal & Consent */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* AI Journaling */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500 rounded-full filter blur-[100px] opacity-20"></div>

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="text-teal-400" />
                <h3 className="font-bold text-lg">AI Pulse Check</h3>
                <span className="text-xs bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded-full ml-auto">Gemini Powered</span>
              </div>
              <p className="text-slate-300 text-sm mb-4">
                How was your shift today? Our NLP engine detects stress patterns using AI.
              </p>

              {/* Mood Selector */}
              <MoodSelector selected={selectedMood} onSelect={setSelectedMood} />

              <div className="bg-white/10 backdrop-blur-md rounded-xl p-1 mb-4 border border-white/10">
                <textarea
                  className="w-full bg-transparent border-none text-white placeholder-slate-400 text-sm focus:ring-0 p-3 h-24 resize-none"
                  placeholder="e.g. 'Documentation took forever today, feeling drained...'"
                  value={journalText}
                  onChange={(e) => setJournalText(e.target.value)}
                />
                <div className="flex justify-between items-center px-3 pb-2">
                  <div className="flex gap-2">
                    <button onClick={() => setJournalText("Busy night shift, too many emergency cases. Feeling exhausted.")} className="text-[10px] bg-white/10 hover:bg-white/20 px-2 py-1 rounded text-slate-300 transition-colors">Example 1</button>
                    <button onClick={() => setJournalText("Good day, finished rounds early. Team was supportive.")} className="text-[10px] bg-white/10 hover:bg-white/20 px-2 py-1 rounded text-slate-300 transition-colors">Example 2</button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        if (!journalText && !selectedMood) return;
                        const timestamp = new Date().toLocaleString();
                        const moodText = selectedMood ? ` [Mood: ${selectedMood}]` : '';
                        addLog(
                          'Manual Check-in',
                          `[${timestamp}] "${journalText || 'No text'}"${moodText}`,
                          'user_input'
                        );
                        setJournalText('');
                        setSelectedMood(null);
                      }}
                      disabled={!journalText && !selectedMood}
                      className="bg-slate-600 hover:bg-slate-500 text-white text-xs font-medium px-3 py-2 rounded-lg transition-all flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Save to Log
                    </button>
                    <button
                      onClick={handleJournalAnalyze}
                      disabled={isAnalyzing || (!journalText && !selectedMood)}
                      className="bg-teal-500 hover:bg-teal-400 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isAnalyzing ? (
                        <>
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Analyzing...
                        </>
                      ) : (
                        <>Analyze <Zap size={12} fill="currentColor" /></>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Analysis Result */}
              {analysisResult && (
                <div className="bg-white/10 rounded-lg p-4 border-l-4 border-teal-500 animate-fade-in">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs text-slate-400 uppercase tracking-wider">Sentiment</span>
                      <p className={`font-semibold ${analysisResult.sentiment === 'Positive' ? 'text-green-400' :
                        analysisResult.sentiment === 'Negative' ? 'text-red-400' : 'text-yellow-400'
                        }`}>
                        {analysisResult.sentiment} ({(analysisResult.polarity * 100).toFixed(0)}%)
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 uppercase tracking-wider">Confidence</span>
                      <p className="font-semibold text-slate-200">{(analysisResult.confidence * 100).toFixed(0)}%</p>
                    </div>
                  </div>
                  {analysisResult.emotionTags.length > 0 && (
                    <div className="mt-3">
                      <span className="text-xs text-slate-400 uppercase tracking-wider">Detected Emotions</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {analysisResult.emotionTags.map(tag => (
                          <span key={tag} className="text-[10px] bg-slate-700 px-2 py-1 rounded text-white capitalize">{tag}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {analysisResult.keywords.length > 0 && (
                    <div className="mt-3">
                      <span className="text-xs text-slate-400 uppercase tracking-wider">Key Indicators</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {analysisResult.keywords.map(k => (
                          <span key={k} className="text-[10px] bg-teal-500/30 px-2 py-1 rounded text-teal-200">{k}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Privacy & Consent Hub */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <Lock className="text-teal-600" size={20} />
                Data Sharing & Consent
              </h3>
              <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded border border-green-200">Active</span>
            </div>

            <div className="space-y-4 flex-grow">
              {consents.map((c) => (
                <div key={c.id} className="group border border-slate-100 rounded-xl p-4 hover:border-teal-200 transition-all hover:shadow-sm">
                  <div className="flex justify-between items-start">
                    <div className="pr-4">
                      <h4 className="font-semibold text-slate-800 text-sm">{c.label}</h4>
                      <p className="text-xs text-slate-500 mt-1">{c.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-teal-500 transition-colors"></span>
                        <span className="text-[10px] text-slate-400 font-medium">{c.expiry}</span>
                      </div>
                    </div>
                    <button onClick={() => toggleConsent(c.id)} className="text-teal-600 hover:text-teal-700 transition-transform active:scale-95">
                      {c.isEnabled ? <ToggleRight size={36} className="fill-teal-50" /> : <ToggleLeft size={36} className="text-slate-300" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setIsLogOpen(true)}
              className="w-full mt-4 border border-slate-200 text-slate-600 font-medium py-2 rounded-lg text-sm hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
            >
              View Full Audit Log <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Actionable Interventions */}
        <div className="pb-8">
          <h3 className="font-bold text-slate-800 text-lg mb-4">Recommended Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {insights.map((insight, idx) => {
              const IconComponent = iconMap[insight.icon] || Activity;
              return (
                <div
                  key={idx}
                  onClick={() => {
                    addLog('Action Taken', `Viewed recommendation: ${insight.title}`, 'user_input');
                    alert(`📋 ${insight.title}\n\n${insight.text}\n\nThis action has been logged to your audit trail.`);
                  }}
                  className={`${insight.bg} rounded-xl p-4 border border-transparent hover:border-current transition-all cursor-pointer hover:shadow-md active:scale-[0.98]`}
                >
                  <div className={`flex items-center gap-2 mb-2 ${insight.color}`}>
                    <IconComponent size={20} />
                    <span className="font-bold text-sm">{insight.title}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3">
                    {insight.text}
                  </p>
                  <span className={`text-xs font-semibold ${insight.color} flex items-center gap-1 group-hover:underline`}>
                    Take Action <ChevronRight size={12} />
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </main>

      {/* Demo Controls Panel */}
      <DemoControls
        currentScore={burnoutScore.total}
        onWorkloadIncrease={handleWorkloadIncrease}
        onNightShiftTrigger={handleNightShiftTrigger}
        onHighAcuity={handleHighAcuity}
        onReset={handleReset}
      />
    </div>
  );
};