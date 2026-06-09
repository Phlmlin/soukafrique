'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { dbService, Order } from '@/lib/db';
import { CheckCircle2, ArrowRight, ShieldCheck, FileText, ShoppingBag } from 'lucide-react';

interface OrderConfirmationPageProps {
  params: Promise<{ id: string }>;
}

export default function OrderConfirmationPage({ params }: OrderConfirmationPageProps) {
  const { id } = use(params);
  
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await dbService.getOrderById(id);
        setOrder(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-[#534AB7] border-t-transparent rounded-full animate-spin"></span>
        <p className="text-xs text-slate-400">Chargement de votre confirmation...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <div className="text-[#E24B4A] text-4xl">❌</div>
        <h2 className="font-bold text-slate-800 text-lg">Commande introuvable</h2>
        <Link href="/home" className="inline-block btn-primary px-5 py-2.5 text-sm">
          Retour à l'accueil
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-6 animate-fade-in">
      
      {/* CADRE SUCCÈS VERT */}
      <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 md:p-8 text-center space-y-4">
        <div className="inline-flex items-center justify-center text-[#1D9E75] mb-2">
          <CheckCircle2 className="w-16 h-16 fill-[#1D9E75]/10 animate-bounce" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Paiement effectué avec succès !</h1>
          <p className="text-sm text-slate-400 mt-1">Votre transaction a été validée par Mobile Money.</p>
        </div>

        {/* Référence */}
        <div className="bg-[#1D9E75]/5 border border-[#1D9E75]/20 rounded-xl p-3.5 inline-block">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Référence de transaction</p>
          <p className="text-base font-extrabold text-[#1D9E75] mt-0.5">{order.reference}</p>
        </div>
      </div>

      {/* DÉTAILS DE LA COMMANDE */}
      <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 space-y-5">
        <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
          <FileText className="w-4.5 h-4.5 text-[#534AB7]" />
          <span>Détails de l'achat</span>
        </h3>

        <div className="space-y-3 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400 font-semibold">Produit :</span>
            <span className="font-bold text-slate-800">{order.product_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 font-semibold">Quantité :</span>
            <span className="font-bold text-slate-800">{order.quantity}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400 font-semibold">Moyen de paiement :</span>
            <span className="font-bold text-slate-800">{order.payment_method} ({order.payment_phone})</span>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-3 text-slate-500">
            <span>Sous-total :</span>
            <span className="font-semibold">{order.subtotal.toLocaleString()} XAF</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Frais plateforme (2%) :</span>
            <span className="font-semibold">{order.platform_fee.toLocaleString()} XAF</span>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-extrabold text-slate-900">
            <span>Total débité :</span>
            <span className="text-[#534AB7]">{order.total.toLocaleString()} XAF</span>
          </div>
        </div>
      </div>

      {/* EXPÉDITION & ASSISTANCE */}
      <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <ShoppingBag className="w-4.5 h-4.5 text-[#EF9F27]" />
          <span>Informations de livraison</span>
        </h3>
        
        <div className="border-l-2 border-[#EF9F27] pl-4 py-1 text-xs space-y-1">
          <p className="font-bold text-slate-800">Statut : Préparation de l'envoi</p>
          <p className="text-slate-400">Le vendeur a été notifié de votre paiement et prépare votre colis.</p>
        </div>

        <div className="bg-slate-50 rounded-xl p-4 flex gap-3 text-[11px] text-slate-500 leading-normal border border-slate-200/50">
          <ShieldCheck className="w-5 h-5 text-[#1D9E75] shrink-0" />
          <p>
            <strong>Achat Protégé :</strong> SoukAfrique retient les fonds en séquestre. Le vendeur ne sera payé que lorsque vous aurez réceptionné et validé la conformité de l'article.
          </p>
        </div>
      </div>

      {/* ACTIONS */}
      <div className="flex gap-4">
        <Link 
          href="/home" 
          className="flex-1 text-center bg-[#534AB7] hover:bg-[#423a9d] text-white py-3.5 rounded-xl font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>Continuer mes achats</span>
          <ArrowRight className="w-4.5 h-4.5" />
        </Link>
      </div>

    </div>
  );
}
