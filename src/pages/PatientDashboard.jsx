import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, QrCode, FileText, Bed, Wind,
  Activity, User, Hand, Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import BookToken from '../components/patient/BookToken';
import QueueStatus from '../components/patient/QueueStatus';
import QRCodeView from '../components/patient/QRCodeView';
import PrescriptionView from '../components/patient/PrescriptionView';
import ResourceCard from '../components/shared/ResourceCard';
import SignDetection from '../components/shared/SignDetection';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'queue', label: 'My Queue', icon: Activity },
  { id: 'qr', label: 'QR Code', icon: QrCode },
  { id: 'prescriptions', label: 'Prescriptions', icon: FileText },
  { id: 'accessibility', label: 'Accessibility', icon: Hand },
];

export default function PatientDashboard() {
  const { currentUser } = useAuth();
  const { queue, resources, sortedQueue, notifications } = useApp();
  const [activeTab, setActiveTab] = useState('dashboard');

  const myTokens = queue.filter(p => p.patientId === currentUser?.id && p.status !== 'completed');
  const totalInQueue = sortedQueue.filter(p => p.status !== 'completed').length;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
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
              <User className="w-4 h-4" />
              Patient Portal · AarogyaSetu
            </p>
          </div>
          <BookToken />
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'My Tokens', value: myTokens.length, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', icon: Activity },
            { label: 'Queue Length', value: totalInQueue, color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-900/20', icon: Clock },
            { label: 'Beds Available', value: resources.bedsAvailable, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20', icon: Bed },
            { label: 'O₂ Cylinders', value: resources.oxygenCylinders, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20', icon: Wind },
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-4">
                <h2 className="font-semibold text-gray-900 dark:text-white">My Queue Status</h2>
                <QueueStatus />
              </div>
              <div className="space-y-4">
                <h2 className="font-semibold text-gray-900 dark:text-white">Hospital Resources</h2>
                <div className="grid grid-cols-2 gap-3">
                  <ResourceCard
                    label="Hospital Beds"
                    icon={Bed}
                    value={resources.bedsAvailable}
                    total={resources.bedsTotal}
                    color="blue"
                  />
                  <ResourceCard
                    label="O₂ Cylinders"
                    icon={Wind}
                    value={resources.oxygenCylinders}
                    total={resources.oxygenTotal}
                    color="teal"
                  />
                  <ResourceCard
                    label="ICU Beds"
                    icon={Activity}
                    value={resources.icuBeds}
                    total={resources.icuTotal}
                    color="amber"
                  />
                  <ResourceCard
                    label="Ventilators"
                    icon={Wind}
                    value={resources.ventilators}
                    total={resources.ventilatorsTotal}
                    color="red"
                  />
                </div>

                {notifications.length > 0 && (
                  <div className="card">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Recent Alerts</h3>
                    <div className="space-y-2">
                      {notifications.slice(0, 4).map(n => (
                        <div key={n.id} className={`flex items-start gap-2 p-2.5 rounded-xl text-sm ${
                          n.type === 'urgent' ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300' :
                          n.type === 'success' ? 'bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300' :
                          'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                            n.type === 'urgent' ? 'bg-red-500' : n.type === 'success' ? 'bg-teal-500' : 'bg-blue-500'
                          }`} />
                          <p>{n.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          {activeTab === 'queue' && <QueueStatus />}
          {activeTab === 'qr' && <QRCodeView />}
          {activeTab === 'prescriptions' && <PrescriptionView />}
          {activeTab === 'accessibility' && (
            <div className="card">
              <SignDetection />
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
