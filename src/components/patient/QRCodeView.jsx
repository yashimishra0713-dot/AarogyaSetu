import { useRef } from 'react';
import { motion } from 'framer-motion';
import { QrCode, Download, Share2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { QRCodeSVG } from 'qrcode.react';

export default function QRCodeView() {
  const { queue } = useApp();
  const { currentUser } = useAuth();
  const qrRef = useRef(null);

  const myTokens = queue.filter(
    p => p.patientId === currentUser?.id && p.status !== 'completed'
  );

  if (myTokens.length === 0) {
    return (
      <div className="card text-center py-10">
        <QrCode className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
        <p className="text-gray-500 font-medium">No active QR codes</p>
        <p className="text-sm text-gray-400 mt-1">Book a token to generate your QR code</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {myTokens.map(token => {
        const qrData = JSON.stringify({
          tokenId: token.id,
          tokenNumber: token.tokenNumber,
          patientName: token.patientName,
          department: token.department,
          priority: token.priority,
        });

        return (
          <motion.div
            key={token.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">{token.tokenNumber}</h3>
                <p className="text-sm text-gray-500">{token.department}</p>
              </div>
              <span className={token.priority === 'HIGH' ? 'badge-high' : 'badge-normal'}>
                {token.priority}
              </span>
            </div>

            <div className="flex justify-center mb-4">
              <div className="p-4 bg-white rounded-2xl shadow-sm border border-gray-100">
                <QRCodeSVG
                  ref={qrRef}
                  value={qrData}
                  size={160}
                  level="M"
                  includeMargin={false}
                  fgColor="#1e40af"
                />
              </div>
            </div>

            <p className="text-center text-sm text-gray-500 mb-4">
              Show this QR code at the reception to mark your presence
            </p>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                <p className="text-xs text-gray-400">Patient</p>
                <p className="font-medium text-gray-900 dark:text-white truncate">{token.patientName}</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                <p className="text-xs text-gray-400">Doctor</p>
                <p className="font-medium text-gray-900 dark:text-white truncate">{token.assignedDoctor}</p>
              </div>
            </div>

            <div className="mt-3 text-center">
              <p className="text-xs text-gray-400 font-mono break-all">{token.id}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
