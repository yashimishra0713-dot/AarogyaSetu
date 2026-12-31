import { useState } from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Users, Bed, Stethoscope, FileText, Activity, ChevronRight, TriangleAlert as AlertTriangle, TrendingUp, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import QueueManagement from '../components/admin/QueueManagement';
import DoctorManagement from '../components/admin/DoctorManagement';
import ResourceManagement from '../components/admin/ResourceManagement';
import PrescriptionForm from '../components/admin/PrescriptionForm';
import ResourceCard from '../components/shared/ResourceCard';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'queue', label: 'Queue', icon: Users },
  { id: 'doctors', label: 'Doctors', icon: Stethoscope },
  { id: 'resources', label: 'Resources', icon: Bed },
  { id: 'prescriptions', label: 'Prescriptions', icon: FileText },
];

export default function AdminDashboard() {
  const { currentUser } = useAuth();
  const { sortedQueue, queue, doctors, resources, notifications, prescriptions } = useApp();
  const [activeTab, setActiveTab] = useState('dashboard');

  const activePatients = sortedQueue.filter(p => p.status !== 'completed').length;
  const highPriority = sortedQueue.filter(p => p.priority === 'HIGH' && p.status !== 'completed').length;
  const availableDoctors = doctors.filter(d => d.isAvailable).length;
  const completedToday = queue.filter(p => p.status === 'completed').length;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between flex-wrap gap-4"
        >
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {greeting()}, {currentUser?.name?.split(' ')[0]}
            </h1>
            <p className="text-gray-500 text-sm mt-0.5 flex items-center gap-1.5">
              <Stethoscope className="w-4 h-4" />
              Admin / Doctor Portal · AarogyaSetu
            </p>
          </div>
          <PrescriptionForm />
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Active Queue', value: activePatients, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
            { label: 'High Priority', value: highPriority, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20' },
            { label: 'Doctors Available', value: `${availableDoctors}/${doctors.length}`, icon: Stethoscope, color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-900/20' },
            { label: 'Completed Today', value: completedToday, icon: TrendingUp, color: 'text-gray-600', bg: 'bg-gray-50 dark:bg-gray-800' },
          ].map(stat => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card flex flex-col gap-2"
            >
              <div className={`w-9 h-9 ${stat.bg} rounded-xl flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-gray-500">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {highPriority > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl px-4 py-3"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </motion.div>
            <p className="text-sm font-semibold text-red-700 dark:text-red-300">
              {highPriority} HIGH PRIORITY patient{highPriority > 1 ? 's' : ''} in queue — immediate attention required
            </p>
          </motion.div>
        )}

        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-2xl overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.id === 'queue' && activePatients > 0 && (
                <span className="bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded-full ml-1">
                  {activePatients}
                </span>
              )}
            </button>
          ))}
        </div>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 space-y-4">
                <h2 className="font-semibold text-gray-900 dark:text-white">Queue Overview</h2>
                <QueueManagement />
              </div>
              <div className="space-y-4">
                <h2 className="font-semibold text-gray-900 dark:text-white">Quick Stats</h2>
                <DoctorManagement />

                {notifications.length > 0 && (
                  <div className="card">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm flex items-center gap-2">
                      <Activity className="w-4 h-4 text-blue-500" />
                      Activity Log
                    </h3>
                    <div className="space-y-2">
                      {notifications.slice(0, 5).map(n => (
                        <div key={n.id} className={`flex items-start gap-2 p-2 rounded-xl text-xs ${
                          n.type === 'urgent' ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400' :
                          n.type === 'success' ? 'bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400' :
                          'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0 ${
                            n.type === 'urgent' ? 'bg-red-500' : n.type === 'success' ? 'bg-teal-500' : 'bg-gray-400'
                          }`} />
                          <span>{n.message}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          {activeTab === 'queue' && <QueueManagement />}
          {activeTab === 'doctors' && <DoctorManagement />}
          {activeTab === 'resources' && <ResourceManagement />}
          {activeTab === 'prescriptions' && <PrescriptionList prescriptions={prescriptions} />}
        </motion.div>
      </div>
    </div>
  );
}

function PrescriptionList({ prescriptions }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-900 dark:text-white">All Prescriptions</h2>
        <PrescriptionForm />
      </div>
      {prescriptions.length === 0 ? (
        <div className="card text-center py-10">
          <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500">No prescriptions yet</p>
        </div>
      ) : (
        prescriptions.map((rx, i) => (
          <motion.div
            key={rx.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="card"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{rx.patientName}</p>
                <p className="text-sm text-gray-500">{rx.diagnosis}</p>
                <p className="text-xs text-gray-400 mt-1">
                  By {rx.doctorName} · {new Date(rx.date).toLocaleDateString('en-IN')}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 px-2 py-1 rounded-full font-medium">
                  {rx.medications?.length || 0} medications
                </span>
                {rx.labTests?.length > 0 && (
                  <p className="text-xs text-gray-400 mt-1">{rx.labTests.length} lab test{rx.labTests.length > 1 ? 's' : ''}</p>
                )}
              </div>
            </div>
          </motion.div>
        ))
      )}
    </div>
  );
}
