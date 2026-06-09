'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { dbService, Order, Profile } from '@/lib/db';
import { 
  User, 
  Phone, 
  ShieldCheck, 
  LogOut, 
  ShoppingBag, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Edit2,
  Save,
  Tag
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<Profile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modification de profil
  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const loadProfileData = async () => {
      try {
        const currentUser = await dbService.getCurrentUser();
        if (!currentUser) {
          router.push('/login?redirect=profile');
          return;
        }

        setUser(currentUser);
        setFirstName(currentUser.first_name || '');
        setLastName(currentUser.last_name || '');

        const userOrders = await dbService.getOrders();
        setOrders(userOrders);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadProfileData();
  }, [router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setSaving(true);

    try {
      const updated = await dbService.updateUserProfile({
        first_name: firstName,
        last_name: lastName
      });
      setUser(updated);
      setIsEditing(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Erreur de mise à jour.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await dbService.logout();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-[#534AB7] border-t-transparent rounded-full animate-spin"></span>
        <p className="text-xs text-slate-400">Chargement de votre profil...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
      
      {/* SECTION BLOC INFOS PROFIL (GAUCHE) */}
      <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 space-y-6 h-fit">
        
        {/* Avatar & Identité */}
        <div className="text-center space-y-3">
          <div className="w-20 h-20 rounded-full bg-[#534AB7]/10 text-[#534AB7] flex items-center justify-center font-extrabold text-3xl mx-auto border-2 border-white shadow-md">
            {firstName ? firstName[0].toUpperCase() : user.phone[3] || 'U'}
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900 text-lg leading-tight">
              {firstName || lastName ? `${firstName} ${lastName}` : 'Utilisateur SoukAfrique'}
            </h2>
            <p className="text-xs text-slate-400 flex items-center justify-center gap-1 mt-1 font-semibold">
              <Phone className="w-3.5 h-3.5" />
              <span>{user.phone}</span>
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-1.5 pt-2">
            <span className="bg-[#534AB7]/10 text-[#534AB7] text-[10px] font-bold px-3 py-1 rounded-full">
              {user.role}
            </span>
            <span className={`text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-0.5 ${
              user.kyc_status === 'Vérifié' 
                ? 'bg-[#1D9E75]/10 text-[#1D9E75]' 
                : user.kyc_status === 'En attente'
                ? 'bg-[#EF9F27]/10 text-[#EF9F27]'
                : 'bg-slate-100 text-slate-500'
            }`}>
              <ShieldCheck className="w-3 h-3" />
              {user.kyc_status}
            </span>
          </div>
        </div>

        {/* Formulaire Editer Profil */}
        <div className="border-t border-slate-100 pt-5 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Informations Personnelles</h3>
            {!isEditing && (
              <button 
                onClick={() => setIsEditing(true)}
                className="text-[#534AB7] hover:underline font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Modifier</span>
              </button>
            )}
          </div>

          {error && (
            <div className="p-3 bg-[#E24B4A]/10 border border-[#E24B4A]/20 rounded-xl text-[10px] text-[#E24B4A]">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 bg-[#1D9E75]/10 border border-[#1D9E75]/20 rounded-xl text-[10px] text-[#1D9E75]">
              Profil enregistré avec succès !
            </div>
          )}

          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Prénom</label>
                <input 
                  type="text" 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="input-souk w-full text-xs py-2"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Nom</label>
                <input 
                  type="text" 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="input-souk w-full text-xs py-2"
                  required
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setIsEditing(false)}
                  className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Annuler
                </button>
                <button 
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#534AB7] text-white py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Sauvegarde...' : 'Enregistrer'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Prénom</span>
                <strong className="text-slate-800">{user.first_name || '—'}</strong>
              </div>
              <div className="flex justify-between">
                <span>Nom</span>
                <strong className="text-slate-800">{user.last_name || '—'}</strong>
              </div>
            </div>
          )}
        </div>

        {/* Bouton de déconnexion */}
        <div className="border-t border-slate-100 pt-5">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 border border-slate-200 hover:bg-red-50 hover:text-[#E24B4A] hover:border-red-200 text-slate-600 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Déconnexion du compte</span>
          </button>
        </div>

      </div>

      {/* HISTORIQUE D'ACHATS (COLONNE DROITE COMPOSITE) */}
      <div className="lg:col-span-2 bg-white border border-[#E5E5E5] rounded-2xl p-6 space-y-4 h-fit">
        <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
          <ShoppingBag className="w-4.5 h-4.5 text-[#534AB7]" />
          <span>Historique des Transactions ({user.role === 'Vendeur' ? 'Ventes' : 'Achats'})</span>
        </h3>

        {orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="border border-[#E5E5E5] rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800">{o.product_name}</span>
                    <span className={`inline-flex items-center gap-0.5 text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      o.status === 'Payé' 
                        ? 'bg-[#1D9E75]/10 text-[#1D9E75]' 
                        : 'bg-slate-100 text-slate-500'
                    }`}>
                      {o.status === 'Payé' ? <CheckCircle2 className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                      <span>{o.status}</span>
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">Réf : {o.reference}</p>
                  <p className="text-[10px] text-slate-400">Date : {new Date(o.created_at).toLocaleDateString('fr-FR')}</p>
                </div>

                <div className="text-right sm:text-right w-full sm:w-auto flex justify-between sm:flex-col items-center sm:items-end border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                  <p className="text-[10px] text-slate-400">Montant total</p>
                  <p className="text-sm font-extrabold text-[#534AB7]">{o.total.toLocaleString()} XAF</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 space-y-3">
            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
              <Tag className="w-5 h-5" />
            </div>
            <p className="text-xs text-slate-400">Aucune commande enregistrée pour le moment.</p>
          </div>
        )}
      </div>

    </div>
  );
}
