import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, User, Calendar, Stethoscope, ClipboardList, X, CircleCheck as CheckCircle, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { DEPARTMENTS } from '../../lib/mockData';
import { assessPriority } from '../../lib/triage';
import SpeechToText from '../shared/SpeechToText';

export default function BookToken({ onBooked }) {
  const { addToQueue } = useApp();
  const { currentUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: currentUser?.name || '',
    age: '',
    symptoms: '',
    department: 'General Medicine',
    phone: currentUser?.phone || '',
  });
  const [booked, setBooked] = useState(null);
  const priority = assessPriority(form.symptoms);

  const handleSubmit = (e) => {
    e.preventDefault();
    const entry = addToQueue(form, currentUser?.id);
    setBooked(entry);
    if (onBooked) onBooked(entry);
  };

  const handleClose = () => {
    setOpen(false);
    setBooked(null);
    setForm({ name: currentUser?.name || '', age: '', symptoms: '', department: 'General Medicine', phone: currentUser?.phone || '' });
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setOpen(true)}
        className="btn-primary text-base px-6 py-3"
      >
        <Plus className="w-5 h-5" />
        Book Token
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && handleClose()}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto border border-gray-100 dark:border-gray-800"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                      <ClipboardList className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">Book Appointment Token</h2>
                  </div>
                  <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {!booked ? (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        <User className="w-4 h-4 inline mr-1" />Full Name
                      </label>
                      <input
                        className="input"
                        value={form.name}
                        onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                        placeholder="Patient full name"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        <Calendar className="w-4 h-4 inline mr-1" />Age
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="120"
                        className="input"
                        value={form.age}
                        onChange={e => setForm(p => ({ ...p, age: e.target.value }))}
                        placeholder="Age in years"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        <Stethoscope className="w-4 h-4 inline mr-1" />Department
                      </label>
                      <select
                        className="input"
                        value={form.department}
                        onChange={e => setForm(p => ({ ...p, department: e.target.value }))}
                      >
                        {DEPARTMENTS.map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Symptoms / Complaint
                      </label>
                      <textarea
                        className="input resize-none"
                        rows={3}
                        value={form.symptoms}
                        onChange={e => setForm(p => ({ ...p, symptoms: e.target.value }))}
                        placeholder="Describe your symptoms..."
                        required
                      />
                      <div className="mt-2">
                        <SpeechToText onText={text => setForm(p => ({ ...p, symptoms: text }))} />
                      </div>
                    </div>

                    {form.symptoms && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex items-center gap-2 p-3 rounded-xl text-sm font-medium ${
                          priority === 'HIGH'
                            ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800'
                            : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800'
                        }`}
                      >
                        <Zap className="w-4 h-4" />
                        AI Triage: <span className="font-bold">{priority} PRIORITY</span>
                        {priority === 'HIGH' && <span className="ml-1 text-xs">(Urgent keywords detected)</span>}
                      </motion.div>
                    )}

                    <button type="submit" className="btn-primary w-full justify-center py-3">
                      <ClipboardList className="w-5 h-5" />
                      Confirm Booking
                    </button>
                  </form>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-4 space-y-4"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', delay: 0.1 }}
                      className="w-20 h-20 bg-teal-100 dark:bg-teal-900/30 rounded-full flex items-center justify-center mx-auto"
                    >
                      <CheckCircle className="w-10 h-10 text-teal-500" />
                    </motion.div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">Token Booked!</h3>
                      <p className="text-gray-500 mt-1">{booked.patientName}</p>
                    </div>
                    <div className={`p-4 rounded-2xl ${
                      booked.priority === 'HIGH'
                        ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                        : 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                    }`}>
                      <p className="text-3xl font-black text-gray-900 dark:text-white">{booked.tokenNumber}</p>
                      <p className="text-sm text-gray-500 mt-1">{booked.department}</p>
                      <span className={`inline-block mt-2 text-xs font-bold px-3 py-1 rounded-full ${
                        booked.priority === 'HIGH' ? 'badge-high' : 'badge-normal'
                      }`}>
                        {booked.priority} PRIORITY
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">Doctor: {booked.assignedDoctor}</p>
                    <button onClick={handleClose} className="btn-primary w-full justify-center">
                      View Queue Status
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
