'use client';

import React from 'react';
import { Save, Image as ImageIcon, Globe, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { tenantService } from '@/services/tenant.service';

const inputCls =
  'w-full bg-[#F9F7F4] border border-black/8 rounded-[8px] px-4 py-2.5 text-[13px] text-[#1A1A1A] outline-none focus:border-black/20 focus:ring-2 focus:ring-black/5 transition-all placeholder:text-[#BBB]';
const labelCls = 'block text-[11px] font-bold text-[#888] uppercase tracking-wider mb-1.5';

export function BrandConfigure() {
  const [loading, setLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [message, setMessage] = React.useState({ type: '', text: '' });
  const [config, setConfig] = React.useState({
    brandLogo: '',
    additionalDetails: '',
    customFields: [] as any[]
  });

  const fetchConfig = async () => {
    try {
      const data = await tenantService.getConfig();
      const tenantConfig = data.config || {};
      setConfig({
        brandLogo: tenantConfig.brandLogo || '',
        additionalDetails: tenantConfig.additionalDetails || '',
        customFields: tenantConfig.customFields || []
      });
    } catch (error) {
      console.error('Failed to load branding configuration:', error);
      setMessage({ type: 'error', text: 'Failed to load branding configuration.' });
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchConfig();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        alert('Please upload a PNG or JPEG file.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setConfig(prev => ({ ...prev, brandLogo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage({ type: '', text: '' });
    try {
      await tenantService.updateConfig(config);
      setMessage({ type: 'success', text: 'Branding configuration saved successfully.' });
      
      // Optional: Trigger custom event to notify MainLayout branding changes instantly
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('tenant-branding-update'));
      }
    } catch (error: any) {
      console.error('Failed to save branding:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to save branding configuration.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-10">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-[#1A1A1A]" size={24} />
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest animate-pulse">
            Loading Branding Details...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl space-y-6">
      {/* Message */}
      {message.text && (
        <div className={`p-4 rounded-[10px] flex items-center gap-3 text-[13px] font-medium border ${
          message.type === 'success'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
            : 'bg-red-50 text-red-600 border-red-100'
        }`}>
          {message.type === 'success' ? <ShieldCheck size={16} /> : <AlertCircle size={16} />}
          {message.text}
        </div>
      )}

      <div className="space-y-5">
        {/* Brand Logo Upload */}
        <div className="space-y-1.5">
          <label className={labelCls}>Brand Logo (PNG/JPEG)</label>
          <div className="flex items-center gap-4">
            {config.brandLogo ? (
              <div className="w-16 h-16 rounded-[12px] overflow-hidden border border-black/8 bg-[#F9F7F4] flex items-center justify-center shrink-0">
                <img src={config.brandLogo} alt="Logo" className="max-w-full max-h-full object-contain" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-[12px] border border-dashed border-black/10 bg-[#F9F7F4]/30 flex items-center justify-center text-slate-400 shrink-0">
                <ImageIcon size={20} />
              </div>
            )}
            <div className="relative flex-1">
              <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-450" size={15} />
              <input
                type="file"
                accept="image/png, image/jpeg, image/jpg"
                onChange={handleFileChange}
                className="w-full bg-[#F9F7F4] border border-black/8 rounded-[8px] py-2.5 pl-12 pr-6 text-[13px] outline-none focus:border-black/20 focus:ring-2 focus:ring-black/5 transition-all text-[#1A1A1A] file:hidden cursor-pointer"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 uppercase pointer-events-none">
                Click to Upload
              </div>
            </div>
          </div>
        </div>

        {/* Brand Logo URL Input / Clear Logo Button */}
        {config.brandLogo && (
          <div className="flex justify-end">
            <button
              onClick={() => setConfig(prev => ({ ...prev, brandLogo: '' }))}
              className="text-[10px] font-bold text-red-500 hover:text-red-400 uppercase tracking-wider"
            >
              Remove Logo
            </button>
          </div>
        )}

        {/* Additional details */}
        <div>
          <label className={labelCls}>Additional Details</label>
          <div className="relative">
            <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#BBB]" size={14} />
            <input
              type="text"
              value={config.additionalDetails}
              onChange={e => setConfig(prev => ({ ...prev, additionalDetails: e.target.value }))}
              placeholder="e.g., Company Address, Support Notes, or Platform Slogan"
              className={`${inputCls} pl-10`}
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="pt-2 flex justify-end">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 bg-[#1A1A1A] hover:bg-[#333] disabled:opacity-50 px-5 py-2.5 rounded-[8px] text-[13px] font-bold transition-all text-white cursor-pointer shadow-sm"
        >
          {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          Save Branding
        </button>
      </div>
    </div>
  );
}
