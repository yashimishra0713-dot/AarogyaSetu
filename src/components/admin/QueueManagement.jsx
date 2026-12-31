import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, ChevronRight, CircleCheck as CheckCircle, UserCheck, Zap, Clock, TriangleAlert as AlertTriangle, ListFilter as Filter, Search, QrCode } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatWaitTime } from '../../lib/triage';

export default function QueueManagement() {
  const { sortedQueue, queue, callNextPatient, markPresent, markCompleted, emergencyBump } = useApp();
  const [filter, setFilter] = useState('active');
  const [search, setSearch] = useState('');
  const [scanInput, setScanInput] = useState('');
  const [scanResult, setScanResult] = useState('');

  const handleScan = (e) => {
    e.preventDefault();
    if (!scanInput.trim()) return;
    const found = queue.find(
      p => p.tokenNumber.toLowerCase() === scanInput.toLowerCase() ||
           p.id === scanInput
    );
    if (found) {
      markPresent(found.id);
      setScanResult(`✓ ${found.patientName} (${found.tokenNumber}) marked as PRESENT`);
    } else {
      setScanResult(`✗ Token "${scanInput}" not found`);
    }
    setScanInput('');
    setTimeout(() => setScanResult(''), 4000);
  };

  const filtered = sortedQueue.filter(p => {
    const matchSearch = !search ||
      p.patientName.toLowerCase().includes(search.toLowerCase()) ||
      p.tokenNumber.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === 'all' ? true :
      filter === 'active' ? p.status !== 'completed' :
      filter === 'high' ? p.priority === 'HIGH' :
      filter === 'completed' ? p.status === 'completed' :
      p.status === filter;
    return matchSearch && matchFilter;
  });

  const activeCount = sortedQueue.filter(p => p.status !== 'completed').length;
  const highCount = sortedQueue.filter(p => p.priority === 'HIGH' && p.status !== 'completed').length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'In Queue', value: activeCount, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'High Priority', value: highCount, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20' },
          { label: 'Completed', value: sortedQueue.filter(p => p.status === 'completed').length, color: 'text-gray-500', bg: 'bg-gray-50 dark:bg-gray-800' },
        ].map(s => (
          <div key={s.label} className={`card ${s.bg} border-0`}>
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex items-center gap-2 mb-3">
          <QrCode className="w-5 h-5 text-blue-500" />
          <h3 className="font-semibold text-gray-900 dark:text-white">QR / Token Scan</h3>
        </div>
        <form onSubmit={handleScan} className="flex gap-2">
          <input
            className="input flex-1"
            placeholder="Enter token number (e.g. TKN-001) or scan QR..."
            value={scanInput}
            onChange={e => setScanInput(e.target.value)}
          />
          <button type="submit" className="btn-primary">Mark Present</button>
        </form>
        <AnimatePresence>
          {scanResult && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`mt-2 text-sm font-medium ${
                scanResult.startsWith('✓') ? 'text-teal-600 dark:text-teal-400' : 'text-red-500'
              }`}
            >
              {scanResult}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              className="input pl-9 py-2"
              placeholder="Search patients..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            {['active', 'high', 'present', 'completed', 'all'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize ${
                  filter === f
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            Patient Queue
          </h3>
          <button
            onClick={callNextPatient}
            className="btn-primary text-sm"
          >
            <ChevronRight className="w-4 h-4" />
            Call Next
          </button>
        </div>

        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p>No patients found</p>
            </div>
          ) : (
            filtered.map((patient, i) => (
              <QueueCard
                key={patient.id}
                patient={patient}
                index={i}
                onMarkPresent={() => markPresent(patient.id)}
                onMarkCompleted={() => markCompleted(patient.id)}
                onEmergencyBump={() => emergencyBump(patient.id)}
                onCallNext={() => callNextPatient()}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function QueueCard({ patient, index, onMarkPresent, onMarkCompleted, onEmergencyBump }) {
  const [expanded, setExpanded] = useState(false);
  const waitMins = index * 10;

  const statusColors = {
    waiting: 'border-l-amber-400',
    called: 'border-l-teal-500',
    present: 'border-l-blue-500',
    completed: 'border-l-gray-300',
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03 }}
      className={`border-l-4 ${statusColors[patient.status] || statusColors.waiting} bg-gray-50 dark:bg-gray-800 rounded-r-xl overflow-hidden`}
    >
      <div
        className="flex items-center gap-3 p-3 cursor-pointer"
        onClick={() => setExpanded(v => !v)}
      >
        <span className="text-sm font-bold text-gray-400 w-5">{index + 1}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-gray-900 dark:text-white truncate">{patient.patientName}</span>
            <span className={patient.priority === 'HIGH' ? 'badge-high' : 'badge-normal'}>
              {patient.priority === 'HIGH' ? 'HIGH' : 'NRM'}
            </span>
            {patient.priority === 'HIGH' && (
              <AlertTriangle className="w-3 h-3 text-red-500 flex-shrink-0" />
            )}
          </div>
          <p className="text-xs text-gray-400 truncate">
            {patient.tokenNumber} · {patient.department} · Age {patient.age}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <StatusBadge status={patient.status} />
          <span className="text-xs text-gray-400 hidden sm:block">
            {patient.status === 'waiting' ? formatWaitTime(waitMins) : ''}
          </span>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 space-y-3">
              <div className="bg-white dark:bg-gray-700 rounded-xl p-3 text-sm space-y-2">
                <div className="flex items-start gap-2">
                  <span className="text-gray-400 text-xs w-20 flex-shrink-0">Symptoms:</span>
                  <span className="text-gray-700 dark:text-gray-200">{patient.symptoms}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-xs w-20">Doctor:</span>
                  <span className="text-gray-700 dark:text-gray-200">{patient.assignedDoctor}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-xs w-20">Phone:</span>
                  <span className="text-gray-700 dark:text-gray-200">{patient.phone || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-xs w-20">Booked:</span>
                  <span className="text-gray-700 dark:text-gray-200">
                    {new Date(patient.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              </div>

              {patient.status !== 'completed' && (
                <div className="flex flex-wrap gap-2">
                  {patient.status === 'waiting' && (
                    <button
                      onClick={onMarkPresent}
                      className="btn-success text-xs py-1.5"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Mark Present
                    </button>
                  )}
                  {(patient.status === 'waiting' || patient.status === 'called' || patient.status === 'present') && (
                    <button
                      onClick={onMarkCompleted}
                      className="btn-primary text-xs py-1.5"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      Complete
                    </button>
                  )}
                  {patient.status === 'waiting' && patient.priority !== 'HIGH' && (
                    <button
                      onClick={onEmergencyBump}
                      className="btn-danger text-xs py-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Emergency Bump
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function StatusBadge({ status }) {
  const map = {
    waiting: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    called: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
    present: 'badge-present',
    completed: 'badge-completed',
  };
  return (
    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${map[status] || map.waiting}`}>
      {status}
    </span>
  );
}
