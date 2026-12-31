import { HIGH_PRIORITY_KEYWORDS } from './mockData';

// AI-based keyword triage system
export function assessPriority(symptoms) {
  if (!symptoms) return 'NORMAL';
  const lower = symptoms.toLowerCase();
  const isHigh = HIGH_PRIORITY_KEYWORDS.some(keyword => lower.includes(keyword));
  return isHigh ? 'HIGH' : 'NORMAL';
}

// Sort queue: HIGH priority first (sorted by time), then NORMAL (FIFO)
export function sortQueue(queue) {
  const active = queue.filter(p => p.status !== 'completed');
  const highPriority = active
    .filter(p => p.priority === 'HIGH')
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const normalPriority = active
    .filter(p => p.priority === 'NORMAL')
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  return [...highPriority, ...normalPriority];
}

// Calculate waiting time in minutes
export function calcWaitingTime(position) {
  return position * 10;
}

// Generate token number
export function generateToken(queue) {
  const count = queue.length + 1;
  return `TKN-${String(count).padStart(3, '0')}`;
}

// Format waiting time display
export function formatWaitTime(minutes) {
  if (minutes === 0) return 'Your turn now!';
  if (minutes < 60) return `~${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `~${h}h ${m}m` : `~${h}h`;
}

// Auto assign doctor by department
export function assignDoctor(department, doctors) {
  const available = doctors.filter(
    d => d.isAvailable && d.department === department
  );
  if (available.length > 0) return available[0].name;
  const anyAvailable = doctors.find(d => d.isAvailable);
  return anyAvailable ? anyAvailable.name : 'To Be Assigned';
}
