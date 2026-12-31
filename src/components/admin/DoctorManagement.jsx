import { motion } from 'framer-motion';
import { Stethoscope, CircleCheck as CheckCircle, Circle as XCircle, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function DoctorManagement() {
  const { doctors, toggleDoctorAvailability, sortedQueue } = useApp();

  const getDoctorPatients = (name) =>
    sortedQueue.filter(p => p.assignedDoctor === name && p.status !== 'completed').length;

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <Stethoscope className="w-5 h-5 text-blue-500" />
        <h2 className="font-semibold text-gray-900 dark:text-white">Doctor Availability</h2>
      </div>
      <div className="space-y-3">
        {doctors.map((doc, i) => (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
              doc.isAvailable
                ? 'bg-teal-50 dark:bg-teal-900/20 border-teal-200 dark:border-teal-800'
                : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-70'
            }`}
          >
            <div className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm ${
              doc.isAvailable ? 'bg-teal-500' : 'bg-gray-400'
            }`}>
              {doc.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 dark:text-white text-sm">{doc.name}</p>
              <p className="text-xs text-gray-500">{doc.department}</p>
              <p className="text-xs text-gray-400">{doc.qualification}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Users className="w-3 h-3" />
                <span>{getDoctorPatients(doc.name)} pending</span>
              </div>
              <button
                onClick={() => toggleDoctorAvailability(doc.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  doc.isAvailable
                    ? 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 hover:bg-teal-200 dark:hover:bg-teal-900/50'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {doc.isAvailable ? (
                  <><CheckCircle className="w-3.5 h-3.5" /> Available</>
                ) : (
                  <><XCircle className="w-3.5 h-3.5" /> Unavailable</>
                )}
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
