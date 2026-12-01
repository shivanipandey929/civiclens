import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const AlertContext = createContext(null);

export const AlertProvider = ({ children }) => {
  const [alerts, setAlerts] = useState([]);

  const showAlert = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random().toString();
    setAlerts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        setAlerts((prev) => prev.filter((a) => a.id !== id));
      }, duration);
    }
  }, []);

  const removeAlert = (id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      {/* Toast Notification Container */}
      <div className="fixed bottom-20 md:bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none">
        <AnimatePresence>
          {alerts.map((alert) => {
            let style = 'bg-[#000000] border border-[#262626] text-white';
            let icon = <Info className="w-5 h-5 text-[#276EF1] shrink-0" />;

            if (alert.type === 'success') {
              style = 'bg-[#000000] border border-[#262626] text-white';
              icon = <CheckCircle2 className="w-5 h-5 text-[#05944F] shrink-0" />;
            } else if (alert.type === 'error') {
              style = 'bg-[#E11900] border border-[#E11900] text-white';
              icon = <AlertCircle className="w-5 h-5 text-white shrink-0" />;
            } else if (alert.type === 'warning') {
              style = 'bg-[#000000] border border-[#B76E00] text-white';
              icon = <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0" />;
            }

            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className={`pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-[12px] shadow-xl ${style}`}
              >
                <div className="flex items-center gap-3">
                  {icon}
                  <p className="text-xs sm:text-sm font-medium leading-snug">{alert.message}</p>
                </div>
                <button
                  onClick={() => removeAlert(alert.id)}
                  className="opacity-75 hover:opacity-100 transition-opacity p-1 cursor-pointer"
                  aria-label="Dismiss notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};
