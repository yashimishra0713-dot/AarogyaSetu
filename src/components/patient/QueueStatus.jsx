import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Users, Activity, Stethoscope, Zap, Timer, TrendingUp } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { sortQueue, formatWaitTime } from '../../lib/triage';

export default function QueueStatus() {
  const { queue, sortedQueue } = useApp();
  const { currentUser } = useAuth();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const myTokens = queue.filter(p => p.patientId === currentUser?.id);
  const activeQueue = sortedQueue.filter(p => p.status !== 'completed');

  return (
    <div className="space-y-4">
      {myTokens.length === 0 ? (
        <div className="card text-center py-10">
          <Activity className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No active tokens</p>
          <p className="text-sm text-gray-400 mt-1">Book a token to see your queue status here</p>
        </div>
      ) : (
        myTokens.map(token => {
          const pos = sortedQueue.findIndex(p => p.id === token.id);
          const waitMins = pos >= 0 ? pos * 10 : 0;
          const elapsed = Math.floor((now - new Date(token.createdAt).getTime()) / 60000);

          return (
            <motion.div
              key={token.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className={`card overflow-hidden ${
                token.priority === 'HIGH' ? 'border-red-200 dark:border-red-800' : ''
              }`}
            >
              {token.priority === 'HIGH' && (
                <div className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 -mx-6 -mt-6 mb-4 text-sm font-medium">
                  <Zap className="w-4 h-4" />
                  HIGH PRIORITY — You will be seen urgently
                </div>
              )}

              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-3xl font-black text-gray-900 dark:text-white">{token.tokenNumber}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{token.department}</p>
                </div>
                <span className={token.priority === 'HIGH' ? 'badge-high' : 'badge-normal'}>
                  {token.priority}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
                  <TrendingUp className="w-4 h-4 text-blue-500 mx-auto mb-1" />
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {pos >= 0 ? pos + 1 : '—'}
                  </p>
                  <p className="text-xs text-gray-400">Position</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
                  <Users className="w-4 h-4 text-teal-500 mx-auto mb-1" />
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {pos > 0 ? pos : '0'}
                  </p>
                  <p className="text-xs text-gray-400">Ahead</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
                  <Clock className="w-4 h-4 text-amber-500 mx-auto mb-1" />
                  <p className="text-sm font-bold text-gray-900 dark:text-white">
                    {formatWaitTime(waitMins)}
                  </p>
                  <p className="text-xs text-gray-400">Est. Wait</p>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <Stethoscope className="w-4 h-4 text-blue-500 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{token.assignedDoctor}</p>
                  <p className="text-xs text-gray-400">Assigned Doctor</p>
                </div>
                <div className="ml-auto flex items-center gap-1">
                  <StatusBadge status={token.status} />
                </div>
              </div>

              {token.status === 'waiting' && pos > 0 && (
                <div className="mt-3">
                  <CountdownTimer targetMins={waitMins} createdAt={token.createdAt} />
                </div>
              )}

              {token.status === 'called' && (
                <motion.div
                  animate={{ opacity: [1, 0.6, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="mt-3 bg-teal-500 text-white text-center rounded-xl py-2.5 font-semibold text-sm"
                >
                  Your name has been called! Please proceed to the doctor's room.
                </motion.div>
              )}

              {token.status === 'present' && (
                <div className="mt-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-center rounded-xl py-2.5 font-medium text-sm border border-blue-200 dark:border-blue-800">
                  You are checked in. Please wait in the consultation room.
                </div>
              )}
            </motion.div>
          );
        })
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-500" />
            Live Queue
          </h3>
          <span className="text-sm text-gray-400">{activeQueue.length} waiting</span>
        </div>
        <div className="space-y-2">
          {activeQueue.slice(0, 8).map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`flex items-center gap-3 p-3 rounded-xl ${
                p.patientId === currentUser?.id
                  ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                  : 'bg-gray-50 dark:bg-gray-800'
              }`}
            >
              <span className="text-sm font-bold text-gray-400 w-5 text-center">{i + 1}</span>
              <span className={p.priority === 'HIGH' ? 'badge-high' : 'badge-normal'}>
                {p.priority === 'HIGH' ? 'HIGH' : 'NRM'}
              </span>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex-1 truncate">
                {p.tokenNumber} — {p.patientName}
                {p.patientId === currentUser?.id && <span className="text-blue-500 ml-1 font-bold">(You)</span>}
              </span>
              <span className="text-xs text-gray-400">{p.department}</span>
              <StatusBadge status={p.status} />
            </motion.div>
          ))}
          {activeQueue.length === 0 && (
            <p className="text-center text-gray-400 text-sm py-4">Queue is empty</p>
          )}
        </div>
      </div>
    </div>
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

function CountdownTimer({ targetMins, createdAt }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const update = () => {
      const target = new Date(createdAt).getTime() + targetMins * 60 * 1000;
      const diff = target - Date.now();
      if (diff <= 0) { setTimeLeft('Due now'); return; }
      const m = Math.floor(diff / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${m}m ${s}s`);
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [targetMins, createdAt]);

  return (
    <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-xl px-3 py-2 border border-amber-200 dark:border-amber-800">
      <Timer className="w-4 h-4" />
      <span>Estimated time: <strong>{timeLeft}</strong></span>
    </div>
  );
}
