import { useState } from 'react';
import { motion } from 'framer-motion';
import Login from '../components/auth/Login';
import Signup from '../components/auth/Signup';
import { Activity, Bed, Users, Shield } from 'lucide-react';

export default function AuthPage() {
  const [mode, setMode] = useState('login');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex">
      <div className="hidden lg:flex flex-col justify-center px-16 flex-1 bg-gradient-to-br from-blue-600 to-teal-600">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-md"
        >
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
            <Activity className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-black text-white mb-4 leading-tight">
            AarogyaSetu
          </h1>
          <p className="text-blue-100 text-lg mb-8 leading-relaxed">
            Smart Hospital Ecosystem — AI-powered queue management, accessible healthcare for everyone.
          </p>

          <div className="space-y-4">
            {[
              { icon: Users, title: 'Smart Queue', desc: 'AI triage prioritizes critical patients automatically' },
              { icon: Bed, title: 'Resource Tracking', desc: 'Real-time hospital beds and oxygen monitoring' },
              { icon: Shield, title: 'Accessible Care', desc: 'Speech & sign language support for all patients' },
            ].map(f => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="flex items-start gap-4 bg-white/10 rounded-2xl p-4"
              >
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <f.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-white">{f.title}</p>
                  <p className="text-sm text-blue-100">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="flex items-center justify-center flex-1 p-6">
        {mode === 'login' ? (
          <Login onSwitch={() => setMode('signup')} />
        ) : (
          <Signup onSwitch={() => setMode('login')} />
        )}
      </div>
    </div>
  );
}
