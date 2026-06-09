'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { dbService, Product, Order, Profile } from '@/lib/db';
import { 
  TrendingUp, 
  Package, 
  ShoppingBag, 
  Plus, 
  Eye, 
  EyeOff, 
  AlertCircle,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';

export default function SellerDashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<Profile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    const loadSellerData = async () => {
      try {
        const currentUser = await dbService.getCurrentUser();
        if (!currentUser) {
          router.push('/login?redirect=seller/dashboard');
          return;
        }

        // Si l'utilisateur n'est pas vendeur, rediriger vers KYC pour s'enregistrer
        if (currentUser.role !== 'Vendeur') {
          router.push('/kyc');
          return;
        }

        setUser(currentUser);

        // Charger tous les produits du vendeur (on recupere d'abord tous les produits puis on filtre)
        const allProds = await dbService.getProducts('Tous');
        const sellerProds = allProds.filter(p => p.seller_id === currentUser.id);
        // Charger aussi les produits inactifs (pour pouvoir les reactiver)
        // Dans notre mock, dbService.getProducts ne renvoie que les actifs. 
        // Recuperons donc l'integralite du stockage local pour le vendeur si mock mode
        if (process.env.NEXT_PUBLIC_MOCK_MODE === 'true' || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
          const stored = localStorage.getItem('soukafrique_db');
          if (stored) {
            const db = JSON.parse(stored);
            setProducts((db.products || []).filter((p: Product) => p.seller_id === currentUser.id));
          }
        } else {
          setProducts(sellerProds);
        }

        // Charger les commandes liees aux produits du vendeur
        const sellerOrders = await dbService.getOrders();
        setOrders(sellerOrders);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadSellerData();
  }, [router]);

  const handleToggleActive = async (id: string) => {
    setTogglingId(id);
    try {
      await dbService.toggleProductStatus(id);
      
      // Mettre a jour localement l'etat du produit
      setProducts(prev => 
        prev.map(p => p.id === id ? { ...p, is_active: !p.is_active } : p)
      );
    } catch (err) {
      console.error(err);
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-[#534AB7] border-t-transparent rounded-full animate-spin"></span>
        <p className="text-xs text-slate-400">Chargement de votre espace vendeur...</p>
      </div>
    );
  }

  // Calculs financiers
  const totalRevenue = orders
    .filter(o => o.status === 'Payé' || o.status === 'Livré')
    .reduce((sum, o) => sum + o.subtotal, 0);

  const activeProducts = products.filter(p => p.is_active).length;

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* En-tete du dashboard */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Espace Vendeur</h1>
          <p className="text-xs text-slate-400 mt-1">Gérez vos articles, suivez vos ventes et suivez vos gains en direct</p>
        </div>

        <Link 
          href="/seller/product/new"
          className="inline-flex items-center gap-1.5 bg-[#534AB7] hover:bg-[#423a9d] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-98"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>Nouveau produit</span>
        </Link>
      </div>

      {/* STATISTIQUES EN GRILLE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Revenus mensuels */}
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Chiffre d'Affaires</p>
            <p className="text-xl font-black text-[#534AB7]">
              {totalRevenue.toLocaleString()} <span className="text-xs font-semibold">XAF</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#534AB7]/10 text-[#534AB7] flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Produits en ligne */}
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Articles en ligne</p>
            <p className="text-xl font-black text-slate-800">
              {activeProducts} <span className="text-xs font-semibold text-slate-400">/ {products.length}</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#1D9E75]/10 text-[#1D9E75] flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
        </div>

        {/* Commandes reçues */}
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Commandes reçues</p>
            <p className="text-xl font-black text-slate-800">
              {orders.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#EF9F27]/10 text-[#EF9F27] flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LISTE DES PRODUITS (COLONNE COMPOSITE GAUCHE) */}
        <div className="lg:col-span-2 bg-white border border-[#E5E5E5] rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
            Mes Articles en vente
          </h3>

          {products.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {products.map((prod) => (
                <div key={prod.id} className="py-3.5 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                  <div className="flex gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-50 shrink-0 border border-slate-100">
                      <img 
                        src={prod.image_urls[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=100&auto=format&fit=crop&q=60'} 
                        alt={prod.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="truncate">
                      <h4 className="font-bold text-slate-800 text-xs truncate max-w-sm">{prod.name}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{prod.city} • Stock: {prod.stock}</p>
                      <p className="text-xs font-bold text-[#534AB7] mt-0.5">{prod.price.toLocaleString()} XAF</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      prod.is_active 
                        ? 'bg-[#1D9E75]/10 text-[#1D9E75]' 
                        : 'bg-slate-100 text-slate-400'
                    }`}>
                      {prod.is_active ? 'Actif' : 'Masqué'}
                    </span>
                    
                    <button
                      onClick={() => handleToggleActive(prod.id)}
                      disabled={togglingId === prod.id}
                      className={`p-2 rounded-xl border text-xs font-bold transition-all flex items-center justify-center cursor-pointer ${
                        prod.is_active 
                          ? 'border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700' 
                          : 'border-[#534AB7]/20 text-[#534AB7] hover:bg-[#534AB7]/5'
                      }`}
                      title={prod.is_active ? "Désactiver le produit" : "Activer le produit"}
                    >
                      {togglingId === prod.id ? (
                        <span className="w-3.5 h-3.5 border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></span>
                      ) : prod.is_active ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 space-y-3">
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                <Package className="w-5 h-5" />
              </div>
              <p className="text-xs text-slate-400">Vous n'avez aucun produit en vente pour le moment.</p>
              <Link 
                href="/seller/product/new"
                className="inline-block bg-[#534AB7] hover:bg-[#423a9d] text-white px-4 py-2 rounded-xl text-xs font-semibold"
              >
                Mettre mon premier produit
              </Link>
            </div>
          )}
        </div>

        {/* DERNIÈRES COMMANDES REÇUES (COLONNE DROITE) */}
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
            Commandes reçues
          </h3>

          {orders.length > 0 ? (
            <div className="space-y-4">
              {orders.map((o) => (
                <div key={o.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200/50 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <strong className="text-slate-800 text-[11px] truncate max-w-[120px]">{o.product_name}</strong>
                    <span className={`inline-flex items-center gap-0.5 text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      o.status === 'Payé' 
                        ? 'bg-[#1D9E75]/10 text-[#1D9E75]' 
                        : o.status === 'En attente'
                        ? 'bg-[#EF9F27]/10 text-[#EF9F27]'
                        : 'bg-slate-100 text-slate-500'
                    }`}>
                      {o.status === 'Payé' ? <CheckCircle className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                      {o.status}
                    </span>
                  </div>
                  
                  <div className="text-[10px] text-slate-500 space-y-0.5">
                    <p>Quantité : <strong>{o.quantity}</strong></p>
                    <p>Client : <strong>{o.payment_phone}</strong></p>
                    <p>Opérateur : <strong>{o.payment_method}</strong></p>
                  </div>

                  <div className="flex justify-between items-center border-t border-slate-150 pt-2 mt-2 text-[10px] font-bold">
                    <span className="text-slate-400">Total</span>
                    <span className="text-[#534AB7]">{o.subtotal.toLocaleString()} XAF</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 space-y-2 text-slate-400">
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <p className="text-xs">Aucune commande reçue pour le moment.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
