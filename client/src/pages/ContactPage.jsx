import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAlert } from '../context/AlertContext';
import { Mail, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/ui';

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
    <div className="min-h-screen bg-[#F6F6F6] text-[#000000] py-12 px-4 sm:px-6 lg:px-8 space-y-12 max-w-7xl mx-auto">
      {/* 48px Clean Header without colored band */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#545454]">
          Municipal Operations Desk
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#000000] leading-none">
          Contact Operations
        </h1>
        <p className="text-sm sm:text-base text-[#545454] max-w-2xl leading-relaxed">
          Questions regarding ward coverage, reporting SLAs, or municipal platform integration.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Details Card */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-[12px] border border-[#E2E2E2] shadow-xs space-y-6">
          <div>
            <h2 className="text-lg font-bold text-[#000000]">
              Operations & Governance
            </h2>
            <p className="text-xs text-[#545454] mt-1">
              Reach out to the technical team or municipal liaison officers.
            </p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="flex items-start gap-3 p-3.5 rounded-[8px] bg-[#F3F3F3] border border-[#E2E2E2]">
              <MapPin className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-[#000000]">Operational Center</h4>
                <p className="text-[#545454] mt-0.5">
                  Municipal Corporation Greater Mumbai (MCGM) Civic Technology Liaison, Fort, Mumbai 400001
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-[8px] bg-[#F3F3F3] border border-[#E2E2E2]">
              <Mail className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-[#000000]">General Inquiries</h4>
                <p className="text-[#545454] mt-0.5 font-mono">desk@civiclens.org</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-[8px] bg-[#F3F3F3] border border-[#E2E2E2]">
              <Clock className="w-5 h-5 text-[#000000] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-[#000000]">Operations Hours</h4>
                <p className="text-[#545454] mt-0.5">Monday to Saturday: 08:00 – 20:00 IST</p>
              </div>
            </div>
          </div>
        </div>

        {/* Inquiry Form Card */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-[12px] border border-[#E2E2E2] shadow-xs space-y-6">
          <div>
            <h2 className="text-lg font-bold text-[#000000]">
              Send an Operational Inquiry
            </h2>
            <p className="text-xs text-[#545454] mt-1">
              All inquiries receive an automated tracking ticket and email response.
            </p>
          </div>

          {submittedRef && (
            <div className="p-4 rounded-[8px] bg-[#DFF5E8] border border-[#05944F]/30 text-[#05944F] text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Inquiry received! Your reference tracking code is <strong>{submittedRef}</strong>.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#000000] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priya Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full h-11 px-3 text-xs rounded-[8px] border border-[#E2E2E2] bg-white text-[#000000] focus:outline-none focus:border-[#000000]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#000000] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@domain.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full h-11 px-3 text-xs rounded-[8px] border border-[#E2E2E2] bg-white text-[#000000] focus:outline-none focus:border-[#000000]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#000000] mb-1.5">
                Subject
              </label>
              <input
                type="text"
                placeholder="Brief subject of inquiry..."
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full h-11 px-3 text-xs rounded-[8px] border border-[#E2E2E2] bg-white text-[#000000] focus:outline-none focus:border-[#000000]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#000000] mb-1.5">
                Message Content
              </label>
              <textarea
                rows={5}
                required
                placeholder="Provide detailed description of your question or municipal coordination request..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full p-3 text-xs rounded-[8px] border border-[#E2E2E2] bg-white text-[#000000] focus:outline-none focus:border-[#000000] resize-y"
              />
            </div>

            <Button
              variant="primary"
              size="md"
              type="submit"
              loading={loading}
              icon={Send}
            >
              Submit Inquiry
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
