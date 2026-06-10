'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { dbService, Product } from '@/lib/db';
import { Search, MapPin, ShieldCheck, Tag, ShoppingBag, Eye, Zap, Flame, ShoppingCart } from 'lucide-react';

const CATEGORY_ITEMS = [
  { name: 'Tous', icon: '🛍️', bg: 'bg-[#534AB7]/10' },
  { name: 'Électronique', icon: '📱', bg: 'bg-blue-100' },
  { name: 'Mode & Beauté', icon: '👕', bg: 'bg-emerald-100' },
  { name: 'Alimentation', icon: '☕', bg: 'bg-amber-100' },
  { name: 'Maison & Bureau', icon: '🛋️', bg: 'bg-purple-100' },
];

const CITIES = ['Toutes villes', 'Douala', 'Yaoundé', 'Libreville', 'Malabo', 'Brazzaville'];

export default function HomePage() {
  return (
    <React.Suspense fallback={
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-[#534AB7] border-t-transparent rounded-full animate-spin"></span>
        <p className="text-xs text-slate-400 font-bold">Chargement du Souk...</p>
      </div>
    }>
      <HomeContent />
    </React.Suspense>
  );
}

function HomeContent() {
  const searchParams = useSearchParams();
  const searchUrlQuery = searchParams.get('search') || '';
  const categoryUrlQuery = searchParams.get('category') || 'Tous';

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Tous');
  const [city, setCity] = useState('Toutes villes');
  const [loading, setLoading] = useState(true);

  // Compte à rebours Ventes Flash (simulé)
  const [timeLeft, setTimeLeft] = useState({ hours: 2, minutes: 14, seconds: 58 });

  useEffect(() => {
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
          h = 2; // Réinitialisation automatique
        }
        return { hours: h, minutes: m, seconds: s };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Synchroniser la barre de recherche globale avec l'état local
  useEffect(() => {
    setSearch(searchUrlQuery);
    if (categoryUrlQuery !== 'Tous') {
      setCategory(categoryUrlQuery);
    }
  }, [searchUrlQuery, categoryUrlQuery]);

  // Charger les produits lors du changement de filtre
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const data = await dbService.getProducts(category === 'Tous' ? undefined : category, search || undefined);
        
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

  const formatTime = (t: typeof timeLeft) => {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(t.hours)}h : ${pad(t.minutes)}m : ${pad(t.seconds)}s`;
  };

  return (
    <div className="space-y-4 animate-fade-in">
      
      {/* 1. GRILLES DES BANNIÈRES PUBLICITAIRES B2C (8 + 4 cols sur desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 shrink-0">
        
        {/* Grande Bannière (8 cols) */}
        <div className="md:col-span-8 relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#534AB7] to-[#8b5cf6] text-white p-5 md:p-6 flex items-center justify-between shadow-sm min-h-[140px] md:min-h-[160px]">
          <div className="space-y-1.5 max-w-lg z-10">
            <span className="bg-[#EF9F27] text-slate-950 text-[9px] font-black uppercase px-2 py-0.5 rounded-md tracking-wider">
              Exclusivité CEMAC
            </span>
            <h2 className="text-lg md:text-2xl font-black leading-tight tracking-tight">
              Le Grand Souk Digital <br />
              de l'Afrique Centrale
            </h2>
            <p className="text-[10px] text-purple-100 font-medium">
              Achetez en toute confiance. Paiement Airtel/Moov sécurisé en séquestre.
            </p>
          </div>
          
          {/* Déco visuelle */}
          <div className="absolute right-0 bottom-0 opacity-15 transform translate-x-8 translate-y-8">
            <ShoppingBag className="w-56 h-56 text-white" />
          </div>
        </div>

        {/* Bannière latérale / Boutique Vedette (4 cols) */}
        <div className="md:col-span-4 rounded-2xl bg-gradient-to-br from-[#1D9E75] to-[#167a5b] p-4 text-white flex flex-col justify-between shadow-sm min-h-[140px] md:min-h-[160px] relative overflow-hidden">
          <div className="z-10 space-y-1">
            <span className="bg-white/20 backdrop-blur-xs text-white text-[8px] font-black uppercase px-1.5 py-0.5 rounded-sm">
              Deal du Jour 🏆
            </span>
            <h3 className="font-extrabold text-sm leading-snug">Café de Foumban d'Origine</h3>
            <p className="text-[9px] text-emerald-100 leading-normal line-clamp-2">
              Profitez des meilleurs grains torréfiés du Cameroun avec 15% de réduction.
            </p>
          </div>
          
          <div className="z-10 flex items-center justify-between mt-2">
            <div className="min-w-0">
              <span className="text-[8px] text-emerald-100 line-through">4 500 XAF</span>
              <p className="text-xs font-black text-[#EF9F27]">3 825 XAF</p>
            </div>
            <Link 
              href="/product/3" 
              className="bg-white text-[#1D9E75] text-[9px] font-black px-2.5 py-1.5 rounded-lg shadow-sm hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Acheter
            </Link>
          </div>
          
          <div className="absolute right-0 top-0 opacity-10 transform translate-x-2 -translate-y-2">
            <Tag className="w-24 h-24 text-white" />
          </div>
        </div>

      </div>

      {/* 2. CATÉGORIES VISUELLES CIRCULAIRES */}
      <div className="bg-white border border-[#E5E5E5] p-3 rounded-2xl shadow-xs">
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2 px-1">
          Parcourir les catégories
        </p>
        
        <div className="flex gap-4 md:gap-8 justify-around sm:justify-start overflow-x-auto pb-1 scrollbar-none">
          {CATEGORY_ITEMS.map((cat) => {
            const isSelected = category === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setCategory(cat.name)}
                className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer focus:outline-none"
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-xs transition-all ${cat.bg} ${
                  isSelected ? 'ring-3 ring-[#534AB7] ring-offset-2 scale-105' : 'group-hover:scale-103'
                }`}>
                  {cat.icon}
                </div>
                <span className={`text-[10px] font-bold ${
                  isSelected ? 'text-[#534AB7] font-black' : 'text-slate-500'
                }`}>
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* FILTRE PAR VILLE COMPACT */}
      <div className="flex items-center justify-between bg-white border border-[#E5E5E5] px-3 py-2 rounded-xl">
        <div className="flex items-center gap-1 text-slate-500">
          <MapPin className="w-3.5 h-3.5 text-[#EF9F27]" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Filtrer par Ville :</span>
        </div>
        <select 
          value={city} 
          onChange={(e) => setCity(e.target.value)}
          className="input-souk py-1 px-3 text-xs bg-slate-50 border border-slate-200 cursor-pointer font-bold rounded-lg"
          style={{ width: 'auto' }}
        >
          {CITIES.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* 3. SECTION VENTES FLASH */}
      <div className="bg-[#E24B4A] rounded-2xl p-3 text-white space-y-3 shadow-sm">
        
        {/* Entete Flash */}
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-white/20 pb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center">
              <Flame className="w-4.5 h-4.5 text-[#EF9F27] fill-[#EF9F27] animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm tracking-tight flex items-center gap-1.5">
                <span>VENTES FLASH ⚡</span>
                <span className="bg-[#EF9F27] text-slate-900 text-[8px] font-black px-1.5 py-0.5 rounded">Remise de -15%</span>
              </h3>
            </div>
          </div>

          {/* Chrono */}
          <div className="bg-black/20 px-3 py-1 rounded-xl text-xs font-mono font-bold tracking-wider">
            {formatTime(timeLeft)}
          </div>
        </div>

        {/* GRILLE PRODUITS VENTES FLASH (DENSE) */}
        {loading ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white/10 rounded-xl aspect-square animate-pulse"></div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 md:gap-3">
            {products.map((prod) => {
              // Calcul du prix réduit pour le visuel e-commerce
              const discountedPrice = Math.round(prod.price * 0.85);
              return (
                <div 
                  key={prod.id} 
                  className="bg-white border border-[#E5E5E5] rounded-xl overflow-hidden p-1.5 flex flex-col justify-between group transition-all hover:shadow-md h-full relative"
                >
                  {/* Image (prend 70% de place) */}
                  <div className="relative w-full aspect-square overflow-hidden rounded-lg bg-slate-50 shrink-0">
                    <img 
                      src={prod.image_urls[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60'} 
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-200"
                    />

                    {/* Badge discount rouge vif */}
                    <span className="absolute top-1 left-1 bg-[#E24B4A] text-white text-[8px] font-black px-1.5 py-0.5 rounded shadow-sm">
                      -15%
                    </span>

                    {/* Ville en bas de l'image */}
                    <span className="absolute bottom-1 left-1 bg-slate-950/70 backdrop-blur-xs text-white text-[7px] font-bold px-1 rounded flex items-center gap-0.5">
                      <MapPin className="w-1.5 h-1.5 text-[#EF9F27]" />
                      {prod.city}
                    </span>
                  </div>

                  {/* Infos Produit */}
                  <div className="space-y-1.5 pt-1.5 flex-grow flex flex-col justify-between">
                    <div>
                      {/* Vendeur Vérifié badge compact */}
                      <div className="flex items-center gap-0.5 text-[8px] font-bold text-slate-400">
                        <span className="truncate max-w-[50px]">{prod.seller_name || 'Boutique'}</span>
                        {prod.seller_verified && <ShieldCheck className="w-2.5 h-2.5 text-[#1D9E75] fill-[#1D9E75]/10 shrink-0" />}
                      </div>

                      {/* Note étoilée style OpenCart */}
                      <div className="flex items-center gap-0.5 text-[#EF9F27] mt-0.5">
                        <span className="text-[10px]">★</span>
                        <span className="text-[10px]">★</span>
                        <span className="text-[10px]">★</span>
                        <span className="text-[10px]">★</span>
                        <span className="text-[10px] text-slate-200">★</span>
                        <span className="text-[7px] text-slate-400 font-bold ml-1">(4)</span>
                      </div>

                      {/* Titre */}
                      <h4 className="font-bold text-slate-800 text-[10px] sm:text-[11px] leading-tight line-clamp-2 h-7 group-hover:text-[#534AB7] transition-colors">
                        {prod.name}
                      </h4>
                    </div>

                    {/* Prix et Bouton d'achat rapide */}
                    <div className="flex items-end justify-between gap-1 pt-1.5 border-t border-slate-100 mt-1">
                      <div className="min-w-0">
                        {/* Ancien prix barré */}
                        <p className="text-[8px] text-slate-400 line-through leading-none">
                          {prod.price.toLocaleString()}
                        </p>
                        {/* Nouveau prix */}
                        <p className="text-[11px] sm:text-xs font-black text-[#534AB7] leading-none mt-0.5">
                          {discountedPrice.toLocaleString()} <span className="text-[8px] font-bold">XAF</span>
                        </p>
                      </div>

                      {/* Bouton Chariot Achat Rapide */}
                      <Link 
                        href={`/checkout/${prod.id}?ref=FLASH15`}
                        className="w-6 h-6 rounded-lg bg-[#1D9E75] hover:bg-[#167a5b] text-white flex items-center justify-center shrink-0 shadow-sm active:scale-95 transition-all cursor-pointer"
                        title="Acheter maintenant"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-6 text-white bg-white/10 rounded-xl">
            <p className="text-xs">Aucune vente flash active dans cette catégorie.</p>
          </div>
        )}

      </div>

      {/* 4. GRILLE DES AUTRES PRODUITS DU SOUK (100% LARGEUR DENSE) */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <h3 className="font-black text-slate-900 text-sm flex items-center gap-1">
            <span>TOUT LE SOUK</span>
            <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-bold">
              {products.length} articles
            </span>
          </h3>
        </div>

        {loading ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {[1, 2, 3, 4, 5, 6].map(n => (
              <div key={n} className="bg-white rounded-xl aspect-square animate-pulse border border-slate-200"></div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 md:gap-3">
            {products.map((prod) => (
              <div 
                key={prod.id}
                className="bg-white border border-[#E5E5E5] rounded-xl overflow-hidden p-1.5 flex flex-col justify-between group transition-all hover:shadow-md h-full relative"
              >
                
                {/* Image */}
                <div className="relative w-full aspect-square overflow-hidden rounded-lg bg-slate-50 shrink-0">
                  <img 
                    src={prod.image_urls[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60'} 
                    alt={prod.name}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-200"
                  />

                  {/* Bouton de visualisation rapide */}
                  <Link 
                    href={`/product/${prod.id}`}
                    className="absolute top-1 right-1 bg-white/80 backdrop-blur-xs text-slate-700 p-1 rounded-md shadow-xs hover:bg-[#534AB7] hover:text-white transition-all"
                    title="Voir le produit"
                  >
                    <Eye className="w-3 h-3" />
                  </Link>

                  {/* Localisation */}
                  <span className="absolute bottom-1 left-1 bg-slate-950/70 backdrop-blur-xs text-white text-[7px] font-bold px-1 rounded flex items-center gap-0.5">
                    <MapPin className="w-1.5 h-1.5 text-[#EF9F27]" />
                    {prod.city}
                  </span>
                </div>

                {/* Détails */}
                <div className="space-y-1.5 pt-1.5 flex-grow flex flex-col justify-between">
                  <div>
                    {/* Badge boutique vérifiée */}
                    <div className="flex items-center gap-0.5 text-[8px] font-bold text-slate-400">
                      <span className="truncate max-w-[50px]">{prod.seller_name || 'Boutique'}</span>
                      {prod.seller_verified && <ShieldCheck className="w-2.5 h-2.5 text-[#1D9E75] fill-[#1D9E75]/10 shrink-0" />}
                    </div>

                    {/* Note étoilée style OpenCart */}
                    <div className="flex items-center gap-0.5 text-[#EF9F27] mt-0.5">
                      <span className="text-[10px]">★</span>
                      <span className="text-[10px]">★</span>
                      <span className="text-[10px]">★</span>
                      <span className="text-[10px]">★</span>
                      <span className="text-[10px] text-slate-200">★</span>
                      <span className="text-[7px] text-slate-400 font-bold ml-1">(4)</span>
                    </div>

                    {/* Titre */}
                    <h4 className="font-bold text-slate-800 text-[10px] sm:text-[11px] leading-tight line-clamp-2 h-7 group-hover:text-[#534AB7] transition-colors">
                      {prod.name}
                    </h4>
                  </div>

                  {/* Prix & Bouton Achat */}
                  <div className="flex items-end justify-between gap-1 pt-1.5 border-t border-slate-100 mt-1">
                    <div>
                      <p className="text-[11px] sm:text-xs font-black text-[#534AB7] leading-none">
                        {prod.price.toLocaleString()} <span className="text-[8px] font-bold">XAF</span>
                      </p>
                    </div>

                    <Link 
                      href={`/checkout/${prod.id}`}
                      className="w-6 h-6 rounded-lg bg-[#1D9E75] hover:bg-[#167a5b] text-white flex items-center justify-center shrink-0 shadow-sm active:scale-95 transition-all cursor-pointer"
                      title="Acheter"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#E5E5E5] rounded-2xl p-10 text-center max-w-sm mx-auto">
            <Tag className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-700">Aucun produit disponible</p>
            <p className="text-[10px] text-slate-400 mt-1">Modifiez vos filtres ou relancez une recherche.</p>
          </div>
        )}
      </div>

    </div>
  );
}
