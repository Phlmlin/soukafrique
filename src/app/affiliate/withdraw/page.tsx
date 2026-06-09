'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { dbService, Affiliate, Profile } from '@/lib/db';
import { ArrowLeft, Wallet, AlertCircle, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';

export default function AffiliateWithdrawPage() {
  const router = useRouter();

  const [user, setUser] = useState<Profile | null>(null);
  const [affiliate, setAffiliate] = useState<Affiliate | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Formulaire de retrait
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'Airtel Money' | 'Moov Money'>('Airtel Money');
  const [phone, setPhone] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);
  
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const loadWithdrawData = async () => {
      try {
        const currentUser = await dbService.getCurrentUser();
        if (!currentUser) {
          router.push('/login?redirect=affiliate/withdraw');
          return;
        }

        if (currentUser.role !== 'Affilié') {
          router.push('/affiliate/dashboard');
          return;
        }

        setUser(currentUser);
        setPhone(currentUser.phone);

        const aff = await dbService.getAffiliateDetails(currentUser.id);
        setAffiliate(aff);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadWithdrawData();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const amountNum = parseFloat(amount);

    if (isNaN(amountNum) || amountNum < 2000) {
      setError("Le montant minimal pour effectuer un retrait est de 2 000 XAF.");
      return;
    }

    if (affiliate && amountNum > affiliate.commissions_earned) {
      setError("Fonds insuffisants. Vous ne pouvez pas retirer plus que vos commissions disponibles.");
      return;
    }

    setWithdrawing(true);

    try {
      // Simulation reseau
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const res = await dbService.withdrawAffiliateCommissions(amountNum, method, phone);
      if (res.success) {
        setSuccessMsg(res.message);
        // Mettre à jour les commissions locales
        if (affiliate) {
          setAffiliate({
            ...affiliate,
            commissions_earned: affiliate.commissions_earned - amountNum
          });
        }
        setAmount('');
      }
    } catch (err: any) {
      setError(err.message || "La demande a échoué. Veuillez réessayer.");
    } finally {
      setWithdrawing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-[#534AB7] border-t-transparent rounded-full animate-spin"></span>
        <p className="text-xs text-slate-400">Chargement de la page de retrait...</p>
      </div>
    );
  }

  if (!affiliate) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-[#E24B4A]">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="font-bold text-slate-800 text-lg">Compte affilié non trouvé</h2>
        <Link href="/affiliate/dashboard" className="inline-block btn-primary px-5 py-2.5 text-sm">
          Retour au tableau de bord
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
      
      {/* Retour dashboard */}
      <Link href="/affiliate/dashboard" className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 text-sm font-semibold">
        <ArrowLeft className="w-4 h-4" />
        <span>Retour au tableau de bord</span>
      </Link>

      <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 md:p-8 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Demande de Retrait</h2>
          <p className="text-xs text-slate-400 mt-1">Transférez vos commissions d'affiliation vers votre compte Mobile Money</p>
        </div>

        {/* Solde Disponible */}
        <div className="bg-[#EF9F27]/10 border border-[#EF9F27]/20 rounded-2xl p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Commissions Disponibles</p>
            <p className="text-2xl font-black text-[#EF9F27]">
              {affiliate.commissions_earned.toLocaleString()} <span className="text-sm font-bold">XAF</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#EF9F27]/15 text-[#EF9F27] flex items-center justify-center">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        {error && (
          <div className="p-4 bg-[#E24B4A]/10 border border-[#E24B4A]/20 rounded-xl text-xs text-[#E24B4A] flex gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-4 bg-[#1D9E75]/10 border border-[#1D9E75]/20 rounded-xl text-xs text-[#1D9E75] flex gap-2">
            <CheckCircle2 className="w-4.5 h-4.5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Montant à retirer */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Montant à retirer (Minimum 2 000 XAF)
            </label>
            <input 
              type="number" 
              placeholder="Ex: 5000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={withdrawing}
              className="input-souk w-full text-sm font-bold"
              required
            />
          </div>

          {/* Méthode de retrait */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className={`border-2 rounded-xl p-4 flex items-center gap-3 cursor-pointer transition-all ${
              method === 'Airtel Money' 
                ? 'border-[#534AB7] bg-[#534AB7]/5' 
                : 'border-[#E5E5E5] bg-white hover:bg-slate-50'
            }`}>
              <input 
                type="radio" 
                name="withdrawMethod" 
                checked={method === 'Airtel Money'}
                onChange={() => setMethod('Airtel Money')}
                className="sr-only"
              />
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                method === 'Airtel Money' ? 'border-[#534AB7]' : 'border-slate-300'
              }`}>
                {method === 'Airtel Money' && <div className="w-2 h-2 rounded-full bg-[#534AB7]" />}
              </div>
              <span className="font-bold text-xs text-slate-800">Airtel Money</span>
            </label>

            <label className={`border-2 rounded-xl p-4 flex items-center gap-3 cursor-pointer transition-all ${
              method === 'Moov Money' 
                ? 'border-[#534AB7] bg-[#534AB7]/5' 
                : 'border-[#E5E5E5] bg-white hover:bg-slate-50'
            }`}>
              <input 
                type="radio" 
                name="withdrawMethod" 
                checked={method === 'Moov Money'}
                onChange={() => setMethod('Moov Money')}
                className="sr-only"
              />
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                method === 'Moov Money' ? 'border-[#534AB7]' : 'border-slate-300'
              }`}>
                {method === 'Moov Money' && <div className="w-2 h-2 rounded-full bg-[#534AB7]" />}
              </div>
              <span className="font-bold text-xs text-slate-800">Moov Money</span>
            </label>
          </div>

          {/* Numéro de réception */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Numéro Mobile Money de réception
            </label>
            <input 
              type="tel" 
              placeholder="Ex: +237670112233"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={withdrawing}
              className="input-souk w-full text-sm"
              required
            />
          </div>

          {/* Bouton de confirmation */}
          <button 
            type="submit"
            disabled={withdrawing || parseFloat(amount) < 2000 || !amount}
            className="w-full bg-[#EF9F27] hover:bg-[#d5891d] text-white py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 cursor-pointer shadow-sm pt-4 flex justify-center items-center gap-2"
          >
            {withdrawing ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>Traitement en cours...</span>
              </>
            ) : (
              <span>Envoyer la demande de retrait</span>
            )}
          </button>

        </form>

        {/* Notes d'assistance */}
        <div className="bg-slate-50 border border-slate-200/50 rounded-xl p-4 space-y-2 text-[10px] text-slate-500 leading-normal">
          <p className="font-bold text-slate-700 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            Conditions de versement
          </p>
          <ul className="list-disc pl-4 space-y-1">
            <li>Le montant minimal requis est de 2 000 XAF.</li>
            <li>Aucun frais de transaction n'est appliqué sur les retraits de commission.</li>
            <li>Les fonds sont crédités sur votre compte sous un délai de 24 à 48 heures ouvrables après validation par nos équipes.</li>
          </ul>
        </div>
      </div>

    </div>
  );
}
