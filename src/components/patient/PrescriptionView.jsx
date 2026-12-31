import { motion } from 'framer-motion';
import { FileText, Pill, FlaskConical, Calendar, User, Stethoscope } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export default function PrescriptionView() {
  const { prescriptions } = useApp();
  const { currentUser } = useAuth();

  const myRx = prescriptions.filter(rx => rx.patientId === currentUser?.id);

  if (myRx.length === 0) {
    return (
      <div className="card text-center py-10">
        <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
        <p className="text-gray-500 font-medium">No prescriptions yet</p>
        <p className="text-sm text-gray-400 mt-1">Your prescriptions will appear here after consultation</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {myRx.map((rx, i) => (
        <motion.div
          key={rx.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="card"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">{rx.diagnosis}</h3>
                <p className="text-xs text-gray-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(rx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{rx.doctorName}</p>
              <p className="text-xs text-gray-400">Prescribing Doctor</p>
            </div>
          </div>

          {rx.medications && rx.medications.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Pill className="w-4 h-4 text-teal-500" />
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Medications</p>
              </div>
              <div className="space-y-2">
                {rx.medications.map((med, j) => (
                  <div
                    key={j}
                    className="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-3 border border-teal-100 dark:border-teal-800"
                  >
                    <div className="flex items-start justify-between">
                      <p className="font-semibold text-sm text-gray-900 dark:text-white">{med.name}</p>
                      <span className="text-xs text-teal-600 dark:text-teal-400 font-medium">{med.duration}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {med.dosage} · {med.frequency}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {rx.labTests && rx.labTests.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <FlaskConical className="w-4 h-4 text-blue-500" />
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Lab Tests Ordered</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {rx.labTests.map((test, j) => (
                  <span
                    key={j}
                    className="text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 px-3 py-1.5 rounded-full font-medium"
                  >
                    {test}
                  </span>
                ))}
              </div>
            </div>
          )}

          {rx.notes && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">Doctor's Notes</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">{rx.notes}</p>
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}
