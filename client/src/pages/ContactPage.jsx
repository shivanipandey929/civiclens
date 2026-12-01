import React, { useState } from 'react';
import api from '../services/api';
import { useAlert } from '../context/AlertContext';
import { Mail, Info, Send, CheckCircle2 } from 'lucide-react';
import { Button, Card } from '../components/ui';

const ContactPage = () => {
  const { showAlert } = useAlert();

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
      showAlert('Please fill in your name, email, and message.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/api/contact', formData);
      if (res.data?.success) {
        setSubmittedRef(res.data.referenceId);
        showAlert(`Message saved. Reference: ${res.data.referenceId}`, 'success');
        setFormData({ name: '', email: '', subject: '', message: '' });
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Could not send message. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#000000] dark:text-[#FFFFFF] tracking-tight">
          Contact CivicLens
        </h1>
        <p className="text-sm text-[#545454] dark:text-[#A3A3A3] mt-1">
          Send questions, feedback, or bug reports to the project team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-5 p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
              Project Information
            </h2>
            <p className="text-xs text-[#545454] dark:text-[#A3A3A3] mt-1">
              CivicLens is an independent civic tech project.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-3 p-3.5 rounded-[8px] bg-[#F6F6F6] dark:bg-[#1C1C1C] border border-[#E2E2E2] dark:border-[#262626]">
              <Info className="w-5 h-5 text-[#000000] dark:text-[#FFFFFF] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-[#000000] dark:text-[#FFFFFF] text-xs">
                  Independent Platform
                </h3>
                <p className="text-[#545454] dark:text-[#A3A3A3] mt-0.5 leading-relaxed">
                  CivicLens is an independent civic tech project and is not affiliated with any government agency or municipal authority.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-[8px] bg-[#F6F6F6] dark:bg-[#1C1C1C] border border-[#E2E2E2] dark:border-[#262626]">
              <Mail className="w-5 h-5 text-[#000000] dark:text-[#FFFFFF] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-[#000000] dark:text-[#FFFFFF] text-xs">
                  Email
                </h3>
                <a
                  href="mailto:contact@civiclens.org"
                  className="text-[#276EF1] hover:underline font-mono mt-0.5 inline-block"
                >
                  contact@civiclens.org
                </a>
              </div>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-7 p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-[#000000] dark:text-[#FFFFFF]">
              Send a Message
            </h2>
            <p className="text-xs text-[#545454] dark:text-[#A3A3A3] mt-1">
              Your message is saved and given a tracking reference number.
            </p>
          </div>

          {submittedRef && (
            <div className="p-4 rounded-[8px] bg-[#DFF5E8] text-[#05944F] text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Message received. Your reference number is <strong>{submittedRef}</strong>.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full h-11 px-3.5 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF] focus:outline-none focus:border-[#000000]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full h-11 px-3.5 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF] focus:outline-none focus:border-[#000000]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1.5">
                Subject
              </label>
              <input
                type="text"
                placeholder="Topic of your message"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full h-11 px-3.5 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF] focus:outline-none focus:border-[#000000]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#000000] dark:text-[#FFFFFF] mb-1.5">
                Message
              </label>
              <textarea
                rows={4}
                required
                placeholder="Write your question or feedback..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full p-3.5 text-xs rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] text-[#000000] dark:text-[#FFFFFF] focus:outline-none focus:border-[#000000] resize-y"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              icon={Send}
              className="w-full sm:w-auto"
            >
              Send Message
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default ContactPage;
