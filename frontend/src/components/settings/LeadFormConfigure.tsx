'use client';

import React from 'react';
import { Save, Plus, Trash2, Loader2, ShieldCheck, AlertCircle, HelpCircle } from 'lucide-react';
import { tenantService } from '@/services/tenant.service';

const inputCls =
  'w-full bg-[#F9F7F4] border border-black/8 rounded-[8px] px-3 py-2 text-[13px] text-[#1A1A1A] outline-none focus:border-black/20 transition-all font-semibold placeholder:text-[#BBB]';
const selectCls =
  'w-full bg-[#F9F7F4] border border-black/8 rounded-[8px] px-3 py-2 text-[13px] text-[#1A1A1A] outline-none focus:border-black/20 transition-all font-semibold cursor-pointer';
const labelCls = 'block text-[9px] font-bold text-[#888] uppercase tracking-wider mb-1';

export function LeadFormConfigure() {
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
      console.error('Failed to load form fields configuration:', error);
      setMessage({ type: 'error', text: 'Failed to load custom form fields.' });
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchConfig();
  }, []);

  const addField = () => {
    setConfig(prev => ({
      ...prev,
      customFields: [...prev.customFields, { name: '', label: '', type: 'text', required: false, options: '' }]
    }));
  };

  const removeField = (index: number) => {
    setConfig(prev => ({
      ...prev,
      customFields: prev.customFields.filter((_, i) => i !== index)
    }));
  };

  const updateField = (index: number, updates: any) => {
    setConfig(prev => {
      const updatedFields = [...prev.customFields];
      updatedFields[index] = { ...updatedFields[index], ...updates };
      return { ...prev, customFields: updatedFields };
    });
  };

  const handleSave = async () => {
    // Basic validations
    const invalidFields = config.customFields.some(f => !f.label.trim() || !f.name.trim());
    if (invalidFields) {
      setMessage({ type: 'error', text: 'All fields must have a label and key.' });
      return;
    }

    setIsSaving(true);
    setMessage({ type: '', text: '' });

    try {
      // Map customFields to clean payload, formatting select options if any exist
      const processedFields = config.customFields.map(f => {
        const field: any = {
          name: f.name.toLowerCase().replace(/[^a-z0-9_]/g, '_'),
          label: f.label.trim(),
          type: f.type,
          required: !!f.required
        };
        if (f.type === 'select') {
          // If select options are provided as string, parse to array of strings
          if (typeof f.options === 'string') {
            field.options = f.options.split(',').map((opt: string) => opt.trim()).filter(Boolean);
          } else if (Array.isArray(f.options)) {
            field.options = f.options;
          } else {
            field.options = [];
          }
        }
        return field;
      });

      await tenantService.updateConfig({
        ...config,
        customFields: processedFields
      });

      setMessage({ type: 'success', text: 'Lead form fields configuration saved successfully.' });
      fetchConfig(); // Reload to sync state
    } catch (error: any) {
      console.error('Failed to save lead form fields:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to save form fields configuration.'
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
            Loading Form Structure...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Description Header */}
      <div className="bg-[#F9F7F4]/40 border border-black/6 rounded-[12px] p-4 flex gap-3.5 items-start">
        <HelpCircle size={20} className="text-[#1A1A1A]/70 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wide">Dynamic Form Fields Guide</h4>
          <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
            Custom fields built here are dynamically appended to the global generic template. These custom fields will automatically render in the lead details view, edit panels, and manual creation forms across the CRM portal.
          </p>
        </div>
      </div>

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

      {/* Form Fields Table list */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-[10px] font-bold text-[#BBB] uppercase tracking-wider">Custom Fields List</p>
          <button
            onClick={addField}
            className="flex items-center gap-1.5 bg-[#1A1A1A] hover:bg-[#333] text-[#F5F1EB] px-4 py-2 rounded-[8px] text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs"
          >
            <Plus size={14} /> Add New Field
          </button>
        </div>

        <div className="space-y-3.5">
          {config.customFields.length === 0 ? (
            <div className="text-center py-12 bg-[#F9F7F4]/30 border border-dashed border-black/8 rounded-[12px]">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                No custom fields defined yet
              </p>
              <button
                onClick={addField}
                className="mt-3 text-[10px] font-bold text-black uppercase tracking-wider border-b border-black/30 hover:text-black/60 pb-0.5"
              >
                Create your first field
              </button>
            </div>
          ) : (
            config.customFields.map((field, idx) => (
              <div
                key={idx}
                className="bg-[#F9F7F4]/40 border border-black/6 hover:border-black/10 rounded-[12px] p-4 flex flex-col md:flex-row gap-4 items-end group shadow-xs transition-all"
              >
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 w-full">
                  {/* Field Label */}
                  <div className="space-y-1">
                    <label className={labelCls}>Field Label</label>
                    <input
                      value={field.label}
                      onChange={e => {
                        const nextLabel = e.target.value;
                        const nextName = field.name || nextLabel.toLowerCase().replace(/[^a-z0-9]/g, '_');
                        updateField(idx, { label: nextLabel, name: nextName });
                      }}
                      placeholder="e.g., Parent Phone"
                      className={inputCls}
                    />
                  </div>

                  {/* Slug Key Name */}
                  <div className="space-y-1">
                    <label className={labelCls}>Database Key (Slug)</label>
                    <input
                      value={field.name}
                      onChange={e => updateField(idx, { name: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_') })}
                      placeholder="e.g., parent_phone"
                      className={inputCls}
                    />
                  </div>

                  {/* Type */}
                  <div className="space-y-1">
                    <label className={labelCls}>Input Type</label>
                    <select
                      value={field.type}
                      onChange={e => updateField(idx, { type: e.target.value })}
                      className={selectCls}
                    >
                      <option value="text">Text Field</option>
                      <option value="select">Dropdown Select</option>
                      <option value="email">Email</option>
                      <option value="number">Number</option>
                      <option value="tel">Phone</option>
                    </select>
                  </div>

                  {/* Required Switch */}
                  <div className="flex items-center gap-4 h-10 ml-2">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={!!field.required}
                        onChange={e => updateField(idx, { required: e.target.checked })}
                        className="w-4 h-4 rounded border-black/10 text-[#1A1A1A] focus:ring-0 focus:ring-offset-0 cursor-pointer"
                      />
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Required
                      </span>
                    </label>
                  </div>
                </div>

                {/* Dropdown Options (Conditional) */}
                {field.type === 'select' && (
                  <div className="w-full md:w-auto md:flex-1 space-y-1 md:self-end mt-3 md:mt-0">
                    <label className={labelCls}>Dropdown Options (comma-separated)</label>
                    <input
                      value={Array.isArray(field.options) ? field.options.join(', ') : (field.options || '')}
                      onChange={e => updateField(idx, { options: e.target.value })}
                      placeholder="e.g., Option 1, Option 2, Option 3"
                      className={inputCls}
                    />
                  </div>
                )}

                {/* Delete Button */}
                <button
                  type="button"
                  onClick={() => removeField(idx)}
                  className="p-2 bg-white hover:bg-red-50 border border-black/8 hover:border-red-100 text-slate-400 hover:text-red-500 rounded-[8px] transition-all cursor-pointer inline-flex items-center justify-center shrink-0 self-center md:self-end h-[38px] w-[38px]"
                  title="Remove Custom Field"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Save Button */}
      <div className="pt-4 border-t border-black/5 flex justify-end">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 bg-[#1A1A1A] hover:bg-[#333] disabled:opacity-50 px-6 py-2.5 rounded-[8px] text-[13px] font-bold transition-all text-white cursor-pointer shadow-sm"
        >
          {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          Save Form Settings
        </button>
      </div>
    </div>
  );
}
