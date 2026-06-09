'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { dbService, Profile } from '@/lib/db';
import { 
  ShieldCheck, 
  FileText, 
  Camera, 
  Store, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  AlertCircle,
  UploadCloud
} from 'lucide-react';

export default function KYCPage() {
  const router = useRouter();

  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  
  // KYC Steps: 1, 2, 3
  const [step, setStep] = useState(1);
  const [idFile, setIdFile] = useState<string | null>(null);
  const [selfieFile, setSelfieFile] = useState<string | null>(null);
  const [shopName, setShopName] = useState('');
  const [shopSector, setShopSector] = useState('Électronique');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await dbService.getCurrentUser();
        if (!currentUser) {
          router.push('/login?redirect=kyc');
          return;
        }
        setUser(currentUser);
        
        // Si déjà vérifié, aller vers le dashboard vendeur
        if (currentUser.kyc_status === 'Vérifié' && currentUser.role === 'Vendeur') {
          router.push('/seller/dashboard');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [router]);

  const handleSimulateUpload = (type: 'id' | 'selfie') => {
    // Simulation simple de stockage d'un lien d'image locale
    if (type === 'id') {
      setIdFile('cni_document_uploaded_simulated.png');
    } else {
      setSelfieFile('selfie_verification_uploaded_simulated.png');
    }
  };

  const handleNextStep = () => {
    if (step === 1 && !idFile) {
      setError("Veuillez charger votre pièce d'identité pour continuer.");
      return;
    }
    if (step === 2 && !selfieFile) {
      setError("Veuillez charger votre selfie de sécurité pour continuer.");
      return;
    }
    setError(null);
    setStep(step + 1);
  };

  const handlePrevStep = () => {
    setError(null);
    setStep(step - 1);
  };

  const handleKYCSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!shopName.trim()) {
      setError("Veuillez saisir le nom de votre boutique.");
      return;
    }

    setSubmitting(true);

    try {
      await dbService.submitKYC({
        id_document_url: idFile || '',
        selfie_url: selfieFile || '',
        shop_name: shopName,
        shop_sector: shopSector
      });

      setStep(4); // Etape de succes
    } catch (err: any) {
      setError(err.message || "Une erreur s'est produite lors de la soumission.");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-[#534AB7] border-t-transparent rounded-full animate-spin"></span>
        <p className="text-xs text-slate-400">Chargement de la vérification KYC...</p>
      </div>
    );
  }

  // --- STATUT EN ATTENTE DE VÉRIFICATION ---
  if (user?.kyc_status === 'En attente') {
    return (
      <div className="max-w-md mx-auto text-center py-16 bg-white border border-[#E5E5E5] rounded-2xl p-6 md:p-8 space-y-5 animate-fade-in">
        <div className="w-14 h-14 bg-[#EF9F27]/10 text-[#EF9F27] rounded-full flex items-center justify-center mx-auto">
          <ShieldCheck className="w-8 h-8 animate-pulse" />
        </div>
        <div>
          <h2 className="font-extrabold text-slate-900 text-lg">Vérification en cours</h2>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            Vos documents ont été transmis à notre service de conformité. Cette procédure prend généralement moins de 24 heures.
          </p>
        </div>
        <div className="bg-[#EF9F27]/5 border border-[#EF9F27]/10 p-3 rounded-xl text-[10px] text-amber-700 leading-normal">
          💡 <strong>Astuce Démo :</strong> Le statut KYC de cette démonstration est programmé pour passer automatiquement à <strong>"Vérifié"</strong> dans 15 secondes. Actualisez la page dans un instant !
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="btn-primary w-full py-2.5 text-xs font-bold cursor-pointer"
        >
          Actualiser le statut
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fade-in">
      
      {/* INDICATEUR D'ÉTAPE */}
      {step <= 3 && (
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-4 flex justify-between items-center text-xs font-semibold text-slate-400">
          <div className={`flex items-center gap-1.5 ${step >= 1 ? 'text-[#534AB7] font-bold' : ''}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] border ${
              step >= 1 ? 'bg-[#534AB7] text-white border-[#534AB7]' : 'border-slate-300'
            }`}>1</span>
            <span>Pièce d'identité</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300" />
          <div className={`flex items-center gap-1.5 ${step >= 2 ? 'text-[#534AB7] font-bold' : ''}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] border ${
              step >= 2 ? 'bg-[#534AB7] text-white border-[#534AB7]' : 'border-slate-300'
            }`}>2</span>
            <span>Selfie</span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300" />
          <div className={`flex items-center gap-1.5 ${step >= 3 ? 'text-[#534AB7] font-bold' : ''}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] border ${
              step >= 3 ? 'bg-[#534AB7] text-white border-[#534AB7]' : 'border-slate-300'
            }`}>3</span>
            <span>Boutique</span>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-[#E24B4A]/10 border border-[#E24B4A]/20 rounded-xl text-xs text-[#E24B4A] flex gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ÉTAPE 1 : DOCUMENTS */}
      {step === 1 && (
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 md:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5.5 h-5.5 text-[#534AB7]" />
              <span>Pièce d'identité</span>
            </h2>
            <p className="text-xs text-slate-400">Chargez une photo lisible de votre CNI, Passeport ou carte consulaire</p>
          </div>

          <div 
            onClick={() => handleSimulateUpload('id')}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              idFile 
                ? 'border-[#1D9E75] bg-[#1D9E75]/5' 
                : 'border-slate-350 hover:bg-slate-50'
            }`}
          >
            <UploadCloud className={`w-12 h-12 mx-auto mb-3 ${idFile ? 'text-[#1D9E75]' : 'text-slate-450'}`} />
            {idFile ? (
              <div className="space-y-1">
                <p className="font-bold text-[#1D9E75] text-xs">Document d'identité prêt !</p>
                <p className="text-[10px] text-slate-400">{idFile} (cliquez pour remplacer)</p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="font-bold text-slate-700 text-xs">Cliquez pour téléverser votre document</p>
                <p className="text-[10px] text-slate-400">Formats acceptés : PNG, JPG, PDF (Max. 5 Mo)</p>
              </div>
            )}
          </div>

          <button 
            onClick={handleNextStep}
            className="w-full btn-primary py-3.5 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>Continuer</span>
            <ChevronRight className="w-4.5 h-4.5" />
          </button>
        </div>
      )}

      {/* ÉTAPE 2 : SELFIE */}
      {step === 2 && (
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 md:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Camera className="w-5.5 h-5.5 text-[#534AB7]" />
              <span>Selfie de sécurité</span>
            </h2>
            <p className="text-xs text-slate-400">Prenez un selfie en tenant votre pièce d'identité à côté de votre visage</p>
          </div>

          <div 
            onClick={() => handleSimulateUpload('selfie')}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              selfieFile 
                ? 'border-[#1D9E75] bg-[#1D9E75]/5' 
                : 'border-slate-350 hover:bg-slate-50'
            }`}
          >
            <Camera className={`w-12 h-12 mx-auto mb-3 ${selfieFile ? 'text-[#1D9E75]' : 'text-slate-450'}`} />
            {selfieFile ? (
              <div className="space-y-1">
                <p className="font-bold text-[#1D9E75] text-xs">Selfie capturé avec succès !</p>
                <p className="text-[10px] text-slate-400">{selfieFile} (cliquez pour remplacer)</p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="font-bold text-slate-700 text-xs">Cliquez pour simuler la prise de photo</p>
                <p className="text-[10px] text-slate-400">Votre visage doit être bien éclairé et entièrement visible</p>
              </div>
            )}
          </div>

          <div className="flex gap-4">
            <button 
              onClick={handlePrevStep}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4.5 h-4.5" />
              <span>Retour</span>
            </button>
            <button 
              onClick={handleNextStep}
              className="flex-1 btn-primary py-3.5 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>Continuer</span>
              <ChevronRight className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      )}

      {/* ÉTAPE 3 : INFORMATIONS BOUTIQUE */}
      {step === 3 && (
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 md:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Store className="w-5.5 h-5.5 text-[#534AB7]" />
              <span>Informations Boutique</span>
            </h2>
            <p className="text-xs text-slate-400">Configurez votre identité commerciale pour vos clients</p>
          </div>

          <form onSubmit={handleKYCSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Nom de la boutique
              </label>
              <input 
                type="text" 
                placeholder="Ex: Yaoundé Mode Chic..."
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                disabled={submitting}
                className="input-souk w-full text-sm font-semibold"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Secteur d'activité principal
              </label>
              <select 
                value={shopSector}
                onChange={(e) => setShopSector(e.target.value)}
                disabled={submitting}
                className="input-souk w-full text-sm bg-white cursor-pointer"
              >
                <option value="Électronique">Électronique</option>
                <option value="Mode & Beauté">Mode & Beauté</option>
                <option value="Alimentation">Alimentation</option>
                <option value="Maison & Bureau">Maison & Bureau</option>
              </select>
            </div>

            <div className="flex gap-4 pt-4 border-t border-slate-100">
              <button 
                type="button"
                onClick={handlePrevStep}
                disabled={submitting}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4.5 h-4.5" />
                <span>Retour</span>
              </button>
              
              <button 
                type="submit"
                disabled={submitting || !shopName}
                className="flex-1 bg-[#1D9E75] hover:bg-[#167a5b] text-white py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                {submitting ? (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <ShieldCheck className="w-4.5 h-4.5" />
                    <span>Soumettre mon dossier</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ÉTAPE 4 : SUCCÈS SOUBOUMISSION */}
      {step === 4 && (
        <div className="bg-white border border-[#E5E5E5] rounded-2xl p-6 md:p-8 text-center space-y-6 animate-fade-in">
          <div className="inline-flex items-center justify-center text-[#1D9E75] mb-2">
            <CheckCircle2 className="w-16 h-16 fill-[#1D9E75]/10 animate-bounce" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Dossier transmis !</h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Félicitations, votre dossier d'activation vendeur a été transmis avec succès.
            </p>
          </div>

          <div className="bg-[#EF9F27]/10 border border-[#EF9F27]/25 rounded-2xl p-4 text-[11px] text-amber-800 leading-normal max-w-sm mx-auto text-left flex gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 text-[#EF9F27]" />
            <p>
              <strong>Mode Prototype Actif :</strong> L'administration a été configurée pour valider automatiquement votre compte sous <strong>15 secondes</strong>.
            </p>
          </div>

          <button 
            onClick={() => {
              // Recharger la page pour verifier le nouveau statut
              router.push('/seller/dashboard');
            }}
            className="btn-primary w-full py-3.5 text-sm cursor-pointer shadow-sm"
          >
            Aller vers mon espace vendeur
          </button>
        </div>
      )}

    </div>
  );
}
