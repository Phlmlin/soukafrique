'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { dbService } from '@/lib/db';
import { Phone, LogIn, AlertCircle } from 'lucide-react';

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || 'home';
  
  const [phone, setPhone] = useState('');
  const [prefix, setPrefix] = useState('+237'); // Cameroun par defaut
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Nettoyer et valider le numero de telephone
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^\d{8,15}$/.test(cleanPhone)) {
      setError("Veuillez saisir un numéro de téléphone valide (entre 8 et 15 chiffres).");
      return;
    }

    const fullPhoneNumber = `${prefix}${cleanPhone}`;
    setLoading(true);

    try {
      const res = await dbService.loginWithPhone(fullPhoneNumber);
      if (res.success) {
        // Rediriger vers la page de verification avec le numero de telephone dans l'URL
        router.push(`/verify?phone=${encodeURIComponent(fullPhoneNumber)}&redirect=${encodeURIComponent(redirect)}`);
      }
    } catch (err: any) {
      setError(err.message || "Une erreur s'est produite lors de la connexion.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await dbService.loginWithGoogle();
      if (res.success) {
        router.push(`/${redirect}`);
      }
    } catch (err: any) {
      setError(err.message || "Une erreur s'est produite avec Google.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-100px)] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white border border-[#E5E5E5] rounded-2xl shadow-sm p-6 md:p-8 animate-fade-in">
        
        {/* En-tete du Formulaire */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center bg-[#534AB7] text-white w-12 h-12 rounded-2xl text-xl font-bold mb-3 shadow-md">
            SA
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Connexion à SoukAfrique</h2>
          <p className="text-sm text-slate-400 mt-1">Accédez à votre compte ou créez-en un en quelques secondes</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#E24B4A]/10 border border-[#E24B4A]/20 rounded-xl text-xs text-[#E24B4A] flex gap-2 items-start">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Formulaire Telephone */}
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Numéro de téléphone
            </label>
            <div className="flex gap-2">
              {/* Selecteur de prefixe */}
              <select 
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                className="input-souk font-semibold bg-slate-50 border-r-0 cursor-pointer"
                style={{ width: '90px' }}
              >
                <option value="+237">🇨🇲 +237</option>
                <option value="+241">🇬🇦 +241</option>
                <option value="+242">🇨🇬 +242</option>
                <option value="+236">🇨🇫 +236</option>
                <option value="+235">🇹🇩 +235</option>
                <option value="+240">🇬🇶 +240</option>
              </select>

              {/* Champ Saisie */}
              <div className="relative flex-1">
                <input 
                  type="tel" 
                  placeholder="Ex: 670123456"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={loading}
                  className="input-souk w-full pl-10"
                  required
                />
                <Phone className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-[13px]" />
              </div>
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#534AB7] hover:bg-[#423a9d] text-white py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 cursor-pointer shadow-sm"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                <span>Recevoir le code OTP</span>
              </>
            )}
          </button>
        </form>

        {/* Separateur */}
        <div className="relative flex py-4 items-center mb-6">
          <div className="flex-grow border-t border-slate-200"></div>
          <span className="flex-shrink mx-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">ou</span>
          <div className="flex-grow border-t border-slate-200"></div>
        </div>

        {/* Connexion Google */}
        <button 
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-[#E5E5E5] py-3.5 rounded-xl font-semibold transition-all shadow-sm active:scale-99 cursor-pointer"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
          </svg>
          <span>Continuer avec Google</span>
        </button>

        {/* Note de bas de page */}
        <p className="text-[10px] text-slate-400 text-center mt-6 leading-relaxed">
          En continuant, vous acceptez nos conditions générales d'utilisation. SoukAfrique sécurise vos données et utilise des OTP pour simplifier votre connexion.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-[#534AB7] border-t-transparent rounded-full animate-spin"></span>
        <p className="text-xs text-slate-400">Chargement de la page de connexion...</p>
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  );
}
