'use client';

import React from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Book, Edit3, IndianRupee, Plus, X, Save, Search, MapPin, Layers, Calendar, User, ToggleLeft, ArrowUpRight, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth.store';
import { useCatalogStore } from '@/store/useCatalogStore';

export default function CatalogPage() {
  const { catalogs, loading, fetchCatalogs, createCatalog, updateCatalog } = useCatalogStore();
  const { user } = useAuthStore();
  const sector = user?.sector || 'GENERIC';

  const labels = {
    GENERIC: {
      title: 'Offerings Catalog',
      subtitle: 'Configure product offerings and service fees',
      addBtn: 'Add Offering',
      createTitle: 'Create New Catalog Offering',
      nameLabel: 'Offering Name',
      feeLabel: 'Base Fee (₹)',
      feeHeader: 'Base Fee',
      placeholderName: 'e.g. Premium Consulting Service',
      placeholderDesc: 'Outline service scope and parameters...',
      createBtn: 'Create Offering',
      loading: 'Loading catalog...',
    },
    REAL_ESTATE: {
      title: 'Property Catalog',
      subtitle: 'Configure properties and unit inventory records',
      addBtn: 'Add Property',
      createTitle: 'Create New Project / Property',
      nameLabel: 'Property / Project Name',
      feeLabel: 'Starting Price (₹)',
      feeHeader: 'Starting Price',
      placeholderName: 'e.g. MyInfra Greens Phase II',
      placeholderDesc: 'Outline project specifications, amenities, and floor plans...',
      createBtn: 'Create Project',
      loading: 'Loading properties...',
    },
    HEALTHCARE: {
      title: 'Services Catalog',
      subtitle: 'Configure medical programs and consultation fees',
      addBtn: 'Add Service',
      createTitle: 'Create New Medical Service Offering',
      nameLabel: 'Service Name',
      feeLabel: 'Service Fee (₹)',
      feeHeader: 'Service Fee',
      placeholderName: 'e.g. Executive Health Checkup Package',
      placeholderDesc: 'Outline diagnostic tests, eligibility, and schedules...',
      createBtn: 'Create Service',
      loading: 'Loading services...',
    },
  };

  const currentLabels = (labels as any)[sector] || labels.GENERIC;

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [formData, setFormData] = React.useState({
    name: '',
    description: '',
    baseFee: 0,
    category: 'Apartment',
    status: 'ACTIVE',
    availableUnits: 0,
    totalUnits: 0,
    location: '',
    createdBy: user?.name || 'Administrator',
  });

  React.useEffect(() => {
    fetchCatalogs();
  }, []);

  const handleCreate = async () => {
    if (!formData.name) return;
    try {
      await createCatalog(formData);
      setEditingId(null);
      setFormData({
        name: '',
        description: '',
        baseFee: 0,
        category: sector === 'REAL_ESTATE' ? 'Apartment' : 'Standard',
        status: 'ACTIVE',
        availableUnits: 0,
        totalUnits: 0,
        location: '',
        createdBy: user?.name || 'Administrator',
      });
      fetchCatalogs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdate = async (id: string) => {
    try {
      await updateCatalog(id, formData);
      setEditingId(null);
      fetchCatalogs();
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (p: any) => {
    setEditingId(p.id);
    setFormData({
      name: p.name,
      description: p.description || '',
      baseFee: p.baseFee || 0,
      category: p.category || 'Apartment',
      status: p.status || 'ACTIVE',
      availableUnits: p.availableUnits || 0,
      totalUnits: p.totalUnits || 0,
      location: p.location || '',
      createdBy: p.createdBy || user?.name || 'Administrator',
    });
  };

  const filteredCatalogs = catalogs.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (c.location && c.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (c.category && c.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1"><CheckCircle2 size={10} /> Active</span>;
      case 'SOLD_OUT':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-100 flex items-center gap-1"><X size={10} /> Sold Out</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-50 text-slate-600 border border-slate-200 flex items-center gap-1"><ToggleLeft size={10} /> Inactive</span>;
    }
  };

  const getCatalogGradient = (id: string) => {
    const gradients = [
      'from-blue-500/10 to-indigo-500/10',
      'from-emerald-500/10 to-teal-500/10',
      'from-purple-500/10 to-pink-500/10',
      'from-amber-500/10 to-orange-500/10'
    ];
    let sum = 0;
    for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i);
    return gradients[sum % gradients.length];
  };

  return (
    <MainLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 text-[#1A1A1A]">
        <div>
          <h1 className="text-3xl font-black text-[#1A1A1A] tracking-tight">{currentLabels.title}</h1>
          <p className="text-[#1A1A1A]/60 text-sm mt-1">{currentLabels.subtitle}</p>
        </div>
        <button 
          onClick={() => {
            setEditingId('new');
            setFormData({
              name: '',
              description: '',
              baseFee: 0,
              category: sector === 'REAL_ESTATE' ? 'Apartment' : 'Standard',
              status: 'ACTIVE',
              availableUnits: 0,
              totalUnits: 0,
              location: '',
              createdBy: user?.name || 'Administrator',
            });
          }}
          className="flex items-center gap-2 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white px-4 py-2 rounded-[8px] border border-black/10 transition-all font-semibold tracking-wider text-sm shadow-sm shrink-0"
        >
          <Plus size={18} />
          <span>{currentLabels.addBtn}</span>
        </button>
      </div>

      {/* Search Filter Bar */}
      <div className="relative w-full max-w-md mb-6">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
          <Search size={16} />
        </span>
        <input 
          type="text" 
          placeholder={`Search ${sector === 'REAL_ESTATE' ? 'properties' : 'offerings'} by name, location, or type...`} 
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-[rgba(26,26,26,0.08)] rounded-[12px] pl-10 pr-4 py-2.5 outline-none text-[#1A1A1A] placeholder:text-slate-400 text-sm shadow-sm transition-all focus:border-[rgba(26,26,26,0.2)] focus:shadow-md"
        />
      </div>

      {/* Edit/Create Modal Overlay */}
      {editingId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-black/10 shadow-2xl rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 md:p-8 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-[#1A1A1A] flex items-center gap-2">
                <Layers size={20} className="text-blue-600" />
                {editingId === 'new' ? currentLabels.createTitle : 'Edit Catalog Offering'}
              </h2>
              <button 
                onClick={() => setEditingId(null)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">{currentLabels.nameLabel}</label>
                <input 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-2.5 outline-none focus:border-black/20 text-[#1A1A1A] transition-all font-medium"
                  placeholder={currentLabels.placeholderName}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">{currentLabels.feeLabel}</label>
                <input 
                  type="number"
                  value={formData.baseFee}
                  onChange={e => setFormData({...formData, baseFee: parseFloat(e.target.value)})}
                  className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-2.5 font-bold text-emerald-600 outline-none focus:border-black/20 text-[#1A1A1A] transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Category / Type</label>
                <input 
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-2.5 outline-none focus:border-black/20 text-[#1A1A1A] transition-all"
                  placeholder={sector === 'REAL_ESTATE' ? 'e.g. Apartment, Villa, Plot' : 'e.g. Standard, Premium'}
                />
              </div>

              {sector === 'REAL_ESTATE' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Available Units</label>
                    <input 
                      type="number"
                      value={formData.availableUnits}
                      onChange={e => setFormData({...formData, availableUnits: parseInt(e.target.value)})}
                      className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-2.5 outline-none focus:border-black/20 text-[#1A1A1A] transition-all font-semibold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Total Units</label>
                    <input 
                      type="number"
                      value={formData.totalUnits}
                      onChange={e => setFormData({...formData, totalUnits: parseInt(e.target.value)})}
                      className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-2.5 outline-none focus:border-black/20 text-[#1A1A1A] transition-all font-semibold"
                    />
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Location</label>
                <input 
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-2.5 outline-none focus:border-black/20 text-[#1A1A1A] transition-all"
                  placeholder="e.g. Sector 62, Noida"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Status</label>
                <select 
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value})}
                  className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-2.5 outline-none focus:border-black/20 text-[#1A1A1A] transition-all font-bold"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                  <option value="SOLD_OUT">SOLD OUT</option>
                </select>
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">Description</label>
                <textarea 
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-gray-50 border border-black/10 rounded-[8px] px-4 py-2.5 text-sm outline-none focus:border-black/20 text-[#1A1A1A] transition-all resize-none"
                  placeholder={currentLabels.placeholderDesc}
                  rows={3}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <button 
                onClick={() => setEditingId(null)}
                className="px-6 py-2 rounded-[8px] text-sm font-semibold hover:bg-slate-100 text-slate-500 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => editingId === 'new' ? handleCreate() : handleUpdate(editingId)}
                className="bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white px-8 py-2 rounded-[8px] text-sm font-bold border border-black/10 transition-all shadow-md"
              >
                {editingId === 'new' ? currentLabels.createBtn : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid List layout of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-16 text-center text-slate-400 font-semibold flex flex-col items-center justify-center gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-slate-800 animate-spin" />
            <span>{currentLabels.loading}</span>
          </div>
        ) : filteredCatalogs.length === 0 ? (
          <div className="col-span-full p-16 text-center border border-dashed rounded-2xl border-slate-200 bg-white">
            <AlertTriangle size={32} className="mx-auto text-amber-500 mb-3" />
            <p className="font-semibold text-slate-700">No items found</p>
            <p className="text-xs text-slate-400 mt-1">Try adjusting your search queries or add a new entry to get started.</p>
          </div>
        ) : filteredCatalogs.map((p) => {
          const ratio = p.totalUnits > 0 ? (p.availableUnits / p.totalUnits) * 100 : 0;
          return (
            <div 
              key={p.id} 
              className="relative bg-white border border-[rgba(26,26,26,0.08)] rounded-2xl overflow-hidden flex flex-col transition-all duration-250 hover:shadow-[0_8px_32px_-4px_rgba(26,26,26,0.12)] hover:-translate-y-0.5 cursor-pointer group"
            >
              {/* Cover Header */}
              <div className={`h-24 bg-gradient-to-r ${getCatalogGradient(p.id)} flex items-center justify-between px-5 relative`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-700 shadow-sm">
                    <Layers size={18} />
                  </div>
                  <div>
                    <span className="text-[10px] tracking-widest font-black uppercase text-[#1A1A1A]/40">{p.category || 'Offering'}</span>
                    <h3 className="text-sm font-black text-[#1A1A1A] truncate max-w-[180px] mt-0.5">{p.name}</h3>
                  </div>
                </div>
                {/* Floating link button */}
                <Link 
                  href={`/catalog/${p.id}`}
                  className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-slate-800 hover:scale-105 transition-all shadow-sm group-hover:bg-[#1A1A1A] group-hover:text-white"
                  title="View Detail Page"
                  onClick={e => e.stopPropagation()}
                >
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              {/* Body */}
              <div className="p-4 flex-1 flex flex-col gap-4">
                <p className="text-xs text-slate-500 line-clamp-2 min-h-[32px] leading-relaxed">
                  {p.description || 'No description outline provided for this project offerings.'}
                </p>

                {/* Properties details */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-50">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <MapPin size={13} className="shrink-0 text-slate-400" />
                    <span className="text-xs truncate font-medium">{p.location || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 justify-end font-bold text-emerald-600">
                    <IndianRupee size={12} className="shrink-0" />
                    <span className="text-sm">₹{p.baseFee?.toLocaleString() || '0'}</span>
                  </div>
                </div>

                {/* Available units bar for Real Estate */}
                {sector === 'REAL_ESTATE' && p.totalUnits > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-bold text-slate-400">
                      <span>UNITS RATIO</span>
                      <span className="text-slate-600">{p.availableUnits} / {p.totalUnits} Available</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          ratio < 20 ? 'bg-rose-500' : ratio < 50 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Card footer */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-auto">
                  {getStatusBadge(p.status)}

                  <div className="flex items-center gap-1">
                    <button 
                      onClick={(e) => { e.stopPropagation(); startEdit(p); }}
                      className="p-1.5 rounded-[6px] hover:bg-slate-50 border border-transparent hover:border-slate-200 text-slate-400 hover:text-[#1A1A1A] transition-all"
                      title="Edit Settings"
                    >
                      <Edit3 size={12} />
                    </button>
                    <Link 
                      href={`/catalog/${p.id}`}
                      className="p-1.5 rounded-[6px] hover:bg-slate-50 border border-transparent hover:border-slate-200 text-slate-400 hover:text-[#1A1A1A] transition-all flex items-center justify-center"
                      title="Open Profile Page"
                    >
                      <Eye size={12} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </MainLayout>
  );
}
