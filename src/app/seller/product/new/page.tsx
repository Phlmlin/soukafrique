'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { dbService, Profile } from '@/lib/db';
import { ArrowLeft, Package, Plus, AlertCircle, Sparkles } from 'lucide-react';

const CITIES = ['Douala', 'Yaoundé', 'Libreville', 'Malabo', 'Brazzaville', 'Bangui'];
const CATEGORIES = ['Électronique', 'Mode & Beauté', 'Alimentation', 'Maison & Bureau'];

// Galerie de presets Unsplash premium pour simplifier le test du prototype
const PRESET_IMAGES = [
  { id: 'phone', name: 'Smartphone', url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&auto=format&fit=crop&q=60' },
  { id: 'laptop', name: 'Ordinateur', url: 'https://images.unsplash.com/photo-1496181130204-7552cc14ac1b?w=500&auto=format&fit=crop&q=60' },
  { id: 'clothing', name: 'Vêtement / Mode', url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&auto=format&fit=crop&q=60' },
  { id: 'food', name: 'Alimentation / Café', url: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=500&auto=format&fit=crop&q=60' },
  { id: 'furniture', name: 'Maison / Bureau', url: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=500&auto=format&fit=crop&q=60' }
];

export default function NewProductPage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('1');
  const [city, setCity] = useState('Douala');
  const [category, setCategory] = useState('Électronique');
  const [imageUrl, setImageUrl] = useState(PRESET_IMAGES[0].url);
  const [selectedPreset, setSelectedPreset] = useState('phone');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkSeller = async () => {
      const user = await dbService.getCurrentUser();
      if (!user) {
        router.push('/login?redirect=seller/product/new');
        return;
      }
      if (user.role !== 'Vendeur') {
        router.push('/kyc');
      }
    };
    checkSeller();
  }, [router]);

  const handlePresetSelect = (id: string, url: string) => {
    setSelectedPreset(id);
    setImageUrl(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const priceNum = parseFloat(price);
    const stockNum = parseInt(stock);

    if (isNaN(priceNum) || priceNum <= 0) {
      setError("Le prix doit être un nombre supérieur à 0.");
      return;
    }

    if (isNaN(stockNum) || stockNum < 0) {
      setError("Le stock doit être supérieur ou égal à 0.");
      return;
    }

    setLoading(true);

    try {
      await dbService.createProduct({
        name,
        description,
        price: priceNum,
        stock: stockNum,
        city,
        category,
        delivery_status: 'Disponible',
        image_urls: [imageUrl]
      });

      // Rediriger vers le dashboard vendeur
      router.push('/seller/dashboard');
    } catch (err: any) {
      setError(err.message || "Une erreur s'est produite lors de l'ajout.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
      
      {/* Retour dashboard */}
      <Link href="/seller/dashboard" className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 text-sm font-semibold">
        <ArrowLeft className="w-4 h-4" />
        <span>Retour au tableau de bord</span>
      </Link>

      <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 md:p-8 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Mettre un produit en vente</h2>
          <p className="text-xs text-slate-400 mt-1">Remplissez les détails pour référencer votre article sur SoukAfrique</p>
        </div>

        {error && (
          <div className="p-4 bg-[#E24B4A]/10 border border-[#E24B4A]/20 rounded-xl text-xs text-[#E24B4A] flex gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Nom du produit */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Nom de l'article
            </label>
            <input 
              type="text" 
              placeholder="Ex: Samsung Galaxy S22 Ultra..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              className="input-souk w-full text-sm"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Description détaillée
            </label>
            <textarea 
              placeholder="Décrivez l'état de l'objet, ses caractéristiques, s'il y a des accessoires fournis..."
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
              className="input-souk w-full text-sm resize-none"
              required
            />
          </div>

          {/* Prix et Stock */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Prix (en Francs CFA XAF)
              </label>
              <input 
                type="number" 
                placeholder="Ex: 150000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={loading}
                className="input-souk w-full text-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Stock initial
              </label>
              <input 
                type="number" 
                placeholder="Ex: 5"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                disabled={loading}
                className="input-souk w-full text-sm"
                required
              />
            </div>
          </div>

          {/* Catégorie et Localisation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Catégorie
              </label>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={loading}
                className="input-souk w-full text-sm bg-white cursor-pointer"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Ville de localisation
              </label>
              <select 
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={loading}
                className="input-souk w-full text-sm bg-white cursor-pointer"
              >
                {CITIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Sélection d'image (Preset premium ou URL personnalisée) */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Photo du produit
              </label>
              <p className="text-[10px] text-slate-400 mt-0.5">Choisissez une image de démonstration premium ou entrez un lien personnalisé</p>
            </div>

            {/* Liste presets */}
            <div className="flex flex-wrap gap-2">
              {PRESET_IMAGES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePresetSelect(p.id, p.url)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    selectedPreset === p.id 
                      ? 'border-[#534AB7] bg-[#534AB7]/5 text-[#534AB7]' 
                      : 'border-[#E5E5E5] bg-white hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{p.name}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedPreset('custom')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  selectedPreset === 'custom' 
                    ? 'border-[#534AB7] bg-[#534AB7]/5 text-[#534AB7]' 
                    : 'border-[#E5E5E5] bg-white hover:bg-slate-50 text-slate-600'
                }`}
              >
                Lien personnalisé
              </button>
            </div>

            {/* Saisie URL si custom selectionne */}
            {selectedPreset === 'custom' ? (
              <div className="space-y-1">
                <input 
                  type="url" 
                  placeholder="Collez l'URL de votre image (ex: https://...)" 
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="input-souk w-full text-xs"
                />
              </div>
            ) : (
              <div className="relative w-full h-36 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center">
                <img 
                  src={imageUrl} 
                  alt="Aperçu"
                  className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-slate-900/10 flex items-center justify-center">
                  <span className="bg-white/90 text-slate-800 text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-sm">
                    Image de démonstration active
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Bouton de validation */}
          <button 
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#534AB7] hover:bg-[#423a9d] text-white py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 cursor-pointer shadow-sm pt-4"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <Package className="w-4.5 h-4.5" />
                <span>Publier le produit</span>
              </>
            )}
          </button>

        </form>
      </div>

    </div>
  );
}
