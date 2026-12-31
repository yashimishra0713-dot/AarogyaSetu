import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, MessageSquare, X, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function PhoneModal() {
  const { showPhoneModal, updatePhone, setShowPhoneModal } = useAuth();
  const [phone, setPhone] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setSaved(true);
    setTimeout(() => {
      updatePhone(phone);
    }, 1200);
  };

  const handleSkip = () => {
    setShowPhoneModal(false);
  };

  return (
    <AnimatePresence>
      {showPhoneModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm p-6 border border-gray-100 dark:border-gray-800"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/30 rounded-2xl flex items-center justify-center">
                <Bell className="w-6 h-6 text-teal-600 dark:text-teal-400" />
              </div>
              <button
                onClick={handleSkip}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!saved ? (
              <>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                  Stay Notified
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
                  We will send your queue status, turn updates, and doctor notifications to your phone.
                </p>

                <form onSubmit={handleSave} className="space-y-4">
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="tel"
                      className="input pl-10"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      required
                    />
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <MessageSquare className="w-3 h-3" />
                    <span>WhatsApp & SMS notifications will be simulated</span>
                  </div>

                  <div className="flex gap-3">
                    <button type="submit" className="btn-primary flex-1 justify-center">
                      Save & Continue
                    </button>
                    <button type="button" onClick={handleSkip} className="btn-secondary">
                      Skip
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-4"
              >
                <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Phone className="w-8 h-8 text-teal-500" />
                </div>
                <p className="font-semibold text-gray-900 dark:text-white">Phone Saved!</p>
                <p className="text-sm text-gray-500 mt-1">You will receive updates at {phone}</p>
                <p className="text-xs text-teal-500 mt-2 font-medium">Check console for simulated SMS</p>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
