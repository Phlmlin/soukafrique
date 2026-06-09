import React from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Wallet, 
  Percent, 
  ArrowRight, 
  ShoppingBag, 
  Users,
  ChevronRight
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col justify-between">
      {/* SECTION HERO */}
      <main className="flex-grow max-w-6xl mx-auto px-4 py-12 md:py-20 flex flex-col items-center text-center justify-center">
        
        {/* Badge Zone */}
        <div className="inline-flex items-center gap-2 bg-[#534AB7]/10 text-[#534AB7] px-4 py-1.5 rounded-full text-xs font-bold mb-6 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-[#1D9E75] animate-pulse"></span>
          Marché Officiel Zone CEMAC (XAF)
        </div>

        {/* Titre Principal */}
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-950 max-w-4xl leading-tight mb-6">
          Connectez l'Afrique Centrale avec <span className="text-[#534AB7]">SoukAfrique</span>
        </h1>

        {/* Descriptif */}
        <p className="text-lg md:text-xl text-slate-600 max-w-2xl mb-10 leading-relaxed">
          La marketplace de confiance dédiée à la zone CEMAC. Vendez vos produits, achetez en toute sécurité avec Mobile Money et gagnez des commissions grâce à notre programme d'affiliation.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mb-16 justify-center">
          <Link 
            href="/login" 
            className="flex items-center justify-center gap-2 bg-[#534AB7] hover:bg-[#423a9d] text-white px-8 py-4 rounded-xl font-bold text-base transition-all shadow-md active:scale-98"
          >
            <span>Commencer</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link 
            href="/login" 
            className="flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-800 border border-[#E5E5E5] px-8 py-4 rounded-xl font-bold text-base transition-all shadow-sm"
          >
            <span>Découvrir les produits</span>
            <ShoppingBag className="w-5 h-5 text-[#1D9E75]" />
          </Link>
        </div>

        {/* SECTION CARACTÉRISTIQUES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl text-left">
          
          {/* Card 1: Vendeurs Vérifiés */}
          <div className="bg-white border border-[#E5E5E5] p-6 rounded-2xl shadow-sm transition-all hover:translate-y-[-2px] hover:shadow-md">
            <div className="w-12 h-12 bg-[#1D9E75]/10 rounded-xl flex items-center justify-center mb-5">
              <ShieldCheck className="w-7 h-7 text-[#1D9E75]" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Vendeurs Vérifiés (KYC)</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Nous vérifions l'identité et l'existence légale de chaque boutique pour éliminer les fraudes et garantir des transactions sereines.
            </p>
          </div>

          {/* Card 2: Mobile Money */}
          <div className="bg-white border border-[#E5E5E5] p-6 rounded-2xl shadow-sm transition-all hover:translate-y-[-2px] hover:shadow-md">
            <div className="w-12 h-12 bg-[#534AB7]/10 rounded-xl flex items-center justify-center mb-5">
              <Wallet className="w-7 h-7 text-[#534AB7]" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Airtel Money & Moov Money</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Payez et recevez vos fonds directement sur vos comptes Mobile Money locaux avec un prélèvement transparent de 2% de frais de service.
            </p>
          </div>

          {/* Card 3: Affiliation */}
          <div className="bg-white border border-[#E5E5E5] p-6 rounded-2xl shadow-sm transition-all hover:translate-y-[-2px] hover:shadow-md">
            <div className="w-12 h-12 bg-[#EF9F27]/10 rounded-xl flex items-center justify-center mb-5">
              <Percent className="w-7 h-7 text-[#EF9F27]" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">3% à 5% de Commission</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Partagez les liens des produits et touchez des revenus passifs sur chaque vente convertie grâce à notre système d'affiliation multiniveau.
            </p>
          </div>

        </div>

        {/* Bannière CEMAC Express */}
        <div className="mt-16 bg-white border border-[#E5E5E5] rounded-2xl p-6 w-full max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-6 text-left">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-[#EF9F27]/15 text-[#EF9F27] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Vous souhaitez vendre sur SoukAfrique ?</p>
              <p className="text-xs text-slate-500 mt-0.5">Ouvrez votre boutique et commencez à vendre vos produits dans toute la zone CEMAC.</p>
            </div>
          </div>
          <Link 
            href="/login?redirect=kyc" 
            className="flex items-center gap-1 text-sm font-bold text-[#534AB7] hover:underline whitespace-nowrap cursor-pointer"
          >
            <span>Créer mon profil vendeur</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#E5E5E5] bg-white py-6 text-center text-xs text-slate-400 w-full mt-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 SoukAfrique. Tous droits réservés.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-[#534AB7]">Conditions d'utilisation</a>
            <a href="#" className="hover:text-[#534AB7]">Politique de confidentialité</a>
            <a href="#" className="hover:text-[#534AB7]">Support client</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
