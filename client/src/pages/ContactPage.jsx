import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAlert } from '../context/AlertContext';
import { Mail, MapPin, Clock, Send, CheckCircle2, ShieldAlert } from 'lucide-react';

const ContactPage = () => {
  const { showAlert } = useAlert();

  useEffect(() => {
    document.title = 'Contact | CivicLens';
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [submittedRef, setSubmittedRef] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      showAlert('Please fill in all required inquiry fields.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/api/contact', formData);
      if (res.data?.success) {
        setSubmittedRef(res.data.referenceId);
        showAlert('Inquiry submitted successfully! Reference: ' + res.data.referenceId, 'success');
        setFormData({ name: '', email: '', subject: '', message: '' });
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Could not dispatch message. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Short light-blue header band */}
      <div className="bg-[#EFF6FF] border-b border-[#E2E8F0] py-10 px-4 sm:px-6 lg:px-8 text-center space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#1D4ED8] text-xs font-semibold border border-[#BFDBFE]">
          <Mail className="w-3.5 h-3.5" />
          <span>Municipal Operations Desk</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
          Contact Civic Operations Desk
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] max-w-xl mx-auto leading-relaxed">
          Questions regarding ward coverage, reporting SLAs, or platform integration.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Details Card */}
          <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-card space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#0F2A5C]">
                Operations & Governance
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Reach out to the technical team or municipal liaison officers.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <MapPin className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[#0F2A5C]">Operational Center</h4>
                  <p className="text-slate-500 mt-0.5">Municipal Corporation Greater Mumbai (MCGM) Civic Technology Liaison, Fort, Mumbai 400001</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <Mail className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[#0F2A5C]">General Inquiries</h4>
                  <p className="text-slate-500 mt-0.5 font-mono">desk@civiclens.org</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <Clock className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[#0F2A5C]">Operations Hours</h4>
                  <p className="text-slate-500 mt-0.5">Monday to Saturday: 08:00 – 20:00 IST</p>
                </div>
              </div>
            </div>

            {/* Emergency Disclaimer */}
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-bold">Not for Life-Threatening Emergencies</h4>
                <p className="text-[11px] leading-relaxed">
                  For active fires, open live high-voltage electric wires, gas leaks, or emergency medical aid, contact municipal emergency hotlines immediately.
                </p>
              </div>
            </div>
          </div>

          {/* Contact Inquiry Form */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-card space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#0F2A5C]">
                Send an Inquiry or Feedback
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Your message is assigned a tracking reference and routed to the civic technology team.
              </p>
            </div>

            {submittedRef && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
                <div>
                  <h4 className="font-bold">Message Dispatched Successfully</h4>
                  <p className="mt-0.5">
                    Your inquiry has been logged under reference code <strong className="font-mono text-emerald-900">{submittedRef}</strong>.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Your Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="E.g. Rajesh Sharma"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-xs text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="rajesh@example.com"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-xs text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Subject / Topic
                </label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="E.g. Inquiry regarding Ward K-East defect reporting"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-xs text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Message Details
                </label>
                <textarea
                  rows={5}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Describe your inquiry, suggestion, or municipal coordination request..."
                  className="w-full p-3.5 rounded-xl border border-slate-300 text-xs text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] placeholder:text-slate-400"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary h-11 px-6 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{loading ? 'Transmitting...' : 'Dispatch Inquiry'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;