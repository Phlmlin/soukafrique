'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { dbService, Product } from '@/lib/db';
import { Search, MapPin, ShieldCheck, Tag, ShoppingBag, Eye } from 'lucide-react';

const CATEGORIES = ['Tous', 'Électronique', 'Mode & Beauté', 'Alimentation', 'Maison & Bureau'];
const CITIES = ['Toutes villes', 'Douala', 'Yaoundé', 'Libreville', 'Malabo', 'Brazzaville'];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Tous');
  const [city, setCity] = useState('Toutes villes');
  const [loading, setLoading] = useState(true);

  // Recharger les produits lors du changement de filtre
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const data = await dbService.getProducts(category, search);
        
        // Filtre de ville supplementaire cote client si specifie
        let filtered = data;
        if (city !== 'Toutes villes') {
          filtered = data.filter(p => p.city === city);
        }
        
        setProducts(filtered);
      } catch (err) {
        console.error("Erreur de récupération des produits", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category, search, city]);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* 1. SECTEUR DE RECHERCHE & TITRE */}
      <div className="bg-white border border-[#E5E5E5] p-5 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Découvrir les produits</h2>
          <p className="text-xs text-slate-400 mt-1">Achetez en toute sécurité auprès de vendeurs vérifiés de la zone CEMAC</p>
        </div>

        {/* Barre de recherche */}
        <div className="w-full md:w-auto flex flex-col sm:flex-row gap-2 flex-1 max-w-lg md:justify-end">
          <div className="relative flex-grow">
            <input 
              type="text" 
              placeholder="Que recherchez-vous..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-souk w-full pl-10 pr-4 py-2.5 text-sm"
            />
            <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-[12px]" />
          </div>

          <select 
            value={city} 
            onChange={(e) => setCity(e.target.value)}
            className="input-souk text-sm py-2.5 bg-slate-50 cursor-pointer"
          >
            {CITIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. FILTRE PAR CATEGORIE */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              category === cat 
                ? 'bg-[#534AB7] text-white shadow-sm' 
                : 'bg-white text-slate-600 border border-[#E5E5E5] hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 3. LISTE DES PRODUITS */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white border border-[#E5E5E5] rounded-2xl p-4 space-y-3 animate-pulse">
              <div className="w-full h-48 bg-slate-200 rounded-xl"></div>
              <div className="h-4 bg-slate-200 rounded w-2/3"></div>
              <div className="h-4 bg-slate-200 rounded w-1/3"></div>
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {products.map((prod) => (
            <div key={prod.id} className="card-souk flex flex-col justify-between group h-full">
              
              {/* Image & Tags */}
              <div className="relative w-full h-48 mb-4 overflow-hidden rounded-xl bg-slate-100">
                <img 
                  src={prod.image_urls[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60'} 
                  alt={prod.name}
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                />
                
                {/* Ville */}
                <span className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#EF9F27]" />
                  {prod.city}
                </span>

                {/* Stock Warning */}
                {prod.stock <= 2 && (
                  <span className="absolute top-3 right-3 bg-[#E24B4A] text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                    {prod.stock === 0 ? 'Rupture' : `Presque épuisé : ${prod.stock}`}
                  </span>
                )}
              </div>

              {/* Infos Produit */}
              <div>
                {/* Nom Vendeur & Verification */}
                <div className="flex items-center gap-1.5 mb-1 text-[11px]">
                  <span className="text-slate-400 font-semibold truncate max-w-[120px]">
                    {prod.seller_name || 'Boutique Souk'}
                  </span>
                  {prod.seller_verified && (
                    <span className="bg-[#1D9E75]/10 text-[#1D9E75] p-0.5 rounded-full" title="Vendeur Vérifié">
                      <ShieldCheck className="w-3.5 h-3.5 fill-[#1D9E75]/10" />
                    </span>
                  )}
                </div>

                {/* Titre */}
                <h3 className="font-bold text-slate-800 text-sm leading-snug group-hover:text-[#534AB7] transition-colors line-clamp-2">
                  {prod.name}
                </h3>
              </div>

              {/* Prix & Bouton Achat */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">Prix</p>
                  <p className="text-base font-extrabold text-[#534AB7]">
                    {prod.price.toLocaleString()} <span className="text-[11px] font-bold">XAF</span>
                  </p>
                </div>

                <div className="flex gap-1.5">
                  <Link 
                    href={`/product/${prod.id}`}
                    className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-[#534AB7]/10 hover:text-[#534AB7] transition-colors"
                    title="Voir le produit"
                  >
                    <Eye className="w-4.5 h-4.5" />
                  </Link>
                  <Link 
                    href={`/checkout/${prod.id}`}
                    className="flex items-center gap-1 bg-[#1D9E75] hover:bg-[#167a5b] text-white px-3 py-2 rounded-xl text-xs font-bold transition-all"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Acheter</span>
                  </Link>
                </div>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-12 text-center max-w-md mx-auto space-y-4">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <Tag className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base">Aucun produit trouvé</h3>
            <p className="text-xs text-slate-400 mt-1 leading-normal">
              Nous n'avons trouvé aucun produit correspondant à votre recherche. Essayez d'autres filtres.
            </p>
          </div>
        </div>
      )}

      {/* 4. BANNIÈRE PROMO AFFILIATION */}
      <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1.5">
          <span className="bg-[#EF9F27]/10 text-[#EF9F27] text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wide">
            Partagez & Gagnez
          </span>
          <h3 className="text-lg font-bold text-slate-900 leading-tight">Gagnez jusqu'à 5% sur chaque vente !</h3>
          <p className="text-xs text-slate-400 leading-normal max-w-xl">
            Rejoignez notre réseau d'affiliés SoukAfrique. Partagez simplement vos liens de produits avec votre entourage ou sur vos réseaux sociaux (WhatsApp, Facebook) et touchez des commissions automatiques en Franc CFA.
          </p>
        </div>
        <Link 
          href="/affiliate/dashboard"
          className="bg-[#EF9F27] hover:bg-[#d5891d] text-white px-5 py-3 rounded-xl text-xs font-bold whitespace-nowrap transition-all shadow-sm active:scale-98"
        >
          Ouvrir mon tableau d'affilié
        </Link>
      </div>

    </div>
  );
}
