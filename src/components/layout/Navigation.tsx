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
  X,
  ShoppingCart,
  Search,
  CreditCard,
  ChevronDown
} from 'lucide-react';

export default function Navigation({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<Profile | null>(null);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('Tous');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Charger l'utilisateur
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await dbService.getCurrentUser();
        setUser(currentUser);
      } catch (err) {
        console.error("Erreur user", err);
      }
    };
    fetchUser();
    
    // Fermer les dropdowns sur changement de route
    setShowUserDropdown(false);
    setShowRoleSwitcher(false);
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
      
      if (role === 'Vendeur') {
        router.push('/seller/dashboard');
      } else if (role === 'Affilié') {
        router.push('/affiliate/dashboard');
      } else {
        router.push('/home');
      }
    } catch (err) {
      console.error(role, err);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const catQuery = searchCategory !== 'Tous' ? `&category=${encodeURIComponent(searchCategory)}` : '';
    router.push(`/home?search=${encodeURIComponent(searchQuery)}${catQuery}`);
  };

  const noNavBarRoutes = ['/login', '/verify', '/'];
  const hideNav = noNavBarRoutes.includes(pathname) && !user;

  if (hideNav) return <>{children}</>;

  // Sidebar visible UNIQUEMENT pour les espaces pro (vendeur / affilié)
  const showSidebar = user && (pathname.startsWith('/seller') || pathname.startsWith('/affiliate'));

  const menuItems = [
    { name: 'Accueil', path: '/home', icon: Home },
    { name: 'Vendre', path: user?.role === 'Vendeur' ? '/seller/dashboard' : '/kyc', icon: Store },
    { name: 'Affiliation', path: '/affiliate/dashboard', icon: Share2 },
    { name: 'Mon Profil', path: '/profile', icon: User },
  ];

  return (
    <>
      {/* 0. TOP UTILITY BAR style OpenCart */}
      {user && !showSidebar && (
        <div className="w-full bg-[#1A1A1A] text-slate-300 text-[9px] font-bold py-1.5 px-4 md:px-8 flex justify-between items-center border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              <span className="text-[#EF9F27]">⚡ Assistance Client :</span>
              <strong className="text-white">+237 670 11 22 33</strong> (WhatsApp)
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-slate-400 font-bold">
            <Link href="/home" className="hover:text-white transition-colors">Boutiques Partenaires</Link>
            <span>|</span>
            <Link href="/affiliate/dashboard" className="hover:text-[#EF9F27] transition-colors">Devenir Affilié (3-5%)</Link>
            <span>|</span>
            <span className="text-[#EF9F27] uppercase tracking-wide">Zone CEMAC • Douala • Libreville • Yaoundé</span>
          </div>
        </div>
      )}

      {/* 1. HEADER GLOBAL E-COMMERCE */}
      <header className="sticky top-0 z-40 w-full border-b border-[#E5E5E5] bg-white px-4 py-2.5 md:px-8 flex items-center justify-between gap-4">
        
        {/* LOGO */}
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/home" className="text-2xl font-black tracking-tight text-[#534AB7] flex items-center gap-1.5">
            <span className="bg-[#534AB7] text-white p-1.5 rounded-xl text-xs font-bold leading-none">S</span>
            <span className="hidden sm:inline">SoukAfrique</span>
          </Link>
        </div>

        {/* BARRE DE RECHERCHE CENTRALE GÉANTE AVEC SÉLECTEUR DE CATÉGORIE OPENCART */}
        {user && (
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-xl mx-2 md:mx-6">
            <div className="relative flex items-center bg-[#F0F2F5] hover:bg-[#E4E6E9] focus-within:bg-white border border-transparent focus-within:border-[#534AB7] rounded-xl overflow-hidden transition-all">
              
              {/* Sélecteur de catégorie OpenCart style */}
              <select 
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="hidden md:block bg-transparent text-[9px] font-black text-slate-500 px-3.5 py-2 outline-none border-r border-slate-300/40 cursor-pointer hover:text-slate-800 animate-none"
              >
                <option value="Tous">Toutes catégories</option>
                <option value="Électronique">Électronique</option>
                <option value="Mode & Beauté">Mode & Beauté</option>
                <option value="Alimentation">Alimentation</option>
                <option value="Maison & Bureau">Maison & Bureau</option>
              </select>

              <div className="relative flex-1">
                <input 
                  type="text" 
                  placeholder="Rechercher des articles, des marques, des boutiques..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent px-4 py-2 pl-9 text-xs font-medium outline-none"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-[10px]" />
              </div>
            </div>
          </form>
        )}

        {/* ACTIONS & AVATAR DROPDOWN */}
        <div className="flex items-center gap-4 shrink-0">
          
          {/* Simulateur rôle Démo */}
          {user && (
            <div className="relative hidden lg:block">
              <button 
                onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
                className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 border border-slate-200 cursor-pointer"
              >
                <span>Rôle Démo : <strong>{user.role}</strong></span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
              
              {showRoleSwitcher && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-[#E5E5E5] rounded-xl shadow-lg p-2 z-50 animate-fade-in">
                  <p className="text-[9px] text-slate-400 font-extrabold px-2 py-1 uppercase tracking-wider">Changer Rôle Démo</p>
                  <button 
                    onClick={() => handleRoleChange('Acheteur')}
                    className={`w-full text-left text-xs px-3 py-2 rounded-lg cursor-pointer ${user.role === 'Acheteur' ? 'bg-[#534AB7]/10 text-[#534AB7] font-bold' : 'hover:bg-slate-50 text-slate-700'}`}
                  >
                    Acheteur
                  </button>
                  <button 
                    onClick={() => handleRoleChange('Vendeur')}
                    className={`w-full text-left text-xs px-3 py-2 rounded-lg cursor-pointer ${user.role === 'Vendeur' ? 'bg-[#534AB7]/10 text-[#534AB7] font-bold' : 'hover:bg-slate-50 text-slate-700'}`}
                  >
                    Vendeur (Vérifié)
                  </button>
                  <button 
                    onClick={() => handleRoleChange('Affilié')}
                    className={`w-full text-left text-xs px-3 py-2 rounded-lg cursor-pointer ${user.role === 'Affilié' ? 'bg-[#534AB7]/10 text-[#534AB7] font-bold' : 'hover:bg-slate-50 text-slate-700'}`}
                  >
                    Affilié
                  </button>
                </div>
              )}
            </div>
          )}

          {/* PANIER E-COMMERCE */}
          {user && (
            <Link 
              href="/home" 
              className="relative p-2 text-slate-600 hover:text-[#534AB7] hover:bg-slate-50 rounded-xl transition-all"
              title="Mon Panier"
            >
              <ShoppingCart className="w-5.5 h-5.5" />
              <span className="absolute top-1.5 right-1.5 bg-[#E24B4A] text-white text-[9px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                3
              </span>
            </Link>
          )}

          {/* AVATAR USER DROPDOWN */}
          {user ? (
            <div className="relative">
              <button 
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-1.5 p-1 rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#534AB7]/10 text-[#534AB7] flex items-center justify-center font-bold text-sm border border-slate-200">
                  {user.first_name ? user.first_name[0].toUpperCase() : user.phone[3] || 'U'}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E5E5E5] rounded-xl shadow-lg p-2 z-50 animate-fade-in">
                  <div className="px-3 py-2 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-800 truncate">
                      {user.first_name ? `${user.first_name} ${user.last_name}` : 'Utilisateur'}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate font-mono">{user.phone}</p>
                  </div>
                  
                  <div className="p-1 space-y-0.5">
                    <Link href="/profile" className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-50 hover:text-[#534AB7]">
                      <User className="w-4 h-4" />
                      <span>Mon Profil / Commandes</span>
                    </Link>
                    <Link href={user.role === 'Vendeur' ? '/seller/dashboard' : '/kyc'} className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-50 hover:text-[#534AB7]">
                      <Store className="w-4 h-4" />
                      <span>Espace Vendeur</span>
                    </Link>
                    <Link href="/affiliate/dashboard" className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-50 hover:text-[#534AB7]">
                      <Share2 className="w-4 h-4" />
                      <span>Programme Affilié</span>
                    </Link>
                  </div>

                  {/* Switch démo pour mobile */}
                  <div className="border-t border-slate-100 p-1 space-y-1 block lg:hidden">
                    <p className="text-[9px] text-slate-400 font-extrabold px-3 py-1 uppercase tracking-wider">Rôle démo (Mobile)</p>
                    <div className="flex gap-1 px-1">
                      <button onClick={() => handleRoleChange('Acheteur')} className={`flex-1 text-[9px] py-1 rounded font-bold border border-slate-200 cursor-pointer ${user.role === 'Acheteur' ? 'bg-[#534AB7] text-white' : 'bg-slate-55'}`}>Ach.</button>
                      <button onClick={() => handleRoleChange('Vendeur')} className={`flex-1 text-[9px] py-1 rounded font-bold border border-slate-200 cursor-pointer ${user.role === 'Vendeur' ? 'bg-[#534AB7] text-white' : 'bg-slate-55'}`}>Vend.</button>
                      <button onClick={() => handleRoleChange('Affilié')} className={`flex-1 text-[9px] py-1 rounded font-bold border border-slate-200 cursor-pointer ${user.role === 'Affilié' ? 'bg-[#534AB7] text-white' : 'bg-slate-55'}`}>Affil.</button>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 p-1 mt-1">
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 text-xs px-3 py-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-[#E24B4A] transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Déconnexion</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link 
              href="/login"
              className="flex items-center gap-1 bg-[#534AB7] hover:bg-[#423a9d] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-98"
            >
              <LogIn className="w-4 h-4" />
              <span>Connexion</span>
            </Link>
          )}

          {/* Bouton burger pour mobile */}
          {user && showSidebar && (
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-1 md:hidden text-slate-600 hover:text-[#534AB7] cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          )}
        </div>
      </header>

      {/* 2. BANDEAU DE RÉASSURANCE CLIENT E-COMMERCE */}
      {user && !showSidebar && (
        <div className="w-full bg-[#534AB7] text-white text-[10px] md:text-xs py-1.5 px-4 md:px-8 font-bold flex flex-wrap items-center justify-between gap-2 shadow-inner leading-none">
          <div className="flex items-center gap-2">
            <span className="bg-[#EF9F27] text-white text-[8px] font-black uppercase px-1.5 py-0.5 rounded-sm">Ventes Flash</span>
            <span className="hidden sm:inline">Profitez de remises de -15% sur une sélection d'articles !</span>
          </div>
          
          {/* Logos des operateurs en mode visuel et compact */}
          <div className="flex items-center gap-3">
            <span className="text-slate-200">Paiements sécurisés :</span>
            
            {/* Airtel Money Badge */}
            <span className="inline-flex items-center gap-1 bg-[#E24B4A] text-white px-1.5 py-0.5 rounded font-black text-[9px] uppercase tracking-wide leading-none border border-[#ffffff]/20">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
              Airtel Money
            </span>

            {/* Moov Money Badge */}
            <span className="inline-flex items-center gap-1 bg-[#EF9F27] text-slate-950 px-1.5 py-0.5 rounded font-black text-[9px] uppercase tracking-wide leading-none border border-[#ffffff]/20">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
              Moov Money
            </span>
          </div>
        </div>
      )}

      {/* 3. LAYOUT MAIN WRAPPER */}
      <div className="flex flex-1 relative">
        
        {/* DESKTOP SIDEBAR - visible UNIQUEMENT pour les espaces pro (vendeur, affilié) */}
        {showSidebar && (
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

              {/* Alerte KYC */}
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
                <div className="w-9 h-9 rounded-full bg-[#534AB7]/10 text-[#534AB7] flex items-center justify-center font-bold text-xs">
                  {user.first_name ? user.first_name[0].toUpperCase() : user.phone[3] || 'U'}
                </div>
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {user.first_name ? `${user.first_name} ${user.last_name}` : 'Utilisateur'}
                  </p>
                  <p className="text-[9px] text-slate-400 truncate">{user.phone}</p>
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* MOBILE OVERLAY MENU - visible UNIQUEMENT pour les espaces pro */}
        {isMobileMenuOpen && showSidebar && (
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

        {/* CONTENU PRINCIPAL - Ajustement du padding (p-3 au lieu de p-8 pour plus de densité) */}
        <main className={`flex-1 min-h-[calc(100vh-57px)] bg-[#F5F5F5] overflow-y-auto ${
          showSidebar ? 'p-4 md:p-6' : 'p-3 md:p-5 pb-20'
        }`}>
          <div className="animate-fade-in max-w-7xl mx-auto">
            {children}
          </div>
        </main>

        {/* MOBILE BOTTOM BAR - visible UNIQUEMENT pour les acheteurs (non dashboard) */}
        {user && !showSidebar && (
          <nav className="md:hidden fixed bottom-0 left-0 right-0 h-14 bg-white border-t border-[#E5E5E5] flex items-center justify-around px-2 py-1 z-40 shadow-lg">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path || (item.path !== '/home' && pathname.startsWith(item.path));
              return (
                <Link 
                  key={item.path} 
                  href={item.path}
                  className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl text-[9px] font-bold transition-all ${
                    isActive 
                      ? 'text-[#534AB7]' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className={`w-4.5 h-4.5 mb-0.5 ${isActive ? 'stroke-[2.5px]' : 'stroke-[2px]'}`} />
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
