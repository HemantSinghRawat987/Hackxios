import React, { useState } from 'react';
import { ViewState } from '../types';
import { ShieldCheck, Activity, LayoutDashboard, User, Menu, X, LogOut, Home } from 'lucide-react';
import { UserRole } from '../App';

interface NavigationProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  userRole: UserRole;
  onLogout: () => void;
}

const roleConfig = {
  patient: { icon: User, label: 'Patient Portal', color: 'bg-teal-600' },
  doctor: { icon: Activity, label: 'Doctor Console', color: 'bg-blue-600' },
  admin: { icon: LayoutDashboard, label: 'Admin Dashboard', color: 'bg-purple-600' }
};

export const Navigation: React.FC<NavigationProps> = ({ currentView, setView, userRole, onLogout }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isLoggedIn = userRole !== null;
  const config = userRole ? roleConfig[userRole] : null;
  const RoleIcon = config?.icon || User;

  return (
    <>
      <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div
              className="flex items-center space-x-2 cursor-pointer"
              onClick={() => setView('landing')}
            >
              <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
                <ShieldCheck className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-700 to-blue-600">
                SwasthyaSetu<span className="font-light text-slate-700">-Care</span>
              </span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-4">
              {!isLoggedIn ? (
                // Landing page nav - show demo buttons
                <>
                  <button
                    onClick={() => setView('doctor')}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    <Activity size={18} />
                    <span className="text-sm font-medium">Doctor</span>
                  </button>
                  <button
                    onClick={() => setView('admin')}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    <LayoutDashboard size={18} />
                    <span className="text-sm font-medium">Admin</span>
                  </button>
                  <button
                    onClick={() => setView('patient')}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors"
                  >
                    <User size={18} />
                    <span className="text-sm font-medium">Patient</span>
                  </button>
                </>
              ) : (
                // Logged in nav - show role badge + logout
                <>
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${config?.color} text-white`}>
                    <RoleIcon size={18} />
                    <span className="font-medium text-sm">{config?.label}</span>
                  </div>
                  <button
                    onClick={onLogout}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    <LogOut size={18} />
                    <span className="text-sm">Logout</span>
                  </button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="absolute top-16 right-0 w-72 bg-white shadow-2xl rounded-bl-2xl border-l border-b border-slate-200 p-4">
            {!isLoggedIn ? (
              <div className="space-y-2">
                <button
                  onClick={() => { setView('doctor'); setIsMobileMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-700 hover:bg-slate-100"
                >
                  <Activity size={20} />
                  <span>Doctor</span>
                </button>
                <button
                  onClick={() => { setView('admin'); setIsMobileMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-700 hover:bg-slate-100"
                >
                  <LayoutDashboard size={20} />
                  <span>Admin</span>
                </button>
                <button
                  onClick={() => { setView('patient'); setIsMobileMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-teal-600 text-white"
                >
                  <User size={20} />
                  <span>Patient</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className={`flex items-center gap-3 px-4 py-3 rounded-lg ${config?.color} text-white`}>
                  <RoleIcon size={20} />
                  <span className="font-medium">{config?.label}</span>
                </div>
                <button
                  onClick={() => { onLogout(); setIsMobileMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-700 hover:bg-slate-100"
                >
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};