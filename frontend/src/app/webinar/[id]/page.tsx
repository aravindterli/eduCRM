'use client';

import React from 'react';
import { Calendar, Clock, CheckCircle2, ChevronRight, Loader2, Sparkles, User, Mail, Phone, GraduationCap, QrCode } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { useParams } from 'next/navigation';

const parseDescription = (descString: string) => {
  try {
    if (descString && descString.trim().startsWith('{')) {
      const parsed = JSON.parse(descString);
      return parsed.text || 'No description provided.';
    }
  } catch (e) {}
  return descString || 'No description provided.';
};

export default function WebinarRegistrationPage() {
  const { id } = useParams();
  const [webinar, setWebinar] = React.useState<any>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState(false);

  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    phone: '',
    eduBackground: 'High School',
  });

  React.useEffect(() => {
    const fetchWebinar = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/webinars/${id}/public`);
        if (res.ok) {
          const data = await res.json();
          setWebinar(data);
        } else {
          setError('Webinar not found or no longer available.');
        }
      } catch (err) {
        setError('Connection error. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchWebinar();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/webinars/${id}/register-public`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setSuccess(true);
      } else {
        const err = await res.json();
        setError(err.message || 'Registration failed. Please try again.');
      }
    } catch (err) {
      setError('Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-[#1A1A1A] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#1A1A1A]" size={40} />
      </div>
    );
  }

  if (error && !webinar) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-[#1A1A1A] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 rounded-[20px] bg-red-50 border border-red-150 flex items-center justify-center text-red-655 mb-6">
          <Calendar size={36} />
        </div>
        <h1 className="text-2xl font-black mb-2 tracking-tight">Event Not Found</h1>
        <p className="text-slate-500 max-w-md font-medium">{error}</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-[#1A1A1A] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-black/10 p-10 rounded-[24px] shadow-sm text-center animate-in zoom-in-95 duration-300">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={32} />
          </div>
          <h1 className="text-2xl font-black mb-3 tracking-tight">Registration Confirmed!</h1>
          <p className="text-slate-500 text-xs font-semibold leading-relaxed mb-6">
            We have successfully reserved your seat for <strong className="text-[#1A1A1A]">"{webinar.title}"</strong>.
            A confirmation email with joining details has been sent to your inbox.
          </p>
          
          <div className="p-4 bg-[#FAF8F5] border border-black/5 rounded-[16px] text-left space-y-2.5 mb-6 text-xs">
            <div className="flex items-center gap-2.5 font-bold text-[#1A1A1A]">
              <Calendar size={14} className="text-slate-400" />
              <span>{new Date(webinar.date).toLocaleDateString('en-IN', { dateStyle: 'long', timeZone: 'Asia/Kolkata' })}</span>
            </div>
            <div className="flex items-center gap-2.5 font-bold text-[#1A1A1A]">
              <Clock size={14} className="text-slate-400" />
              <span>{new Date(webinar.date).toLocaleTimeString('en-IN', { timeStyle: 'short', timeZone: 'Asia/Kolkata' })}</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 p-4 bg-[#FAF8F5] border border-black/5 rounded-[16px] mb-6">
            <div className="p-2 bg-white rounded-lg border border-black/5">
              <QRCodeCanvas
                id="WebinarQRSuccessPublic"
                value={`${typeof window !== 'undefined' ? window.location.origin : ''}/webinar/${id}`}
                size={120}
                level="H"
              />
            </div>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Scan to share with colleagues</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1A1A] selection:bg-black/5 overflow-x-hidden font-sans">
      <main className="max-w-6xl mx-auto px-6 py-12 lg:py-24 relative">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">

          {/* Left Column: Info */}
          <div className="space-y-8 animate-in slide-in-from-left-6 duration-500">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EADEC9]/40 border border-[#D5C29D]/50 text-[#856C3B] text-[10px] font-black uppercase tracking-wider">
              <Sparkles size={12} /> Live Interactive Session
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl lg:text-6xl font-black tracking-tight leading-none text-[#1A1A1A]">
                {webinar.title}
              </h1>
              <p className="text-sm lg:text-base text-slate-500 leading-relaxed font-medium">
                {parseDescription(webinar.description) || "Join our Admissions and Academic departments live to learn about program requirements, available scholarships, global exposure opportunities, and get your questions answered in a live interactive Q&A."}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 bg-white border border-black/10 rounded-[16px] shadow-sm hover:shadow-md transition-shadow group">
                <Calendar size={20} className="text-slate-400 mb-3 group-hover:text-[#1A1A1A] transition-colors" />
                <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-0.5">Date</h3>
                <p className="text-sm font-bold text-[#1A1A1A]">{new Date(webinar.date).toLocaleDateString('en-IN', { dateStyle: 'long', timeZone: 'Asia/Kolkata' })}</p>
              </div>
              <div className="p-5 bg-white border border-black/10 rounded-[16px] shadow-sm hover:shadow-md transition-shadow group">
                <Clock size={20} className="text-slate-400 mb-3 group-hover:text-[#1A1A1A] transition-colors" />
                <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-0.5">Time</h3>
                <p className="text-sm font-bold text-[#1A1A1A]">{new Date(webinar.date).toLocaleTimeString('en-IN', { timeStyle: 'short', timeZone: 'Asia/Kolkata' })}</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 p-3 px-5 bg-white border border-black/10 rounded-[16px] w-fit shadow-sm">
              <div className="flex -space-x-2.5">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-7 h-7 rounded-full border border-white bg-slate-200 flex items-center justify-center text-[9px] font-bold text-[#1A1A1A]">
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 font-semibold">
                Joined by <strong className="text-[#1A1A1A] font-bold">{webinar._count?.registrations + 42 || 42}+</strong> students
              </p>
            </div>
          </div>

          {/* Right Column: Form */}
          <div className="relative animate-in slide-in-from-right-6 duration-500">
            <div className="bg-white border border-black/10 p-8 lg:p-10 rounded-[24px] shadow-sm">
              <h2 className="text-2xl font-black text-[#1A1A1A] tracking-tight mb-1">Reserve Your Seat</h2>
              <p className="text-slate-400 text-xs font-semibold mb-8">Register now to obtain your live joining credentials.</p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#1A1A1A] ml-0.5">Full Name</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Rachel Green"
                      className="w-full bg-[#FAF8F5] border border-black/10 rounded-[12px] px-4 py-3 pl-10 focus:outline-none focus:border-[#1A1A1A] focus:bg-white text-xs font-bold text-[#1A1A1A] transition-all placeholder:text-slate-400"
                    />
                    <User size={14} className="absolute left-3.5 top-3.5 text-slate-400" />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#1A1A1A] ml-0.5">Email Address</label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                        placeholder="rachel@example.com"
                        className="w-full bg-[#FAF8F5] border border-black/10 rounded-[12px] px-4 py-3 pl-10 focus:outline-none focus:border-[#1A1A1A] focus:bg-white text-xs font-bold text-[#1A1A1A] transition-all placeholder:text-slate-400"
                      />
                      <Mail size={14} className="absolute left-3.5 top-3.5 text-slate-400" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-[#1A1A1A] ml-0.5">Phone Number</label>
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full bg-[#FAF8F5] border border-black/10 rounded-[12px] px-4 py-3 pl-10 focus:outline-none focus:border-[#1A1A1A] focus:bg-white text-xs font-bold text-[#1A1A1A] transition-all placeholder:text-slate-400"
                      />
                      <Phone size={14} className="absolute left-3.5 top-3.5 text-slate-400" />
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase tracking-widest text-[#1A1A1A] ml-0.5">Academic Background</label>
                  <div className="relative">
                    <select
                      value={formData.eduBackground}
                      onChange={e => setFormData({ ...formData, eduBackground: e.target.value })}
                      className="appearance-none w-full bg-[#FAF8F5] border border-black/10 rounded-[12px] px-4 py-3 pl-10 pr-8 focus:outline-none focus:border-[#1A1A1A] focus:bg-white text-xs font-bold text-[#1A1A1A] transition-all"
                    >
                      <option>High School</option>
                      <option>Undergraduate</option>
                      <option>Postgraduate</option>
                    </select>
                    <GraduationCap size={14} className="absolute left-3.5 top-3.5 text-slate-400" />
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-[12px] text-[11px] font-bold">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#1A1A1A] hover:bg-black disabled:opacity-50 text-white font-bold py-4 rounded-[12px] shadow-sm flex items-center justify-center gap-2 group transition-all"
                >
                  {isSubmitting ? (
                    <Loader2 className="animate-spin text-white" size={16} />
                  ) : (
                    <>
                      <span className="text-xs uppercase tracking-wider">Register for Free</span>
                      <ChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                    </>
                  )}
                </button>

                <p className="text-[9px] text-center text-slate-455 leading-relaxed px-4">
                  By registering, you consent to receive live-session notifications and link updates from our academic coordinators.
                </p>
              </form>
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-6 py-8 border-t border-black/5 flex flex-col sm:flex-row items-center justify-between text-slate-400 text-[9px] font-black uppercase tracking-[0.2em] gap-4">
        <div>CentraCRM System Gateway</div>
        <div className="flex gap-4">
          <a href="#" className="hover:text-[#1A1A1A] transition-colors">Privacy</a>
          <a href="#" className="hover:text-[#1A1A1A] transition-colors">Terms</a>
        </div>
      </footer>
    </div>
  );
}
