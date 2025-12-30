import React, { useEffect, useRef, useState } from 'react';
import { ZKPDemo } from '../components/ZKPDemo';
import { DataSharingDemo } from '../components/DataSharingDemo';
import { ViewState } from '../types';
import {
  Shield, Activity, Database, Heart, Brain, Lock, ArrowRight, CheckCircle2,
  Stethoscope, AlertTriangle, Clock, Moon, Users, BarChart3, FileText,
  Sparkles, TrendingDown, Eye, ShieldCheck, Zap, MessageSquare, LineChart,
  HeartPulse, Coffee, BedDouble, Siren, ClipboardList, UserCheck, User
} from 'lucide-react';

interface LandingProps {
  setView: (view: ViewState) => void;
}

// Scroll animation hook
const useScrollAnimation = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return { ref, isVisible };
};

// Animated section wrapper
const AnimatedSection: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${className} ${isVisible
        ? 'opacity-100 translate-y-0'
        : 'opacity-0 translate-y-12'
        }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

// Staggered children animation
const StaggeredContainer: React.FC<{
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}> = ({ children, className = '', staggerDelay = 100 }) => {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <div ref={ref} className={className}>
      {React.Children.map(children, (child, index) => (
        <div
          className={`transition-all duration-500 ease-out ${isVisible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-8'
            }`}
          style={{ transitionDelay: `${index * staggerDelay}ms` }}
        >
          {child}
        </div>
      ))}
    </div>
  );
};

