'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { dbService, Affiliate, Profile } from '@/lib/db';
import { 
  Share2, 
  MousePointerClick, 
  Coins, 
  Sparkles, 
  AlertCircle,
  Copy,
  Check,
  Award,
  ArrowRight,
  TrendingUp,
  FileCheck
} from 'lucide-react';

export default function AffiliateDashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<Profile | null>(null);
  const [affiliate, setAffiliate] = useState<Affiliate | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Formulaire d'inscription
  const [refCodeInput, setRefCodeInput] = useState('');
  const [registering, setRegistering] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadAffiliateData = async () => {
      try {
        const currentUser = await dbService.getCurrentUser();
        if (!currentUser) {
          router.push('/login?redirect=affiliate/dashboard');
          return;
        }

        setUser(currentUser);
        setRefCodeInput((currentUser.first_name || 'CODE').toUpperCase() + Math.floor(100 + Math.random() * 900));

        if (currentUser.role === 'Affilié') {
          const aff = await dbService.getAffiliateDetails(currentUser.id);
          setAffiliate(aff);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadAffiliateData();
  }, [router]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    const cleanCode = refCodeInput.trim().toUpperCase();
    if (!/^[A-Z0-9]{3,12}$/.test(cleanCode)) {
      setRegError("Le code doit contenir entre 3 et 12 caractères alphanumériques (uniquement lettres et chiffres).");
      return;
    }

    setRegistering(true);

    try {
      const newAff = await dbService.registerAsAffiliate(cleanCode);
      setAffiliate(newAff);
      // Mettre à jour le rôle local de l'utilisateur
      if (user) {
        setUser({ ...user, role: 'Affilié' });
      }
    } catch (err: any) {
      setRegError(err.message || "Ce code d'affilié est déjà pris.");
    } finally {
      setRegistering(false);
    }
  };

  const handleCopyCode = () => {
    if (!affiliate) return;
    navigator.clipboard.writeText(affiliate.referral_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-[#534AB7] border-t-transparent rounded-full animate-spin"></span>
        <p className="text-xs text-slate-400">Chargement de votre espace affiliation...</p>
      </div>
    );
  }

  // --- VUE INSCRIPTION SI NON AFFILIÉ ---
  if (!affiliate || user?.role !== 'Affilié') {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        
        {/* Onboarding Presentation */}
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 md:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#EF9F27]/10 text-[#EF9F27]">
              <Share2 className="w-6 h-6 animate-pulse" />
            </div>
            <h1 className="text-2xl font-black text-slate-900">Devenez Affilié SoukAfrique</h1>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Partagez les produits de la plateforme autour de vous et gagnez de l'argent sur chaque vente.
            </p>
          </div>

          {/* Grille des Commissions par grade */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border border-slate-200 p-4 rounded-xl text-center space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Niveau 1</span>
              <p className="font-extrabold text-slate-800 text-sm">🥉 Bronze</p>
              <p className="text-lg font-black text-[#EF9F27]">3%</p>
              <p className="text-[9px] text-slate-400 leading-normal">Commission de départ</p>
            </div>
            <div className="border border-[#EF9F27]/20 bg-[#EF9F27]/5 p-4 rounded-xl text-center space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Niveau 2</span>
              <p className="font-extrabold text-slate-800 text-sm">🥈 Argent</p>
              <p className="text-lg font-black text-[#EF9F27]">4%</p>
              <p className="text-[9px] text-slate-400 leading-normal">Dès 5 ventes converties</p>
            </div>
            <div className="border border-slate-200 p-4 rounded-xl text-center space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Niveau 3</span>
              <p className="font-extrabold text-slate-800 text-sm">🥇 Or</p>
              <p className="text-lg font-black text-[#EF9F27]">5%</p>
              <p className="text-[9px] text-slate-400 leading-normal">Dès 20 ventes converties</p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5">
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Choisissez votre code de parrainage personnalisé
                </label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Ex: ETOO9"
                    value={refCodeInput}
                    onChange={(e) => setRefCodeInput(e.target.value.replace(/[^A-Za-z0-9]/g, ''))}
                    disabled={registering}
                    className="input-souk flex-1 uppercase font-bold text-sm"
                    maxLength={12}
                    required
                  />
                  <button 
                    type="submit"
                    disabled={registering}
                    className="bg-[#EF9F27] hover:bg-[#d5891d] text-white px-6 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    {registering ? "Création..." : "Activer mon compte"}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Ce code sera inclus dans vos liens de produits (Ex: ?ref=<strong>{refCodeInput || 'CODE'}</strong>)
                </p>
              </div>

              {regError && (
                <div className="p-3 bg-[#E24B4A]/10 border border-[#E24B4A]/20 rounded-xl text-xs text-[#E24B4A] flex gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{regError}</span>
                </div>
              )}
            </form>
          </div>
        </div>

      </div>
    );
  }

  // --- VUE ACTIONS & STATS SI AFFILIÉ ---
  // Calcul pour progression
  const conversions = affiliate.conversions;
  const nextLevel = affiliate.level === 'Bronze' ? 'Argent' : affiliate.level === 'Argent' ? 'Or' : 'Maximum';
  const targetConvs = affiliate.level === 'Bronze' ? 5 : affiliate.level === 'Argent' ? 20 : 0;
  const progressPercent = targetConvs > 0 ? Math.min((conversions / targetConvs) * 100, 100) : 100;

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* En-tete */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Affiliation SoukAfrique</h1>
          <p className="text-xs text-slate-400 mt-1">Partagez vos liens et suivez vos gains de parrainage</p>
        </div>

        <Link 
          href="/affiliate/withdraw"
          className="inline-flex items-center gap-1 bg-[#EF9F27] hover:bg-[#d5891d] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-98"
        >
          <span>Retirer mes commissions</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* STATS EN GRILLE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Commissions accumulees */}
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Commissions disponibles</p>
            <p className="text-xl font-black text-[#EF9F27]">
              {affiliate.commissions_earned.toLocaleString()} <span className="text-xs font-semibold">XAF</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#EF9F27]/10 text-[#EF9F27] flex items-center justify-center">
            <Coins className="w-5 h-5" />
          </div>
        </div>

        {/* Clics */}
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Clics parrainés</p>
            <p className="text-xl font-black text-slate-800">
              {affiliate.clicks}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <MousePointerClick className="w-5 h-5" />
          </div>
        </div>

        {/* Ventes converties */}
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Conversions réussies</p>
            <p className="text-xl font-black text-[#1D9E75]">
              {affiliate.conversions}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#1D9E75]/10 text-[#1D9E75] flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* CODE & PROGRESSION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Code et Info parrainage (Gauche) */}
        <div className="lg:col-span-2 bg-white border border-[#E5E5E5] rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Votre Code Partenaire</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Partagez ce code ou utilisez-le pour parrainer vos proches</p>
          </div>

          <div className="flex gap-2 max-w-sm">
            <input 
              type="text" 
              readOnly 
              value={affiliate.referral_code}
              className="input-souk font-bold text-center tracking-wider text-slate-800 text-base py-2 flex-1 bg-slate-50 border-slate-200"
            />
            <button 
              onClick={handleCopyCode}
              className="bg-[#EF9F27] hover:bg-[#d5891d] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4.5 h-4.5" />}
              <span>{copied ? 'Copié' : 'Copier'}</span>
            </button>
          </div>

          {/* Comment ça marche */}
          <div className="border-t border-slate-100 pt-5 space-y-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#EF9F27]" />
              <span>Comment utiliser mon affiliation ?</span>
            </h4>
            
            <div className="text-xs text-slate-500 space-y-2 leading-relaxed">
              <p>
                1. Rendez-vous sur la fiche de n'importe quel produit en vente sur SoukAfrique.
              </p>
              <p>
                2. En bas de la page, vous trouverez votre <strong>Lien de Partage unique</strong> pré-rempli avec votre code.
              </p>
              <p>
                3. Copiez le lien et envoyez-le à vos amis (sur WhatsApp, Facebook, TikTok).
              </p>
              <p>
                4. Dès qu'un utilisateur achète en ayant ouvert votre lien, votre cagnotte est créditée de la commission correspondante !
              </p>
            </div>
          </div>
        </div>

        {/* NIVEAU & PROGRESSION (Droite) */}
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 space-y-5 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Niveau Affilié</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Votre rang définit votre taux de commission</p>
          </div>

          <div className="text-center py-4 space-y-2">
            <span className="text-5xl">
              {affiliate.level === 'Or' ? '👑' : affiliate.level === 'Argent' ? '🥈' : '🥉'}
            </span>
            <p className="text-lg font-black text-slate-800">{affiliate.level}</p>
            <p className="text-xs text-[#EF9F27] font-bold">
              Commission : {affiliate.level === 'Or' ? '5%' : affiliate.level === 'Argent' ? '4%' : '3%'}
            </p>
          </div>

          {/* Barre de progression */}
          {targetConvs > 0 ? (
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold text-slate-500">
                <span>Vers grade {nextLevel}</span>
                <span>{conversions} / {targetConvs} ventes</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2">
                <div 
                  className="bg-[#EF9F27] h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="bg-[#1D9E75]/10 border border-[#1D9E75]/20 text-[#1D9E75] text-[10px] font-bold rounded-xl p-3 text-center flex items-center justify-center gap-1.5">
              <FileCheck className="w-4 h-4" />
              <span>Niveau maximal atteint (5% de commission)</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
