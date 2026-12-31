import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CameraOff, Hand, Loader } from 'lucide-react';

const MOCK_SIGNS = [
  'Pain', 'Help', 'Yes', 'No', 'Water', 'Medicine',
  'Doctor', 'Emergency', 'Headache', 'Chest pain', 'Stomach',
];

export default function SignDetection() {
  const [isActive, setIsActive] = useState(false);
  const [detectedSign, setDetectedSign] = useState('');
  const [history, setHistory] = useState([]);
  const [cameraError, setCameraError] = useState('');
  const [loading, setLoading] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);

  const startCamera = async () => {
    try {
      setLoading(true);
      setCameraError('');
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsActive(true);
      setLoading(false);

      intervalRef.current = setInterval(() => {
        const sign = MOCK_SIGNS[Math.floor(Math.random() * MOCK_SIGNS.length)];
        setDetectedSign(sign);
        setHistory(prev => [{ sign, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 10));
        console.log(`[Sign Detection Mock] Detected gesture: ${sign}`);
      }, 3000);
    } catch (err) {
      setCameraError('Camera access denied. Using simulation mode.');
      setLoading(false);
      setIsActive(true);
      intervalRef.current = setInterval(() => {
        const sign = MOCK_SIGNS[Math.floor(Math.random() * MOCK_SIGNS.length)];
        setDetectedSign(sign);
        setHistory(prev => [{ sign, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 10));
      }, 3000);
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    clearInterval(intervalRef.current);
    setIsActive(false);
    setDetectedSign('');
  };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
      clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Hand className="w-5 h-5 text-blue-500" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Sign Language Detection</h3>
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={isActive ? stopCamera : startCamera}
          disabled={loading}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            isActive
              ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {loading ? (
            <><Loader className="w-4 h-4 animate-spin" /> Starting...</>
          ) : isActive ? (
            <><CameraOff className="w-4 h-4" /> Stop Detection</>
          ) : (
            <><Camera className="w-4 h-4" /> Enable Sign Detection</>
          )}
        </motion.button>
      </div>

      <AnimatePresence>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-3"
          >
            <div className="relative bg-gray-900 rounded-2xl overflow-hidden aspect-video">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {cameraError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-800">
                  <div className="grid grid-cols-3 gap-2 opacity-20">
                    {Array(9).fill(0).map((_, i) => (
                      <div key={i} className="w-12 h-12 bg-gray-600 rounded-lg" />
                    ))}
                  </div>
                  <p className="absolute text-gray-400 text-xs text-center px-4">{cameraError}</p>
                </div>
              )}
              <div className="absolute top-3 left-3">
                <motion.span
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="flex items-center gap-1.5 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full"
                >
                  <span className="w-1.5 h-1.5 bg-white rounded-full" />
                  LIVE
                </motion.span>
              </div>
              <AnimatePresence mode="wait">
                {detectedSign && (
                  <motion.div
                    key={detectedSign}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute bottom-3 left-3 right-3"
                  >
                    <div className="bg-black/70 backdrop-blur-sm text-white rounded-xl px-4 py-2 flex items-center gap-2">
                      <Hand className="w-4 h-4 text-teal-400" />
                      <span className="font-bold text-lg">{detectedSign}</span>
                      <span className="text-xs text-gray-400 ml-auto">Detected</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {history.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-400 mb-2">Detection History</p>
                <div className="flex flex-wrap gap-2">
                  {history.map((h, i) => (
                    <motion.span
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-lg font-medium"
                    >
                      {h.sign}
                      <span className="text-gray-400 ml-1 font-normal">{h.time}</span>
                    </motion.span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
