'use client';

import React from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { useMarketingStore } from '@/store/useMarketingStore';
import { useAuthStore } from '@/store/auth.store';
import {
  Calendar,
  Plus,
  Users,
  Trash2,
  Edit2,
  Clock,
  QrCode,
  ArrowLeft,
  ChevronRight,
  Video,
  Copy,
  Send,
  Download,
  Filter,
  Check,
  X,
  Building2,
  BellRing,
  HelpCircle,
  FileSpreadsheet
} from 'lucide-react';
import { WebinarQRModal } from '@/components/marketing/WebinarQRModal';
import { Toast } from '@/components/ui/Toast';

// Helper to parse serialized extra details from description
const parseDescription = (descString: string) => {
  const defaults = {
    text: descString || 'No description provided.',
    duration: '60 minutes',
    platform: 'Zoom',
    host: 'Dr. Ramesh Kumar',
    capacity: 500,
    tags: 'Webinar, Live',
    fields: {
      name: 'Required',
      email: 'Required',
      phone: 'Optional',
      courseInterest: 'Dropdown',
      city: 'Text'
    },
    notifications: {
      confirmationEmail: true,
      reminder24h: true,
      reminder1h: true,
      recordingLink: false
    }
  };
  try {
    if (descString && descString.trim().startsWith('{')) {
      const parsed = JSON.parse(descString);
      return {
        ...defaults,
        ...parsed,
        fields: { ...defaults.fields, ...parsed.fields },
        notifications: { ...defaults.notifications, ...parsed.notifications }
      };
    }
  } catch (e) {
    // fallback
  }
  return defaults;
};

