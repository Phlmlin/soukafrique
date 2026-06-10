'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { dbService, Product, Affiliate, Profile } from '@/lib/db';
import { 
  ArrowLeft, 
  MapPin, 
  ShieldCheck, 
  Share2, 
  ShoppingBag, 
  Check, 
  Copy,
  Info,
  Star,
  Truck,
  MessageSquare,
  Flame,
  ChevronRight,
  TrendingUp
} from 'lucide-react';

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ref?: string }>;
}

export default function ProductDetailPage({ params, searchParams }: ProductDetailPageProps) {
  const { id } = use(params);
  const resolvedSearchParams = use(searchParams);
  const refCode = resolvedSearchParams?.ref || '';
  
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [user, setUser] = useState<Profile | null>(null);
  const [affiliate, setAffiliate] = useState<Affiliate | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [shareLink, setShareLink] = useState('');
  
  // Image active de la galerie
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Détecter si c'est une vente flash
  const isFlashSale = refCode === 'FLASH15' || refCode.startsWith('FLASH');
  
  // Compte à rebours
  const [timeLeft, setTimeLeft] = useState({ hours: 2, minutes: 14, seconds: 58 });

  useEffect(() => {
    if (isFlashSale) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          let s = prev.seconds - 1;
          let m = prev.minutes;
          let h = prev.hours;
          if (s < 0) {
            s = 59;
            m -= 1;
          }
          if (m < 0) {
            m = 59;
            h -= 1;
          }
          if (h < 0) {
            h = 2;
          }
          return { hours: h, minutes: m, seconds: s };
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isFlashSale]);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Récupérer l'utilisateur
        const currentUser = await dbService.getCurrentUser();
        setUser(currentUser);

        // Récupérer le produit
        const prod = await dbService.getProductById(id);
        setProduct(prod);

        // Récupérer l'affilié si connecté
        if (currentUser) {
          const aff = await dbService.getAffiliateDetails(currentUser.id);
          setAffiliate(aff);

          // Générer le lien de partage
          if (typeof window !== 'undefined') {
            const baseUrl = window.location.origin;
            if (aff) {
              setShareLink(`${baseUrl}/product/${prod.id}?ref=${aff.referral_code}`);
            } else {
              setShareLink(`${baseUrl}/product/${prod.id}`);
            }
          }
        } else {
          if (typeof window !== 'undefined') {
            setShareLink(`${window.location.origin}/product/${prod.id}`);
          }
        }
      } catch (err) {
        console.error("Erreur lors du chargement des détails", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleCopyLink = () => {
    if (!shareLink) return;
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegisterAffiliate = async () => {
    if (!user) {
      router.push('/login?redirect=product/' + id);
      return;
    }
    try {
      const codeSuffix = (user.first_name || 'AFF').substring(0, 4) + Math.floor(100 + Math.random() * 900);
      const newAff = await dbService.registerAsAffiliate(codeSuffix);
      setAffiliate(newAff);
      if (typeof window !== 'undefined' && product) {
        setShareLink(`${window.location.origin}/product/${product.id}?ref=${newAff.referral_code}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-[#534AB7] border-t-transparent rounded-full animate-spin"></span>
        <p className="text-xs text-slate-400">Chargement de la fiche produit...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-[#E24B4A]">
          <Info className="w-6 h-6" />
        </div>
        <div>
          <h2 className="font-bold text-slate-800 text-lg">Produit introuvable</h2>
          <p className="text-xs text-slate-400 mt-1">Le produit demandé n'existe pas ou a été retiré de la vente.</p>
        </div>
        <Link href="/home" className="inline-block btn-primary px-5 py-2.5 text-sm">
          Retour à l'accueil
        </Link>
      </div>
    );
  }

  // Calcul du prix et du discount
  const originalPrice = product.price;
  const currentPrice = isFlashSale ? Math.round(originalPrice * 0.85) : originalPrice;
  const discountAmount = originalPrice - currentPrice;

  // Liste d'images (garantie d'avoir au moins 3 éléments pour l'effet galerie)
  const images = product.image_urls.length > 0 
    ? product.image_urls 
    : [
        'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60',
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60'
      ];

  const formatTime = (t: typeof timeLeft) => {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(t.hours)}h : ${pad(t.minutes)}m : ${pad(t.seconds)}s`;
  };

  return (
    <div className="space-y-4 animate-fade-in">
      
      {/* Fil d'Ariane compact */}
      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
        <Link href="/home" className="hover:text-slate-700">Accueil</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-[#534AB7]">{product.category}</span>
        <ChevronRight className="w-3 h-3" />
        <span className="truncate max-w-[150px]">{product.name}</span>
      </div>

      {/* Grid Principal style E-Commerce Jumia */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* COLONNE GAUCHE : VISUELS PRODUIT (5/12 cols) */}
        <div className="lg:col-span-5 bg-white border border-[#E5E5E5] rounded-2xl p-3 space-y-3">
          {/* Image Principale */}
          <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-slate-50 border border-slate-100">
            <img 
              src={images[activeImageIndex]} 
              alt={product.name}
              className="w-full h-full object-cover"
            />
            
            {/* Badge de rabais */}
            {isFlashSale && (
              <span className="absolute top-2.5 left-2.5 bg-[#E24B4A] text-white text-[10px] font-black px-2 py-0.5 rounded shadow-sm">
                -15% VENTE FLASH
              </span>
            )}

            {/* Ville */}
            <span className="absolute bottom-2.5 left-2.5 bg-slate-950/80 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-1 rounded flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#EF9F27]" />
              {product.city}
            </span>
          </div>

          {/* Liste des miniatures */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {images.map((imgUrl, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`w-14 h-14 rounded-lg overflow-hidden border-2 bg-slate-50 shrink-0 cursor-pointer transition-all ${
                  activeImageIndex === idx ? 'border-[#534AB7] ring-2 ring-[#534AB7]/20 scale-102' : 'border-slate-200 hover:border-slate-400'
                }`}
              >
                <img src={imgUrl} alt="Aperçu" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* COLONNE CENTRE : INFORMATIONS PRODUIT (4/12 cols) */}
        <div className="lg:col-span-4 space-y-3">
          
          {/* Fiche Principale */}
          <div className="bg-white border border-[#E5E5E5] rounded-2xl p-4 space-y-3">
            {/* Categorie */}
            <span className="bg-[#534AB7]/10 text-[#534AB7] text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {product.category}
            </span>

            {/* Titre */}
            <h1 className="text-lg font-black text-slate-900 leading-tight">
              {product.name}
            </h1>

            {/* Ville & Statut Stock */}
            <div className="flex items-center gap-3 text-[10px] text-slate-500 font-semibold border-b border-slate-100 pb-2">
              <span className="flex items-center gap-0.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {product.city}
              </span>
              <span>•</span>
              {product.stock > 0 ? (
                <span className="text-emerald-600 font-bold">En Stock ({product.stock} dispo)</span>
              ) : (
                <span className="text-[#E24B4A] font-bold">Rupture de stock</span>
              )}
            </div>

            {/* Description du produit */}
            <div className="space-y-1">
              <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Description</h3>
              <p className="text-xs text-slate-600 leading-relaxed max-h-48 overflow-y-auto whitespace-pre-line pr-1">
                {product.description}
              </p>
            </div>
          </div>

          {/* FICHE BOUTIQUE VENDEUR (STYLE JUMIA) */}
          <div className="bg-white border border-[#E5E5E5] rounded-2xl p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[9px] text-slate-400 font-black uppercase tracking-wider">Informations Vendeur</p>
              {product.seller_verified && (
                <span className="inline-flex items-center gap-0.5 bg-[#1D9E75]/10 text-[#1D9E75] text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3 fill-[#1D9E75]/5" />
                  Certifié SoukAfrique
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700 text-sm border border-slate-200">
                {product.seller_name ? product.seller_name[0].toUpperCase() : 'B'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {product.seller_name || 'Boutique SoukAfrique'}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-500" />
                    <Star className="w-3.5 h-3.5 fill-amber-500" />
                    <Star className="w-3.5 h-3.5 fill-amber-500" />
                    <Star className="w-3.5 h-3.5 fill-amber-500" />
                    <Star className="w-3.5 h-3.5 fill-amber-500/20 text-slate-300" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">4.2/5 (18 avis)</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[10px] text-slate-500 font-medium">
              <div className="flex items-center gap-1 bg-slate-50 p-1.5 rounded-lg">
                <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Expédié sous 24h</span>
              </div>
              <div className="flex items-center gap-1 bg-slate-50 p-1.5 rounded-lg">
                <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Taux réponse 95%</span>
              </div>
            </div>
          </div>

        </div>

        {/* COLONNE DROITE : BOX D'ACHAT & D'AFFILIATION (3/12 cols) */}
        <div className="lg:col-span-3 space-y-3">
          
          {/* Box d'Achat Prix & CTAs */}
          <div className="bg-white border-2 border-[#534AB7]/25 rounded-2xl p-4 space-y-4 shadow-sm relative overflow-hidden">
            
            {/* Indicateur Tendance */}
            <div className="absolute top-0 right-0 bg-[#EF9F27] text-slate-950 text-[7px] font-black px-2 py-0.5 rounded-bl uppercase tracking-widest flex items-center gap-0.5">
              <TrendingUp className="w-2.5 h-2.5" />
              Populaire
            </div>

            {/* Bloc Vente Flash avec chrono */}
            {isFlashSale && (
              <div className="bg-[#E24B4A] rounded-xl p-2 text-white text-center space-y-1 animate-pulse">
                <p className="text-[8px] font-black uppercase tracking-wider flex items-center justify-center gap-1">
                  <Flame className="w-3 h-3 text-[#EF9F27] fill-[#EF9F27]" />
                  Fin de la Vente Flash
                </p>
                <p className="text-xs font-mono font-bold leading-none">{formatTime(timeLeft)}</p>
              </div>
            )}

            {/* Prix */}
            <div className="space-y-1 text-center">
              {isFlashSale ? (
                <>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xs text-slate-400 line-through font-semibold">
                      {originalPrice.toLocaleString()} XAF
                    </span>
                    <span className="bg-[#E24B4A]/10 text-[#E24B4A] text-[9px] font-black px-1.5 py-0.25 rounded">
                      -15%
                    </span>
                  </div>
                  <p className="text-2xl font-black text-[#534AB7] leading-none">
                    {currentPrice.toLocaleString()} <span className="text-xs font-black">XAF</span>
                  </p>
                  <p className="text-[9px] text-[#1D9E75] font-bold">
                    Économisez {discountAmount.toLocaleString()} XAF !
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Prix Standard</p>
                  <p className="text-2xl font-black text-[#534AB7] leading-none">
                    {originalPrice.toLocaleString()} <span className="text-xs font-black">XAF</span>
                  </p>
                </>
              )}
            </div>

            {/* Bouton d'Achat Principal */}
            <div className="space-y-2">
              {product.stock > 0 ? (
                <Link 
                  href={`/checkout/${product.id}${refCode ? `?ref=${refCode}` : ''}`}
                  className="w-full flex items-center justify-center gap-2 bg-[#1D9E75] hover:bg-[#167a5b] text-white py-3 rounded-xl font-bold text-xs transition-all shadow-sm active:scale-98 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Acheter via Mobile Money</span>
                </Link>
              ) : (
                <button 
                  disabled 
                  className="w-full bg-slate-200 text-slate-400 py-3 rounded-xl font-bold text-xs cursor-not-allowed"
                >
                  Rupture de Stock
                </button>
              )}
            </div>

            {/* Sécurité Reassurance Mobile Money */}
            <div className="border-t border-slate-100 pt-3 space-y-2 text-[9px] text-slate-500 font-bold leading-normal">
              <p className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1D9E75]"></span>
                Fonds gardés en Séquestre Sécurisé
              </p>
              
              <div className="flex gap-2 justify-center pt-1 border-t border-slate-50">
                <span className="inline-flex items-center gap-0.5 bg-[#E24B4A]/10 text-[#E24B4A] px-1 rounded text-[7px] uppercase font-black">
                  Airtel
                </span>
                <span className="inline-flex items-center gap-0.5 bg-[#EF9F27]/10 text-slate-800 px-1 rounded text-[7px] uppercase font-black">
                  Moov
                </span>
              </div>
            </div>

          </div>

          {/* Box d'Affiliation (Dense) */}
          <div className="bg-white border border-[#E5E5E5] rounded-2xl p-3 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[#EF9F27]">
              <Share2 className="w-4 h-4" />
              <p className="text-[10px] font-black uppercase tracking-wider">Gagner des Commissions</p>
            </div>

            {user ? (
              affiliate ? (
                <div className="space-y-2">
                  <p className="text-[9px] text-slate-500 leading-normal">
                    Recommandez ce produit ! Obtenez <strong>3% à 5%</strong> sur chaque vente finalisée.
                  </p>
                  
                  <div className="flex gap-1.5">
                    <input 
                      type="text" 
                      readOnly 
                      value={shareLink}
                      className="flex-1 input-souk text-[9px] bg-slate-50 py-1.5 px-2 rounded-lg"
                    />
                    <button 
                      onClick={handleCopyLink}
                      className="bg-[#EF9F27] hover:bg-[#d5891d] text-white px-2 py-1.5 rounded-lg text-[9px] font-bold shrink-0 cursor-pointer"
                    >
                      {copied ? 'Copié' : 'Copier'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[9px] text-slate-500 leading-normal">
                    Devenez affilié SoukAfrique pour partager ce produit et commencer à collecter des gains.
                  </p>
                  <button 
                    onClick={handleRegisterAffiliate}
                    className="w-full bg-[#EF9F27] hover:bg-[#d5891d] text-white py-1.5 rounded-lg text-[10px] font-bold cursor-pointer"
                  >
                    Devenir Affilié (3-5%)
                  </button>
                </div>
              )
            ) : (
              <div className="bg-slate-50 rounded-xl p-2 text-center">
                <p className="text-[9px] text-slate-500">
                  <Link href="/login" className="text-[#534AB7] font-black hover:underline">Connectez-vous</Link> pour obtenir votre lien d'affilié et toucher des gains.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* SECTION ONGLETS SPÉCIFICATIONS / COMPATIBILITÉ style OpenCart */}
      <div className="bg-white border border-[#E5E5E5] rounded-2xl p-5 mt-4 space-y-4">
        
        {/* En-tête des Onglets */}
        <div className="flex border-b border-slate-200 gap-4 md:gap-8 overflow-x-auto pb-0.5">
          <button className="border-b-2 border-[#534AB7] pb-2.5 text-xs font-black text-slate-800 focus:outline-none">
            Spécifications Techniques
          </button>
          <button className="border-b-2 border-transparent pb-2.5 text-xs font-bold text-slate-400 hover:text-slate-600 focus:outline-none">
            Sécurité du Séquestre SoukAfrique
          </button>
          <button className="border-b-2 border-transparent pb-2.5 text-xs font-bold text-slate-400 hover:text-slate-600 focus:outline-none">
            Avis Clients (3)
          </button>
        </div>

        {/* Contenu des Onglets */}
        <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Table des spécifications */}
            <div className="space-y-2">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="font-bold text-slate-400">Marque</span>
                <span className="font-extrabold text-slate-700">Origine Locale</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="font-bold text-slate-400">Origine</span>
                <span className="font-extrabold text-slate-700">{product.city}, Zone CEMAC</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="font-bold text-slate-400">Frais d'Affiliation</span>
                <span className="font-extrabold text-slate-700 text-[#EF9F27]">3% à 5% direct</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="font-bold text-slate-400">Expédition</span>
                <span className="font-extrabold text-slate-700">Airtel/Moov Cash Express</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="font-bold text-slate-400">Support</span>
                <span className="font-extrabold text-slate-700">En ligne 24h/24 par USSD</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="font-bold text-slate-400">Garantie</span>
                <span className="font-extrabold text-slate-700">Séquestre d'Achat 48h</span>
              </div>
            </div>

          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1.5">
            <h4 className="font-bold text-slate-800">💡 Conseils d'achat sécurisé</h4>
            <p className="text-[11px] text-slate-500 leading-normal">
              Les fonds de votre commande ne sont transférés au vendeur que lorsque vous confirmez la bonne réception de l'article. Ne payez jamais en dehors de la plateforme SoukAfrique.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
