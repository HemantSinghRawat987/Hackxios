import React, { useState } from 'react';
import {
    FileText, Shield, Clock, CheckCircle, XCircle, Eye, Download,
    AlertCircle, ChevronRight, User, Heart, Activity, Bell
} from 'lucide-react';
import { ConsentRequest, PatientConsent, PatientAccessLog, PatientRecord } from '../types';
import {
    patientProfile, healthRecords, pendingConsentRequests,
    activeConsents, accessLogs, formatDuration, getRecordTypeIcon
} from '../services/patientDataService';

// Consent Request Card Component
const ConsentRequestCard: React.FC<{
    request: ConsentRequest;
    onApprove: (id: string) => void;
    onDeny: (id: string) => void;
    onViewDetails: (request: ConsentRequest) => void;
}> = ({ request, onApprove, onDeny, onViewDetails }) => {
    const getRequesterColor = (type: ConsentRequest['requesterType']) => {
        switch (type) {
            case 'Specialist': return 'bg-blue-100 text-blue-700';
            case 'Hospital': return 'bg-teal-100 text-teal-700';
            case 'Insurance': return 'bg-purple-100 text-purple-700';
            case 'Lab': return 'bg-amber-100 text-amber-700';
            case 'Pharmacy': return 'bg-green-100 text-green-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

    return (
        <div className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-3">
                <div>
                    <h4 className="font-semibold text-slate-800">{request.requesterName}</h4>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getRequesterColor(request.requesterType)}`}>
                        {request.requesterType}
                    </span>
                </div>
                <span className="text-xs text-slate-400">
                    {new Date(request.requestedAt).toLocaleDateString()}
                </span>
            </div>

            <p className="text-sm text-slate-600 mb-3">{request.purpose}</p>

            <div className="flex flex-wrap gap-1 mb-3">
                {request.resourceDetails.map(r => (
                    <span key={r.id} className="text-xs bg-slate-100 px-2 py-1 rounded flex items-center gap-1">
                        {getRecordTypeIcon(r.type)} {r.title}
                    </span>
                ))}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock size={12} />
                    <span>Duration: {formatDuration(request.requestedDuration)}</span>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => onViewDetails(request)}
                        className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                        Review
                    </button>
                    <button
                        onClick={() => onDeny(request.id)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors flex items-center gap-1"
                    >
                        <XCircle size={12} /> Deny
                    </button>
                    <button
                        onClick={() => onApprove(request.id)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-teal-500 text-white hover:bg-teal-600 transition-colors flex items-center gap-1"
                    >
                        <CheckCircle size={12} /> Approve
                    </button>
                </div>
            </div>
        </div>
    );
};

// Consent Approval Modal
const ConsentApprovalModal: React.FC<{
    request: ConsentRequest | null;
    isOpen: boolean;
    onClose: () => void;
    onApprove: (id: string, selectedResources: string[], duration: string) => void;
}> = ({ request, isOpen, onClose, onApprove }) => {
    const [selectedResources, setSelectedResources] = useState<string[]>([]);
    const [duration, setDuration] = useState<string>('7d');

    React.useEffect(() => {
        if (request) {
            setSelectedResources(request.resources);
            setDuration(request.requestedDuration);
        }
    }, [request]);

    if (!isOpen || !request) return null;

    const toggleResource = (id: string) => {
        setSelectedResources(prev =>
            prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-slate-100">
                    <h3 className="text-lg font-bold text-slate-800">Review Consent Request</h3>
                    <p className="text-sm text-slate-500">From: {request.requesterName}</p>
                </div>

                <div className="p-6 space-y-6">
                    {/* Purpose */}
                    <div>
                        <h4 className="text-sm font-semibold text-slate-700 mb-2">Purpose</h4>
                        <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">{request.purpose}</p>
                    </div>

                    {/* Resource Selection */}
                    <div>
                        <h4 className="text-sm font-semibold text-slate-700 mb-2">Select Records to Share</h4>
                        <div className="space-y-2">
                            {request.resourceDetails.map(r => (
                                <label key={r.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={selectedResources.includes(r.id)}
                                        onChange={() => toggleResource(r.id)}
                                        className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                                    />
                                    <span className="text-lg">{getRecordTypeIcon(r.type)}</span>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-slate-800">{r.title}</p>
                                        <p className="text-xs text-slate-500">{r.provider} • {r.date}</p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Duration Selection */}
                    <div>
                        <h4 className="text-sm font-semibold text-slate-700 mb-2">Access Duration</h4>
                        <div className="grid grid-cols-4 gap-2">
                            {['24h', '48h', '7d', '30d'].map(d => (
                                <button
                                    key={d}
                                    onClick={() => setDuration(d)}
                                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${duration === d
                                            ? 'bg-teal-500 text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                >
                                    {formatDuration(d as any)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Consent Summary */}
                    <div className="bg-teal-50 border border-teal-100 rounded-lg p-4">
                        <h4 className="text-sm font-semibold text-teal-800 mb-2 flex items-center gap-2">
                            <Shield size={16} /> Consent Summary
                        </h4>
                        <ul className="text-xs text-teal-700 space-y-1">
                            <li>• {selectedResources.length} record(s) will be shared</li>
                            <li>• Access valid for {formatDuration(duration as any)}</li>
                            <li>• {request.requesterName} can view/download selected data</li>
                            <li>• You can revoke access anytime</li>
                        </ul>
                    </div>
                </div>

                <div className="p-6 border-t border-slate-100 flex gap-3 justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onApprove(request.id, selectedResources, duration)}
                        disabled={selectedResources.length === 0}
                        className="px-4 py-2 rounded-lg bg-teal-500 text-white hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <CheckCircle size={16} /> Approve Consent
                    </button>
                </div>
            </div>
        </div>
    );
};

// Access Log Component
const AccessLogTable: React.FC<{ logs: PatientAccessLog[] }> = ({ logs }) => (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Eye size={18} className="text-teal-600" /> Access History
            </h3>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead className="bg-slate-50">
                    <tr>
                        <th className="text-left px-4 py-3 font-semibold text-slate-600">Time</th>
                        <th className="text-left px-4 py-3 font-semibold text-slate-600">Accessor</th>
                        <th className="text-left px-4 py-3 font-semibold text-slate-600">Resource</th>
                        <th className="text-left px-4 py-3 font-semibold text-slate-600">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {logs.map(log => (
                        <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 text-slate-500 text-xs font-mono">
                                {new Date(log.timestamp).toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-slate-800">{log.hiuName}</td>
                            <td className="px-4 py-3">
                                <span className="text-xs bg-slate-100 px-2 py-1 rounded">{log.resourceAccessed}</span>
                            </td>
                            <td className="px-4 py-3">
                                <span className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 w-fit ${log.accessType === 'download' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                                    }`}>
                                    {log.accessType === 'download' ? <Download size={10} /> : <Eye size={10} />}
                                    {log.accessType}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

// Main Patient Dashboard Component
export const PatientDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'requests' | 'consents' | 'logs'>('requests');
    const [requests, setRequests] = useState<ConsentRequest[]>(pendingConsentRequests);
    const [consents, setConsents] = useState<PatientConsent[]>(activeConsents);
    const [selectedRequest, setSelectedRequest] = useState<ConsentRequest | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleApprove = (id: string) => {
        const request = requests.find(r => r.id === id);
        if (request) {
            setSelectedRequest(request);
            setIsModalOpen(true);
        }
    };

    const handleDeny = (id: string) => {
        setRequests(prev => prev.filter(r => r.id !== id));
    };

    const handleFinalApprove = (id: string, selectedResources: string[], duration: string) => {
        // Add to active consents
        const request = requests.find(r => r.id === id);
        if (request) {
            const newConsent: PatientConsent = {
                id: `consent_${Date.now()}`,
                hiuId: request.requesterId,
                hiuName: request.requesterName,
                resources: selectedResources,
                validUntil: new Date(Date.now() + (duration === '24h' ? 86400000 : duration === '48h' ? 172800000 : duration === '7d' ? 604800000 : 2592000000)).toISOString(),
                createdAt: new Date().toISOString(),
                status: 'active'
            };
            setConsents(prev => [...prev, newConsent]);
            setRequests(prev => prev.filter(r => r.id !== id));
        }
        setIsModalOpen(false);
        setSelectedRequest(null);
    };

    const handleRevokeConsent = (id: string) => {
        setConsents(prev => prev.map(c => c.id === id ? { ...c, status: 'revoked' as const } : c));
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-12">
            {/* Header */}
            <header className="bg-gradient-to-r from-teal-600 to-blue-600 text-white px-6 py-6">
                <div className="max-w-7xl mx-auto">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold">
                                {patientProfile.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold">{patientProfile.name}</h1>
                                <p className="text-teal-100 text-sm">ABHA ID: {patientProfile.abhaId}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
                            <Shield size={16} />
                            <span className="text-sm font-medium">Privacy Protected</span>
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-3 gap-4 mt-6">
                        <div className="bg-white/10 rounded-xl p-4">
                            <div className="flex items-center gap-2 text-teal-100 text-sm mb-1">
                                <FileText size={14} /> Health Records
                            </div>
                            <span className="text-2xl font-bold">{healthRecords.length}</span>
                        </div>
                        <div className="bg-white/10 rounded-xl p-4">
                            <div className="flex items-center gap-2 text-teal-100 text-sm mb-1">
                                <Bell size={14} /> Pending Requests
                            </div>
                            <span className="text-2xl font-bold">{requests.length}</span>
                        </div>
                        <div className="bg-white/10 rounded-xl p-4">
                            <div className="flex items-center gap-2 text-teal-100 text-sm mb-1">
                                <CheckCircle size={14} /> Active Consents
                            </div>
                            <span className="text-2xl font-bold">{consents.filter(c => c.status === 'active').length}</span>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                {/* Tab Navigation */}
                <div className="flex gap-2 mb-6">
                    {[
                        { id: 'requests' as const, label: 'Access Requests', icon: Bell, count: requests.length },
                        { id: 'consents' as const, label: 'Active Consents', icon: CheckCircle, count: consents.filter(c => c.status === 'active').length },
                        { id: 'logs' as const, label: 'Access Log', icon: Eye, count: accessLogs.length }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === tab.id
                                    ? 'bg-teal-500 text-white'
                                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                                }`}
                        >
                            <tab.icon size={16} />
                            {tab.label}
                            {tab.count > 0 && (
                                <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-white/20' : 'bg-slate-100'
                                    }`}>
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                {activeTab === 'requests' && (
                    <div className="space-y-4">
                        {requests.length === 0 ? (
                            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                                <CheckCircle size={48} className="mx-auto text-teal-500 mb-4" />
                                <h3 className="text-lg font-semibold text-slate-800">No Pending Requests</h3>
                                <p className="text-slate-500">All access requests have been processed.</p>
                            </div>
                        ) : (
                            requests.map(request => (
                                <ConsentRequestCard
                                    key={request.id}
                                    request={request}
                                    onApprove={handleApprove}
                                    onDeny={handleDeny}
                                    onViewDetails={(r) => { setSelectedRequest(r); setIsModalOpen(true); }}
                                />
                            ))
                        )}
                    </div>
                )}

                {activeTab === 'consents' && (
                    <div className="space-y-4">
                        {consents.filter(c => c.status === 'active').map(consent => (
                            <div key={consent.id} className="bg-white rounded-xl border border-slate-200 p-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 className="font-semibold text-slate-800">{consent.hiuName}</h4>
                                        <p className="text-xs text-slate-500">
                                            Valid until: {new Date(consent.validUntil).toLocaleDateString()}
                                        </p>
                                        <div className="flex gap-1 mt-2">
                                            {consent.resources.map(r => {
                                                const record = healthRecords.find(hr => hr.id === r);
                                                return record ? (
                                                    <span key={r} className="text-xs bg-slate-100 px-2 py-1 rounded">
                                                        {getRecordTypeIcon(record.type)} {record.title}
                                                    </span>
                                                ) : null;
                                            })}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleRevokeConsent(consent.id)}
                                        className="text-xs px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                                    >
                                        Revoke
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'logs' && (
                    <AccessLogTable logs={accessLogs} />
                )}
            </main>

            {/* Approval Modal */}
            <ConsentApprovalModal
                request={selectedRequest}
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setSelectedRequest(null); }}
                onApprove={handleFinalApprove}
            />
        </div>
    );
};
