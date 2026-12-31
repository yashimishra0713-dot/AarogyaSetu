import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Plus, Trash2, X, CircleCheck as CheckCircle, Pill, FlaskConical } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

const INITIAL_PATIENTS = [
  { id: 'u2', name: 'Rahul Verma' },
];

const LAB_TEST_OPTIONS = [
  'Complete Blood Count (CBC)',
  'Blood Glucose (Fasting)',
  'Liver Function Test (LFT)',
  'Kidney Function Test (KFT)',
  'Thyroid Profile',
  'Lipid Profile',
  'Urine Routine',
  'Chest X-Ray',
  'ECG',
  'Ultrasound Abdomen',
  'HbA1c',
  'Vitamin D',
  'Vitamin B12',
];

export default function PrescriptionForm() {
  const { addPrescription, queue } = useApp();
  const { currentUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    patientId: '',
    patientName: '',
    diagnosis: '',
    notes: '',
    medications: [{ name: '', dosage: '', frequency: '', duration: '' }],
    labTests: [],
  });
  const [newTest, setNewTest] = useState('');

  const patients = [
    ...INITIAL_PATIENTS,
    ...queue.filter(p => p.patientId).map(p => ({ id: p.patientId, name: p.patientName })),
  ].filter((v, i, arr) => arr.findIndex(x => x.id === v.id) === i);

  const addMed = () =>
    setForm(p => ({ ...p, medications: [...p.medications, { name: '', dosage: '', frequency: '', duration: '' }] }));

  const removeMed = (i) =>
    setForm(p => ({ ...p, medications: p.medications.filter((_, j) => j !== i) }));

  const updateMed = (i, field, val) =>
    setForm(p => ({
      ...p,
      medications: p.medications.map((m, j) => j === i ? { ...m, [field]: val } : m),
    }));

  const addLabTest = (test) => {
    if (!test.trim() || form.labTests.includes(test)) return;
    setForm(p => ({ ...p, labTests: [...p.labTests, test] }));
    setNewTest('');
  };

  const removeTest = (t) =>
    setForm(p => ({ ...p, labTests: p.labTests.filter(x => x !== t) }));

  const handleSubmit = (e) => {
    e.preventDefault();
    addPrescription({
      ...form,
      doctorName: currentUser?.name || 'Dr. Unknown',
    });
    setDone(true);
  };

  const handleClose = () => {
    setOpen(false);
    setDone(false);
    setForm({
      patientId: '',
      patientName: '',
      diagnosis: '',
      notes: '',
      medications: [{ name: '', dosage: '', frequency: '', duration: '' }],
      labTests: [],
    });
  };

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary">
        <FileText className="w-4 h-4" />
        Write Prescription
      </button>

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
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-gray-100 dark:border-gray-800"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">Write Prescription</h2>
                  </div>
                  <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {!done ? (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Patient</label>
                      <select
                        className="input"
                        value={form.patientId}
                        onChange={e => {
                          const p = patients.find(x => x.id === e.target.value);
                          setForm(prev => ({ ...prev, patientId: e.target.value, patientName: p?.name || '' }));
                        }}
                        required
                      >
                        <option value="">Select patient...</option>
                        {patients.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Diagnosis</label>
                      <input
                        className="input"
                        value={form.diagnosis}
                        onChange={e => setForm(p => ({ ...p, diagnosis: e.target.value }))}
                        placeholder="e.g. Acute Gastritis"
                        required
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                          <Pill className="w-4 h-4 text-teal-500" /> Medications
                        </label>
                        <button type="button" onClick={addMed} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                          <Plus className="w-3 h-3" /> Add
                        </button>
                      </div>
                      <div className="space-y-2">
                        {form.medications.map((med, i) => (
                          <div key={i} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 space-y-2">
                            <div className="flex gap-2">
                              <input
                                className="input text-sm py-2"
                                value={med.name}
                                onChange={e => updateMed(i, 'name', e.target.value)}
                                placeholder="Medicine name"
                                required
                              />
                              {form.medications.length > 1 && (
                                <button type="button" onClick={() => removeMed(i)} className="text-red-400 hover:text-red-600 flex-shrink-0">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              <input
                                className="input text-sm py-2"
                                value={med.dosage}
                                onChange={e => updateMed(i, 'dosage', e.target.value)}
                                placeholder="Dosage"
                                required
                              />
                              <input
                                className="input text-sm py-2"
                                value={med.frequency}
                                onChange={e => updateMed(i, 'frequency', e.target.value)}
                                placeholder="Frequency"
                                required
                              />
                              <input
                                className="input text-sm py-2"
                                value={med.duration}
                                onChange={e => updateMed(i, 'duration', e.target.value)}
                                placeholder="Duration"
                                required
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1 mb-2">
                        <FlaskConical className="w-4 h-4 text-blue-500" /> Lab Tests
                      </label>
                      <div className="flex gap-2 mb-2">
                        <select
                          className="input py-2 text-sm"
                          value={newTest}
                          onChange={e => setNewTest(e.target.value)}
                        >
                          <option value="">Select lab test...</option>
                          {LAB_TEST_OPTIONS.map(t => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => addLabTest(newTest)}
                          className="btn-secondary px-3"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {form.labTests.map(t => (
                          <span key={t} className="flex items-center gap-1 text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 px-2 py-1 rounded-full">
                            {t}
                            <button type="button" onClick={() => removeTest(t)}>
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Notes</label>
                      <textarea
                        className="input resize-none"
                        rows={2}
                        value={form.notes}
                        onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                        placeholder="Additional instructions..."
                      />
                    </div>

                    <button type="submit" className="btn-primary w-full justify-center py-3">
                      Issue Prescription
                    </button>
                  </form>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-6 space-y-3"
                  >
                    <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/30 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle className="w-9 h-9 text-teal-500" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Prescription Issued</h3>
                    <p className="text-sm text-gray-500">The prescription has been added to the patient's records.</p>
                    <button onClick={handleClose} className="btn-primary mx-auto">Done</button>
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
