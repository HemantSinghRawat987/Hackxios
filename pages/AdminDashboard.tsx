import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  Cell, Legend
} from 'recharts';
import { Users, AlertOctagon, TrendingUp, ShieldCheck, Grid, BarChart2, FileText, Clock, CheckCircle, XCircle } from 'lucide-react';
import { FHIRTransfer, DepartmentStaffBreakdown } from '../types';

// Department data with staff breakdown
const departmentData = [
  { name: 'Emergency', risk: 85, staff: 24, shiftLoad: 92, low: 5, medium: 9, high: 10 },
  { name: 'Cardiology', risk: 65, staff: 18, shiftLoad: 78, low: 6, medium: 8, high: 4 },
  { name: 'Pediatrics', risk: 45, staff: 15, shiftLoad: 60, low: 9, medium: 4, high: 2 },
  { name: 'Oncology', risk: 70, staff: 12, shiftLoad: 82, low: 3, medium: 5, high: 4 },
  { name: 'Neurology', risk: 55, staff: 10, shiftLoad: 65, low: 5, medium: 3, high: 2 },
  { name: 'Radiology', risk: 30, staff: 8, shiftLoad: 40, low: 6, medium: 2, high: 0 },
];

// Mock FHIR transfer data
const recentTransfers: FHIRTransfer[] = [
  { id: 't1', timestamp: '2025-12-22T15:30:00Z', hiuName: 'Apollo Labs', resourceType: 'DiagnosticReport', status: 'completed', patientId: 'P***234' },
  { id: 't2', timestamp: '2025-12-22T14:15:00Z', hiuName: 'Dr. Priya Nair', resourceType: 'Observation', status: 'completed', patientId: 'P***567' },
  { id: 't3', timestamp: '2025-12-22T13:00:00Z', hiuName: 'ICICI Lombard', resourceType: 'MedicationRequest', status: 'pending', patientId: 'P***890' },
  { id: 't4', timestamp: '2025-12-22T11:45:00Z', hiuName: 'MedPlus Pharmacy', resourceType: 'MedicationRequest', status: 'completed', patientId: 'P***123' },
  { id: 't5', timestamp: '2025-12-22T10:30:00Z', hiuName: 'Thyrocare Labs', resourceType: 'DiagnosticReport', status: 'failed', patientId: 'P***456' },
];

const getRiskColor = (value: number) => {
  if (value > 80) return '#ef4444'; // Red
  if (value > 60) return '#f59e0b'; // Amber
  return '#10b981'; // Green
};

const getRiskBg = (value: number) => {
  if (value > 80) return 'bg-red-100 border-red-200 hover:bg-red-50';
  if (value > 60) return 'bg-amber-100 border-amber-200 hover:bg-amber-50';
  return 'bg-emerald-100 border-emerald-200 hover:bg-emerald-50';
};

const getRiskTextColor = (value: number) => {
  if (value > 80) return 'text-red-700';
  if (value > 60) return 'text-amber-700';
  return 'text-emerald-700';
};

// Generate dynamic recommendations
const generateRecommendations = () => {
  const highRiskDepts = departmentData.filter(d => d.risk > 70);
  const recommendations: string[] = [];

  highRiskDepts.forEach(dept => {
    if (dept.name === 'Emergency') {
      recommendations.push(`Rotate 2 physicians from General Medicine to ${dept.name} for weekend cover - estimated 12% risk reduction.`);
    }
    if (dept.high > dept.staff * 0.3) {
      recommendations.push(`${dept.name}: ${dept.high} staff in high-risk zone - consider workload redistribution.`);
    }
  });

  if (recommendations.length === 0) {
    recommendations.push('All departments within acceptable burnout thresholds.');
  }

  return recommendations;
};

interface DepartmentTooltipProps {
  dept: typeof departmentData[0];
  show: boolean;
}

const DepartmentTooltip: React.FC<DepartmentTooltipProps> = ({ dept, show }) => {
  if (!show) return null;

  return (
    <div className="absolute z-10 -top-2 left-1/2 -translate-x-1/2 -translate-y-full bg-slate-900 text-white text-xs rounded-lg p-3 shadow-xl min-w-[160px]">
      <div className="font-bold mb-2">{dept.name} Staff Breakdown</div>
      <div className="space-y-1">
        <div className="flex justify-between">
          <span className="text-emerald-400">Low Risk:</span>
          <span>{dept.low} doctors</span>
        </div>
        <div className="flex justify-between">
          <span className="text-amber-400">Medium Risk:</span>
          <span>{dept.medium} doctors</span>
        </div>
        <div className="flex justify-between">
          <span className="text-red-400">High Risk:</span>
          <span>{dept.high} doctors</span>
        </div>
      </div>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full">
        <div className="border-8 border-transparent border-t-slate-900"></div>
      </div>
    </div>
  );
};

