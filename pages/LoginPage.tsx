import React, { useState } from 'react';
import { ViewState } from '../types';
import {
    User, Stethoscope, LayoutDashboard, Shield, ChevronRight,
    ArrowLeft, Lock, Mail, Eye, EyeOff, Heart, Sparkles, CheckCircle2
} from 'lucide-react';
import { UserRole } from '../App';

interface LoginPageProps {
    preSelectedRole: UserRole;
    onLogin: (role: UserRole) => void;
    onBack: () => void;
}

const roles = [
    {
        id: 'patient' as const,
        title: 'Patient',
        subtitle: 'Pooja Sharma',
        description: 'Manage health records and consent requests',
        icon: User,
        color: 'from-teal-500 to-cyan-500',
        bgColor: 'bg-teal-500',
        email: 'pooja.sharma@email.com',
        features: ['View health records', 'Manage consent', 'Access audit logs']
    },
    {
        id: 'doctor' as const,
        title: 'Doctor',
        subtitle: 'Dr. Sarah Verma',
        description: 'View burnout metrics and AI analysis',
        icon: Stethoscope,
        color: 'from-blue-500 to-indigo-600',
        bgColor: 'bg-blue-600',
        email: 'dr.sarah@hospital.org',
        features: ['Burnout dashboard', 'AI pulse check', 'Privacy controls']
    },
    {
        id: 'admin' as const,
        title: 'Admin',
        subtitle: 'Hospital Operations',
        description: 'Department heatmaps and FHIR monitoring',
        icon: LayoutDashboard,
        color: 'from-purple-500 to-pink-500',
        bgColor: 'bg-purple-600',
        email: 'admin@hospital.org',
        features: ['Department heatmap', 'Staff wellbeing', 'FHIR monitor']
    }
];

export const LoginPage: React.FC<LoginPageProps> = ({ preSelectedRole, onLogin, onBack }) => {
    const [selectedRole, setSelectedRole] = useState<UserRole>(preSelectedRole || 'doctor');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const currentRole = roles.find(r => r.id === selectedRole) || roles[1];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedRole) return;

        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            onLogin(selectedRole);
        }, 600);
    };

    return (
        <div className="min-h-screen flex">
            {/* LEFT SIDE - Branding & Description */}
            <div className={`hidden lg:flex lg:w-1/2 bg-gradient-to-br ${currentRole.color} relative overflow-hidden`}>
                {/* Background patterns */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-20 left-20 w-64 h-64 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
                </div>

                <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                            <Shield className="w-6 h-6" />
                        </div>
                        <span className="text-2xl font-bold">SwasthyaSetu-Care</span>
                    </div>

                    {/* Main content */}
                    <div className="max-w-md">
                        <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center mb-8">
                            <currentRole.icon className="w-10 h-10" />
                        </div>

                        <h1 className="text-4xl font-bold mb-4">
                            Welcome back,<br />{currentRole.subtitle}
                        </h1>
                        <p className="text-white/80 text-lg mb-8">
                            {currentRole.description}
                        </p>

                        <div className="space-y-3">
                            {currentRole.features.map((feature, idx) => (
                                <div key={idx} className="flex items-center gap-3">
                                    <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                                        <CheckCircle2 size={14} />
                                    </div>
                                    <span className="text-white/90">{feature}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center gap-2 text-white/60 text-sm">
                        <Heart size={14} className="text-white/80" />
                        Privacy-First Healthcare Platform
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE - Login Form */}
            <div className="w-full lg:w-1/2 bg-slate-50 flex items-center justify-center p-6 lg:p-12">
                <div className="w-full max-w-md">
                    {/* Back button */}
                    <button
                        onClick={onBack}
                        className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors mb-8"
                    >
                        <ArrowLeft size={18} />
                        Back to Home
                    </button>

                    {/* Mobile logo */}
                    <div className="lg:hidden flex items-center gap-2 mb-8">
                        <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center">
                            <Shield className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold text-slate-800">SwasthyaSetu-Care</span>
                    </div>

                    {/* Header */}
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Sign in to your account</h2>
                        <p className="text-slate-500">Select your role and enter your credentials</p>
                    </div>

                    {/* Demo badge */}
                    <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2 rounded-lg mb-6">
                        <Sparkles size={16} />
                        <span className="text-sm font-medium">Demo Mode - All passwords work</span>
                    </div>

                    {/* Role Selector */}
                    <div className="mb-6">
                        <label className="text-sm font-medium text-slate-700 mb-3 block">Select your role</label>
                        <div className="grid grid-cols-3 gap-3">
                            {roles.map((role) => (
                                <button
                                    key={role.id}
                                    type="button"
                                    onClick={() => setSelectedRole(role.id)}
                                    className={`p-4 rounded-xl border-2 text-center transition-all ${selectedRole === role.id
                                            ? `border-teal-500 bg-teal-50 ring-2 ring-teal-500/20`
                                            : 'border-slate-200 bg-white hover:border-slate-300'
                                        }`}
                                >
                                    <div className={`w-12 h-12 rounded-xl ${role.bgColor} flex items-center justify-center mx-auto mb-2`}>
                                        <role.icon className="text-white" size={22} />
                                    </div>
                                    <span className={`text-sm font-semibold ${selectedRole === role.id ? 'text-teal-700' : 'text-slate-700'}`}>
                                        {role.title}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Email */}
                        <div>
                            <label className="text-sm font-medium text-slate-700 mb-2 block">Email address</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="email"
                                    defaultValue={currentRole.email}
                                    className="w-full bg-white border border-slate-300 rounded-xl pl-11 pr-4 py-3.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-colors"
                                    placeholder="Enter your email"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="text-sm font-medium text-slate-700 mb-2 block">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    defaultValue="demo1234"
                                    className="w-full bg-white border border-slate-300 rounded-xl pl-11 pr-12 py-3.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-colors"
                                    placeholder="Enter your password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {/* Forgot password */}
                        <div className="flex justify-end">
                            <button type="button" className="text-sm text-teal-600 hover:text-teal-700 font-medium">
                                Forgot password?
                            </button>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full bg-gradient-to-r ${currentRole.color} text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 ${isLoading ? 'opacity-70 cursor-wait' : 'hover:-translate-y-0.5'
                                }`}
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign in as {currentRole.title}
                                    <ChevronRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <p className="text-center text-slate-400 text-sm mt-8">
                        🔒 This is a demo. No real authentication is performed.
                    </p>
                </div>
            </div>
        </div>
    );
};
