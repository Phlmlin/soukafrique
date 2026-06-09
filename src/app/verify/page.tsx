'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { dbService } from '@/lib/db';
import { ShieldCheck, AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function VerifyPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const phone = searchParams.get('phone') || '';
  const redirect = searchParams.get('redirect') || 'home';

  const [otp, setOtp] = useState(['', '', '', '']);
  const [countdown, setCountdown] = useState(45);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // References pour passer d'une case a l'autre automatiquement
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ];

  // Effet pour gerer le compte a rebours
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Si pas de numero dans l'url, rediriger vers login
  useEffect(() => {
    if (!phone) {
      router.push('/login');
    }
  }, [phone, router]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return; // Seuls les chiffres sont autorises

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1); // Ne garder que le dernier caractere saisi
    setOtp(newOtp);

    // Passer au champ suivant si saisi
    if (value && index < 3) {
      inputRefs[index + 1].current?.focus();
    }

    // Lancer la soumission automatique si tous les champs sont remplis
    if (value && index === 3 && newOtp.every(val => val !== '')) {
      const fullCode = newOtp.join('');
      handleVerification(fullCode);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Revenir en arriere si touche Backspace pressee sur un champ vide
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handleVerification = async (code: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await dbService.verifyOTP(code);
      if (res.success) {
        router.push(`/${redirect}`);
      }
    } catch (err: any) {
      setError(err.message || "Code incorrect.");
      // Réinitialiser les champs de saisie en cas d'erreur
      setOtp(['', '', '', '']);
      inputRefs[0].current?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = () => {
    setCountdown(45);
    setOtp(['', '', '', '']);
    setError(null);
    dbService.loginWithPhone(phone); // Relance le processus simule
    inputRefs[0].current?.focus();
  };

  return (
    <div className="min-h-[calc(100vh-100px)] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white border border-[#E5E5E5] rounded-2xl shadow-sm p-6 md:p-8 animate-fade-in">
        
        {/* Retour au login */}
        <Link href="/login" className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 text-sm font-semibold mb-6">
          <ArrowLeft className="w-4 h-4" />
          <span>Modifier le numéro</span>
        </Link>

        {/* En-tete */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center bg-[#1D9E75]/10 text-[#1D9E75] w-12 h-12 rounded-2xl text-xl font-bold mb-3">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Vérification du numéro</h2>
          <p className="text-sm text-slate-400 mt-1.5 leading-normal">
            Saisissez le code de vérification envoyé au <br />
            <strong className="text-slate-700">{phone}</strong>
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#E24B4A]/10 border border-[#E24B4A]/20 rounded-xl text-xs text-[#E24B4A] flex gap-2 items-start">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 4 Cases OTP */}
        <div className="flex justify-center gap-3 mb-8">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={inputRefs[index]}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              disabled={loading}
              className="w-14 h-16 text-center text-2xl font-bold border border-[#E5E5E5] rounded-xl focus:border-[#534AB7] focus:ring-4 focus:ring-[#534AB7]/10 outline-none bg-white transition-all"
            />
          ))}
        </div>

        {/* Bouton de confirmation au cas ou le remplissage auto ne marche pas */}
        <button
          onClick={() => handleVerification(otp.join(''))}
          disabled={loading || otp.some(digit => digit === '')}
          className="w-full bg-[#534AB7] hover:bg-[#423a9d] text-white py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 cursor-pointer shadow-sm mb-6"
        >
          {loading ? (
            <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          ) : (
            <span>Confirmer le code</span>
          )}
        </button>

        {/* Countdown / Renvoyer le code */}
        <div className="text-center text-xs">
          {countdown > 0 ? (
            <p className="text-slate-400 font-medium">
              Renvoyer un code dans <strong className="text-[#534AB7]">{countdown}s</strong>
            </p>
          ) : (
            <button
              onClick={handleResendCode}
              className="text-[#534AB7] hover:underline font-bold bg-transparent border-0 cursor-pointer"
            >
              Renvoyer le code OTP
            </button>
          )}
        </div>

        {/* Note de demonstration */}
        <div className="mt-8 p-3 bg-amber-50 rounded-xl border border-amber-200/50 text-[10px] text-amber-700 leading-normal">
          💡 <strong>Mode Démo :</strong> Saisissez le code de vérification <strong>1234</strong> pour vous connecter.
        </div>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-[#534AB7] border-t-transparent rounded-full animate-spin"></span>
        <p className="text-xs text-slate-400">Chargement de la page de vérification...</p>
      </div>
    }>
      <VerifyPageContent />
    </Suspense>
  );
}