export const AdminDashboard: React.FC = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'chart'>('grid');
  const [hoveredDept, setHoveredDept] = useState<string | null>(null);
  const recommendations = generateRecommendations();

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-6 mb-8 text-white">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Hospital Operations & Wellbeing</h1>
            <p className="text-slate-400">Apollo Spectra • Central Command</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 px-4 py-2 rounded-full text-sm font-medium">
            <ShieldCheck size={16} className="text-green-400" />
            <span className="text-slate-300">Data Anonymized via Privacy Layer</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Departments at Risk</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-1">
                {departmentData.filter(d => d.risk > 70).length} <span className="text-lg font-normal text-slate-400">/ {departmentData.length}</span>
              </h3>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600">
              <AlertOctagon size={24} />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Active Physicians</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-1">
                {departmentData.reduce((acc, d) => acc + d.staff, 0)}
              </h3>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
              <Users size={24} />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Avg Burnout Index</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-1">
                {Math.round(departmentData.reduce((acc, d) => acc + d.risk, 0) / departmentData.length)}%
                <span className="text-sm font-medium text-green-500 ml-2">↓ 2%</span>
              </h3>
            </div>
            <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center text-teal-600">
              <TrendingUp size={24} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Main Heatmap Section */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Departmental Burnout Heatmap</h2>
                <p className="text-sm text-slate-500">Hover for Low/Med/High staff breakdown</p>
              </div>
              <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-slate-200'}`}
                >
                  <Grid size={16} className={viewMode === 'grid' ? 'text-teal-600' : 'text-slate-400'} />
                </button>
                <button
                  onClick={() => setViewMode('chart')}
                  className={`p-2 rounded-md transition-colors ${viewMode === 'chart' ? 'bg-white shadow-sm' : 'hover:bg-slate-200'}`}
                >
                  <BarChart2 size={16} className={viewMode === 'chart' ? 'text-teal-600' : 'text-slate-400'} />
                </button>
              </div>
            </div>

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {departmentData.map((dept) => (
                  <div
                    key={dept.name}
                    className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all transform hover:scale-105 ${getRiskBg(dept.risk)}`}
                    onMouseEnter={() => setHoveredDept(dept.name)}
                    onMouseLeave={() => setHoveredDept(null)}
                  >
                    <DepartmentTooltip dept={dept} show={hoveredDept === dept.name} />
                    <h4 className="font-semibold text-slate-800 text-sm">{dept.name}</h4>
                    <p className={`text-3xl font-bold ${getRiskTextColor(dept.risk)}`}>{dept.risk}%</p>
                    <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
                      <Users size={12} />
                      <span>{dept.staff} staff</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departmentData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} />
                    <YAxis dataKey="name" type="category" width={80} />
                    <RechartsTooltip
                      cursor={{ fill: '#f1f5f9' }}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-white p-3 rounded-lg shadow-lg border border-slate-200">
                              <p className="font-bold text-slate-800">{data.name}</p>
                              <p className="text-sm">Risk: <span className="font-semibold">{data.risk}%</span></p>
                              <div className="text-xs mt-2 space-y-1">
                                <p className="text-emerald-600">Low: {data.low}</p>
                                <p className="text-amber-600">Medium: {data.medium}</p>
                                <p className="text-red-600">High: {data.high}</p>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend />
                    <Bar dataKey="risk" name="Burnout Risk Score" radius={[0, 4, 4, 0]} barSize={20}>
                      {departmentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getRiskColor(entry.risk)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Critical Alerts */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Critical Alerts</h2>
              <div className="space-y-4">
                <div className="p-4 bg-red-50 border border-red-100 rounded-lg flex gap-4">
                  <AlertOctagon className="text-red-500 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-red-900">Emergency Dept: High Risk</h4>
                    <p className="text-sm text-red-700 mt-1">
                      Consecutive night shift threshold exceeded for {Math.round((departmentData[0].high / departmentData[0].staff) * 100)}% of staff.
                    </p>
                    <button className="mt-3 text-xs font-semibold bg-white text-red-600 px-3 py-1 rounded border border-red-200 hover:bg-red-50">
                      View Roster
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-amber-50 border border-amber-100 rounded-lg flex gap-4">
                  <TrendingUp className="text-amber-500 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-amber-900">Oncology: Documentation Spikes</h4>
                    <p className="text-sm text-amber-700 mt-1">
                      Average EHR time increased by 2 hours/day post-update.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Intervention Suggestion */}
            <div className="bg-indigo-900 rounded-xl shadow-lg p-6 text-white overflow-hidden relative">
              <div className="relative z-10">
                <h3 className="font-bold text-lg mb-2">Intervention Suggestions</h3>
                <ul className="text-indigo-200 text-sm space-y-2 mb-4">
                  {recommendations.map((rec, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-indigo-400">•</span>
                      {rec}
                    </li>
                  ))}
                </ul>
                <button className="bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors">
                  Simulate Roster Change
                </button>
              </div>
              <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-indigo-700 rounded-full opacity-50 blur-2xl"></div>
            </div>
          </div>
        </div>

        {/* FHIR Data Monitor */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="text-teal-600" />
              <div>
                <h3 className="font-bold text-slate-800">FHIR Data Monitor</h3>
                <p className="text-xs text-slate-500">Recent consented data transfers (metadata only)</p>
              </div>
            </div>
            <span className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded-full font-medium">
              {recentTransfers.filter(t => t.status === 'completed').length} completed today
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Time</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">HIU</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Resource Type</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Patient</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-600">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTransfers.map(transfer => (
                  <tr key={transfer.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-500 text-xs font-mono">
                      {new Date(transfer.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="px-4 py-3 text-slate-800">{transfer.hiuName}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs bg-slate-100 px-2 py-1 rounded">{transfer.resourceType}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 font-mono text-xs">{transfer.patientId}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 w-fit ${transfer.status === 'completed' ? 'bg-green-100 text-green-700' :
                          transfer.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                            'bg-red-100 text-red-700'
                        }`}>
                        {transfer.status === 'completed' ? <CheckCircle size={10} /> :
                          transfer.status === 'pending' ? <Clock size={10} /> :
                            <XCircle size={10} />}
                        {transfer.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};