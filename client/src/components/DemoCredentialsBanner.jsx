import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { User, Shield } from 'lucide-react';

const DemoCredentialsBanner = () => {
  const { user, quickDemoLogin } = useAuth();
  const { showAlert } = useAlert();

  const handleQuickLogin = async (role) => {
    try {
      await quickDemoLogin(role);
      showAlert(`Switched session to demo ${role}`, 'success');
    } catch (err) {
      showAlert(`Demo login failed: ${err.message}`, 'error');
    }
  };

  return (
    <div className="bg-white border-b border-slate-200 text-xs px-4 py-2">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="text-slate-600">
          <span className="font-semibold text-slate-900">Demo accounts:</span> Select a role to test workflows with pre-seeded Mumbai data.
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => handleQuickLogin('citizen')}
            className={`btn-secondary h-8 px-2.5 text-xs ${
              user?.role === 'citizen' ? 'border-primary text-primary font-semibold' : ''
            }`}
          >
            <User className="w-3.5 h-3.5 mr-1" />
            Citizen
          </button>

          <button
            onClick={() => handleQuickLogin('admin')}
            className={`btn-secondary h-8 px-2.5 text-xs ${
              user?.role === 'admin' ? 'border-primary text-primary font-semibold' : ''
            }`}
          >
            <Shield className="w-3.5 h-3.5 mr-1" />
            Admin
          </button>

          <button
            onClick={() => handleQuickLogin('field')}
            className={`btn-secondary h-8 px-2.5 text-xs ${
              user?.role === 'field' ? 'border-primary text-primary font-semibold' : ''
            }`}
          >
            <Shield className="w-3.5 h-3.5 mr-1" />
            Field Officer
          </button>
        </div>
      </div>
    </div>
  );
};

export default DemoCredentialsBanner;
