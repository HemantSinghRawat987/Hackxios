import React, { useState, useEffect } from 'react';
import {
    Stethoscope, Shield, User, ArrowRight, CheckCircle,
    Play, RotateCcw, FileText, Lock, Database, Clock,
    Building2, Fingerprint, Send
} from 'lucide-react';

type DemoStep = 0 | 1 | 2 | 3 | 4 | 5;

interface StepData {
    icon: React.FC<{ size?: number; className?: string }>;
    label: string;
    title: string;
    description: string;
    detail: string;
    color: string;
    bgColor: string;
}

const steps: StepData[] = [
    {
        icon: Stethoscope,
        label: 'Request',
        title: 'Specialist Requests Data',
        description: 'Dr. Shah (Cardiologist at Fortis) needs Pooja\'s recent lab reports for a second opinion.',
        detail: 'Requested: DiagnosticReport/CBC_001, DiagnosticReport/Lipid_002',
        color: 'text-blue-600',
        bgColor: 'bg-blue-100'
    },
    {
        icon: Fingerprint,
        label: 'ZKP Verify',
        title: 'License Verification via ZKP',
        description: 'System verifies Dr. Shah is a registered cardiologist without exposing his full NMC registration.',
        detail: 'Claim verified: "isRegisteredDoctor" = true (No PII exposed)',
        color: 'text-purple-600',
        bgColor: 'bg-purple-100'
    },
    {
        icon: User,
        label: 'Consent',
        title: 'Patient Approves Sharing',
        description: 'Pooja receives a notification, reviews the request, and approves sharing for 48 hours.',
        detail: 'Consent artefact created: Valid until Dec 25, 2025 22:00 IST',
        color: 'text-teal-600',
        bgColor: 'bg-teal-100'
    },
    {
        icon: Send,
        label: 'Transfer',
        title: 'Encrypted FHIR Transfer',
        description: 'Apollo Labs (HIP) sends encrypted FHIR R4 resources to Fortis (HIU). SwasthyaSetu logs only metadata.',
        detail: 'Transfer: 2 resources @ 12.4KB | E2E Encrypted | No PHI logged',
        color: 'text-amber-600',
        bgColor: 'bg-amber-100'
    },
    {
        icon: CheckCircle,
        label: 'Complete',
        title: 'Access Logged & Complete',
        description: 'Dr. Shah views the reports. All access is logged in Pooja\'s immutable audit trail.',
        detail: 'Audit: "Dr. Shah viewed CBC_001 for 3m 12s on Dec 23, 2025"',
        color: 'text-green-600',
        bgColor: 'bg-green-100'
    }
];

