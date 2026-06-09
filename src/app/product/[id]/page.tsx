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
  Info
} from 'lucide-react';

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = use(params);
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [user, setUser] = useState<Profile | null>(null);
  const [affiliate, setAffiliate] = useState<Affiliate | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [shareLink, setShareLink] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        // Recupere l'utilisateur
        const currentUser = await dbService.getCurrentUser();
        setUser(currentUser);

        // Recupere le produit
        const prod = await dbService.getProductById(id);
        setProduct(prod);

        // Recupere l'affilie si connecte
        if (currentUser) {
          const aff = await dbService.getAffiliateDetails(currentUser.id);
          setAffiliate(aff);

          // Generer le lien de partage
          if (typeof window !== 'undefined') {
            const baseUrl = window.location.origin;
            if (aff) {
              setShareLink(`${baseUrl}/product/${prod.id}?ref=${aff.referral_code}`);
            } else {
              setShareLink(`${baseUrl}/product/${prod.id}`);
            }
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

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Retour aux produits */}
      <Link href="/home" className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 text-sm font-semibold">
        <ArrowLeft className="w-4 h-4" />
        <span>Retour aux produits</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white border border-[#E5E5E5] rounded-2xl p-6 md:p-8">
        
        {/* Galerie Image */}
        <div className="space-y-4">
          <div className="relative w-full aspect-4/3 rounded-xl overflow-hidden bg-slate-50 border border-slate-100">
            <img 
              src={product.image_urls[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=60'} 
              alt={product.name}
              className="w-full h-full object-cover"
            />
            
            <span className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-xs text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#EF9F27]" />
              {product.city}
            </span>
          </div>
        </div>

        {/* Détails du Produit */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            
            {/* Categorie et Vendeur */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="bg-[#534AB7]/10 text-[#534AB7] text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wide">
                {product.category}
              </span>
              
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-400 font-semibold">Boutique :</span>
                <strong className="text-slate-800 font-bold">{product.seller_name || 'Vendeur Souk'}</strong>
                {product.seller_verified && (
                  <span className="bg-[#1D9E75]/10 text-[#1D9E75] p-0.5 rounded-full" title="Vendeur Certifié">
                    <ShieldCheck className="w-4 h-4 fill-[#1D9E75]/10" />
                  </span>
                )}
              </div>
            </div>

            {/* Titre */}
            <h1 className="text-2xl font-extrabold text-slate-950 leading-tight">
              {product.name}
            </h1>

            {/* Prix */}
            <div className="bg-[#F5F5F5] p-4 rounded-xl border border-slate-200/50">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Prix de vente</p>
              <p className="text-2xl font-extrabold text-[#534AB7]">
                {product.price.toLocaleString()} <span className="text-sm font-bold">Francs CFA (XAF)</span>
              </p>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Description</h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>

            {/* Stock status */}
            <div className="text-xs">
              <span className="text-slate-400 font-semibold">Stock disponible : </span>
              {product.stock > 0 ? (
                <strong className="text-slate-800 font-bold">{product.stock} unités</strong>
              ) : (
                <strong className="text-[#E24B4A] font-bold">Rupture de stock</strong>
              )}
            </div>

          </div>

          {/* Actions : Achat et Affiliation */}
          <div className="space-y-4 pt-6 border-t border-slate-100">
            {product.stock > 0 ? (
              <Link 
                href={`/checkout/${product.id}${affiliate ? `?ref=${affiliate.referral_code}` : ''}`}
                className="w-full flex items-center justify-center gap-2 bg-[#1D9E75] hover:bg-[#167a5b] text-white py-3.5 rounded-xl font-bold text-base transition-all shadow-sm active:scale-98"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>Acheter via Mobile Money</span>
              </Link>
            ) : (
              <button 
                disabled 
                className="w-full bg-slate-200 text-slate-400 py-3.5 rounded-xl font-bold cursor-not-allowed"
              >
                Rupture de stock
              </button>
            )}

            {/* Bloc d'affiliation */}
            {user ? (
              <div className="bg-[#EF9F27]/10 border border-[#EF9F27]/20 rounded-xl p-4">
                {affiliate ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-[#EF9F27]">
                      <Share2 className="w-4.5 h-4.5" />
                      <span className="text-xs font-extrabold uppercase tracking-wide">
                        Lien d'Affiliation Personnel ({affiliate.level})
                      </span>
                    </div>
                    
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Partagez ce lien. Si quelqu'un achète ce produit via ce lien, vous toucherez entre <strong>3% et 5%</strong> de commission !
                    </p>

                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        readOnly 
                        value={shareLink}
                        className="flex-1 input-souk text-xs bg-white py-2"
                      />
                      <button 
                        onClick={handleCopyLink}
                        className="bg-[#EF9F27] hover:bg-[#d5891d] text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        <span>{copied ? 'Copié' : 'Copier'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-slate-800">Gagnez de l'argent avec ce produit</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Partagez ce produit et gagnez une commission sur chaque vente.</p>
                    </div>
                    <button 
                      onClick={handleRegisterAffiliate}
                      className="bg-[#EF9F27] hover:bg-[#d5891d] text-white px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      Devenir Affilié
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-100 rounded-xl p-4 text-center">
                <p className="text-xs text-slate-500">
                  <Link href="/login" className="text-[#534AB7] font-bold hover:underline">Connectez-vous</Link> pour partager ce produit et toucher des commissions.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
