import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  INITIAL_QUEUE,
  INITIAL_DOCTORS,
  INITIAL_RESOURCES,
  INITIAL_PRESCRIPTIONS,
} from '../lib/mockData';
import { sortQueue, generateToken, assessPriority, assignDoctor } from '../lib/triage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [queue, setQueue] = useState(() => {
    const saved = localStorage.getItem('aarogya_queue');
    return saved ? JSON.parse(saved) : INITIAL_QUEUE;
  });
  const [doctors, setDoctors] = useState(() => {
    const saved = localStorage.getItem('aarogya_doctors');
    return saved ? JSON.parse(saved) : INITIAL_DOCTORS;
  });
  const [resources, setResources] = useState(() => {
    const saved = localStorage.getItem('aarogya_resources');
    return saved ? JSON.parse(saved) : INITIAL_RESOURCES;
  });
  const [prescriptions, setPrescriptions] = useState(() => {
    const saved = localStorage.getItem('aarogya_prescriptions');
    return saved ? JSON.parse(saved) : INITIAL_PRESCRIPTIONS;
  });
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    localStorage.setItem('aarogya_queue', JSON.stringify(queue));
  }, [queue]);
  useEffect(() => {
    localStorage.setItem('aarogya_doctors', JSON.stringify(doctors));
  }, [doctors]);
  useEffect(() => {
    localStorage.setItem('aarogya_resources', JSON.stringify(resources));
  }, [resources]);
  useEffect(() => {
    localStorage.setItem('aarogya_prescriptions', JSON.stringify(prescriptions));
  }, [prescriptions]);

  const addNotification = useCallback((message, type = 'info') => {
    const n = { id: Date.now(), message, type, timestamp: new Date().toISOString() };
    setNotifications(prev => [n, ...prev].slice(0, 20));
    console.log(`[AarogyaSetu Notification] [${type.toUpperCase()}] ${message}`);
  }, []);

  const addToQueue = useCallback((formData, patientId = null) => {
    const priority = assessPriority(formData.symptoms);
    const assignedDoctor = assignDoctor(formData.department, doctors);
    const token = generateToken(queue);
    const entry = {
      id: `q${Date.now()}`,
      tokenNumber: token,
      patientName: formData.name,
      age: parseInt(formData.age),
      symptoms: formData.symptoms,
      department: formData.department,
      priority,
      status: 'waiting',
      assignedDoctor,
      createdAt: new Date().toISOString(),
      patientId,
      phone: formData.phone || '',
    };
    setQueue(prev => [...prev, entry]);
    addNotification(
      `Token ${token} issued. Priority: ${priority}. ${priority === 'HIGH' ? 'You will be seen urgently!' : 'Estimated wait: ~' + (sortQueue([...queue, entry]).findIndex(p => p.id === entry.id) * 10) + ' min'}`,
      priority === 'HIGH' ? 'urgent' : 'info'
    );
    console.log(`[Mock SMS to ${formData.phone}] Token ${token} booked. Priority: ${priority}`);
    return entry;
  }, [queue, doctors, addNotification]);

  const callNextPatient = useCallback(() => {
    const sorted = sortQueue(queue);
    const next = sorted.find(p => p.status === 'waiting');
    if (!next) return null;
    setQueue(prev =>
      prev.map(p => p.id === next.id ? { ...p, status: 'called' } : p)
    );
    addNotification(`Calling: ${next.patientName} (${next.tokenNumber})`, 'success');
    console.log(`[Mock WhatsApp to ${next.phone}] ${next.patientName}, please proceed to the doctor's room.`);
    return next;
  }, [queue, addNotification]);

  const markPresent = useCallback((id) => {
    setQueue(prev =>
      prev.map(p => p.id === id ? { ...p, status: 'present' } : p)
    );
    const patient = queue.find(p => p.id === id);
    if (patient) addNotification(`${patient.patientName} marked as present`, 'success');
  }, [queue, addNotification]);

  const markCompleted = useCallback((id) => {
    setQueue(prev =>
      prev.map(p => p.id === id ? { ...p, status: 'completed' } : p)
    );
    const patient = queue.find(p => p.id === id);
    if (patient) addNotification(`${patient.patientName} consultation completed`, 'info');
  }, [queue, addNotification]);

  const emergencyBump = useCallback((id) => {
    setQueue(prev => {
      const patient = prev.find(p => p.id === id);
      if (!patient) return prev;
      const updated = { ...patient, priority: 'HIGH', createdAt: new Date(0).toISOString() };
      return prev.map(p => p.id === id ? updated : p);
    });
    const patient = queue.find(p => p.id === id);
    if (patient) addNotification(`EMERGENCY: ${patient.patientName} bumped to top of queue!`, 'urgent');
  }, [queue, addNotification]);

  const toggleDoctorAvailability = useCallback((id) => {
    setDoctors(prev =>
      prev.map(d => d.id === id ? { ...d, isAvailable: !d.isAvailable } : d)
    );
  }, []);

  const updateResources = useCallback((updates) => {
    setResources(prev => ({ ...prev, ...updates, lastUpdated: new Date().toISOString() }));
    addNotification('Hospital resources updated', 'info');
  }, [addNotification]);

  const addPrescription = useCallback((data) => {
    const rx = {
      id: `rx${Date.now()}`,
      ...data,
      date: new Date().toISOString(),
    };
    setPrescriptions(prev => [rx, ...prev]);
    addNotification(`Prescription added for ${data.patientName}`, 'success');
    return rx;
  }, [addNotification]);

  const sortedQueue = sortQueue(queue);

  return (
    <AppContext.Provider value={{
      queue,
      sortedQueue,
      doctors,
      resources,
      prescriptions,
      notifications,
      addToQueue,
      callNextPatient,
      markPresent,
      markCompleted,
      emergencyBump,
      toggleDoctorAvailability,
      updateResources,
      addPrescription,
      addNotification,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