export const DataSharingDemo: React.FC = () => {
    const [currentStep, setCurrentStep] = useState<DemoStep>(0);
    const [isRunning, setIsRunning] = useState(false);
    const [isComplete, setIsComplete] = useState(false);

    const runDemo = () => {
        if (isRunning) return;

        setIsRunning(true);
        setIsComplete(false);
        setCurrentStep(1);

        // Animate through steps
        const delays = [2000, 4000, 6000, 8000];
        delays.forEach((delay, i) => {
            setTimeout(() => {
                setCurrentStep((i + 2) as DemoStep);
                if (i === delays.length - 1) {
                    setTimeout(() => {
                        setIsRunning(false);
                        setIsComplete(true);
                    }, 1500);
                }
            }, delay);
        });
    };

    const reset = () => {
        setCurrentStep(0);
        setIsRunning(false);
        setIsComplete(false);
    };

    return (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <Database className="text-teal-400 w-5 h-5" />
                    <h3 className="text-white font-semibold">Cross-Hospital Data Sharing (UC-1)</h3>
                </div>
                <button
                    onClick={reset}
                    className="text-slate-400 hover:text-white transition-colors"
                    disabled={isRunning}
                >
                    <RotateCcw size={16} />
                </button>
            </div>

            <div className="p-6">
                {/* Step Indicators */}
                <div className="flex items-center justify-between mb-8 relative">
                    {/* Connector Line */}
                    <div className="absolute top-6 left-0 w-full h-0.5 bg-slate-200 -z-10"></div>
                    <div
                        className="absolute top-6 left-0 h-0.5 bg-teal-500 transition-all duration-500 -z-10"
                        style={{ width: `${(currentStep / 5) * 100}%` }}
                    ></div>

                    {steps.map((step, idx) => {
                        const stepNum = idx + 1;
                        const isActive = currentStep >= stepNum;
                        const isCurrent = currentStep === stepNum;
                        const StepIcon = step.icon;

                        return (
                            <div key={idx} className="flex flex-col items-center relative z-10">
                                <div
                                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${isActive
                                            ? `${step.bgColor} ${step.color} scale-110 shadow-lg`
                                            : 'bg-slate-100 text-slate-400'
                                        } ${isCurrent ? 'ring-4 ring-teal-200 animate-pulse' : ''}`}
                                >
                                    <StepIcon size={20} />
                                </div>
                                <span className={`text-xs mt-2 font-medium transition-colors ${isActive ? 'text-slate-700' : 'text-slate-400'
                                    }`}>
                                    {step.label}
                                </span>
                            </div>
                        );
                    })}
                </div>

                {/* Step Detail Panel */}
                <div className="bg-slate-50 rounded-xl p-5 min-h-[140px] transition-all duration-300">
                    {currentStep === 0 ? (
                        <div className="text-center py-4">
                            <p className="text-slate-500 mb-4">
                                See how patient data flows securely between hospitals using FHIR, ZKP verification, and granular consent.
                            </p>
                            <div className="flex items-center justify-center gap-4 text-sm text-slate-400">
                                <span className="flex items-center gap-1"><Building2 size={14} /> Apollo Labs → Fortis</span>
                                <span className="flex items-center gap-1"><Lock size={14} /> E2E Encrypted</span>
                                <span className="flex items-center gap-1"><Shield size={14} /> ABDM Compliant</span>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-fade-in">
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-xl ${steps[currentStep - 1].bgColor} ${steps[currentStep - 1].color}`}>
                                    {React.createElement(steps[currentStep - 1].icon, { size: 24 })}
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-slate-800 mb-1">{steps[currentStep - 1].title}</h4>
                                    <p className="text-sm text-slate-600 mb-3">{steps[currentStep - 1].description}</p>
                                    <div className="bg-white rounded-lg p-3 border border-slate-200">
                                        <code className="text-xs text-slate-500 font-mono">{steps[currentStep - 1].detail}</code>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex justify-center">
                    {currentStep === 0 && !isComplete && (
                        <button
                            onClick={runDemo}
                            className="bg-teal-600 hover:bg-teal-700 text-white font-medium py-2.5 px-6 rounded-full shadow-lg transition-all transform hover:scale-105 flex items-center gap-2"
                        >
                            <Play size={18} />
                            Start Demo
                        </button>
                    )}

                    {isRunning && (
                        <div className="flex items-center gap-3 bg-slate-100 px-6 py-2.5 rounded-full">
                            <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-slate-600 font-medium">
                                Step {currentStep} of 5: {steps[currentStep - 1]?.label}...
                            </span>
                        </div>
                    )}

                    {isComplete && (
                        <div className="flex flex-col items-center gap-3">
                            <div className="flex items-center gap-2 text-green-600 bg-green-50 px-6 py-2 rounded-full border border-green-200">
                                <CheckCircle size={20} />
                                <span className="font-bold">Data Sharing Complete!</span>
                            </div>
                            <button
                                onClick={reset}
                                className="text-sm text-slate-500 hover:text-teal-600 transition-colors"
                            >
                                Run Again →
                            </button>
                        </div>
                    )}
                </div>

                {/* Footer Note */}
                <div className="mt-6 text-center text-xs text-slate-400">
                    * Demo uses synthetic data. Real implementation requires ABDM HIU/HIP integration.
                </div>
            </div>
        </div>
    );
};