// Counter animation
const AnimatedCounter: React.FC<{ end: number; suffix?: string; duration?: number }> = ({
  end, suffix = '', duration = 2000
}) => {
  const [count, setCount] = useState(0);
  const { ref, isVisible } = useScrollAnimation();

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [isVisible, end, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
};

export const LandingPage: React.FC<LandingProps> = ({ setView }) => {
  const [activeFeature, setActiveFeature] = useState(0);

  // Auto-rotate features
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature(prev => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-slate-50 overflow-hidden">

      {/* ============================================
          HERO SECTION - Doctor-Focused Messaging
          ============================================ */}
      <section className="relative pt-8 pb-32 min-h-screen flex items-center">
        {/* Subtle medical pattern background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-64 h-64 bg-teal-500/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"></div>
          {/* Heartbeat line decoration */}
          <svg className="absolute bottom-0 left-0 w-full h-24 text-teal-500/10" viewBox="0 0 1200 100" preserveAspectRatio="none">
            <path d="M0,50 L200,50 L220,20 L240,80 L260,30 L280,70 L300,50 L1200,50" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </div>

        <div className="container relative mx-auto px-4 z-10">
          <div className="items-center flex flex-wrap">
            <div className="w-full lg:w-6/12 px-4 ml-auto mr-auto text-center lg:text-left">

              {/* Badge with stethoscope */}
              <AnimatedSection delay={0}>
                <div className="inline-flex items-center gap-2 py-2 px-4 rounded-full bg-gradient-to-r from-teal-50 to-blue-50 border border-teal-200 text-teal-700 text-sm font-semibold mb-6 shadow-sm">
                  <Stethoscope size={16} />
                  <span>Built for Healthcare Professionals</span>
                </div>
              </AnimatedSection>

              {/* Main headline */}
              <AnimatedSection delay={100}>
                <h1 className="text-slate-900 font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.1] mb-6">
                  Your patients need you.
                  <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 via-blue-600 to-indigo-600">
                    Who's looking after you?
                  </span>
                </h1>
              </AnimatedSection>

              {/* Subheadline */}
              <AnimatedSection delay={200}>
                <p className="mt-4 text-lg sm:text-xl text-slate-600 leading-relaxed max-w-xl">
                  SwasthyaSetu-Care detects burnout early, protects your privacy with zero-knowledge proofs,
                  and helps hospitals keep their best doctors healthy—without surveillance.
                </p>
              </AnimatedSection>

              {/* Trust badges */}
              <AnimatedSection delay={300}>
                <div className="flex flex-wrap gap-4 mt-6 justify-center lg:justify-start">
                  <span className="flex items-center gap-1.5 text-sm text-slate-500">
                    <ShieldCheck size={16} className="text-teal-600" />
                    ABDM Aligned
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-slate-500">
                    <Lock size={16} className="text-blue-600" />
                    Zero-Knowledge Proofs
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-slate-500">
                    <Brain size={16} className="text-purple-600" />
                    Ethical AI
                  </span>
                </div>
              </AnimatedSection>

              {/* CTA Buttons */}
              <AnimatedSection delay={400}>
                <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <button
                    onClick={() => setView('doctor')}
                    className="group bg-gradient-to-r from-teal-600 to-blue-600 text-white font-bold text-sm px-8 py-4 rounded-xl shadow-lg hover:shadow-teal-500/30 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <HeartPulse size={20} />
                    I'm a Doctor
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button
                    onClick={() => setView('admin')}
                    className="group bg-white text-slate-700 font-bold text-sm px-8 py-4 rounded-xl shadow-lg border border-slate-200 hover:border-slate-300 hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <BarChart3 size={20} />
                    I'm a Hospital Admin
                  </button>
                  <button
                    onClick={() => setView('patient')}
                    className="text-slate-500 font-medium text-sm px-4 py-2 hover:text-teal-600 transition-colors flex items-center gap-1"
                  >
                    <Users size={16} />
                    Patient View
                  </button>
                </div>
              </AnimatedSection>
            </div>

            {/* Hero Visual - Terminal + Doctor Stats */}
            <div className="w-full lg:w-5/12 px-4 mt-16 lg:mt-0">
              <AnimatedSection delay={300}>
                <div className="relative">
                  {/* Floating stat cards */}
                  <div className="absolute -top-4 -left-4 bg-white rounded-xl shadow-xl border border-slate-100 p-3 z-20 animate-pulse-soft">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                        <AlertTriangle className="text-red-500" size={20} />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">High Risk</div>
                        <div className="font-bold text-slate-800">3 Doctors</div>
                      </div>
                    </div>
                  </div>

                  <div className="absolute -bottom-4 -right-4 bg-white rounded-xl shadow-xl border border-slate-100 p-3 z-20">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <TrendingDown className="text-green-500" size={20} />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">Risk Reduced</div>
                        <div className="font-bold text-green-600">-18% MTD</div>
                      </div>
                    </div>
                  </div>

                  {/* Main terminal */}
                  <div className="relative flex flex-col min-w-0 break-words w-full shadow-2xl rounded-2xl bg-slate-900 border border-slate-700 overflow-hidden transform rotate-1 hover:rotate-0 transition-transform duration-500">
                    <div className="px-6 py-5">
                      <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center space-x-2">
                          <div className="h-3 w-3 bg-red-500 rounded-full"></div>
                          <div className="h-3 w-3 bg-yellow-500 rounded-full"></div>
                          <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                        </div>
                        <span className="text-xs text-slate-500 font-mono">burnout-engine v2.1</span>
                      </div>
                      <div className="space-y-3 font-mono text-sm">
                        <div className="text-green-400">$ Initializing Burnout Engine...</div>
                        <div className="text-slate-400 pl-4 flex items-center gap-2">
                          <span className="text-teal-400">✓</span> Loading FHIR Resources <span className="text-green-400">[OK]</span>
                        </div>
                        <div className="text-slate-400 pl-4 flex items-center gap-2">
                          <span className="text-teal-400">✓</span> Verifying ZKP Proofs <span className="text-green-400">[OK]</span>
                        </div>
                        <div className="text-slate-400 pl-4 flex items-center gap-2">
                          <span className="text-teal-400">✓</span> AI Sentiment Analysis <span className="text-green-400">[OK]</span>
                        </div>
                        <div className="text-blue-400 mt-4 flex items-center gap-2">
                          <Sparkles size={14} /> Analysis Complete.
                        </div>
                        <div className="bg-slate-800/80 p-3 rounded-lg border-l-4 border-amber-500 text-slate-200">
                          <div className="flex items-center gap-2 mb-1">
                            <AlertTriangle size={14} className="text-amber-400" />
                            <span className="text-amber-400 font-semibold">Warning</span>
                          </div>
                          High burnout risk detected in <span className="text-amber-300 font-semibold">Emergency Dept</span>
                          <div className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                            <Lock size={10} /> Privacy Status: Fully Anonymized
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </AnimatedSection>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          CRISIS SECTION - The Problem (Statistics)
          ============================================ */}
      <section className="py-24 bg-gradient-to-b from-slate-900 to-slate-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-red-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-amber-500 rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <AnimatedSection>
            <div className="text-center mb-16">
              <span className="text-red-400 font-semibold text-sm uppercase tracking-wider">The Silent Crisis</span>
              <h2 className="text-3xl md:text-5xl font-bold mt-4 mb-4">
                Healthcare is Burning Out<br />Its <span className="text-red-400">Best Healers</span>
              </h2>
              <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                Before they can care for patients, we need to care for them.
              </p>
            </div>
          </AnimatedSection>

          <StaggeredContainer className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8" staggerDelay={150}>
            {/* Stat 1 */}
            <div className="text-center p-6 rounded-2xl bg-white/5 backdrop-blur border border-white/10">
              <div className="w-14 h-14 bg-red-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Siren className="text-red-400" size={28} />
              </div>
              <div className="text-4xl md:text-5xl font-bold text-red-400">
                <AnimatedCounter end={52} suffix="%" />
              </div>
              <p className="text-slate-400 mt-2 text-sm">of doctors report burnout symptoms</p>
            </div>

            {/* Stat 2 */}
            <div className="text-center p-6 rounded-2xl bg-white/5 backdrop-blur border border-white/10">
              <div className="w-14 h-14 bg-amber-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Clock className="text-amber-400" size={28} />
              </div>
              <div className="text-4xl md:text-5xl font-bold text-amber-400">
                <AnimatedCounter end={60} suffix="h" />
              </div>
              <p className="text-slate-400 mt-2 text-sm">average work week for residents</p>
            </div>

            {/* Stat 3 */}
            <div className="text-center p-6 rounded-2xl bg-white/5 backdrop-blur border border-white/10">
              <div className="w-14 h-14 bg-purple-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Moon className="text-purple-400" size={28} />
              </div>
              <div className="text-4xl md:text-5xl font-bold text-purple-400">
                <AnimatedCounter end={4} suffix="x" />
              </div>
              <p className="text-slate-400 mt-2 text-sm">higher suicide rate than general population</p>
            </div>

            {/* Stat 4 */}
            <div className="text-center p-6 rounded-2xl bg-white/5 backdrop-blur border border-white/10">
              <div className="w-14 h-14 bg-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Eye className="text-blue-400" size={28} />
              </div>
              <div className="text-4xl md:text-5xl font-bold text-blue-400">
                <AnimatedCounter end={0} suffix="%" />
              </div>
              <p className="text-slate-400 mt-2 text-sm">of hospitals track doctor wellness systematically</p>
            </div>
          </StaggeredContainer>

          <AnimatedSection delay={400}>
            <p className="text-center text-slate-500 mt-12 max-w-xl mx-auto">
              Sources: Medscape Physician Burnout Report 2024, JAMA Internal Medicine
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* ============================================
          SOLUTION SECTION - What We Do Differently
          ============================================ */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <AnimatedSection>
            <div className="text-center mb-16">
              <span className="text-teal-600 font-semibold text-sm uppercase tracking-wider">Our Approach</span>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-4">
                Privacy-First Burnout Intelligence
              </h2>
              <p className="text-slate-500 mt-4 max-w-2xl mx-auto">
                We built SwasthyaSetu-Care on three unshakeable pillars.
              </p>
            </div>
          </AnimatedSection>

          <StaggeredContainer className="grid md:grid-cols-3 gap-8" staggerDelay={150}>
            {/* Pillar 1 */}
            <div className="group relative bg-gradient-to-b from-slate-50 to-white p-8 rounded-2xl border border-slate-200 hover:border-teal-300 hover:shadow-xl hover:shadow-teal-500/10 transition-all duration-300 hover:-translate-y-2">
              <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-2xl group-hover:bg-teal-500/10 transition-colors"></div>
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-teal-500/30">
                  <Brain className="text-white" size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">AI-Powered Detection</h3>
                <p className="text-slate-600 leading-relaxed">
                  Our Isolation Forest model analyzes work patterns, shift data, and optional text journals
                  to detect early warning signs—before burnout becomes a crisis.
                </p>
                <ul className="mt-4 space-y-2">
                  <li className="flex items-center gap-2 text-sm text-slate-500">
                    <CheckCircle2 size={16} className="text-teal-500" />
                    Workload pattern analysis
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-500">
                    <CheckCircle2 size={16} className="text-teal-500" />
                    Sentiment detection (Gemini)
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-500">
                    <CheckCircle2 size={16} className="text-teal-500" />
                    Personalized baselines
                  </li>
                </ul>
              </div>
            </div>

            {/* Pillar 2 */}
            <div className="group relative bg-gradient-to-b from-slate-50 to-white p-8 rounded-2xl border border-slate-200 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 hover:-translate-y-2 md:scale-105 md:z-10 ring-2 ring-blue-500/20">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-colors"></div>
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/30">
                  <Lock className="text-white" size={32} />
                </div>
                <span className="absolute top-6 right-6 text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded-full">CORE</span>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Zero-Knowledge Privacy</h3>
                <p className="text-slate-600 leading-relaxed">
                  Admins see only aggregate trends, never individual data. Doctors prove eligibility
                  for support without revealing personal details—thanks to ZK proofs.
                </p>
                <ul className="mt-4 space-y-2">
                  <li className="flex items-center gap-2 text-sm text-slate-500">
                    <CheckCircle2 size={16} className="text-blue-500" />
                    Anon Aadhaar integration
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-500">
                    <CheckCircle2 size={16} className="text-blue-500" />
                    No PII on servers
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-500">
                    <CheckCircle2 size={16} className="text-blue-500" />
                    Math-verified claims
                  </li>
                </ul>
              </div>
            </div>

            {/* Pillar 3 */}
            <div className="group relative bg-gradient-to-b from-slate-50 to-white p-8 rounded-2xl border border-slate-200 hover:border-purple-300 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300 hover:-translate-y-2">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-colors"></div>
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-purple-500/30">
                  <UserCheck className="text-white" size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Consent-Driven Access</h3>
                <p className="text-slate-600 leading-relaxed">
                  Every data share requires explicit consent. Doctors and patients control exactly
                  what's shared, with whom, and for how long.
                </p>
                <ul className="mt-4 space-y-2">
                  <li className="flex items-center gap-2 text-sm text-slate-500">
                    <CheckCircle2 size={16} className="text-purple-500" />
                    Time-bound access
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-500">
                    <CheckCircle2 size={16} className="text-purple-500" />
                    Revocable consent
                  </li>
                  <li className="flex items-center gap-2 text-sm text-slate-500">
                    <CheckCircle2 size={16} className="text-purple-500" />
                    Full audit trail
                  </li>
                </ul>
              </div>
            </div>
          </StaggeredContainer>
        </div>
      </section>

      {/* ============================================
          FEATURES SHOWCASE - Interactive Tabs
          ============================================ */}
      <section className="py-24 bg-slate-50">
        <div className="container mx-auto px-4">
          <AnimatedSection>
            <div className="text-center mb-16">
              <span className="text-teal-600 font-semibold text-sm uppercase tracking-wider">Platform Features</span>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-4">
                Built for Every Stakeholder
              </h2>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={200}>
            <div className="flex justify-center gap-4 mb-12 flex-wrap">
              {[
                { icon: Stethoscope, label: 'For Doctors', color: 'teal' },
                { icon: BarChart3, label: 'For Admins', color: 'blue' },
                { icon: Users, label: 'For Patients', color: 'purple' },
                { icon: Shield, label: 'Privacy Tech', color: 'slate' }
              ].map((tab, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveFeature(idx)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${activeFeature === idx
                    ? `bg-${tab.color}-600 text-white shadow-lg`
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
                    }`}
                  style={activeFeature === idx ? {
                    background: tab.color === 'teal' ? 'linear-gradient(135deg, #0d9488, #0891b2)' :
                      tab.color === 'blue' ? 'linear-gradient(135deg, #2563eb, #4f46e5)' :
                        tab.color === 'purple' ? 'linear-gradient(135deg, #9333ea, #db2777)' :
                          'linear-gradient(135deg, #334155, #475569)'
                  } : {}}
                >
                  <tab.icon size={18} />
                  {tab.label}
                </button>
              ))}
            </div>
          </AnimatedSection>

          {/* Feature Content */}
          <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
            {/* For Doctors */}
            <div className={`transition-all duration-500 ${activeFeature === 0 ? 'block' : 'hidden'}`}>
              <div className="grid md:grid-cols-2">
                <div className="p-8 md:p-12">
                  <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center mb-6">
                    <Stethoscope className="text-teal-600" size={24} />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">Your Personal Wellness Dashboard</h3>
                  <p className="text-slate-600 mb-6">
                    See your burnout risk in real-time, track trends over weeks, and get personalized
                    insights—without anyone else seeing your data.
                  </p>
                  <ul className="space-y-4">
                    {[
                      { icon: Activity, title: 'Real-time Risk Gauge', desc: 'Low/Medium/High with 7/30 day trends' },
                      { icon: MessageSquare, title: 'AI Pulse Check', desc: 'Journal your thoughts, get sentiment analysis' },
                      { icon: Moon, title: 'Driver Breakdown', desc: 'Night shifts, patient load, documentation hours' },
                      { icon: Shield, title: 'Privacy Controls', desc: 'Toggle what admins can see (anonymized only)' }
                    ].map((item, idx) => (
                      <li key={idx} className="flex gap-4">
                        <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <item.icon className="text-teal-600" size={18} />
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-800">{item.title}</h4>
                          <p className="text-sm text-slate-500">{item.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => setView('doctor')}
                    className="mt-8 bg-teal-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-teal-700 transition-colors flex items-center gap-2"
                  >
                    Try Doctor Console <ArrowRight size={16} />
                  </button>
                </div>
                <div className="bg-gradient-to-br from-teal-500 to-blue-600 p-8 md:p-12 flex items-center justify-center">
                  <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm font-semibold text-slate-800">Your Risk Level</span>
                      <span className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded-full">Live</span>
                    </div>
                    <div className="relative w-32 h-32 mx-auto mb-4">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="64" cy="64" r="56" fill="none" stroke="#e2e8f0" strokeWidth="12" />
                        <circle cx="64" cy="64" r="56" fill="none" stroke="#14b8a6" strokeWidth="12"
                          strokeDasharray="352" strokeDashoffset="150" strokeLinecap="round" />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-3xl font-bold text-slate-800">42%</span>
                      </div>
                    </div>
                    <div className="text-center">
                      <span className="text-teal-600 font-semibold">Medium Risk</span>
                      <p className="text-xs text-slate-500 mt-1">↓ 8% from last week</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* For Admins */}
            <div className={`transition-all duration-500 ${activeFeature === 1 ? 'block' : 'hidden'}`}>
              <div className="grid md:grid-cols-2">
                <div className="p-8 md:p-12">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                    <BarChart3 className="text-blue-600" size={24} />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">Hospital-Wide Wellbeing Intelligence</h3>
                  <p className="text-slate-600 mb-6">
                    See department-level burnout heatmaps, get AI-powered intervention suggestions,
                    and track FHIR data flows—all without individual identities.
                  </p>
                  <ul className="space-y-4">
                    {[
                      { icon: BarChart3, title: 'Department Heatmap', desc: 'Grid view of risk levels by department' },
                      { icon: Zap, title: 'Intervention Engine', desc: 'AI suggests roster/resource changes' },
                      { icon: FileText, title: 'FHIR Data Monitor', desc: 'Track consented data transfers' },
                      { icon: LineChart, title: 'Trend Analysis', desc: 'Month-over-month burnout trends' }
                    ].map((item, idx) => (
                      <li key={idx} className="flex gap-4">
                        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <item.icon className="text-blue-600" size={18} />
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-800">{item.title}</h4>
                          <p className="text-sm text-slate-500">{item.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => setView('admin')}
                    className="mt-8 bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    Try Admin Dashboard <ArrowRight size={16} />
                  </button>
                </div>
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-8 md:p-12 flex items-center justify-center">
                  <div className="grid grid-cols-3 gap-3 w-full max-w-sm">
                    {[
                      { name: 'ER', risk: 85, color: 'bg-red-500' },
                      { name: 'Cardio', risk: 65, color: 'bg-amber-400' },
                      { name: 'Peds', risk: 35, color: 'bg-green-500' },
                      { name: 'Onco', risk: 72, color: 'bg-amber-500' },
                      { name: 'Neuro', risk: 48, color: 'bg-green-400' },
                      { name: 'Radio', risk: 28, color: 'bg-green-500' },
                    ].map((dept, idx) => (
                      <div key={idx} className="bg-white rounded-xl p-3 text-center shadow-lg">
                        <p className="text-xs text-slate-500 mb-1">{dept.name}</p>
                        <div className={`w-8 h-8 ${dept.color} rounded-lg mx-auto mb-1`}></div>
                        <p className="font-bold text-slate-800">{dept.risk}%</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* For Patients */}
            <div className={`transition-all duration-500 ${activeFeature === 2 ? 'block' : 'hidden'}`}>
              <div className="grid md:grid-cols-2">
                <div className="p-8 md:p-12">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-6">
                    <Users className="text-purple-600" size={24} />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">Your Health Data, Your Rules</h3>
                  <p className="text-slate-600 mb-6">
                    Review who's requesting your records, approve or deny with one click,
                    and see exactly who accessed what—when.
                  </p>
                  <ul className="space-y-4">
                    {[
                      { icon: ClipboardList, title: 'Consent Requests', desc: 'Approve/deny specialist access requests' },
                      { icon: Eye, title: 'Access Audit Log', desc: 'See who viewed your records' },
                      { icon: Clock, title: 'Time-Bound Sharing', desc: 'Set access windows (24h, 7d, 30d)' },
                      { icon: ShieldCheck, title: 'ABHA Integration', desc: 'Linked to your health ID' }
                    ].map((item, idx) => (
                      <li key={idx} className="flex gap-4">
                        <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <item.icon className="text-purple-600" size={18} />
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-800">{item.title}</h4>
                          <p className="text-sm text-slate-500">{item.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => setView('patient')}
                    className="mt-8 bg-purple-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-purple-700 transition-colors flex items-center gap-2"
                  >
                    Try Patient View <ArrowRight size={16} />
                  </button>
                </div>
                <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-8 md:p-12 flex items-center justify-center">
                  <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
                    <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-100">
                      <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                        <Users className="text-purple-600" size={20} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-800">Consent Request</h4>
                        <p className="text-xs text-slate-500">Dr. Priya Nair • Cardiologist</p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 mb-4">Requesting access to: Lipid Profile, ECG Report</p>
                    <div className="flex gap-2">
                      <button className="flex-1 bg-green-500 text-white py-2 rounded-lg font-medium text-sm">Approve</button>
                      <button className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-lg font-medium text-sm">Deny</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Privacy Tech */}
            <div className={`transition-all duration-500 ${activeFeature === 3 ? 'block' : 'hidden'}`}>
              <div className="p-8 md:p-12">
                <ZKPDemo />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          HOW IT WORKS - Step by Step
          ============================================ */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <AnimatedSection>
            <div className="text-center mb-16">
              <span className="text-teal-600 font-semibold text-sm uppercase tracking-wider">How It Works</span>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-4">
                From Data to Wellbeing in 4 Steps
              </h2>
            </div>
          </AnimatedSection>

          <StaggeredContainer className="grid md:grid-cols-4 gap-8" staggerDelay={150}>
            {[
              { step: '01', icon: Database, title: 'Secure Data Ingestion', desc: 'FHIR resources flow in via HealthLake. Doctor activity is logged anonymously.' },
              { step: '02', icon: Brain, title: 'AI Analysis', desc: 'Our model detects anomalies in work patterns and optional text journals.' },
              { step: '03', icon: Lock, title: 'ZKP Layer', desc: 'Doctors prove stress thresholds without revealing identity. Admins see aggregates only.' },
              { step: '04', icon: Heart, title: 'Action & Support', desc: 'AI suggests interventions. Doctors get resources. Hospitals retain talent.' }
            ].map((item, idx) => (
              <div key={idx} className="relative text-center group">
                {idx < 3 && (
                  <div className="hidden md:block absolute top-16 left-1/2 w-full h-0.5 bg-gradient-to-r from-teal-200 to-blue-200"></div>
                )}
                <div className="relative z-10">
                  <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform">
                    <item.icon className="text-white" size={32} />
                  </div>
                  <span className="text-xs font-bold text-teal-600 bg-teal-50 px-2 py-1 rounded-full">STEP {item.step}</span>
                  <h4 className="font-bold text-slate-800 mt-3 mb-2">{item.title}</h4>
                  <p className="text-sm text-slate-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </StaggeredContainer>
        </div>
      </section>

      {/* ============================================
          CROSS-HOSPITAL DATA SHARING DEMO
          ============================================ */}
      <section className="py-24 bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="container mx-auto px-4">
          <AnimatedSection>
            <div className="text-center mb-12">
              <span className="text-teal-600 font-semibold text-sm uppercase tracking-wider">Live Demo</span>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-4">
                See Data Sharing in Action
              </h2>
              <p className="text-slate-500 mt-4 max-w-2xl mx-auto">
                Watch how patient records flow securely between hospitals using FHIR, ZKP verification, and consent management.
              </p>
            </div>
          </AnimatedSection>

          <AnimatedSection>
            <div className="max-w-4xl mx-auto">
              <DataSharingDemo />
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ============================================
          TRUST BADGES / COMPLIANCE
          ============================================ */}
      <section className="py-16 bg-slate-100">
        <div className="container mx-auto px-4">
          <AnimatedSection>
            <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
              <div className="text-center">
                <div className="w-16 h-16 bg-white rounded-xl shadow-md flex items-center justify-center mx-auto mb-2">
                  <Shield className="text-teal-600" size={28} />
                </div>
                <span className="text-sm font-medium text-slate-600">ABDM Aligned</span>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-white rounded-xl shadow-md flex items-center justify-center mx-auto mb-2">
                  <Lock className="text-blue-600" size={28} />
                </div>
                <span className="text-sm font-medium text-slate-600">HIPAA Ready</span>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-white rounded-xl shadow-md flex items-center justify-center mx-auto mb-2">
                  <Database className="text-indigo-600" size={28} />
                </div>
                <span className="text-sm font-medium text-slate-600">FHIR R4</span>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-white rounded-xl shadow-md flex items-center justify-center mx-auto mb-2">
                  <Brain className="text-purple-600" size={28} />
                </div>
                <span className="text-sm font-medium text-slate-600">Ethical AI</span>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-white rounded-xl shadow-md flex items-center justify-center mx-auto mb-2">
                  <ShieldCheck className="text-green-600" size={28} />
                </div>
                <span className="text-sm font-medium text-slate-600">SOC 2 Type II</span>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ============================================
          FAQ SECTION
          ============================================ */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <AnimatedSection>
            <div className="text-center mb-16">
              <span className="text-teal-600 font-semibold text-sm uppercase tracking-wider">Frequently Asked Questions</span>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mt-4">
                Understanding the Technology
              </h2>
              <p className="text-slate-500 mt-4 max-w-2xl mx-auto">
                Healthcare privacy technology can be complex. Here's what you need to know.
              </p>
            </div>
          </AnimatedSection>

          <StaggeredContainer className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto" staggerDelay={100}>
            {/* ZKP */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-teal-200 transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Lock className="text-teal-600" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-2">What is ZKP (Zero-Knowledge Proof)?</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    A cryptographic method that lets you prove something is true without revealing the underlying data.
                    For example, a doctor can prove their stress level exceeds a threshold without revealing their actual score or identity.
                  </p>
                </div>
              </div>
            </div>

            {/* PII */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-teal-200 transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <User className="text-blue-600" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-2">What is PII (Personally Identifiable Information)?</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Any data that can identify you—name, email, Aadhaar, phone number, etc.
                    SwasthyaSetu-Care never stores PII on central servers. All sensitive data stays on your device or is anonymized.
                  </p>
                </div>
              </div>
            </div>

            {/* ABDM */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-teal-200 transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Shield className="text-purple-600" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-2">What is ABDM (Ayushman Bharat Digital Mission)?</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    India's national digital health framework. It defines standards for health data interoperability,
                    including ABHA (health IDs), consent management, and the HIU/HIP architecture we follow.
                  </p>
                </div>
              </div>
            </div>

            {/* FHIR */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-teal-200 transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Database className="text-indigo-600" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-2">What is FHIR (Fast Healthcare Interoperability Resources)?</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    A global standard for exchanging healthcare data electronically.
                    FHIR R4 is the version we use, making it easy to integrate with EHRs, labs, and other health systems worldwide.
                  </p>
                </div>
              </div>
            </div>

            {/* Burnout Score */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-teal-200 transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Activity className="text-amber-600" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-2">How is the burnout score calculated?</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    We use an Isolation Forest ML model analyzing work patterns (shift hours, night shifts, patient load, documentation time)
                    and optional sentiment from self-reported journals. No personal data is stored—only anonymized signals.
                  </p>
                </div>
              </div>
            </div>

            {/* Consent */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-teal-200 transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <UserCheck className="text-green-600" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-2">How does consent management work?</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Every data share requires explicit, time-bound consent. You control what's shared, with whom, and for how long.
                    All access is logged in an immutable audit trail you can review anytime.
                  </p>
                </div>
              </div>
            </div>

            {/* Admin access */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-teal-200 transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Eye className="text-red-600" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-2">Can admins see individual doctor data?</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    <strong>No.</strong> Admins see only department-level aggregates (e.g., "ER has 3 high-risk doctors").
                    Individual identities are protected by ZKP—they can't trace alerts back to specific people.
                  </p>
                </div>
              </div>
            </div>

            {/* Data storage */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-teal-200 transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-slate-200 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Database className="text-slate-600" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-2">Where is my data stored?</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Sensitive data stays on your device. Only anonymized, aggregated signals are stored on AWS HealthLake
                    (HIPAA-compliant). We use end-to-end encryption for any data in transit.
                  </p>
                </div>
              </div>
            </div>
          </StaggeredContainer>
        </div>
      </section>

      {/* ============================================
          FINAL CTA
          ============================================ */}
      <section className="py-24 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <AnimatedSection>
            <div className="text-center max-w-3xl mx-auto">
              <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-teal-500/30">
                <Heart className="text-white" size={40} />
              </div>
              <h2 className="text-3xl md:text-5xl font-bold mb-6">
                Ready to Protect Those <br />Who Protect Us?
              </h2>
              <p className="text-slate-400 text-lg mb-10 max-w-xl mx-auto">
                Join healthcare leaders who are building a sustainable future for their most valuable resource—their doctors.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => setView('doctor')}
                  className="bg-gradient-to-r from-teal-500 to-blue-600 text-white font-bold py-4 px-10 rounded-xl shadow-lg hover:shadow-teal-500/40 transition-all transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Stethoscope size={20} />
                  Explore as Doctor
                </button>
                <button
                  onClick={() => setView('admin')}
                  className="bg-white/10 backdrop-blur text-white font-bold py-4 px-10 rounded-xl border border-white/20 hover:bg-white/20 transition-all flex items-center justify-center gap-2"
                >
                  <BarChart3 size={20} />
                  Explore as Admin
                </button>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ============================================
          FOOTER
          ============================================ */}
      <footer className="bg-slate-950 pt-12 pb-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-between items-start gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
                  <Shield className="text-white" size={16} />
                </div>
                <span className="text-xl font-bold text-white">SwasthyaSetu-Care</span>
              </div>
              <p className="text-slate-500 text-sm max-w-xs">
                Privacy-First Doctor Wellbeing Platform. ABDM Aligned. Built with ❤️ for Healthcare.
              </p>
            </div>
            <div className="flex gap-12">
              <div>
                <h4 className="font-semibold text-white mb-3">Platform</h4>
                <ul className="space-y-2 text-sm text-slate-500">
                  <li><button onClick={() => setView('doctor')} className="hover:text-teal-400 transition-colors">Doctor Console</button></li>
                  <li><button onClick={() => setView('admin')} className="hover:text-teal-400 transition-colors">Admin Dashboard</button></li>
                  <li><button onClick={() => setView('patient')} className="hover:text-teal-400 transition-colors">Patient View</button></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-3">Technology</h4>
                <ul className="space-y-2 text-sm text-slate-500">
                  <li>Zero-Knowledge Proofs</li>
                  <li>FHIR R4 / HealthLake</li>
                  <li>Gemini AI</li>
                </ul>
              </div>
            </div>
          </div>
          <hr className="border-slate-800 mb-6" />
          <div className="flex flex-wrap justify-between items-center gap-4 text-slate-500 text-sm">
            <p>© 2024 SwasthyaSetu-Care. All rights reserved.</p>
            <p className="flex items-center gap-2">
              Made with <Heart size={14} className="text-red-500" /> for healthcare workers
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};