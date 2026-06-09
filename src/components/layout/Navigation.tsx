'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { dbService, Profile } from '@/lib/db';
import { 
  Home, 
  Store, 
  Share2, 
  User, 
  ShieldCheck, 
  LogOut, 
  LogIn,
  AlertCircle,
  Menu,
  X
} from 'lucide-react';

export default function Navigation({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<Profile | null>(null);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Recharger l'utilisateur au montage ou lors du changement de route
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await dbService.getCurrentUser();
        setUser(currentUser);
      } catch (err) {
        console.error("Erreur de récupération de l'utilisateur", err);
      }
    };
    fetchUser();
    
    // Fermer le menu mobile lors du changement de page
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await dbService.logout();
    setUser(null);
    router.push('/');
  };

  const handleRoleChange = async (role: 'Acheteur' | 'Vendeur' | 'Affilié') => {
    try {
      const updated = await dbService.switchDemoRole(role);
      setUser(updated);
      setShowRoleSwitcher(false);
      
      // Rediriger vers le dashboard approprié
      if (role === 'Vendeur') {
        router.push('/seller/dashboard');
      } else if (role === 'Affilié') {
        router.push('/affiliate/dashboard');
      } else {
        router.push('/home');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Ne pas afficher la barre de navigation sur les pages de login/verify et la landing page si non connectée
  const noNavBarRoutes = ['/login', '/verify', '/'];
  const hideNav = noNavBarRoutes.includes(pathname) && !user;

  if (hideNav) return <>{children}</>;

  const menuItems = [
    { name: 'Accueil', path: '/home', icon: Home },
    { name: 'Vendre', path: user?.role === 'Vendeur' ? '/seller/dashboard' : '/kyc', icon: Store },
    { name: 'Affiliation', path: '/affiliate/dashboard', icon: Share2 },
    { name: 'Mon Profil', path: '/profile', icon: User },
  ];

  return (
    <>
      {/* 1. TOPBAR (DESKTOP & MOBILE) */}
      <header className="sticky top-0 z-40 w-full border-b border-[#E5E5E5] bg-white px-4 py-3 md:px-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/home" className="text-xl font-bold tracking-tight text-[#534AB7] flex items-center gap-2">
            <span className="bg-[#534AB7] text-white p-1.5 rounded-lg text-sm">SA</span>
            <span>SoukAfrique</span>
          </Link>
          
          {user && (
            <span className={`hidden sm:inline-flex items-center gap-1 ml-4 text-xs font-semibold px-2.5 py-1 rounded-full ${
              user.kyc_status === 'Vérifié' 
                ? 'bg-[#1D9E75]/10 text-[#1D9E75]' 
                : 'bg-[#EF9F27]/10 text-[#EF9F27]'
            }`}>
              <ShieldCheck className="w-3.5 h-3.5" />
              {user.role} {user.kyc_status === 'Vérifié' ? 'Vérifié' : '(KYC requis)'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Simulateur de rôle de démonstration (Très utile pour le prototypage) */}
          {user && (
            <div className="relative">
              <button 
                onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl font-medium flex items-center gap-1 border border-slate-200 cursor-pointer"
              >
                <span>Rôle Démo : <strong>{user.role}</strong></span>
                <span className="text-[10px] text-slate-400">▼</span>
              </button>
              
              {showRoleSwitcher && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-[#E5E5E5] rounded-xl shadow-lg p-2 z-50 animate-fade-in">
                  <p className="text-[10px] text-slate-400 font-bold px-2 py-1 uppercase tracking-wider">Simuler un Rôle</p>
                  <button 
                    onClick={() => handleRoleChange('Acheteur')}
                    className={`w-full text-left text-sm px-3 py-2 rounded-lg cursor-pointer ${user.role === 'Acheteur' ? 'bg-[#534AB7]/10 text-[#534AB7] font-semibold' : 'hover:bg-slate-50 text-slate-700'}`}
                  >
                    Acheteur
                  </button>
                  <button 
                    onClick={() => handleRoleChange('Vendeur')}
                    className={`w-full text-left text-sm px-3 py-2 rounded-lg cursor-pointer ${user.role === 'Vendeur' ? 'bg-[#534AB7]/10 text-[#534AB7] font-semibold' : 'hover:bg-slate-50 text-slate-700'}`}
                  >
                    Vendeur (Vérifié)
                  </button>
                  <button 
                    onClick={() => handleRoleChange('Affilié')}
                    className={`w-full text-left text-sm px-3 py-2 rounded-lg cursor-pointer ${user.role === 'Affilié' ? 'bg-[#534AB7]/10 text-[#534AB7] font-semibold' : 'hover:bg-slate-50 text-slate-700'}`}
                  >
                    Affilié
                  </button>
                </div>
              )}
            </div>
          )}

          {user ? (
            <button 
              onClick={handleLogout}
              className="hidden md:flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#E24B4A] transition-colors cursor-pointer"
            >
              <LogOut className="w-4.5 h-4.5" />
              <span>Déconnexion</span>
            </button>
          ) : (
            <Link 
              href="/login"
              className="flex items-center gap-1.5 text-sm font-semibold bg-[#534AB7] text-white px-4 py-2 rounded-xl hover:bg-[#423a9d] transition-all"
            >
              <LogIn className="w-4.5 h-4.5" />
              <span>Connexion</span>
            </Link>
          )}

          {/* Bouton Burger Mobile */}
          {user && (
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-1 md:hidden text-slate-600 hover:text-[#534AB7] cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          )}
        </div>
      </header>

      {/* 2. LAYOUT MAIN WRAPPER */}
      <div className="flex flex-1 relative">
        {/* DESKTOP SIDEBAR */}
        {user && (
          <aside className="hidden md:flex flex-col w-64 border-r border-[#E5E5E5] bg-white p-5 sticky top-[57px] h-[calc(100vh-57px)] justify-between">
            <div className="space-y-6">
              <div className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.path || (item.path !== '/home' && pathname.startsWith(item.path));
                  return (
                    <Link 
                      key={item.path} 
                      href={item.path}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive 
                          ? 'bg-[#534AB7] text-white shadow-sm' 
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Raccourci vers KYC pour les acheteurs ou affiliés non vérifiés */}
              {user.kyc_status !== 'Vérifié' && (
                <div className="p-4 bg-[#EF9F27]/10 rounded-2xl border border-[#EF9F27]/20">
                  <div className="flex gap-2 text-[#EF9F27]">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold leading-tight">Vérification Requise</p>
                      <p className="text-[10px] mt-1 text-slate-600 leading-normal">
                        Soumettez vos documents pour débloquer les ventes.
                      </p>
                      <Link 
                        href="/kyc" 
                        className="inline-block mt-2 text-[10px] font-bold bg-[#EF9F27] text-white px-2 py-1 rounded-lg hover:bg-[#d5891d]"
                      >
                        Vérifier KYC
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Pied de la Sidebar */}
            <div className="border-t border-[#E5E5E5] pt-4">
              <div className="flex items-center gap-3 px-2">
                <div className="w-9 h-9 rounded-full bg-[#534AB7]/10 text-[#534AB7] flex items-center justify-center font-bold">
                  {user.first_name ? user.first_name[0].toUpperCase() : user.phone[3] || 'U'}
                </div>
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {user.first_name ? `${user.first_name} ${user.last_name}` : 'Utilisateur'}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">{user.phone}</p>
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* MOBILE OVERLAY MENU */}
        {isMobileMenuOpen && user && (
          <div className="md:hidden fixed inset-0 top-[57px] bg-slate-900/50 z-30 animate-fade-in" onClick={() => setIsMobileMenuOpen(false)}>
            <div className="w-64 h-full bg-white p-5 space-y-6" onClick={e => e.stopPropagation()}>
              <div className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.path || (item.path !== '/home' && pathname.startsWith(item.path));
                  return (
                    <Link 
                      key={item.path} 
                      href={item.path}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        isActive 
                          ? 'bg-[#534AB7] text-white' 
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>
              
              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-[#E24B4A] transition-all cursor-pointer"
              >
                <LogOut className="w-5 h-5" />
                <span>Déconnexion</span>
              </button>
            </div>
          </div>
        )}

        {/* CONTENU PRINCIPAL */}
        <main className="flex-1 min-h-[calc(100vh-57px)] pb-20 md:pb-6 bg-[#F5F5F5] p-4 md:p-8 overflow-y-auto">
          {/* Injection dynamique de la vue */}
          <div className="animate-fade-in max-w-7xl mx-auto">
            {children}
          </div>
        </main>

        {/* MOBILE BOTTOM BAR */}
        {user && (
          <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-[#E5E5E5] flex items-center justify-around px-2 py-1 z-40">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path || (item.path !== '/home' && pathname.startsWith(item.path));
              return (
                <Link 
                  key={item.path} 
                  href={item.path}
                  className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl text-[10px] font-medium transition-all ${
                    isActive 
                      ? 'text-[#534AB7]' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'stroke-[2.5px]' : 'stroke-[2px]'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </>
  );
}
