'use client';

import React from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { 
  Building2, 
  MapPin, 
  IndianRupee, 
  Layers, 
  Users, 
  FileText, 
  DollarSign, 
  Activity, 
  Calendar, 
  ArrowLeft, 
  Plus, 
  X, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  Edit3, 
  Save, 
  Download, 
  Upload, 
  User, 
  ChevronRight,
  TrendingUp,
  Inbox,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useLeadStore } from '@/store/useLeadStore';
import { useAuthStore } from '@/store/auth.store';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

interface UnitItem {
  id: string;
  name: string;
  type: string;
  size: string;
  price: number;
  status: 'Available' | 'Booked' | 'Reserved';
}

interface MilestoneItem {
  label: string;
  date: string;
  status: 'PENDING' | 'COMPLETED';
}

interface ActivityLog {
  date: string;
  type: 'SYSTEM' | 'USER';
  text: string;
  user: string;
}

interface PricingSheet {
  baseRate: number;
  plc: number;
  parking: number;
  clubMembership: number;
  gst: number;
}

const sectorLabels = {
  REAL_ESTATE: {
    unitsTab: 'Units Inventory',
    unitsHeader: 'Unit Inventory Sheets',
    unitsSubtitle: 'Configure layout variants and block allotment bookings.',
    addUnitBtn: 'Add New Unit',
    addUnitTitle: 'Configure Unit Specs',
    unitNameLabel: 'UNIT ID / NUMBER',
    unitNamePlaceholder: 'e.g. Tower A - 402',
    unitTypeLabel: 'UNIT TYPE',
    unitTypePlaceholder: 'e.g. 2 BHK, 3 BHK Villa',
    unitSizeLabel: 'SIZE / AREA',
    unitSizePlaceholder: 'e.g. 1200 sqft',
    unitPriceLabel: 'UNIT COST (₹)',
    colName: 'Unit Name / ID',
    colType: 'Typology',
    colSize: 'Area Size',
    colPrice: 'Cost (₹)',
    pricingTab: 'Costing Breakdown',
    pricingHeader: 'Costing Sheet Breakdown',
    pricingSubtitle: 'Configure base charges, preferred location charges (PLC), and statutory fees.',
    priceLabel1: 'Base Rate / Base Fee',
    priceLabel2: 'Preferred Location Charge (PLC)',
    priceLabel3: 'Allotted Car Parking Charges',
    priceLabel4: 'Club Membership Initiation',
    priceLabel5: 'Goods & Service Tax (GST)',
    priceInputLabel1: 'BASE RATE (₹)',
    priceInputLabel2: 'PLC CHARGES (₹)',
    priceInputLabel3: 'CAR PARKING CHARGES (₹)',
    priceInputLabel4: 'CLUB MEMBERSHIP FEE (₹)',
    priceInputLabel5: 'GST RATES (%)',
    timelineTab: 'Timeline Checklists',
    timelineHeader: 'Project Milestones Checklists',
    timelineSubtitle: 'Toggle completion state of project construction parameters.',
    timelineScheduleAwaiting: 'Awaiting Schedule completion',
    timelineCompletedOn: 'Completed on',
    overviewHeader: 'Project Overview Details',
    overviewDesc: 'Project Description',
    overviewDetails: 'Property Details',
    overviewCategory: 'CATEGORY',
    overviewLocation: 'LOCATION / ADDRESS',
    overviewRegistry: 'REGISTRY ID'
  },
  EDUCATION: {
    unitsTab: 'Curriculum / Subjects',
    unitsHeader: 'Course Curriculum & Subjects',
    unitsSubtitle: 'Configure academic modules, syllabus subjects, and credit weightage.',
    addUnitBtn: 'Add New Subject',
    addUnitTitle: 'Configure Subject Specs',
    unitNameLabel: 'SUBJECT NAME',
    unitNamePlaceholder: 'e.g. Quantum Mechanics I',
    unitTypeLabel: 'SUBJECT CODE',
    unitTypePlaceholder: 'e.g. PHYS301',
    unitSizeLabel: 'CREDITS / HOURS',
    unitSizePlaceholder: 'e.g. 4 Credits',
    unitPriceLabel: 'LAB / MATERIAL FEE (₹)',
    colName: 'Subject Name',
    colType: 'Code',
    colSize: 'Credits / Hours',
    colPrice: 'Lab Fee (₹)',
    pricingTab: 'Tuition & Fees',
    pricingHeader: 'Tuition Fees Breakdown',
    pricingSubtitle: 'Configure academic tuition fees, enrollment deposits, and mandatory auxiliary charges.',
    priceLabel1: 'Tuition Fee (per sem/year)',
    priceLabel2: 'Registration & Admission Fee',
    priceLabel3: 'Examination Charges',
    priceLabel4: 'Library & Laboratory Fee',
    priceLabel5: 'Service Tax / GST (%)',
    priceInputLabel1: 'TUITION FEE (₹)',
    priceInputLabel2: 'REGISTRATION FEE (₹)',
    priceInputLabel3: 'EXAM CHARGES (₹)',
    priceInputLabel4: 'LIBRARY & LAB FEE (₹)',
    priceInputLabel5: 'SERVICE TAX (%)',
    timelineTab: 'Academic Calendar',
    timelineHeader: 'Academic Calendar Timeline',
    timelineSubtitle: 'Toggle key milestones in the academic year and student enrollment schedule.',
    timelineScheduleAwaiting: 'Awaiting academic schedule event',
    timelineCompletedOn: 'Concluded on',
    overviewHeader: 'Program Overview Details',
    overviewDesc: 'Program Description',
    overviewDetails: 'Academic details',
    overviewCategory: 'STREAM / DIVISION',
    overviewLocation: 'CAMPUS LOCATION',
    overviewRegistry: 'PROGRAM ID'
  },
  HEALTHCARE: {
    unitsTab: 'Treatment Modules',
    unitsHeader: 'Procedure & Treatment Packages',
    unitsSubtitle: 'Configure specialized procedures, diagnostic tests, or therapy packages included.',
    addUnitBtn: 'Add Treatment Option',
    addUnitTitle: 'Configure Treatment Specs',
    unitNameLabel: 'TREATMENT NAME',
    unitNamePlaceholder: 'e.g. Cardiac MRI Scan',
    unitTypeLabel: 'DEPARTMENT CODE',
    unitTypePlaceholder: 'e.g. CARDIO-101',
    unitSizeLabel: 'DURATION / LIMIT',
    unitSizePlaceholder: 'e.g. 45 mins session',
    unitPriceLabel: 'TREATMENT CHARGE (₹)',
    colName: 'Treatment Name',
    colType: 'Department Code',
    colSize: 'Duration / Session',
    colPrice: 'Charges (₹)',
    pricingTab: 'Medical Billing',
    pricingHeader: 'Medical Billing Breakdown',
    pricingSubtitle: 'Configure base doctor consultation charges, diagnostic package fees, and hospital fees.',
    priceLabel1: 'Consultation Bed Charge',
    priceLabel2: 'Diagnostic & Scan Charges',
    priceLabel3: 'Operating Theatre Charges',
    priceLabel4: 'Nursing & Care Charges',
    priceLabel5: 'Medical Tax / GST (%)',
    priceInputLabel1: 'CONSULTATION FEE (₹)',
    priceInputLabel2: 'DIAGNOSTICS CHARGES (₹)',
    priceInputLabel3: 'OPERATING ROOM FEE (₹)',
    priceInputLabel4: 'NURSING & CARE FEE (₹)',
    priceInputLabel5: 'TAX (%)',
    timelineTab: 'Treatment Milestones',
    timelineHeader: 'Procedure Roadmap & Milestones',
    timelineSubtitle: 'Toggle key stages of patient medical procedures or health checkup steps.',
    timelineScheduleAwaiting: 'Awaiting medical procedure checkpoint',
    timelineCompletedOn: 'Performed on',
    overviewHeader: 'Service Overview Details',
    overviewDesc: 'Service Description',
    overviewDetails: 'Service Details',
    overviewCategory: 'DEPARTMENT / TYPE',
    overviewLocation: 'FACILITY LOCATION',
    overviewRegistry: 'SERVICE ID'
  },
  GENERIC: {
    unitsTab: 'Service Items',
    unitsHeader: 'Service Items & Deliverables',
    unitsSubtitle: 'Configure service modules, deliverables, and customized options.',
    addUnitBtn: 'Add Service Item',
    addUnitTitle: 'Configure Service Specs',
    unitNameLabel: 'ITEM / SERVICE NAME',
    unitNamePlaceholder: 'e.g. Senior Architect Consultation',
    unitTypeLabel: 'SERVICE CODE',
    unitTypePlaceholder: 'e.g. DESIGN-SR',
    unitSizeLabel: 'SCOPE / UNIT',
    unitSizePlaceholder: 'e.g. Per Hour, Monthly Retainer',
    unitPriceLabel: 'ITEM RATE (₹)',
    colName: 'Service Item Name',
    colType: 'Service Code',
    colSize: 'Billing Basis',
    colPrice: 'Rate (₹)',
    pricingTab: 'Fee Schedule',
    pricingHeader: 'Fee Schedule Breakdown',
    pricingSubtitle: 'Configure base retainer fees, onboarding charges, and auxiliary service rates.',
    priceLabel1: 'Base Retainer / Service Fee',
    priceLabel2: 'Setup & Onboarding Charges',
    priceLabel3: 'Travel & Logistics Charges',
    priceLabel4: 'Support & Management Fee',
    priceLabel5: 'GST / Service Tax (%)',
    priceInputLabel1: 'BASE RETAINER FEE (₹)',
    priceInputLabel2: 'SETUP CHARGES (₹)',
    priceInputLabel3: 'LOGISTICS CHARGES (₹)',
    priceInputLabel4: 'SUPPORT FEE (₹)',
    priceInputLabel5: 'SERVICE TAX (%)',
    timelineTab: 'Timeline Checklists',
    timelineHeader: 'Engagement Milestones Checklist',
    timelineSubtitle: 'Toggle key steps in service execution and client onboarding.',
    timelineScheduleAwaiting: 'Awaiting engagement event completion',
    timelineCompletedOn: 'Finished on',
    overviewHeader: 'Service Overview Details',
    overviewDesc: 'Offering Description',
    overviewDetails: 'Registry Specifications',
    overviewCategory: 'OFFERING TYPE',
    overviewLocation: 'PROVISIONING OFFICE',
    overviewRegistry: 'OFFERING ID'
  }
};

