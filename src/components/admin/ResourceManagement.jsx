import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bed, Wind, Activity, Plus, Minus, Save, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INITIAL_RESOURCES } from '../../lib/mockData';

export default function ResourceManagement() {
  const { resources, updateResources } = useApp();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...resources });

  const handleSave = () => {
    updateResources(form);
    setEditing(false);
  };

  const handleReset = () => {
    updateResources(INITIAL_RESOURCES);
    setForm(INITIAL_RESOURCES);
    setEditing(false);
  };

  const adjust = (key, delta) => {
    setForm(prev => ({
      ...prev,
      [key]: Math.max(0, Math.min(prev[key + 'Total'] || 9999, (prev[key] || 0) + delta)),
    }));
  };

  const fields = [
    { key: 'bedsAvailable', totalKey: 'bedsTotal', label: 'Hospital Beds', icon: Bed, color: 'blue' },
    { key: 'oxygenCylinders', totalKey: 'oxygenTotal', label: 'O₂ Cylinders', icon: Wind, color: 'teal' },
    { key: 'icuBeds', totalKey: 'icuTotal', label: 'ICU Beds', icon: Activity, color: 'amber' },
    { key: 'ventilators', totalKey: 'ventilatorsTotal', label: 'Ventilators', icon: Wind, color: 'red' },
  ];

  const colorMap = {
    blue: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400', bar: 'bg-blue-500' },
    teal: { bg: 'bg-teal-100 dark:bg-teal-900/30', text: 'text-teal-600 dark:text-teal-400', bar: 'bg-teal-500' },
    amber: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400', bar: 'bg-amber-500' },
    red: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400', bar: 'bg-red-500' },
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Bed className="w-5 h-5 text-blue-500" />
          Resource Management
        </h2>
        <div className="flex gap-2">
          <button
            onClick={handleReset}
            className="btn-secondary text-xs py-1.5 px-3"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset
          </button>
          {editing ? (
            <button onClick={handleSave} className="btn-primary text-xs py-1.5 px-3">
              <Save className="w-3.5 h-3.5" />
              Save
            </button>
          ) : (
            <button onClick={() => setEditing(true)} className="btn-secondary text-xs py-1.5 px-3">
              Edit Resources
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {fields.map(({ key, totalKey, label, icon: Icon, color }) => {
          const c = colorMap[color];
          const val = editing ? form[key] : resources[key];
          const total = resources[totalKey];
          const pct = Math.round((val / total) * 100);

          return (
            <motion.div
              key={key}
              layout
              className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-9 h-9 ${c.bg} rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${c.text}`} />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
                </div>
                {editing ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => adjust(key, -1)}
                      className="w-7 h-7 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-600"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className={`text-xl font-black ${c.text} w-10 text-center`}>{val}</span>
                    <button
                      onClick={() => adjust(key, 1)}
                      className="w-7 h-7 bg-white dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-600"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <span className={`text-2xl font-black ${c.text}`}>{val}</span>
                )}
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
                <motion.div
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.5 }}
                  className={`h-full ${c.bar} rounded-full`}
                />
              </div>
              <p className="text-xs text-gray-400 mt-1.5">{val} / {total} available ({pct}%)</p>
            </motion.div>
          );
        })}
      </div>

      <p className="text-xs text-gray-400 mt-3 text-right">
        Last updated: {new Date(resources.lastUpdated).toLocaleTimeString()}
      </p>
    </div>
  );
}
