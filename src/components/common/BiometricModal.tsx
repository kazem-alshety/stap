import React, { useState } from 'react';
import { Fingerprint, CheckCircle, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const BiometricModal: React.FC = () => {
  const { isBiometricModalOpen, biometricPromptTitle, closeBiometricModal, confirmBiometricSuccess } = useApp();
  const [isScanning, setIsScanning] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isBiometricModalOpen) return null;

  const handleSimulateScan = () => {
    setIsScanning(true);
    // Simulate fingerprint recognition scan delay
    setTimeout(() => {
      setIsScanning(false);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        confirmBiometricSuccess();
      }, 700);
    }, 1100);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/20 bg-slate-900/90 p-6 text-white shadow-2xl backdrop-blur-2xl text-center">
        {/* Close Button */}
        <button
          onClick={closeBiometricModal}
          className="absolute top-4 left-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Icon */}
        <div className="flex justify-center mb-4">
          <div className="p-3 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-400">
            <ShieldCheck className="w-8 h-8" />
          </div>
        </div>

        <h3 className="text-xl font-bold mb-1 text-white">التحقق بالبصمة الحيوية</h3>
        <p className="text-sm text-indigo-200 mb-6">{biometricPromptTitle}</p>

        {/* Scanner Circle Area */}
        <div className="relative flex flex-col items-center justify-center my-6">
          <div
            onClick={!isScanning && !isSuccess ? handleSimulateScan : undefined}
            className={`relative w-28 h-28 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all duration-300 select-none ${
              isSuccess
                ? 'border-emerald-400 bg-emerald-500/20 shadow-[0_0_30px_rgba(52,211,153,0.6)]'
                : isScanning
                ? 'border-cyan-400 bg-cyan-500/10 shadow-[0_0_25px_rgba(6,182,212,0.5)] scale-105'
                : 'border-indigo-400/50 hover:border-indigo-400 bg-white/5 hover:bg-white/10 shadow-[0_0_20px_rgba(99,102,241,0.3)]'
            }`}
          >
            {/* Animated Laser Line */}
            {isScanning && (
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_12px_#22d3ee] animate-bounce" />
            )}

            {isSuccess ? (
              <CheckCircle className="w-14 h-14 text-emerald-400 animate-in zoom-in duration-300" />
            ) : (
              <Fingerprint
                className={`w-14 h-14 transition-colors ${
                  isScanning ? 'text-cyan-300 animate-pulse' : 'text-indigo-400'
                }`}
              />
            )}
          </div>

          <p className="mt-4 text-xs font-medium text-slate-300">
            {isSuccess
              ? 'تم التحقق بنجاح!'
              : isScanning
              ? 'جاري فحص البصمة ومطابقة الهوية...'
              : 'اضغط على رمز البصمة للمصادقة وتأكيد الإجراء'}
          </p>
        </div>

        {/* Action Button */}
        <button
          onClick={handleSimulateScan}
          disabled={isScanning || isSuccess}
          className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white font-bold shadow-lg shadow-indigo-500/30 transition disabled:opacity-60"
        >
          {isScanning ? 'جاري التحقق...' : 'تأكيد البصمة الآن'}
        </button>
      </div>
    </div>
  );
};