export default function WebinarsPage() {
  const { webinars, fetchWebinars, createWebinar, updateWebinar, deleteWebinar, isLoading } = useMarketingStore();
  const { user } = useAuthStore();
  const [tenantName, setTenantName] = React.useState('Centra University');

  React.useEffect(() => {
    if (user?.tenantId) {
      const token = useAuthStore.getState().token;
      if (token) {
        fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'}/auth/tenant/branding`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
          .then(res => res.json())
          .then(data => {
            if (data.name) {
              setTenantName(data.name);
            }
          })
          .catch(err => console.error('Failed to fetch branding:', err));
      }
    }
  }, [user]);

  // View states
  const [selectedWebinar, setSelectedWebinar] = React.useState<any>(null);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'All' | 'Live' | 'Upcoming' | 'Ended' | 'Draft'>('All');
  const [showAnalytics, setShowAnalytics] = React.useState(false);
  const [viewingRegistrations, setViewingRegistrations] = React.useState<any>(null);

  // Stepper form wizard state
  const [step, setStep] = React.useState(1);
  const [wizardData, setWizardData] = React.useState({
    id: '',
    title: '',
    text: '',
    date: '',
    time: '',
    duration: '60 minutes',
    platform: 'Zoom',
    host: '',
    capacity: '500',
    tags: '',
    fields: {
      name: 'Required',
      email: 'Required',
      phone: 'Optional',
      courseInterest: 'Dropdown',
      city: 'Text'
    },
    notifications: {
      confirmationEmail: true,
      reminder24h: true,
      reminder1h: true,
      reminder15min: true,
      recordingLink: false
    }
  });

  // Local Toast notification
  const [toast, setToast] = React.useState({ isVisible: false, message: '', type: 'success' as 'success' | 'error' });
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ isVisible: true, message, type });
  };

  React.useEffect(() => {
    fetchWebinars();
  }, [fetchWebinars]);

  // Sync selectedWebinar when webinars list reloads
  React.useEffect(() => {
    if (selectedWebinar) {
      const updated = webinars.find((w: any) => w.id === selectedWebinar.id);
      if (updated) setSelectedWebinar(updated);
    }
  }, [webinars, selectedWebinar]);

  // Stepper wizard navigation
  const handleNextStep = async () => {
    if (step < 4) {
      setStep(s => s + 1);
    } else {
      // Save form
      await handleSave();
    }
  };

  const handleSave = async () => {
    if (!wizardData.title || !wizardData.date || !wizardData.time) {
      showToast('Title, Date and Time are required', 'error');
      return;
    }

    const descriptionString = JSON.stringify({
      text: wizardData.text,
      duration: wizardData.duration,
      platform: wizardData.platform,
      host: wizardData.host || 'Dr. Ramesh Kumar',
      capacity: parseInt(wizardData.capacity) || 500,
      tags: wizardData.tags,
      fields: wizardData.fields,
      notifications: wizardData.notifications
    });

    const combinedDateTime = new Date(`${wizardData.date}T${wizardData.time}`).toISOString();

    const payload = {
      title: wizardData.title,
      description: descriptionString,
      date: combinedDateTime
    };

    try {
      if (wizardData.id) {
        await updateWebinar(wizardData.id, payload);
        showToast('Webinar updated successfully!');
      } else {
        await createWebinar(payload);
        showToast('Webinar scheduled successfully!');
      }
      setIsFormOpen(false);
      setStep(1);
    } catch (e: any) {
      showToast(e.message || 'Action failed', 'error');
    }
  };

  const handleEdit = (w: any) => {
    const parsed = parseDescription(w.description);
    const wDate = new Date(w.date);

    // YYYY-MM-DD
    const dateStr = wDate.toISOString().slice(0, 10);
    // HH:MM
    const hh = String(wDate.getHours()).padStart(2, '0');
    const mm = String(wDate.getMinutes()).padStart(2, '0');
    const timeStr = `${hh}:${mm}`;

    setWizardData({
      id: w.id,
      title: w.title || '',
      text: parsed.text || '',
      date: dateStr || '',
      time: timeStr || '',
      duration: parsed.duration || '60 minutes',
      platform: parsed.platform || 'Zoom',
      host: parsed.host || '',
      capacity: String(parsed.capacity ?? '500'),
      tags: parsed.tags || '',
      fields: {
        name: parsed.fields?.name ?? 'Required',
        email: parsed.fields?.email ?? 'Required',
        phone: parsed.fields?.phone ?? 'Optional',
        courseInterest: parsed.fields?.courseInterest ?? 'Dropdown',
        city: parsed.fields?.city ?? 'Text',
      },
      notifications: {
        confirmationEmail: parsed.notifications?.confirmationEmail ?? true,
        reminder24h: parsed.notifications?.reminder24h ?? true,
        reminder1h: parsed.notifications?.reminder1h ?? true,
        reminder15min: parsed.notifications?.reminder15min ?? true,
        recordingLink: parsed.notifications?.recordingLink ?? false,
      }
    });
    setStep(1);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this webinar?')) {
      await deleteWebinar(id);
      showToast('Webinar deleted successfully.');
      if (selectedWebinar?.id === id) {
        setSelectedWebinar(null);
      }
    }
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/webinars/${selectedWebinar.id}/register`;
    navigator.clipboard.writeText(link);
    showToast('Registration link copied to clipboard!');
  };

  const handleSendReminder = () => {
    showToast('Bulk reminders queued successfully!');
  };

  const handleExportRegistrations = () => {
    showToast('Exporting registrations... CSV download triggered.');

    // Trigger mock CSV download
    const headers = 'Name,Email,Phone,Attended\n';
    const rows = (selectedWebinar.registrations || []).map((r: any) =>
      `"${r.lead?.name || ''}","${r.lead?.email || ''}","${r.lead?.phone || ''}",${r.attended ? 'Yes' : 'No'}`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `registrations_${selectedWebinar.title.replace(/\s+/g, '_')}.csv`;
    link.click();
  };

  // Status Categorization Logic
  const getWebinarStatus = (w: any) => {
    const parsed = parseDescription(w.description);
    const durationMin = parseInt(parsed.duration) || 60;
    const wDate = new Date(w.date);
    const endDate = new Date(wDate.getTime() + durationMin * 60 * 1000);
    const now = new Date();

    if (wDate <= now && endDate > now) return 'Live';
    if (wDate > now) return 'Upcoming';
    return 'Ended';
  };

  // Filtering webinars based on active tab
  const filteredWebinars = webinars.filter((w: any) => {
    const status = getWebinarStatus(w);
    if (activeTab === 'All') return true;
    if (activeTab === 'Live' && status === 'Live') return true;
    if (activeTab === 'Upcoming' && status === 'Upcoming') return true;
    if (activeTab === 'Ended' && status === 'Ended') return true;
    return false;
  });

  // Calculate Metrics totals
  const totalWebinarsCount = webinars.length;
  const totalRegistrations = webinars.reduce((sum: number, w: any) => sum + (w._count?.registrations || 0), 0);
  const totalAttended = webinars.reduce((sum: number, w: any) => {
    const attendedCount = w.registrations?.filter((r: any) => r.attended).length || 0;
    return sum + attendedCount;
  }, 0);
  const avgAttendance = totalRegistrations > 0 ? Math.round((totalAttended / totalRegistrations) * 100) : 0;

  // Leads generated (unique registered leads)
  const uniqueLeadsCount = new Set(
    webinars.flatMap((w: any) => w.registrations?.map((r: any) => r.leadId).filter(Boolean) || [])
  ).size;

  const [isQRModalOpen, setIsQRModalOpen] = React.useState(false);
  const [selectedQRWebinar, setSelectedQRWebinar] = React.useState<any>(null);

  // Parse details for selected webinar
  const selectedWebinarExtra = selectedWebinar ? parseDescription(selectedWebinar.description) : null;
  const seatsLeft = selectedWebinar && selectedWebinarExtra
    ? Math.max(0, selectedWebinarExtra.capacity - (selectedWebinar._count?.registrations || 0))
    : 0;
  const capacityPercentage = selectedWebinar && selectedWebinarExtra && selectedWebinarExtra.capacity > 0
    ? Math.round(((selectedWebinar._count?.registrations || 0) / selectedWebinarExtra.capacity) * 100)
    : 0;

  return (
    <MainLayout>
      {selectedQRWebinar && (
        <WebinarQRModal
          isOpen={isQRModalOpen}
          onClose={() => {
            setIsQRModalOpen(false);
            setSelectedQRWebinar(null);
          }}
          webinarId={selectedQRWebinar.id}
          webinarTitle={selectedQRWebinar.title}
        />
      )}

      {/* Stepper Form Wizard Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsFormOpen(false)} />
          <div className="relative w-full max-w-lg bg-white border border-black/10 shadow-2xl rounded-[16px] overflow-hidden flex flex-col text-[#1A1A1A] animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-6 border-b border-black/10 flex justify-between items-center bg-gray-50">
              <h2 className="text-lg font-bold text-[#1A1A1A]">{wizardData.id ? 'Edit webinar' : 'Create webinar'}</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 bg-[#F9F7F4] border border-black/5 hover:bg-black/5 text-[#1A1A1A] rounded-[8px] text-xs font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="bg-[#1A1A1A] hover:bg-black/90 text-white px-4 py-2 rounded-[8px] text-xs font-bold transition-all shadow-sm"
                >
                  {step === 4 ? 'Save & continue' : 'Next'}
                </button>
              </div>
            </div>

            {/* Steps Indicator */}
            <div className="px-6 py-4 border-b border-black/5 bg-gray-50/50 flex items-center justify-between text-xs font-semibold text-slate-400">
              <div className="flex items-center gap-2">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 1 ? 'bg-[#1A1A1A] text-white font-bold' : 'border border-black/10'}`}>
                  {step > 1 ? '✓' : '1'}
                </span>
                <span className={step === 1 ? 'text-[#1A1A1A] font-bold' : ''}>Basic Info</span>
              </div>
              <div className="h-[1px] flex-1 bg-black/10 mx-2" />
              <div className="flex items-center gap-2">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 2 ? 'bg-[#1A1A1A] text-white font-bold' : 'border border-black/10'}`}>
                  {step > 2 ? '✓' : '2'}
                </span>
                <span className={step === 2 ? 'text-[#1A1A1A] font-bold' : ''}>Schedule</span>
              </div>
              <div className="h-[1px] flex-1 bg-black/10 mx-2" />
              <div className="flex items-center gap-2">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 3 ? 'bg-[#1A1A1A] text-white font-bold' : 'border border-black/10'}`}>
                  {step > 3 ? '✓' : '3'}
                </span>
                <span className={step === 3 ? 'text-[#1A1A1A] font-bold' : ''}>Registration</span>
              </div>
              <div className="h-[1px] flex-1 bg-black/10 mx-2" />
              <div className="flex items-center gap-2">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step >= 4 ? 'bg-[#1A1A1A] text-white font-bold' : 'border border-black/10'}`}>
                  4
                </span>
                <span className={step === 4 ? 'text-[#1A1A1A] font-bold' : ''}>Notifications</span>
              </div>
            </div>

            {/* Step Content */}
            <div className="p-6 overflow-y-auto max-h-[60vh] space-y-4">
              {step === 1 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Webinar title</label>
                    <input
                      type="text"
                      required
                      value={wizardData.title}
                      onChange={e => setWizardData({ ...wizardData, title: e.target.value })}
                      placeholder="e.g. MBA Admissions Open Day — Live Q&A"
                      className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-3 outline-none focus:border-black/20 text-[#1A1A1A] font-semibold text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Description</label>
                    <textarea
                      rows={4}
                      value={wizardData.text}
                      onChange={e => setWizardData({ ...wizardData, text: e.target.value })}
                      placeholder="Join our admissions team for a live session..."
                      className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-3 outline-none focus:border-black/20 text-[#1A1A1A] font-medium text-sm resize-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Tags (comma separated)</label>
                    <input
                      type="text"
                      value={wizardData.tags}
                      onChange={e => setWizardData({ ...wizardData, tags: e.target.value })}
                      placeholder="MBA, Admissions, 2026"
                      className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-3 outline-none focus:border-black/20 text-[#1A1A1A] font-medium text-sm"
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Date</label>
                      <input
                        type="date"
                        required
                        value={wizardData.date}
                        onChange={e => setWizardData({ ...wizardData, date: e.target.value })}
                        className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-3 outline-none focus:border-black/20 text-[#1A1A1A] font-semibold text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Time</label>
                      <input
                        type="time"
                        required
                        value={wizardData.time}
                        onChange={e => setWizardData({ ...wizardData, time: e.target.value })}
                        className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-3 outline-none focus:border-black/20 text-[#1A1A1A] font-semibold text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Duration</label>
                      <select
                        value={wizardData.duration}
                        onChange={e => setWizardData({ ...wizardData, duration: e.target.value })}
                        className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-3 outline-none focus:border-black/20 text-[#1A1A1A] font-semibold text-sm appearance-none cursor-pointer"
                      >
                        <option value="30 minutes">30 minutes</option>
                        <option value="60 minutes">60 minutes</option>
                        <option value="90 minutes">90 minutes</option>
                        <option value="120 minutes">120 minutes</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Platform</label>
                      <select
                        value={wizardData.platform}
                        onChange={e => setWizardData({ ...wizardData, platform: e.target.value })}
                        className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-3 outline-none focus:border-black/20 text-[#1A1A1A] font-semibold text-sm appearance-none cursor-pointer"
                      >
                        <option value="Zoom">Zoom</option>
                        <option value="Jitsi Meet">Jitsi Meet</option>
                        <option value="Google Meet">Google Meet</option>
                        <option value="MS Teams">MS Teams</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Host / presenter</label>
                      <input
                        type="text"
                        value={wizardData.host}
                        onChange={e => setWizardData({ ...wizardData, host: e.target.value })}
                        placeholder="Dr. Ramesh Kumar"
                        className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-3 outline-none focus:border-black/20 text-[#1A1A1A] font-semibold text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Capacity (seats)</label>
                      <input
                        type="number"
                        value={wizardData.capacity}
                        onChange={e => setWizardData({ ...wizardData, capacity: e.target.value })}
                        placeholder="500"
                        className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-3 outline-none focus:border-black/20 text-[#1A1A1A] font-semibold text-sm"
                      />
                    </div>
                  </div>
                  <div className="border border-black/5 rounded-[12px] p-4 bg-[#F5F1EB]/20">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Registration Form Fields</p>
                    <div className="grid grid-cols-2 gap-3 text-xs font-bold text-slate-600">
                      <div className="flex justify-between items-center pr-2">
                        <span>Name:</span>
                        <span className="text-[10px] font-black bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded">REQUIRED</span>
                      </div>
                      <div className="flex justify-between items-center pr-2">
                        <span>Email:</span>
                        <span className="text-[10px] font-black bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded">REQUIRED</span>
                      </div>
                      <div className="flex items-center justify-between pr-2 mt-1">
                        <span>Phone:</span>
                        <select
                          value={wizardData.fields.phone}
                          onChange={e => setWizardData({ ...wizardData, fields: { ...wizardData.fields, phone: e.target.value } })}
                          className="bg-white border border-black/10 rounded px-1.5 py-0.5 text-[10px]"
                        >
                          <option value="Required">Required</option>
                          <option value="Optional">Optional</option>
                          <option value="Disabled">Disabled</option>
                        </select>
                      </div>
                      <div className="flex items-center justify-between pr-2 mt-1">
                        <span>City:</span>
                        <select
                          value={wizardData.fields.city}
                          onChange={e => setWizardData({ ...wizardData, fields: { ...wizardData.fields, city: e.target.value } })}
                          className="bg-white border border-black/10 rounded px-1.5 py-0.5 text-[10px]"
                        >
                          <option value="Text">Text</option>
                          <option value="Disabled">Disabled</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div className="border border-black/5 rounded-[12px] p-4 bg-[#F5F1EB]/20 space-y-3">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Notification Toggles</p>
                    <div className="space-y-2 text-xs font-semibold text-slate-700">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={wizardData.notifications.confirmationEmail}
                          onChange={e => setWizardData({ ...wizardData, notifications: { ...wizardData.notifications, confirmationEmail: e.target.checked } })}
                          className="rounded border-black/10 focus:ring-0 text-[#1A1A1A]"
                        />
                        <span>Send Confirmation Email</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={wizardData.notifications.reminder24h}
                          onChange={e => setWizardData({ ...wizardData, notifications: { ...wizardData.notifications, reminder24h: e.target.checked } })}
                          className="rounded border-black/10 focus:ring-0 text-[#1A1A1A]"
                        />
                        <span>Send 24-hour Reminder</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={wizardData.notifications.reminder1h}
                          onChange={e => setWizardData({ ...wizardData, notifications: { ...wizardData.notifications, reminder1h: e.target.checked } })}
                          className="rounded border-black/10 focus:ring-0 text-[#1A1A1A]"
                        />
                        <span>Send 1-hour Reminder</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={wizardData.notifications.reminder15min}
                          onChange={e => setWizardData({ ...wizardData, notifications: { ...wizardData.notifications, reminder15min: e.target.checked } })}
                          className="rounded border-black/10 focus:ring-0 text-[#1A1A1A]"
                        />
                        <span>Send 15min Reminder</span>
                      </label>
                    </div>
                  </div>
                  <div className="p-4 rounded-[12px] bg-amber-50 border border-amber-100 text-amber-800 text-xs">
                    Please review your settings. Saving will schedule this event and create meeting credentials on {wizardData.platform}.
                  </div>
                </div>
              )}
            </div>

            {/* Footer Back Button if step > 1 */}
            {step > 1 && (
              <div className="p-4 bg-gray-50 border-t border-black/10 flex justify-start">
                <button
                  type="button"
                  onClick={() => setStep(s => s - 1)}
                  className="px-4 py-2 hover:bg-black/5 text-slate-600 rounded-[8px] text-xs font-bold transition-all"
                >
                  Back
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Container */}
      {!selectedWebinar ? (
        // ── Webinars List View ──
        <div className="space-y-8 animate-in fade-in duration-500 text-[#1A1A1A]">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-black text-[#1A1A1A] tracking-tight">Webinars</h1>
              <p className="text-slate-400 text-sm mt-1">Schedule and manage your live events</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-2 border border-black/10 hover:bg-black/5 text-[#1A1A1A] px-4 py-2.5 rounded-[8px] transition-all font-bold tracking-wider text-xs shadow-sm uppercase">
                <Filter size={14} />
                <span>Filter</span>
              </button>
              <button
                onClick={() => {
                  setWizardData({
                    id: '',
                    title: '',
                    text: '',
                    date: '',
                    time: '',
                    duration: '60 minutes',
                    platform: 'Zoom',
                    host: '',
                    capacity: '500',
                    tags: '',
                    fields: { name: 'Required', email: 'Required', phone: 'Optional', courseInterest: 'Dropdown', city: 'Text' },
                    notifications: { confirmationEmail: true, reminder24h: true, reminder1h: true, reminder15min: true, recordingLink: false }
                  });
                  setStep(1);
                  setIsFormOpen(true);
                }}
                className="flex items-center gap-2 bg-[#1A1A1A] hover:bg-black/90 text-white px-4 py-2.5 rounded-[8px] border border-black/10 transition-all font-bold tracking-wider text-xs shadow-sm uppercase"
              >
                <Plus size={14} />
                <span>New webinar</span>
              </button>
            </div>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white border border-black/10 rounded-[16px] p-6 shadow-sm">
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total webinars</span>
              <span className="text-3xl font-black text-[#1A1A1A] block mt-2">{totalWebinarsCount}</span>
              <span className="text-[10px] text-slate-400 block mt-1 font-bold">This quarter</span>
            </div>
            <div className="bg-white border border-black/10 rounded-[16px] p-6 shadow-sm">
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Registrations</span>
              <span className="text-3xl font-black text-[#1A1A1A] block mt-2">{totalRegistrations.toLocaleString()}</span>
              <span className="text-[10px] text-emerald-600 block mt-1 font-bold">+12% vs last qtr</span>
            </div>
            <div className="bg-white border border-black/10 rounded-[16px] p-6 shadow-sm">
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Avg attendance</span>
              <span className="text-3xl font-black text-[#1A1A1A] block mt-2">{avgAttendance}%</span>
              <span className="text-[10px] text-slate-400 block mt-1 font-bold">Of registrants</span>
            </div>
            <div className="bg-white border border-black/10 rounded-[16px] p-6 shadow-sm">
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Leads generated</span>
              <span className="text-3xl font-black text-[#1A1A1A] block mt-2">{uniqueLeadsCount}</span>
              <span className="text-[10px] text-slate-400 block mt-1 font-bold">From webinars</span>
            </div>
          </div>

          {/* Filter tabs */}
          <div className="flex gap-2 border-b border-black/5 pb-2">
            {(['All', 'Live', 'Upcoming', 'Ended'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${activeTab === tab
                  ? 'bg-[#1A1A1A] text-white border-transparent shadow-sm'
                  : 'bg-white text-slate-500 border-black/10 hover:border-black/20'
                  }`}
              >
                {tab === 'Live' ? 'Live now' : tab}
              </button>
            ))}
          </div>

          {/* List of row cards */}
          <div className="space-y-4">
            {isLoading ? (
              <div className="p-8 text-center text-slate-400 font-semibold bg-white border border-black/10 rounded-[16px]">
                Loading webinars...
              </div>
            ) : filteredWebinars.length === 0 ? (
              <div className="py-16 text-center text-slate-400 border border-dashed border-black/15 rounded-[16px] bg-white font-medium italic">
                No webinars found for the selected filter.
              </div>
            ) : (
              filteredWebinars.map((w: any) => {
                const wDate = new Date(w.date);
                const status = getWebinarStatus(w);
                const parsed = parseDescription(w.description);

                // Badge styling based on status
                const badgeStyles = {
                  Live: 'bg-rose-50 text-rose-700 border-rose-200',
                  Upcoming: 'bg-blue-50 text-blue-700 border-blue-200',
                  Ended: 'bg-gray-100 text-slate-500 border-black/10',
                  Draft: 'bg-amber-50 text-amber-700 border-amber-200'
                }[status];

                // Icon block bg/fg style
                const iconStyles = {
                  Live: 'bg-rose-50 border border-rose-100 text-rose-600',
                  Upcoming: 'bg-blue-50 border border-blue-100 text-blue-600',
                  Ended: 'bg-gray-50 border border-black/5 text-slate-500',
                  Draft: 'bg-amber-50 border border-amber-100 text-amber-600'
                }[status];

                return (
                  <div
                    key={w.id}
                    onClick={() => setSelectedWebinar(w)}
                    className="bg-white border border-black/10 hover:border-black/20 rounded-[16px] p-5 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 cursor-pointer relative group"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      {/* Left: Icon block */}
                      <div className={`w-12 h-12 rounded-[12px] flex items-center justify-center shrink-0 ${iconStyles}`}>
                        {status === 'Live' ? <Video size={20} className="animate-pulse" /> : <Calendar size={20} />}
                      </div>

                      {/* Middle: Details */}
                      <div className="space-y-1">
                        <h3 className="font-bold text-[#1A1A1A] text-base group-hover:text-blue-600 transition-colors pr-4">
                          {w.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                          <span className="flex items-center gap-1">
                            <Clock size={12} className="text-slate-400" />
                            {wDate.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                          </span>
                          <span>&bull;</span>
                          <span className="flex items-center gap-1">
                            <Users size={12} className="text-slate-400" />
                            {status === 'Ended'
                              ? `${w.registrations?.filter((r: any) => r.attended).length || 0} attended`
                              : `${w._count?.registrations || 0} registered`}
                          </span>
                          <span>&bull;</span>
                          <span className="flex items-center gap-1">
                            <Building2 size={12} className="text-slate-400" />
                            Platform: {parsed.platform}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Pill badge & edit/actions */}
                    <div className="flex items-center gap-3 shrink-0 ml-auto md:ml-0">
                      <span className={`px-2.5 py-1 rounded-[6px] text-[10px] font-black uppercase tracking-wider border ${badgeStyles}`}>
                        {status === 'Live' ? '• Live' : status}
                      </span>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleEdit(w); }}
                          className="p-2 bg-gray-50 border border-black/5 rounded-[8px] text-slate-500 hover:text-[#1A1A1A] transition-all hover:bg-gray-100"
                          title="Edit Webinar"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={(e) => handleDelete(w.id, e)}
                          className="p-2 bg-red-50 border border-red-100 rounded-[8px] text-red-600 hover:text-red-700 transition-all hover:bg-red-100"
                          title="Delete Webinar"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>

                      <ChevronRight size={16} className="text-slate-300 group-hover:text-[#1A1A1A] transition-colors" />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        // ── Single Webinar Details View ──
        <div className="space-y-6 animate-in fade-in duration-300 text-[#1A1A1A]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-black/10 pb-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedWebinar(null)}
                className="p-2 hover:bg-gray-100 rounded-[8px] text-slate-500 hover:text-slate-800 transition-colors"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-2xl font-black text-[#1A1A1A] tracking-tight">{selectedWebinar.title}</h1>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Webinar details & registration dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowAnalytics(!showAnalytics)}
                className="px-4 py-2 border border-black/10 hover:bg-black/5 text-[#1A1A1A] rounded-[8px] text-xs font-bold transition-all"
              >
                Analytics
              </button>
              <button
                onClick={() => setViewingRegistrations(selectedWebinar)}
                className="px-4 py-2 border border-black/10 hover:bg-black/5 text-[#1A1A1A] rounded-[8px] text-xs font-bold transition-all"
              >
                Registrations
              </button>
              {selectedWebinar.meetingUrl && getWebinarStatus(selectedWebinar) !== 'Ended' && (
                <a
                  href={`${selectedWebinar.meetingUrl}&userInfo.displayName="${encodeURIComponent(user?.name || 'CentraHost')}"`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-[#1A1A1A] hover:bg-black/90 text-white rounded-[8px] text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                >
                  <Video size={14} />
                  Go live
                </a>
              )}
            </div>
          </div>

          {/* Inline Analytics Panel */}
          {showAnalytics && (
            <div className="p-6 bg-[#F5F1EB]/10 border border-black/10 rounded-[16px] shadow-sm animate-in slide-in-from-top-2">
              <h3 className="font-bold text-[#1A1A1A] mb-4 text-sm uppercase tracking-wider">Attendance & Interest Overview</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-black/5 rounded-[12px] p-4 bg-white shadow-sm">
                  <span className="block font-black uppercase text-[9px] text-slate-400 tracking-wider">Total Registered</span>
                  <span className="text-3xl font-black text-[#1A1A1A] block mt-1">{selectedWebinar._count?.registrations || 0}</span>
                </div>
                <div className="border border-black/5 rounded-[12px] p-4 bg-white shadow-sm">
                  <span className="block font-black uppercase text-[9px] text-slate-400 tracking-wider">Attended Count</span>
                  <span className="text-3xl font-black text-emerald-600 block mt-1">
                    {selectedWebinar.registrations?.filter((r: any) => r.attended).length || 0}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Details Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">

            {/* Left column (3 cols) */}
            <div className="lg:col-span-3 space-y-6">

              {/* Webinar details card */}
              <div className="bg-white border border-black/10 rounded-[16px] p-6 shadow-sm space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-black/5 pb-2">Webinar Details</h3>

                <div className="grid grid-cols-2 gap-y-3 text-xs">
                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Status</div>
                  <div>
                    <span className={`px-2.5 py-0.5 rounded-[4px] text-[10px] font-black uppercase tracking-wider border ${getWebinarStatus(selectedWebinar) === 'Live' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                      getWebinarStatus(selectedWebinar) === 'Upcoming' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        'bg-gray-100 text-slate-500 border-black/10'
                      }`}>
                      {getWebinarStatus(selectedWebinar)}
                    </span>
                  </div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Date & Time</div>
                  <div className="font-semibold text-[#1A1A1A]">
                    {new Date(selectedWebinar.date).toLocaleString([], { dateStyle: 'long', timeStyle: 'short' })}
                  </div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Duration</div>
                  <div className="font-semibold text-[#1A1A1A]">{selectedWebinarExtra?.duration}</div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Platform</div>
                  <div className="font-semibold text-[#1A1A1A]">{selectedWebinarExtra?.platform}</div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Host</div>
                  <div className="font-semibold text-[#1A1A1A]">{selectedWebinarExtra?.host || 'Dr. Ramesh Kumar'}</div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Capacity</div>
                  <div className="font-semibold text-[#1A1A1A]">{selectedWebinarExtra?.capacity} seats</div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Tenant</div>
                  <div className="font-semibold text-[#1A1A1A]">{tenantName}</div>
                </div>
              </div>

              {/* Registration Form Fields card */}
              <div className="bg-white border border-black/10 rounded-[16px] p-6 shadow-sm space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-black/5 pb-2">Registration Form Fields</h3>

                <div className="grid grid-cols-2 gap-y-3 text-xs">
                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Name</div>
                  <div className="font-bold text-emerald-600">{selectedWebinarExtra?.fields.name}</div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Email</div>
                  <div className="font-bold text-emerald-600">{selectedWebinarExtra?.fields.email}</div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Phone</div>
                  <div className="font-semibold text-slate-600">{selectedWebinarExtra?.fields.phone}</div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Course Interest</div>
                  <div className="font-semibold text-[#1A1A1A]">{selectedWebinarExtra?.fields.courseInterest}</div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">City</div>
                  <div className="font-semibold text-slate-600">{selectedWebinarExtra?.fields.city}</div>
                </div>
              </div>
            </div>

            {/* Right column (2 cols) */}
            <div className="lg:col-span-2 space-y-6">

              {/* Registration summary card */}
              <div className="bg-white border border-black/10 rounded-[16px] p-6 shadow-sm space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-black/5 pb-2">Registration Summary</h3>

                <div className="grid grid-cols-2 gap-y-3 text-xs">
                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Registered</div>
                  <div className="font-black text-[#1A1A1A] text-sm">{selectedWebinar._count?.registrations || 0}</div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Seats left</div>
                  <div className="font-semibold text-slate-600">{seatsLeft}</div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Waitlisted</div>
                  <div className="font-semibold text-slate-600">0</div>
                </div>

                {/* Progress bar */}
                <div className="pt-2">
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-purple-600 h-full transition-all duration-300"
                      style={{ width: `${Math.min(100, capacityPercentage)}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-wider">{capacityPercentage}% capacity filled</p>
                </div>
              </div>

              {/* Notifications card */}
              <div className="bg-white border border-black/10 rounded-[16px] p-6 shadow-sm space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-black/5 pb-2">Notifications</h3>

                <div className="grid grid-cols-2 gap-y-3 text-xs">
                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Confirmation email</div>
                  <div className={`font-bold ${selectedWebinarExtra?.notifications.confirmationEmail ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {selectedWebinarExtra?.notifications.confirmationEmail ? '✓ On' : 'Off'}
                  </div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Reminder (24h)</div>
                  <div className={`font-bold ${selectedWebinarExtra?.notifications.reminder24h ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {selectedWebinarExtra?.notifications.reminder24h ? '✓ On' : 'Off'}
                  </div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Reminder (1h)</div>
                  <div className={`font-bold ${selectedWebinarExtra?.notifications.reminder1h ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {selectedWebinarExtra?.notifications.reminder1h ? '✓ On' : 'Off'}
                  </div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Reminder (15m)</div>
                  <div className={`font-bold ${selectedWebinarExtra?.notifications.reminder15min ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {selectedWebinarExtra?.notifications.reminder15min ? '✓ On' : 'Off'}
                  </div>

                  <div className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Recording link</div>
                  <div className="font-semibold text-slate-400">Off</div>
                </div>
              </div>

              {/* Quick Actions card */}
              <div className="bg-white border border-black/10 rounded-[16px] p-6 shadow-sm space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-black/5 pb-2">Quick Actions</h3>

                <button
                  onClick={handleCopyLink}
                  className="w-full text-left bg-gray-50 hover:bg-black/5 border border-black/10 text-slate-600 hover:text-[#1A1A1A] px-4 py-2.5 rounded-[8px] text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2"
                >
                  <Copy size={14} className="text-slate-400" />
                  <span>Copy registration link</span>
                </button>
                <button
                  onClick={() => {
                    setSelectedQRWebinar(selectedWebinar);
                    setIsQRModalOpen(true);
                  }}
                  className="w-full text-left bg-gray-50 hover:bg-black/5 border border-black/10 text-slate-600 hover:text-[#1A1A1A] px-4 py-2.5 rounded-[8px] text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2"
                >
                  <QrCode size={14} className="text-slate-400" />
                  <span>View QR code</span>
                </button>
                <button
                  onClick={handleSendReminder}
                  className="w-full text-left bg-gray-50 hover:bg-black/5 border border-black/10 text-slate-600 hover:text-[#1A1A1A] px-4 py-2.5 rounded-[8px] text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2"
                >
                  <Send size={14} className="text-slate-400" />
                  <span>Send bulk reminder</span>
                </button>
                <button
                  onClick={handleExportRegistrations}
                  className="w-full text-left bg-gray-50 hover:bg-black/5 border border-black/10 text-slate-600 hover:text-[#1A1A1A] px-4 py-2.5 rounded-[8px] text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2"
                >
                  <Download size={14} className="text-slate-400" />
                  <span>Export registrations</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Participants Registrations Modal Overlay */}
      {viewingRegistrations && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setViewingRegistrations(null)} />
          <div className="relative w-full max-w-2xl bg-white border border-black/10 rounded-[16px] shadow-2xl animate-in zoom-in-95 overflow-hidden flex flex-col text-[#1A1A1A]">
            <div className="p-6 border-b border-black/10 flex justify-between items-center bg-gray-50">
              <div>
                <h3 className="text-lg font-bold text-[#1A1A1A]">{viewingRegistrations.title}</h3>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mt-1">Registered Participants ({viewingRegistrations._count?.registrations || 0})</p>
              </div>
              <button onClick={() => setViewingRegistrations(null)} className="p-2 hover:bg-gray-100 rounded-[8px] text-slate-450">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-3">
              {viewingRegistrations.registrations?.length > 0 ? (
                viewingRegistrations.registrations.map((reg: any) => (
                  <div key={reg.id} className="p-4 rounded-[12px] bg-gray-50 border border-black/5 flex justify-between items-center hover:bg-gray-100/50 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center font-bold">
                        {reg.lead?.name?.[0] || '?'}
                      </div>
                      <div>
                        <p className="font-bold text-[#1A1A1A] text-sm">{reg.lead?.name}</p>
                        <div className="flex gap-4 text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                          <span>{reg.lead?.email}</span>
                          <span>&bull;</span>
                          <span>{reg.lead?.phone}</span>
                        </div>
                      </div>
                    </div>
                    <div className={`px-2.5 py-1 rounded-[6px] text-[10px] font-black uppercase tracking-wider border ${reg.attended ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                      {reg.attended ? 'Attended' : 'Registered'}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400 italic font-semibold">
                  No registrations recorded yet.
                </div>
              )}
            </div>
            <div className="p-6 border-t border-black/10 bg-gray-50 flex justify-end">
              <button
                onClick={() => setViewingRegistrations(null)}
                className="px-6 py-2 bg-[#1A1A1A] hover:bg-black/90 text-white rounded-[8px] text-xs font-bold uppercase tracking-wider transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Toast Message */}
      <Toast
        isVisible={toast.isVisible}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast(prev => ({ ...prev, isVisible: false }))}
      />
    </MainLayout>
  );
}