export default function CatalogDetailPage(props: PageProps) {
  const { id } = React.use(props.params);
  
  const { currentCatalog, fetchCatalogById, updateCatalog, loading: catalogLoading } = useCatalogStore();
  const { fetchLeads, leads, loading: leadsLoading } = useLeadStore();
  const { user } = useAuthStore();
  
  const sector = user?.sector || 'GENERIC';
  const labels = (sectorLabels as any)[sector] || sectorLabels.GENERIC;
  const [activeTab, setActiveTab] = React.useState<'overview' | 'units' | 'leads' | 'documents' | 'pricing' | 'activities' | 'timeline'>('overview');
  
  // Edit State triggers
  const [isEditingOverview, setIsEditingOverview] = React.useState(false);
  const [overviewForm, setOverviewForm] = React.useState({
    name: '',
    category: '',
    location: '',
    description: '',
    baseFee: 0,
    status: 'ACTIVE'
  });

  // Unit additions State
  const [isAddUnitOpen, setIsAddUnitOpen] = React.useState(false);
  const [newUnit, setNewUnit] = React.useState<Omit<UnitItem, 'id'>>({
    name: '',
    type: '',
    size: '',
    price: 0,
    status: 'Available'
  });

  // Pricing sheet edit state
  const [isEditingPricing, setIsEditingPricing] = React.useState(false);
  const [pricingForm, setPricingForm] = React.useState<PricingSheet>({
    baseRate: 0,
    plc: 0,
    parking: 0,
    clubMembership: 0,
    gst: 5
  });

  // Manual Activity state
  const [newActivityText, setNewActivityText] = React.useState('');

  // Document management state
  const [documentsList, setDocumentsList] = React.useState<{ name: string; size: string; type: string; uploadedAt: string }[]>([
    { name: 'Project_Brochure_V2.pdf', size: '4.8 MB', type: 'PDF', uploadedAt: '2026-05-10' },
    { name: 'Floor_Plan_Typical.pdf', size: '12.4 MB', type: 'PDF', uploadedAt: '2026-05-12' },
    { name: 'Booking_Application_Form.pdf', size: '1.2 MB', type: 'PDF', uploadedAt: '2026-05-20' },
    { name: 'Location_Map_HighRes.jpg', size: '8.3 MB', type: 'Image', uploadedAt: '2026-05-22' }
  ]);
  const [isUploadingDoc, setIsUploadingDoc] = React.useState(false);

  // Initialize newUnit dynamic defaults based on sector
  React.useEffect(() => {
    if (sector === 'EDUCATION') {
      setNewUnit({
        name: '',
        type: 'MATH101',
        size: '4 Credits',
        price: 0,
        status: 'Available'
      });
    } else if (sector === 'HEALTHCARE') {
      setNewUnit({
        name: '',
        type: 'CARDIO-101',
        size: '45 mins',
        price: 500,
        status: 'Available'
      });
    } else {
      setNewUnit({
        name: '',
        type: '2 BHK',
        size: '1200 sqft',
        price: 0,
        status: 'Available'
      });
    }
  }, [sector]);

  // Load catalog and leads on mount
  React.useEffect(() => {
    if (id) {
      fetchCatalogById(id).then((data) => {
        if (data) {
          setOverviewForm({
            name: data.name || '',
            category: data.category || (sector === 'EDUCATION' ? 'Degree' : 'Apartment'),
            location: data.location || '',
            description: data.description || '',
            baseFee: data.baseFee || 0,
            status: data.status || 'ACTIVE'
          });
          
          if (data.pricing) {
            setPricingForm({
              baseRate: data.pricing.baseRate || data.baseFee || 0,
              plc: data.pricing.plc || 0,
              parking: data.pricing.parking || 0,
              clubMembership: data.pricing.clubMembership || 0,
              gst: data.pricing.gst || (sector === 'REAL_ESTATE' ? 5 : 18)
            });
          }
        }
      });
      fetchLeads(1, 100, { interestedCatalogId: id });
    }
  }, [id, sector]);

  if (catalogLoading && !currentCatalog) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center py-32 gap-3 text-slate-400">
          <div className="w-10 h-10 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
          <p className="font-semibold text-sm">Loading Project Profile...</p>
        </div>
      </MainLayout>
    );
  }

  if (!currentCatalog) {
    return (
      <MainLayout>
        <div className="max-w-md mx-auto text-center py-20 border border-dashed rounded-3xl border-slate-200 bg-white p-8">
          <AlertCircle className="mx-auto text-rose-500 w-12 h-12 mb-4 animate-bounce" />
          <h2 className="text-xl font-bold text-slate-800">Project Not Found</h2>
          <p className="text-xs text-slate-400 mt-2 mb-6">The project or catalog catalog item could not be retrieved from the database.</p>
          <Link href="/catalog" className="inline-flex items-center gap-2 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all">
            <ArrowLeft size={16} /> Return to Catalog
          </Link>
        </div>
      </MainLayout>
    );
  }

  // Parse units, pricing, activities, and timeline from current catalog data
  const units: UnitItem[] = Array.isArray(currentCatalog.units) ? currentCatalog.units : [];
  const activities: ActivityLog[] = Array.isArray(currentCatalog.activities) ? currentCatalog.activities : [];
  const timeline: MilestoneItem[] = Array.isArray(currentCatalog.timeline) ? currentCatalog.timeline : [];
  const pricing: PricingSheet = currentCatalog.pricing || { baseRate: currentCatalog.baseFee || 0, plc: 0, parking: 0, clubMembership: 0, gst: (sector === 'REAL_ESTATE' ? 5 : 18) };

  // Calculate pricing metrics
  const calculatedTotalCost = pricing.baseRate + pricing.plc + pricing.parking + pricing.clubMembership;
  const gstAmount = (calculatedTotalCost * (pricing.gst || (sector === 'REAL_ESTATE' ? 5 : 18))) / 100;
  const grandTotalCost = calculatedTotalCost + gstAmount;

  const handleSaveOverview = async () => {
    try {
      await updateCatalog(currentCatalog.id, overviewForm);
      setIsEditingOverview(false);
    } catch (err) {
      console.error('Failed to save overview details:', err);
    }
  };

  const handleAddUnit = async () => {
    if (!newUnit.name) return;
    try {
      const updatedUnits = [...units, { ...newUnit, id: 'unit-' + Date.now() }];
      const totalCount = updatedUnits.length;
      const availableCount = updatedUnits.filter(u => u.status === 'Available').length;
      
      // Update inventory lists
      await updateCatalog(currentCatalog.id, {
        units: updatedUnits,
        totalUnits: totalCount,
        availableUnits: availableCount
      });
      
      // Clear forms
      if (sector === 'EDUCATION') {
        setNewUnit({
          name: '',
          type: 'MATH101',
          size: '4 Credits',
          price: 0,
          status: 'Available'
        });
      } else if (sector === 'HEALTHCARE') {
        setNewUnit({
          name: '',
          type: 'CARDIO-101',
          size: '45 mins',
          price: 500,
          status: 'Available'
        });
      } else {
        setNewUnit({
          name: '',
          type: '2 BHK',
          size: '1200 sqft',
          price: currentCatalog.baseFee || 0,
          status: 'Available'
        });
      }
      setIsAddUnitOpen(false);
    } catch (err) {
      console.error('Failed to append unit to inventory:', err);
    }
  };

  const handleToggleUnitStatus = async (unitId: string, currentStatus: UnitItem['status']) => {
    try {
      const nextStatus: UnitItem['status'] = 
        currentStatus === 'Available' ? 'Reserved' : 
        currentStatus === 'Reserved' ? 'Booked' : 'Available';
      
      const updatedUnits = units.map(u => u.id === unitId ? { ...u, status: nextStatus } : u);
      const availableCount = updatedUnits.filter(u => u.status === 'Available').length;
      
      await updateCatalog(currentCatalog.id, {
        units: updatedUnits,
        availableUnits: availableCount
      });
    } catch (err) {
      console.error('Failed to update unit inventory status:', err);
    }
  };

  const handleDeleteUnit = async (unitId: string) => {
    try {
      const updatedUnits = units.filter(u => u.id !== unitId);
      const totalCount = updatedUnits.length;
      const availableCount = updatedUnits.filter(u => u.status === 'Available').length;
      
      await updateCatalog(currentCatalog.id, {
        units: updatedUnits,
        totalUnits: totalCount,
        availableUnits: availableCount
      });
    } catch (err) {
      console.error('Failed to delete unit details:', err);
    }
  };

  const handleSavePricing = async () => {
    try {
      await updateCatalog(currentCatalog.id, {
        pricing: pricingForm,
        baseFee: pricingForm.baseRate
      });
      setIsEditingPricing(false);
    } catch (err) {
      console.error('Failed to update project pricing details:', err);
    }
  };

  const handleAddActivity = async () => {
    if (!newActivityText.trim()) return;
    try {
      const logEntry: ActivityLog = {
        date: new Date().toISOString(),
        type: 'USER',
        text: newActivityText.trim(),
        user: user?.name || 'Authorized Agent'
      };
      
      await updateCatalog(currentCatalog.id, {
        activities: [logEntry, ...activities]
      });
      setNewActivityText('');
    } catch (err) {
      console.error('Failed to log client interaction remark:', err);
    }
  };

  const handleToggleMilestone = async (index: number) => {
    try {
      const updatedTimeline = timeline.map((item, idx) => {
        if (idx === index) {
          const nextStatus = item.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
          return {
            ...item,
            status: nextStatus,
            date: nextStatus === 'COMPLETED' ? new Date().toISOString() : ''
          };
        }
        return item;
      });
      
      await updateCatalog(currentCatalog.id, {
        timeline: updatedTimeline
      });
    } catch (err) {
      console.error('Failed to update timeline checklist:', err);
    }
  };

  const simulateUploadDoc = () => {
    setIsUploadingDoc(true);
    setTimeout(() => {
      setDocumentsList([
        ...documentsList,
        {
          name: `Client_Document_${Math.floor(Math.random() * 1000)}.pdf`,
          size: '2.1 MB',
          type: 'PDF',
          uploadedAt: new Date().toISOString().split('T')[0]
        }
      ]);
      setIsUploadingDoc(false);
    }, 1200);
  };

  // Helper colors mapping
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
      case 'Available':
      case 'COMPLETED':
        return 'text-emerald-700 bg-emerald-50 border-emerald-100';
      case 'SOLD_OUT':
      case 'Booked':
        return 'text-rose-700 bg-rose-50 border-rose-100';
      case 'Reserved':
      case 'PENDING':
      default:
        return 'text-amber-700 bg-amber-50 border-amber-100';
    }
  };

  return (
    <MainLayout>
      {/* Header breadcrumb bar */}
      <div className="flex items-center gap-2 mb-4 text-[#1A1A1A]/40 text-xs font-semibold">
        <Link href="/catalog" className="hover:text-[#1A1A1A] transition-colors">Catalog</Link>
        <ChevronRight size={12} />
        <span className="text-[#1A1A1A] font-bold">{currentCatalog.name}</span>
      </div>

      {/* Main split profile layout */}
      <div className="flex flex-col gap-6">
        
        {/* Banner Card Summary Panel */}
        <div className="relative bg-white border border-[rgba(26,26,26,0.08)] rounded-2xl overflow-hidden shadow-sm p-6 flex flex-col md:flex-row justify-between gap-6 items-start md:items-center">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-md shrink-0">
              <Building2 size={28} />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-black text-[#1A1A1A] tracking-tight">{currentCatalog.name}</h1>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${getStatusColor(currentCatalog.status)}`}>
                  {currentCatalog.status}
                </span>
              </div>
              <div className="flex items-center gap-3 text-slate-400 text-sm">
                <span className="flex items-center gap-1 font-semibold text-slate-500">
                  <MapPin size={14} className="text-slate-400" />
                  {currentCatalog.location || 'No Location Set'}
                </span>
                <span className="w-1 h-1 bg-slate-300 rounded-full" />
                <span className="font-bold text-indigo-600 px-2 py-0.5 bg-indigo-50 border border-indigo-100 rounded-md text-xs uppercase tracking-wider">
                  {currentCatalog.category || (sector === 'EDUCATION' ? 'Degree' : 'Apartment')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 self-stretch md:self-auto border-t md:border-t-0 border-slate-100 pt-4 md:pt-0 justify-between">
            <div className="space-y-0.5">
              <p className="text-[10px] font-black tracking-widest text-slate-400 uppercase">
                {sector === 'EDUCATION' ? 'TUITION FEE' : sector === 'HEALTHCARE' ? 'SERVICE FEE' : 'STARTING PRICE'}
              </p>
              <div className="flex items-center gap-1 text-[#1A1A1A] font-black text-xl">
                <IndianRupee size={16} strokeWidth={2.5} />
                <span>{currentCatalog.baseFee?.toLocaleString() || '0'}</span>
              </div>
            </div>
            
            <div className="space-y-0.5 text-right">
              <p className="text-[10px] font-black tracking-widest text-slate-400 uppercase">
                {sector === 'EDUCATION' ? 'MODULES COUNT' : sector === 'HEALTHCARE' ? 'SERVICES RATIO' : 'UNITS RATIO'}
              </p>
              <p className="text-sm font-bold text-slate-700">
                {currentCatalog.availableUnits || 0} / {currentCatalog.totalUnits || 0} <span className="text-xs text-slate-400 font-medium">
                  {sector === 'EDUCATION' ? 'Active' : 'Available'}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic sub navigation tabs */}
        <div className="flex border-b border-[rgba(26,26,26,0.08)] gap-2 overflow-x-auto pb-px">
          {(
            [
              { id: 'overview', label: 'Overview', icon: Building2 },
              { id: 'units', label: labels.unitsTab, icon: Layers },
              { id: 'leads', label: 'Interested Leads', icon: Users },
              { id: 'documents', label: 'Collateral Docs', icon: FileText },
              { id: 'pricing', label: labels.pricingTab, icon: DollarSign },
              { id: 'activities', label: 'Activity Logs', icon: Activity },
              { id: 'timeline', label: labels.timelineTab, icon: Calendar }
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 text-xs font-black uppercase tracking-widest transition-all duration-200 shrink-0 ${
                  active 
                    ? 'border-[#1A1A1A] text-[#1A1A1A] bg-[#1A1A1A]/5 rounded-t-lg font-black' 
                    : 'border-transparent text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab content view renders */}
        <div className="bg-white border border-[rgba(26,26,26,0.08)] rounded-2xl p-6 md:p-8 min-h-[400px]">
          
          {/* TAB 1: OVERVIEW PANEL */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b">
                <h2 className="text-lg font-black text-[#1A1A1A]">{labels.overviewHeader}</h2>
                {!isEditingOverview ? (
                  <button
                    onClick={() => {
                      setOverviewForm({
                        name: currentCatalog.name || '',
                        category: currentCatalog.category || (sector === 'EDUCATION' ? 'Degree' : 'Apartment'),
                        location: currentCatalog.location || '',
                        description: currentCatalog.description || '',
                        baseFee: currentCatalog.baseFee || 0,
                        status: currentCatalog.status || 'ACTIVE'
                      });
                      setIsEditingOverview(true);
                    }}
                    className="flex items-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-[#1A1A1A] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all"
                  >
                    <Edit3 size={12} />
                    <span>Edit Profile</span>
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsEditingOverview(false)}
                      className="px-3.5 py-1.5 hover:bg-slate-100 rounded-lg text-xs font-bold text-slate-500"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveOverview}
                      className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm"
                    >
                      <Save size={12} />
                      <span>Save Profile</span>
                    </button>
                  </div>
                )}
              </div>

              {!isEditingOverview ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="md:col-span-2 space-y-4">
                    <div className="space-y-1">
                      <h4 className="text-[10px] font-black text-slate-400 tracking-wider uppercase">{labels.overviewDesc}</h4>
                      <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                        {currentCatalog.description || 'No description summary has been outline for this registry record.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                      <div>
                        <h4 className="text-[10px] font-black text-slate-400 tracking-wider uppercase">Created By</h4>
                        <p className="text-sm font-bold text-slate-700 mt-1">{currentCatalog.createdBy || 'Administrator'}</p>
                      </div>
                      <div>
                        <h4 className="text-[10px] font-black text-slate-400 tracking-wider uppercase">Last Updated</h4>
                        <p className="text-sm font-bold text-slate-700 mt-1">{new Date(currentCatalog.updatedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 space-y-4">
                    <h3 className="font-black text-xs text-[#1A1A1A] uppercase tracking-wider">{labels.overviewDetails}</h3>
                    
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">{labels.overviewCategory}</span>
                        <span className="text-sm font-bold text-slate-700">{currentCatalog.category || (sector === 'EDUCATION' ? 'Degree' : 'Apartment')}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">{labels.overviewLocation}</span>
                        <span className="text-sm font-bold text-slate-700">{currentCatalog.location || 'Not Configured'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">{labels.overviewRegistry}</span>
                        <span className="text-[11px] font-mono text-slate-500">{currentCatalog.id}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl">
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Name</label>
                    <input 
                      value={overviewForm.name}
                      onChange={e => setOverviewForm({...overviewForm, name: e.target.value})}
                      className="w-full bg-gray-50 border border-black/10 rounded-lg px-4 py-2.5 outline-none focus:border-black/20 text-[#1A1A1A] font-semibold text-sm transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest">
                      {sector === 'EDUCATION' ? 'Tuition / Base Fee' : 'Starting Rate'}
                    </label>
                    <input 
                      type="number"
                      value={overviewForm.baseFee}
                      onChange={e => setOverviewForm({...overviewForm, baseFee: parseFloat(e.target.value) || 0})}
                      className="w-full bg-gray-50 border border-black/10 rounded-lg px-4 py-2.5 outline-none focus:border-black/20 text-[#1A1A1A] font-bold text-sm transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest">{labels.overviewCategory}</label>
                    <input 
                      value={overviewForm.category}
                      onChange={e => setOverviewForm({...overviewForm, category: e.target.value})}
                      className="w-full bg-gray-50 border border-black/10 rounded-lg px-4 py-2.5 outline-none focus:border-black/20 text-[#1A1A1A] text-sm transition-all"
                      placeholder={sector === 'EDUCATION' ? 'e.g. Undergrad, Postgrad' : 'e.g. Apartment, Villa'}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest">{labels.overviewLocation}</label>
                    <input 
                      value={overviewForm.location}
                      onChange={e => setOverviewForm({...overviewForm, location: e.target.value})}
                      className="w-full bg-gray-50 border border-black/10 rounded-lg px-4 py-2.5 outline-none focus:border-black/20 text-[#1A1A1A] text-sm transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Status</label>
                    <select 
                      value={overviewForm.status}
                      onChange={e => setOverviewForm({...overviewForm, status: e.target.value})}
                      className="w-full bg-gray-50 border border-black/10 rounded-lg px-4 py-2.5 outline-none focus:border-black/20 text-[#1A1A1A] font-bold text-sm transition-all"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="SOLD_OUT">SOLD OUT</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Description</label>
                    <textarea 
                      value={overviewForm.description}
                      onChange={e => setOverviewForm({...overviewForm, description: e.target.value})}
                      className="w-full bg-gray-50 border border-black/10 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-black/20 text-[#1A1A1A] transition-all resize-none"
                      rows={4}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: DYNAMIC UNITS / SUBJECTS INVENTORY */}
          {activeTab === 'units' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b">
                <div>
                  <h2 className="text-lg font-black text-[#1A1A1A]">{labels.unitsHeader}</h2>
                  <p className="text-xs text-slate-400 mt-1">{labels.unitsSubtitle}</p>
                </div>
                <button
                  onClick={() => setIsAddUnitOpen(!isAddUnitOpen)}
                  className="flex items-center gap-1.5 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm"
                >
                  {isAddUnitOpen ? <X size={12} /> : <Plus size={12} />}
                  <span>{isAddUnitOpen ? 'Cancel' : labels.addUnitBtn}</span>
                </button>
              </div>

              {isAddUnitOpen && (
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 max-w-xl space-y-4 animate-in slide-in-from-top-4 duration-200">
                  <h3 className="text-xs font-black text-[#1A1A1A] uppercase tracking-wider">{labels.addUnitTitle}</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500">{labels.unitNameLabel}</label>
                      <input 
                        value={newUnit.name}
                        onChange={e => setNewUnit({...newUnit, name: e.target.value})}
                        placeholder={labels.unitNamePlaceholder}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none text-[#1A1A1A]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500">{labels.unitTypeLabel}</label>
                      <input 
                        value={newUnit.type}
                        onChange={e => setNewUnit({...newUnit, type: e.target.value})}
                        placeholder={labels.unitTypePlaceholder}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none text-[#1A1A1A]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500">{labels.unitSizeLabel}</label>
                      <input 
                        value={newUnit.size}
                        onChange={e => setNewUnit({...newUnit, size: e.target.value})}
                        placeholder={labels.unitSizePlaceholder}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none text-[#1A1A1A]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500">{labels.unitPriceLabel}</label>
                      <input 
                        type="number"
                        value={newUnit.price}
                        onChange={e => setNewUnit({...newUnit, price: parseFloat(e.target.value) || 0})}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none text-[#1A1A1A] font-bold"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 border-t pt-3">
                    <button 
                      onClick={() => setIsAddUnitOpen(false)}
                      className="px-3.5 py-1.5 hover:bg-slate-200 text-xs font-bold text-slate-500 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleAddUnit}
                      className="bg-[#1A1A1A] text-white px-5 py-1.5 text-xs font-bold rounded-lg hover:bg-[#1A1A1A]/90 transition-colors"
                    >
                      Submit Record
                    </button>
                  </div>
                </div>
              )}

              {units.length === 0 ? (
                <div className="text-center py-16 border border-dashed rounded-xl border-slate-200">
                  <Inbox className="mx-auto text-slate-300 w-10 h-10 mb-3" />
                  <p className="font-semibold text-slate-700 text-sm">No items registered</p>
                  <p className="text-xs text-slate-400 mt-1">Configure layout options to begin listings.</p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-100 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-400 font-bold uppercase border-b border-slate-100">
                        <th className="p-3.5">{labels.colName}</th>
                        <th className="p-3.5">{labels.colType}</th>
                        <th className="p-3.5">{labels.colSize}</th>
                        <th className="p-3.5">{labels.colPrice}</th>
                        <th className="p-3.5 text-center">Status</th>
                        <th className="p-3.5 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {units.map((unit) => (
                        <tr key={unit.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-3.5 font-bold text-slate-800">{unit.name}</td>
                          <td className="p-3.5 text-slate-500">{unit.type}</td>
                          <td className="p-3.5 text-slate-500">{unit.size}</td>
                          <td className="p-3.5 font-bold text-slate-700">₹{unit.price?.toLocaleString()}</td>
                          <td className="p-3.5 text-center">
                            <button
                              onClick={() => handleToggleUnitStatus(unit.id, unit.status)}
                              className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border transition-all hover:scale-102 ${getStatusColor(unit.status)}`}
                              title="Click to toggle status state"
                            >
                              {unit.status}
                            </button>
                          </td>
                          <td className="p-3.5 text-center">
                            <button
                              onClick={() => handleDeleteUnit(unit.id)}
                              className="p-1.5 rounded-md text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition-all"
                              title="Delete item details"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: INTERESTED LEADS */}
          {activeTab === 'leads' && (
            <div className="space-y-6">
              <div className="pb-4 border-b">
                <h2 className="text-lg font-black text-[#1A1A1A]">Interested Sales Leads</h2>
                <p className="text-xs text-slate-400 mt-1">Real-time prospects who have expressed interest in this offering catalog.</p>
              </div>

              {leadsLoading ? (
                <div className="flex flex-col items-center justify-center py-16 gap-2 text-slate-400">
                  <div className="w-6 h-6 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
                  <span className="text-xs font-semibold">Scanning Prospect Records...</span>
                </div>
              ) : leads.length === 0 ? (
                <div className="text-center py-16 border border-dashed rounded-xl border-slate-200">
                  <Users className="mx-auto text-slate-300 w-10 h-10 mb-3" />
                  <p className="font-semibold text-slate-700 text-sm">No Interested Leads</p>
                  <p className="text-xs text-slate-400 mt-1">This catalog offering is currently waiting on active lead assignments.</p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-100 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-400 font-bold uppercase border-b border-slate-100">
                        <th className="p-3.5">Prospect Name</th>
                        <th className="p-3.5">Email</th>
                        <th className="p-3.5">Phone Number</th>
                        <th className="p-3.5">Sales Stage</th>
                        <th className="p-3.5 text-center">Score Priority</th>
                        <th className="p-3.5 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {leads.map((lead) => (
                        <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-3.5 font-bold text-slate-800 flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-[10px]">
                              {lead.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                            </div>
                            {lead.name}
                          </td>
                          <td className="p-3.5 text-slate-500">{lead.email || 'N/A'}</td>
                          <td className="p-3.5 text-slate-500">{lead.phone}</td>
                          <td className="p-3.5">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 border border-slate-200/50 text-slate-700">
                              {lead.stage}
                            </span>
                          </td>
                          <td className="p-3.5 text-center">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              (lead.priority || 0) > 60 ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-slate-50 text-slate-600 border border-slate-200'
                            }`}>
                              {lead.priority || 0}
                            </span>
                          </td>
                          <td className="p-3.5 text-center">
                            <Link
                              href={`/leads?search=${lead.name}`}
                              className="inline-flex items-center gap-1 text-slate-800 hover:text-indigo-600 font-bold hover:underline"
                            >
                              <span>Profile</span>
                              <ChevronRight size={12} />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: COLLATERAL DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b">
                <div>
                  <h2 className="text-lg font-black text-[#1A1A1A]">Collateral Collaterals</h2>
                  <p className="text-xs text-slate-400 mt-1">Marketing collateral, brochures, and program outlines.</p>
                </div>
                <button
                  onClick={simulateUploadDoc}
                  disabled={isUploadingDoc}
                  className="flex items-center gap-1.5 bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-50"
                >
                  {isUploadingDoc ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Upload size={12} />
                  )}
                  <span>{isUploadingDoc ? 'Uploading...' : 'Upload File'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {documentsList.map((doc, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center justify-between p-4 border rounded-xl hover:shadow-md transition-all duration-200 group bg-white border-slate-100"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center shrink-0">
                        <FileText size={20} />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{doc.name}</h4>
                        <p className="text-[10px] text-slate-400">
                          {doc.size} &bull; Uploaded {doc.uploadedAt}
                        </p>
                      </div>
                    </div>

                    <button
                      className="p-2 bg-slate-50 border border-slate-100 text-slate-600 rounded-lg hover:bg-[#1A1A1A] hover:text-white transition-all shadow-sm"
                      title="Download collateral document file"
                      onClick={() => alert(`Simulating file download for ${doc.name}`)}
                    >
                      <Download size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: COSTING BREAKDOWN */}
          {activeTab === 'pricing' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b">
                <div>
                  <h2 className="text-lg font-black text-[#1A1A1A]">{labels.pricingHeader}</h2>
                  <p className="text-xs text-slate-400 mt-1">{labels.pricingSubtitle}</p>
                </div>
                {!isEditingPricing ? (
                  <button
                    onClick={() => {
                      setPricingForm({ ...pricing });
                      setIsEditingPricing(true);
                    }}
                    className="flex items-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-[#1A1A1A] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all"
                  >
                    <Edit3 size={12} />
                    <span>Edit Fee Sheet</span>
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsEditingPricing(false)}
                      className="px-3.5 py-1.5 hover:bg-slate-100 rounded-lg text-xs font-bold text-slate-500"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSavePricing}
                      className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm"
                    >
                      <Save size={12} />
                      <span>Save Changes</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Cost Form inputs */}
                <div className="md:col-span-2 space-y-4">
                  {!isEditingPricing ? (
                    <div className="divide-y divide-slate-50 border border-slate-100 rounded-xl overflow-hidden bg-white">
                      {[
                        { label: labels.priceLabel1, value: pricing.baseRate, isCurrency: true },
                        { label: labels.priceLabel2, value: pricing.plc || 0, isCurrency: true },
                        { label: labels.priceLabel3, value: pricing.parking || 0, isCurrency: true },
                        { label: labels.priceLabel4, value: pricing.clubMembership || 0, isCurrency: true },
                        { label: labels.priceLabel5, value: pricing.gst || (sector === 'REAL_ESTATE' ? 5 : 18), isPercent: true },
                      ].map((item, index) => (
                        <div key={index} className="flex justify-between items-center p-4">
                          <span className="text-xs text-slate-500 font-medium">{item.label}</span>
                          <span className="text-sm font-bold text-slate-800">
                            {item.isCurrency ? `₹${item.value?.toLocaleString()}` : `${item.value}%`}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 border border-slate-100 rounded-xl p-5">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">{labels.priceInputLabel1}</label>
                        <input 
                          type="number"
                          value={pricingForm.baseRate}
                          onChange={e => setPricingForm({ ...pricingForm, baseRate: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none text-[#1A1A1A] font-bold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">{labels.priceInputLabel2}</label>
                        <input 
                          type="number"
                          value={pricingForm.plc}
                          onChange={e => setPricingForm({ ...pricingForm, plc: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none text-[#1A1A1A] font-semibold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">{labels.priceInputLabel3}</label>
                        <input 
                          type="number"
                          value={pricingForm.parking}
                          onChange={e => setPricingForm({ ...pricingForm, parking: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none text-[#1A1A1A] font-semibold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">{labels.priceInputLabel4}</label>
                        <input 
                          type="number"
                          value={pricingForm.clubMembership}
                          onChange={e => setPricingForm({ ...pricingForm, clubMembership: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none text-[#1A1A1A] font-semibold"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500">{labels.priceInputLabel5}</label>
                        <input 
                          type="number"
                          value={pricingForm.gst}
                          onChange={e => setPricingForm({ ...pricingForm, gst: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs outline-none text-[#1A1A1A] font-bold"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Final Cost Calculation Side Panel */}
                <div className="bg-indigo-950 text-white rounded-2xl p-6 flex flex-col justify-between shadow-xl relative overflow-hidden">
                  <div className="absolute right-0 top-0 -translate-y-4 translate-x-4 w-28 h-28 bg-white/5 rounded-full blur-2xl" />
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-indigo-200 text-xs font-bold uppercase tracking-wider">
                      <TrendingUp size={14} />
                      <span>Estimate Fee Sheet</span>
                    </div>
                    
                    <div className="space-y-1.5 pt-2">
                      <p className="text-[10px] text-indigo-300 font-bold uppercase">Estimated Grand Total</p>
                      <h3 className="text-3xl font-black tracking-tight">₹{grandTotalCost?.toLocaleString()}</h3>
                      <p className="text-[10px] text-indigo-300/80 mt-1">Includes all pricing parameters & GST statutory rate</p>
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-4 mt-6 space-y-2 text-xs text-indigo-200">
                    <div className="flex justify-between">
                      <span>Excluding Taxes:</span>
                      <span className="font-bold text-white">₹{calculatedTotalCost?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>GST Amount ({pricing.gst || (sector === 'REAL_ESTATE' ? 5 : 18)}%):</span>
                      <span className="font-bold text-white">₹{gstAmount?.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 6: ACTIVITY LOGS */}
          {activeTab === 'activities' && (
            <div className="space-y-6">
              <div className="pb-4 border-b">
                <h2 className="text-lg font-black text-[#1A1A1A]">Project Activity Logs</h2>
                <p className="text-xs text-slate-400 mt-1">Audited checklist of updates, remarks, and user interactions.</p>
              </div>

              {/* Add Activity remark */}
              <div className="flex gap-2">
                <input 
                  type="text"
                  placeholder="Record an activity remark or audit comment..."
                  value={newActivityText}
                  onChange={e => setNewActivityText(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none text-[#1A1A1A]"
                  onKeyDown={e => { if (e.key === 'Enter') handleAddActivity(); }}
                />
                <button
                  onClick={handleAddActivity}
                  className="bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-sm"
                >
                  Post Log
                </button>
              </div>

              {/* Logs vertical list */}
              {activities.length === 0 ? (
                <div className="text-center py-12 text-slate-400">No logs on registry.</div>
              ) : (
                <div className="relative border-l border-slate-100 pl-4 space-y-6 ml-2 pt-2">
                  {activities.map((log, idx) => (
                    <div key={idx} className="relative space-y-1">
                      {/* Floating node dot */}
                      <span className={`absolute -left-[21.5px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                        log.type === 'SYSTEM' ? 'bg-amber-500' : 'bg-slate-900'
                      }`} />
                      
                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <span className="font-black text-slate-500 uppercase">{log.type}</span>
                        <span>&bull;</span>
                        <span>{new Date(log.date).toLocaleString()}</span>
                        <span>&bull;</span>
                        <span className="font-bold flex items-center gap-0.5 text-slate-600">
                          <User size={10} /> {log.user}
                        </span>
                      </div>
                      
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {log.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 7: TIMELINE CHECKLISTS */}
          {activeTab === 'timeline' && (
            <div className="space-y-6">
              <div className="pb-4 border-b">
                <h2 className="text-lg font-black text-[#1A1A1A]">{labels.timelineHeader}</h2>
                <p className="text-xs text-slate-400 mt-1">{labels.timelineSubtitle}</p>
              </div>

              {timeline.length === 0 ? (
                <div className="text-center py-12 text-slate-400">No milestones registered on this timeline.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {timeline.map((item, index) => {
                    const completed = item.status === 'COMPLETED';
                    return (
                      <div 
                        key={index}
                        onClick={() => handleToggleMilestone(index)}
                        className={`flex items-start gap-4 p-4 border rounded-xl cursor-pointer transition-all duration-200 hover:shadow-md ${
                          completed 
                            ? 'bg-emerald-50/20 border-emerald-100/80 hover:bg-emerald-50/40' 
                            : 'bg-white border-slate-100 hover:bg-slate-50/50'
                        }`}
                      >
                        <div className="pt-0.5">
                          {completed ? (
                            <CheckCircle2 className="text-emerald-600 w-5 h-5" />
                          ) : (
                            <div className="w-5 h-5 rounded-md border border-slate-300 bg-white" />
                          )}
                        </div>

                        <div className="space-y-1">
                          <h4 className={`text-xs font-bold ${completed ? 'text-slate-900' : 'text-slate-700'}`}>
                            {item.label}
                          </h4>
                          
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                            <Clock size={10} />
                            <span>
                              {completed 
                                ? `${labels.timelineCompletedOn} ${new Date(item.date).toLocaleDateString()}` 
                                : labels.timelineScheduleAwaiting}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </MainLayout>
  );
}
