'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { dbService, Product } from '@/lib/db';
import { 
  ArrowLeft, 
  Wallet, 
  AlertCircle, 
  CreditCard,
  Plus,
  Minus
} from 'lucide-react';

interface CheckoutPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ref?: string }>;
}

export default function CheckoutPage({ params, searchParams }: CheckoutPageProps) {
  const { id } = use(params);
  const resolvedSearchParams = use(searchParams);
  const affiliateCode = resolvedSearchParams?.ref || '';
  
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<'Airtel Money' | 'Moov Money'>('Airtel Money');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const prod = await dbService.getProductById(id);
        setProduct(prod);
        // Pré-remplir le numéro de téléphone de l'utilisateur s'il est connecté
        const user = await dbService.getCurrentUser();
        if (user) {
          setPaymentPhone(user.phone);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-[#534AB7] border-t-transparent rounded-full animate-spin"></span>
        <p className="text-xs text-slate-400">Chargement de la commande...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-[#E24B4A]">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="font-bold text-slate-800 text-lg">Produit introuvable</h2>
        <Link href="/home" className="inline-block btn-primary px-5 py-2.5 text-sm">
          Retour à l'accueil
        </Link>
      </div>
    );
  }

  const subtotal = product.price * quantity;
  const platformFee = Math.round(subtotal * 0.02); // 2% platform fee
  const total = subtotal + platformFee;

  const handleQuantityChange = (type: 'inc' | 'dec') => {
    if (type === 'inc' && quantity < product.stock) {
      setQuantity(quantity + 1);
    } else if (type === 'dec' && quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Valider le numero de telephone
    const cleanPhone = paymentPhone.replace(/\s+/g, '');
    if (!/^\+?\d{8,15}$/.test(cleanPhone)) {
      setError("Veuillez saisir un numéro de téléphone valide pour le paiement.");
      return;
    }

    setSubmitting(true);

    try {
      // Simulation d'une attente reseau / Mobile Money API (USSD push)
      await new Promise(resolve => setTimeout(resolve, 2000));

      const order = await dbService.createOrder({
        product_id: product.id,
        quantity,
        payment_method: paymentMethod,
        payment_phone: cleanPhone,
        affiliate_code: affiliateCode
      });

      // Rediriger vers la page de confirmation de commande
      router.push(`/order-confirmation/${order.id}`);
    } catch (err: any) {
      setError(err.message || "La transaction a échoué. Veuillez réessayer.");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Bouton retour */}
      <Link href={`/product/${product.id}`} className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 text-sm font-semibold">
        <ArrowLeft className="w-4 h-4" />
        <span>Retour au produit</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* COLONNE GAUCHE & CENTRE : FORMULAIRE DE PAIEMENT */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 md:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Méthode de Paiement</h2>
              <p className="text-xs text-slate-400 mt-1">Sélectionnez votre opérateur Mobile Money pour valider l'achat</p>
            </div>

            {error && (
              <div className="p-4 bg-[#E24B4A]/10 border border-[#E24B4A]/20 rounded-xl text-xs text-[#E24B4A] flex gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handlePaymentSubmit} className="space-y-6">
              
              {/* Choix de l'operateur */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Airtel Money */}
                <label className={`border-2 rounded-2xl p-4 flex items-center gap-4 cursor-pointer transition-all ${
                  paymentMethod === 'Airtel Money' 
                    ? 'border-[#E24B4A] bg-[#E24B4A]/5 ring-2 ring-[#E24B4A]/10' 
                    : 'border-[#E5E5E5] bg-white hover:bg-slate-50 hover:border-slate-300'
                }`}>
                  <input 
                    type="radio" 
                    name="operator" 
                    value="Airtel Money"
                    checked={paymentMethod === 'Airtel Money'}
                    onChange={() => setPaymentMethod('Airtel Money')}
                    className="sr-only"
                  />
                  {/* Visuel Airtel Logo */}
                  <div className="w-12 h-12 rounded-xl bg-[#E24B4A] flex flex-col items-center justify-center shrink-0 shadow-sm text-white p-1">
                    <span className="text-[10px] font-black tracking-tighter uppercase leading-none">airtel</span>
                    <span className="text-[7px] font-bold tracking-widest uppercase text-white/90 leading-none mt-0.5">money</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-extrabold text-slate-900 text-sm">Airtel Money</p>
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === 'Airtel Money' ? 'border-[#E24B4A] bg-[#E24B4A]' : 'border-slate-300'
                      }`}>
                        {paymentMethod === 'Airtel Money' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </div>
                    <p className="text-[9px] text-slate-400 mt-0.5 truncate">Gabon, Congo, RCA, Tchad</p>
                  </div>
                </label>

                {/* Moov Money */}
                <label className={`border-2 rounded-2xl p-4 flex items-center gap-4 cursor-pointer transition-all ${
                  paymentMethod === 'Moov Money' 
                    ? 'border-[#EF9F27] bg-[#EF9F27]/5 ring-2 ring-[#EF9F27]/10' 
                    : 'border-[#E5E5E5] bg-white hover:bg-slate-50 hover:border-slate-350'
                }`}>
                  <input 
                    type="radio" 
                    name="operator" 
                    value="Moov Money"
                    checked={paymentMethod === 'Moov Money'}
                    onChange={() => setPaymentMethod('Moov Money')}
                    className="sr-only"
                  />
                  {/* Visuel Moov Logo */}
                  <div className="w-12 h-12 rounded-xl bg-[#EF9F27] flex flex-col items-center justify-center shrink-0 shadow-sm border border-blue-900/10 text-slate-950 p-1">
                    <span className="text-[10px] font-black tracking-tighter uppercase leading-none text-blue-950">moov</span>
                    <span className="text-[7px] font-extrabold tracking-widest uppercase text-blue-900 leading-none mt-0.5">money</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-extrabold text-slate-900 text-sm">Moov Money</p>
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === 'Moov Money' ? 'border-[#EF9F27] bg-[#EF9F27]' : 'border-slate-300'
                      }`}>
                        {paymentMethod === 'Moov Money' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </div>
                    <p className="text-[9px] text-slate-400 mt-0.5 truncate">Gabon, RCA, Tchad</p>
                  </div>
                </label>
              </div>

              {/* Saisie du numero de telephone de facturation */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Numéro Mobile Money du compte à débiter
                </label>
                <div className="relative">
                  <input 
                    type="tel" 
                    placeholder="Ex: +237670112233" 
                    value={paymentPhone}
                    onChange={(e) => setPaymentPhone(e.target.value)}
                    disabled={submitting}
                    className="input-souk w-full pl-10 text-sm"
                    required
                  />
                  <Wallet className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-[13px]" />
                </div>
                <p className="text-[10px] text-slate-400">
                  ⚠️ Un message de confirmation USSD s'affichera sur votre téléphone pour saisir votre code PIN.
                </p>
              </div>

              {/* Bouton de validation final */}
              <button 
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 bg-[#1D9E75] hover:bg-[#167a5b] text-white py-4 rounded-xl font-bold text-base transition-all shadow-sm disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>Validation du paiement en cours...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    <span>Payer {total.toLocaleString()} XAF</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* COLONNE DROITE : RÉSUMÉ DE LA COMMANDE */}
        <div className="space-y-6">
          <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 space-y-5">
            <h3 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">
              Résumé de la commande
            </h3>

            {/* Fiche Produit Compacte */}
            <div className="flex gap-3">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 shrink-0 border border-slate-100">
                <img 
                  src={product.image_urls[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=150&auto=format&fit=crop&q=60'} 
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="truncate">
                <h4 className="font-bold text-slate-800 text-sm truncate">{product.name}</h4>
                <p className="text-xs text-slate-400 mt-0.5">{product.city}</p>
                <p className="text-xs text-[#534AB7] font-bold mt-1">{product.price.toLocaleString()} XAF</p>
              </div>
            </div>

            {/* Selecteur de Quantite */}
            <div className="flex items-center justify-between border-y border-slate-100 py-3">
              <span className="text-xs font-semibold text-slate-500">Quantité :</span>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleQuantityChange('dec')}
                  disabled={quantity <= 1 || submitting}
                  className="w-8 h-8 rounded-lg border border-[#E5E5E5] flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-bold text-slate-800 text-sm">{quantity}</span>
                <button 
                  onClick={() => handleQuantityChange('inc')}
                  disabled={quantity >= product.stock || submitting}
                  className="w-8 h-8 rounded-lg border border-[#E5E5E5] flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Calculs Financiers */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Sous-total</span>
                <span className="font-semibold">{subtotal.toLocaleString()} XAF</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span className="flex items-center gap-1">
                  Frais de plateforme (2%)
                </span>
                <span className="font-semibold">{platformFee.toLocaleString()} XAF</span>
              </div>
              
              {/* Code d'affiliation applique */}
              {affiliateCode && (
                <div className="flex justify-between text-[#EF9F27] bg-[#EF9F27]/5 p-2 rounded-lg border border-[#EF9F27]/10 mt-2">
                  <span>Code Affiliation appliqué</span>
                  <span className="font-bold">{affiliateCode}</span>
                </div>
              )}
              
              <div className="flex justify-between text-base font-extrabold text-slate-900 border-t border-slate-100 pt-3 mt-3">
                <span>Total à payer</span>
                <span className="text-[#534AB7]">{total.toLocaleString()} XAF</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
