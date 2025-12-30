import React, { useState } from 'react';
import { Lock, CheckCircle, Smartphone, Database, ArrowRight, Shield, RefreshCw, User, Stethoscope, FileText } from 'lucide-react';

type ZKPScenario = 'age' | 'license';

const scenarios: Record<ZKPScenario, {
  title: string;
  description: string;
  prover: string;
  verifier: string;
  claim: string;
  icon: React.FC<{ className?: string }>;
}> = {
  age: {
    title: 'Age Verification',
    description: 'Patient proves they are over 18 without revealing exact age or Aadhaar ID',
    prover: "Pooja's Device",
    verifier: 'MedPlus Pharmacy',
    claim: 'Age ≥ 18: Verified',
    icon: User
  },
  license: {
    title: 'License Verification',
    description: 'Doctor proves valid medical license without exposing registration details',
    prover: "Dr. Sarah's Device",
    verifier: 'Apollo Hospital',
    claim: 'Valid Medical License: Verified',
    icon: Stethoscope
  }
};

export const ZKPDemo: React.FC = () => {
  const [scenario, setScenario] = useState<ZKPScenario>('age');
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [isVerifying, setIsVerifying] = useState(false);

  const currentScenario = scenarios[scenario];

  const handleVerify = () => {
    setStep(1);
    setTimeout(() => {
      setStep(2);
      setIsVerifying(true);
      setTimeout(() => {
        setIsVerifying(false);
        setStep(3);
      }, 1500);
    }, 1000);
  };

  const reset = () => setStep(0);

  const switchScenario = (newScenario: ZKPScenario) => {
    setScenario(newScenario);
    setStep(0);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
      <div className="bg-slate-900 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Shield className="text-teal-400 w-5 h-5" />
          <h3 className="text-white font-semibold">Privacy-First Access (ZKP)</h3>
        </div>
        <button onClick={reset} className="text-slate-400 hover:text-white transition-colors">
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Scenario Selector */}
      <div className="px-6 pt-6">
        <div className="flex gap-3">
          {(Object.keys(scenarios) as ZKPScenario[]).map((key) => (
            <button
              key={key}
              onClick={() => switchScenario(key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${scenario === key
                ? 'bg-teal-500 text-white shadow-md'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              {React.createElement(scenarios[key].icon, { className: "w-4 h-4" })}
              {scenarios[key].title}
            </button>
          ))}
        </div>
      </div>

      <div className="p-8">
        <p className="text-slate-600 mb-8 text-center max-w-lg mx-auto">
          {currentScenario.description}
        </p>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative">

          {/* Connector Line */}
          <div className="hidden md:block absolute top-1/2 left-0 w-full h-1 bg-slate-100 -z-10 transform -translate-y-1/2"></div>

          {/* Step 1: Prover Device */}
          <div className={`relative flex flex-col items-center p-4 rounded-xl transition-all duration-500 ${step >= 0 ? 'bg-blue-50 border-2 border-blue-200 scale-105 shadow-lg' : 'bg-slate-50 border border-slate-200'}`}>
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-3">
              <Smartphone />
            </div>
            <p className="font-semibold text-slate-800">{currentScenario.prover}</p>
            <p className="text-xs text-slate-500 text-center mt-1">Holds Credentials</p>
          </div>

          <ArrowRight className={`text-slate-300 transition-all duration-500 ${step >= 1 ? 'text-teal-500' : ''}`} />

          {/* Step 2: Proof Generation */}
          <div className={`relative flex flex-col items-center p-4 rounded-xl transition-all duration-500 ${step >= 1 ? 'bg-teal-50 border-2 border-teal-200 scale-105 shadow-lg' : 'bg-slate-50 border border-slate-200 opacity-60'}`}>
            <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mb-3">
              <Lock />
            </div>
            <p className="font-semibold text-slate-800">Zero-Knowledge Proof</p>
            <p className="text-xs text-slate-500 text-center mt-1">Generated Locally</p>
          </div>

          <ArrowRight className={`text-slate-300 transition-all duration-500 ${step >= 2 ? 'text-teal-500' : ''}`} />

          {/* Step 3: Verifier */}
          <div className={`relative flex flex-col items-center p-4 rounded-xl transition-all duration-500 ${step === 3 ? 'bg-green-50 border-2 border-green-200 scale-105 shadow-lg' : 'bg-slate-50 border border-slate-200 opacity-60'}`}>
            <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center mb-3">
              {step === 3 ? <CheckCircle className="text-green-600" /> : <Database />}
            </div>
            <p className="font-semibold text-slate-800">{currentScenario.verifier}</p>
            <p className="text-xs text-slate-500 text-center mt-1">Verifies Math, Not Data</p>
          </div>
        </div>

        {/* Action Area */}
        <div className="mt-10 flex justify-center">
          {step === 0 && (
            <button
              onClick={handleVerify}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-full shadow-lg transition-all transform hover:scale-105"
            >
              Verify via ZKP
            </button>
          )}

          {step > 0 && step < 3 && (
            <div className="flex items-center space-x-3 bg-white border border-slate-200 px-6 py-2 rounded-full shadow-sm">
              <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-slate-600 font-medium">
                {step === 1 ? 'Generating Proof...' : 'Verifying Proof on Chain...'}
              </span>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center space-x-2 text-green-600 bg-green-50 px-6 py-2 rounded-full border border-green-200 animate-pulse">
                <CheckCircle size={20} />
                <span className="font-bold">{currentScenario.claim}</span>
              </div>
              <button
                onClick={reset}
                className="text-sm text-slate-500 hover:text-teal-600 transition-colors"
              >
                Verify Another →
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-xs text-slate-400">
          * Powered by Anon Aadhaar / zkSNARKs. No PII was transmitted.
        </div>
      </div>
    </div>
  );
};