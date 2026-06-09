import { createClient } from '@supabase/supabase-js';

// Types de donnees conformes au schema SQL
export interface Profile {
  id: string;
  phone: string;
  first_name: string;
  last_name: string;
  role: 'Acheteur' | 'Vendeur' | 'Affilié';
  kyc_status: 'Non soumis' | 'En attente' | 'Vérifié' | 'Rejeté';
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number; // en XAF
  stock: number;
  city: string; // Ex: Douala, Yaounde, Libreville, Brazzaville
  category: string;
  delivery_status: string; // Ex: Disponible, Sur commande
  seller_id: string;
  seller_name?: string;
  seller_verified?: boolean;
  image_urls: string[];
  is_active: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  reference: string;
  product_id: string;
  product_name?: string;
  quantity: number;
  subtotal: number;
  platform_fee: number; // 2%
  total: number;
  payment_method: 'Airtel Money' | 'Moov Money';
  payment_phone: string;
  buyer_id: string;
  affiliate_id?: string;
  status: 'En attente' | 'Payé' | 'Livré' | 'Annulé';
  created_at: string;
}

export interface KYC_Document {
  id: string;
  profile_id: string;
  id_document_url: string;
  selfie_url: string;
  shop_name: string;
  shop_sector: string;
  submitted_at: string;
}

export interface Affiliate {
  id: string;
  level: 'Bronze' | 'Argent' | 'Or';
  clicks: number;
  conversions: number;
  commissions_earned: number;
  referral_code: string;
  created_at: string;
}

// Verification de la configuration Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const isRealSupabase = supabaseUrl && supabaseAnonKey && process.env.NEXT_PUBLIC_MOCK_MODE !== 'true';

export const supabaseClient = isRealSupabase ? createClient(supabaseUrl, supabaseAnonKey) : null;

// ==========================================
// SEED INITIAL DES DONNEES DE SIMULATION
// ==========================================
const MOCK_SELLER_ID = 'vendeur-mock-uuid-1111';
const MOCK_AFFILIATE_ID = 'affilie-mock-uuid-2222';
const MOCK_BUYER_ID = 'acheteur-mock-uuid-3333';

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'iPhone 13 Pro Max (128 Go)',
    description: 'iPhone 13 Pro Max en excellent état. Batterie à 92%. Vendu avec chargeur rapide d\'origine. Aucun dysfonctionnement.',
    price: 450000,
    stock: 3,
    city: 'Douala',
    category: 'Électronique',
    delivery_status: 'Disponible immédiatement',
    seller_id: MOCK_SELLER_ID,
    seller_name: 'Alpha Tech Douala',
    seller_verified: true,
    image_urls: ['https://images.unsplash.com/photo-1632902239339-b3a2cc6d6b2c?w=500&auto=format&fit=crop&q=60'],
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-2',
    name: 'MacBook Pro 16" M1 Pro (16Go/512Go)',
    description: 'Ordinateur portable ultra performant pour développeur et designer. Clavier AZERTY, batterie neuve remplacée sous garantie Apple.',
    price: 950000,
    stock: 1,
    city: 'Yaoundé',
    category: 'Électronique',
    delivery_status: 'Disponible immédiatement',
    seller_id: MOCK_SELLER_ID,
    seller_name: 'Boutique CamerTech',
    seller_verified: true,
    image_urls: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=60'],
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-3',
    name: 'Bazin Riche Brodé VIP (Teinture Locale)',
    description: 'Tissu Bazin de qualité supérieure, teinté à la main par des artisans renommés de la sous-région. Idéal pour vos grandes occasions.',
    price: 75000,
    stock: 12,
    city: 'Libreville',
    category: 'Mode & Beauté',
    delivery_status: 'Disponible immédiatement',
    seller_id: 'vendeur-mock-uuid-5555',
    seller_name: 'Maison du Bazin Gabon',
    seller_verified: true,
    image_urls: ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=500&auto=format&fit=crop&q=60'],
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-4',
    name: 'Chaussures en Cuir Artisanal de Malabo',
    description: 'Mocassins en cuir véritable, fabriqués à la main à Malabo. Confort exceptionnel et durabilité garantie.',
    price: 35000,
    stock: 5,
    city: 'Malabo',
    category: 'Mode & Beauté',
    delivery_status: 'Livraison 48h',
    seller_id: 'vendeur-mock-uuid-6666',
    seller_name: 'Estilo Malabo',
    seller_verified: false,
    image_urls: ['https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=500&auto=format&fit=crop&q=60'],
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-5',
    name: 'Lot de 5 Kilos de Café Arabica de Foumban',
    description: 'Café Arabica d\'altitude, torréfaction artisanale au feu de bois. Arôme intense avec des notes de chocolat et d\'épices.',
    price: 18000,
    stock: 50,
    city: 'Yaoundé',
    category: 'Alimentation',
    delivery_status: 'Disponible immédiatement',
    seller_id: MOCK_SELLER_ID,
    seller_name: 'Boutique CamerTech',
    seller_verified: true,
    image_urls: ['https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&auto=format&fit=crop&q=60'],
    is_active: true,
    created_at: new Date().toISOString()
  }
];

const DEFAULT_PROFILES: Profile[] = [
  {
    id: MOCK_BUYER_ID,
    phone: '+237670000000',
    first_name: 'Serge',
    last_name: 'Eto\'o',
    role: 'Acheteur',
    kyc_status: 'Non soumis',
    created_at: new Date().toISOString()
  },
  {
    id: MOCK_SELLER_ID,
    phone: '+237690000000',
    first_name: 'Boutique',
    last_name: 'CamerTech',
    role: 'Vendeur',
    kyc_status: 'Vérifié',
    created_at: new Date().toISOString()
  },
  {
    id: MOCK_AFFILIATE_ID,
    phone: '+237650000000',
    first_name: 'Cédric',
    last_name: 'Foko',
    role: 'Affilié',
    kyc_status: 'Vérifié',
    created_at: new Date().toISOString()
  }
];

const DEFAULT_AFFILIATES: Affiliate[] = [
  {
    id: MOCK_AFFILIATE_ID,
    level: 'Argent',
    clicks: 142,
    conversions: 8,
    commissions_earned: 42500,
    referral_code: 'CEDRIC237',
    created_at: new Date().toISOString()
  }
];

const DEFAULT_ORDERS: Order[] = [
  {
    id: 'ord-1',
    reference: 'SOUK-9382-XAF',
    product_id: 'prod-1',
    product_name: 'iPhone 13 Pro Max (128 Go)',
    quantity: 1,
    subtotal: 450000,
    platform_fee: 9000,
    total: 459000,
    payment_method: 'Airtel Money',
    payment_phone: '+237670112233',
    buyer_id: MOCK_BUYER_ID,
    affiliate_id: MOCK_AFFILIATE_ID,
    status: 'Payé',
    created_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString()
  }
];

// Initialisation de la memoire cache pour la simulation client-side
let clientDb: {
  profiles: Profile[];
  products: Product[];
  orders: Order[];
  kyc_documents: KYC_Document[];
  affiliates: Affiliate[];
  currentUser: Profile | null;
} = {
  profiles: [],
  products: [],
  orders: [],
  kyc_documents: [],
  affiliates: [],
  currentUser: null
};

// Chargeur securise pour browser uniquement
function loadMockStorage() {
  if (typeof window === 'undefined') return;
  
  const stored = localStorage.getItem('soukafrique_db');
  if (stored) {
    try {
      clientDb = JSON.parse(stored);
      return;
    } catch (e) {
      console.error("Erreur de chargement du stockage local simulé", e);
    }
  }
  
  // Si vide, semer avec les donnees par defaut
  clientDb.profiles = [...DEFAULT_PROFILES];
  clientDb.products = [...DEFAULT_PRODUCTS];
  clientDb.affiliates = [...DEFAULT_AFFILIATES];
  clientDb.orders = [...DEFAULT_ORDERS];
  // Utilisateur par defaut connecte (Acheteur pour commencer)
  clientDb.currentUser = clientDb.profiles[0];
  saveMockStorage();
}

function saveMockStorage() {
  if (typeof window === 'undefined') return;
  localStorage.setItem('soukafrique_db', JSON.stringify(clientDb));
}

// Initialise le mock au demarrage
if (typeof window !== 'undefined') {
  loadMockStorage();
}

// ==========================================
// SERVICE DE BASE DE DONNEES UNIFIE
// ==========================================
export const dbService = {
  // --- AUTHENTIFICATION ---
  async getCurrentUser(): Promise<Profile | null> {
    if (isRealSupabase && supabaseClient) {
      const { data: { user } } = await supabaseClient.auth.getUser();
      if (!user) return null;
      const { data } = await supabaseClient.from('profiles').select('*').eq('id', user.id).single();
      return data as Profile;
    }
    
    // Simulé
    loadMockStorage();
    return clientDb.currentUser;
  },

  async loginWithPhone(phone: string): Promise<{ success: boolean; message: string }> {
    if (isRealSupabase && supabaseClient) {
      const { error } = await supabaseClient.auth.signInWithOtp({ phone });
      if (error) throw error;
      return { success: true, message: "OTP envoyé par SMS." };
    }
    
    // Simulé
    loadMockStorage();
    // Rechercher ou creer l'utilisateur
    let profile = clientDb.profiles.find(p => p.phone === phone);
    if (!profile) {
      profile = {
        id: 'user-' + Math.random().toString(36).substring(2, 11),
        phone,
        first_name: '',
        last_name: '',
        role: 'Acheteur',
        kyc_status: 'Non soumis',
        created_at: new Date().toISOString()
      };
      clientDb.profiles.push(profile);
      saveMockStorage();
    }
    
    // Stocker temporairement en session/localStorage pour verifier
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('souk_pending_login_id', profile.id);
    }
    return { success: true, message: "Code OTP simulé envoyé (essayez 1234)." };
  },

  async verifyOTP(code: string): Promise<{ success: boolean; user: Profile }> {
    if (isRealSupabase && supabaseClient) {
      // Pour la vraie verification, il faudrait le numero de telephone et le code
      // Ici, on verifierait via la vraie API OTP
      throw new Error("Veuillez configurer Supabase Auth en production.");
    }
    
    // Simulé
    loadMockStorage();
    if (typeof window === 'undefined') {
      throw new Error("Action client requise.");
    }
    
    const pendingId = sessionStorage.getItem('souk_pending_login_id');
    if (!pendingId) {
      throw new Error("Aucune connexion en attente.");
    }
    
    const user = clientDb.profiles.find(p => p.id === pendingId);
    if (!user) {
      throw new Error("Utilisateur introuvable.");
    }
    
    // Le code OTP accepte par defaut est "1234"
    if (code !== '1234') {
      throw new Error("Code de vérification incorrect (entrez 1234 pour tester).");
    }
    
    clientDb.currentUser = user;
    saveMockStorage();
    sessionStorage.removeItem('souk_pending_login_id');
    return { success: true, user };
  },

  async loginWithGoogle(): Promise<{ success: boolean }> {
    if (isRealSupabase && supabaseClient) {
      const { error } = await supabaseClient.auth.signInWithOAuth({ provider: 'google' });
      if (error) throw error;
      return { success: true };
    }
    
    // Simulé
    loadMockStorage();
    // Connecter direct en tant qu'acheteur
    clientDb.currentUser = clientDb.profiles[0]; // Serge Eto'o
    saveMockStorage();
    return { success: true };
  },

  async logout(): Promise<void> {
    if (isRealSupabase && supabaseClient) {
      await supabaseClient.auth.signOut();
      return;
    }
    
    // Simulé
    loadMockStorage();
    clientDb.currentUser = null;
    saveMockStorage();
  },

  async updateUserProfile(profile: Partial<Profile>): Promise<Profile> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error("Non authentifié.");
    
    if (isRealSupabase && supabaseClient) {
      const { data, error } = await supabaseClient
        .from('profiles')
        .update(profile)
        .eq('id', user.id)
        .select()
        .single();
      if (error) throw error;
      return data as Profile;
    }
    
    // Simulé
    loadMockStorage();
    const index = clientDb.profiles.findIndex(p => p.id === user.id);
    if (index !== -1) {
      clientDb.profiles[index] = { ...clientDb.profiles[index], ...profile };
      clientDb.currentUser = clientDb.profiles[index];
      saveMockStorage();
      return clientDb.profiles[index];
    }
    throw new Error("Profil non trouvé.");
  },

  // --- PRODUITS ---
  async getProducts(category?: string, query?: string): Promise<Product[]> {
    if (isRealSupabase && supabaseClient) {
      let q = supabaseClient.from('products').select('*, profiles(first_name, last_name, kyc_status)').eq('is_active', true);
      if (category && category !== 'Tous') {
        q = q.eq('category', category);
      }
      if (query) {
        q = q.ilike('name', `%${query}%`);
      }
      const { data, error } = await q;
      if (error) throw error;
      return (data || []).map(p => ({
        ...p,
        seller_name: p.profiles ? `${p.profiles.first_name} ${p.profiles.last_name}` : 'Boutique locale',
        seller_verified: p.profiles?.kyc_status === 'Vérifié'
      })) as Product[];
    }
    
    // Simulé
    loadMockStorage();
    let res = clientDb.products.filter(p => p.is_active);
    if (category && category !== 'Tous') {
      res = res.filter(p => p.category === category);
    }
    if (query) {
      const qLower = query.toLowerCase();
      res = res.filter(p => p.name.toLowerCase().includes(qLower) || p.description.toLowerCase().includes(qLower));
    }
    return res;
  },

  async getProductById(id: string): Promise<Product> {
    if (isRealSupabase && supabaseClient) {
      const { data, error } = await supabaseClient
        .from('products')
        .select('*, profiles(first_name, last_name, kyc_status)')
        .eq('id', id)
        .single();
      if (error) throw error;
      return {
        ...data,
        seller_name: data.profiles ? `${data.profiles.first_name} ${data.profiles.last_name}` : 'Boutique locale',
        seller_verified: data.profiles?.kyc_status === 'Vérifié'
      } as Product;
    }
    
    // Simulé
    loadMockStorage();
    const prod = clientDb.products.find(p => p.id === id);
    if (!prod) throw new Error("Produit non trouvé.");
    
    // Attacher des infos vendeur mockées si absentes
    if (!prod.seller_name) {
      const sellerProfile = clientDb.profiles.find(p => p.id === prod.seller_id);
      prod.seller_name = sellerProfile ? `${sellerProfile.first_name} ${sellerProfile.last_name}` : 'Vendeur SoukAfrique';
      prod.seller_verified = sellerProfile ? sellerProfile.kyc_status === 'Vérifié' : false;
    }
    return prod;
  },

  async createProduct(product: Omit<Product, 'id' | 'created_at' | 'seller_id' | 'is_active'>): Promise<Product> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error("Non authentifié.");
    
    if (isRealSupabase && supabaseClient) {
      const { data, error } = await supabaseClient
        .from('products')
        .insert({
          ...product,
          seller_id: user.id,
          is_active: true
        })
        .select()
        .single();
      if (error) throw error;
      return data as Product;
    }
    
    // Simulé
    loadMockStorage();
    const newProd: Product = {
      ...product,
      id: 'prod-' + Math.random().toString(36).substring(2, 9),
      seller_id: user.id,
      seller_name: `${user.first_name} ${user.last_name}` || 'Ma Boutique',
      seller_verified: user.kyc_status === 'Vérifié',
      is_active: true,
      created_at: new Date().toISOString()
    };
    clientDb.products.unshift(newProd);
    saveMockStorage();
    return newProd;
  },

  async toggleProductStatus(id: string): Promise<Product> {
    if (isRealSupabase && supabaseClient) {
      // Recupere l'etat actuel
      const { data: cur } = await supabaseClient.from('products').select('is_active').eq('id', id).single();
      const nextActive = cur ? !cur.is_active : false;
      const { data, error } = await supabaseClient
        .from('products')
        .update({ is_active: nextActive })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Product;
    }
    
    // Simulé
    loadMockStorage();
    const index = clientDb.products.findIndex(p => p.id === id);
    if (index !== -1) {
      clientDb.products[index].is_active = !clientDb.products[index].is_active;
      saveMockStorage();
      return clientDb.products[index];
    }
    throw new Error("Produit non trouvé.");
  },

  // --- AFFILIATION ---
  async getAffiliateDetails(profileId: string): Promise<Affiliate | null> {
    if (isRealSupabase && supabaseClient) {
      const { data, error } = await supabaseClient
        .from('affiliates')
        .select('*')
        .eq('id', profileId)
        .single();
      if (error && error.code !== 'PGRST116') throw error;
      return data as Affiliate | null;
    }
    
    // Simulé
    loadMockStorage();
    const aff = clientDb.affiliates.find(a => a.id === profileId);
    if (!aff) {
      // Si l'utilisateur est affilie et n'a pas d'enregistrement, en generer un
      const user = clientDb.profiles.find(p => p.id === profileId);
      if (user && user.role === 'Affilié') {
        const newAff: Affiliate = {
          id: profileId,
          level: 'Bronze',
          clicks: 0,
          conversions: 0,
          commissions_earned: 0,
          referral_code: (user.first_name ? user.first_name.toUpperCase() : 'SOUK') + Math.floor(100 + Math.random() * 900),
          created_at: new Date().toISOString()
        };
        clientDb.affiliates.push(newAff);
        saveMockStorage();
        return newAff;
      }
      return null;
    }
    return aff;
  },

  async registerAsAffiliate(codeSuffix: string): Promise<Affiliate> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error("Non connecté.");
    
    // Mettre a jour le rôle
    await this.updateUserProfile({ role: 'Affilié' });
    
    const referral_code = codeSuffix.trim().toUpperCase();
    
    if (isRealSupabase && supabaseClient) {
      const { data, error } = await supabaseClient
        .from('affiliates')
        .insert({
          id: user.id,
          level: 'Bronze',
          clicks: 0,
          conversions: 0,
          commissions_earned: 0,
          referral_code
        })
        .select()
        .single();
      if (error) throw error;
      return data as Affiliate;
    }
    
    // Simulé
    loadMockStorage();
    const newAff: Affiliate = {
      id: user.id,
      level: 'Bronze',
      clicks: 0,
      conversions: 0,
      commissions_earned: 0,
      referral_code,
      created_at: new Date().toISOString()
    };
    clientDb.affiliates.push(newAff);
    saveMockStorage();
    return newAff;
  },

  async recordAffiliateClick(referralCode: string): Promise<void> {
    if (isRealSupabase && supabaseClient) {
      // En vrai PostgreSQL, on ferait un UPDATE increment click
      const { data: aff } = await supabaseClient.from('affiliates').select('id, clicks').eq('referral_code', referralCode).single();
      if (aff) {
        await supabaseClient.from('affiliates').update({ clicks: aff.clicks + 1 }).eq('id', aff.id);
      }
      return;
    }
    
    // Simulé
    loadMockStorage();
    const aff = clientDb.affiliates.find(a => a.referral_code === referralCode);
    if (aff) {
      aff.clicks += 1;
      saveMockStorage();
    }
  },

  async withdrawAffiliateCommissions(amount: number, method: string, phone: string): Promise<{ success: boolean; message: string }> {
    if (amount < 2000) throw new Error("Le montant minimal pour un retrait est de 2 000 XAF.");
    
    const user = await this.getCurrentUser();
    if (!user) throw new Error("Non connecté.");
    
    const aff = await this.getAffiliateDetails(user.id);
    if (!aff || aff.commissions_earned < amount) {
      throw new Error("Fonds insuffisants pour effectuer ce retrait.");
    }
    
    if (isRealSupabase && supabaseClient) {
      const { error } = await supabaseClient
        .from('affiliates')
        .update({ commissions_earned: aff.commissions_earned - amount })
        .eq('id', user.id);
      if (error) throw error;
      return { success: true, message: `Retrait de ${amount.toLocaleString()} XAF demandé avec succès sur le numéro ${phone} (${method}).` };
    }
    
    // Simulé
    loadMockStorage();
    const index = clientDb.affiliates.findIndex(a => a.id === user.id);
    if (index !== -1) {
      clientDb.affiliates[index].commissions_earned -= amount;
      saveMockStorage();
      return { success: true, message: `Retrait de ${amount.toLocaleString()} XAF demandé avec succès sur le numéro ${phone} (${method}).` };
    }
    throw new Error("Compte affilié non trouvé.");
  },

  // --- COMMANDES (ORDERS) ---
  async createOrder(params: {
    product_id: string;
    quantity: number;
    payment_method: 'Airtel Money' | 'Moov Money';
    payment_phone: string;
    affiliate_code?: string;
  }): Promise<Order> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error("Veuillez vous connecter pour acheter.");
    
    const prod = await this.getProductById(params.product_id);
    if (prod.stock < params.quantity) {
      throw new Error("Stock insuffisant pour ce produit.");
    }
    
    const subtotal = prod.price * params.quantity;
    const platform_fee = Math.round(subtotal * 0.02); // 2% frais de plateforme
    const total = subtotal + platform_fee;
    const reference = 'SOUK-' + Math.floor(1000 + Math.random() * 9000) + '-' + Math.random().toString(36).substring(2, 5).toUpperCase();
    
    // Gestion du code d'affiliation
    let affiliate_id: string | undefined = undefined;
    let commission = 0;
    if (params.affiliate_code) {
      // Trouver l'affilié
      let aff: Affiliate | null = null;
      if (isRealSupabase && supabaseClient) {
        const { data } = await supabaseClient.from('affiliates').select('id, level').eq('referral_code', params.affiliate_code).single();
        aff = data as Affiliate;
      } else {
        aff = clientDb.affiliates.find(a => a.referral_code === params.affiliate_code) || null;
      }
      
      if (aff && aff.id !== user.id) { // Ne peut pas s'auto-affilier
        affiliate_id = aff.id;
        // Commission entre 3% et 5% selon le niveau
        const rate = aff.level === 'Or' ? 0.05 : aff.level === 'Argent' ? 0.04 : 0.03;
        commission = Math.round(subtotal * rate);
      }
    }
    
    if (isRealSupabase && supabaseClient) {
      // Insertion dans la BD Supabase
      const { data: newOrder, error: orderErr } = await supabaseClient
        .from('orders')
        .insert({
          reference,
          product_id: params.product_id,
          quantity: params.quantity,
          subtotal,
          platform_fee,
          total,
          payment_method: params.payment_method,
          payment_phone: params.payment_phone,
          buyer_id: user.id,
          affiliate_id,
          status: 'Payé' // Simule un paiement mobile money immediatement reussi
        })
        .select()
        .single();
      
      if (orderErr) throw orderErr;
      
      // Mettre à jour le stock du produit
      await supabaseClient.from('products').update({ stock: prod.stock - params.quantity }).eq('id', params.product_id);
      
      // Créditer l'affilié s'il y en a un
      if (affiliate_id && commission > 0) {
        const { data: currentAff } = await supabaseClient.from('affiliates').select('commissions_earned, conversions').eq('id', affiliate_id).single();
        if (currentAff) {
          await supabaseClient.from('affiliates').update({
            commissions_earned: currentAff.commissions_earned + commission,
            conversions: currentAff.conversions + 1
          }).eq('id', affiliate_id);
        }
      }
      
      return newOrder as Order;
    }
    
    // Simulé
    loadMockStorage();
    
    // Reduire le stock
    const prodIdx = clientDb.products.findIndex(p => p.id === params.product_id);
    if (prodIdx !== -1) {
      clientDb.products[prodIdx].stock -= params.quantity;
    }
    
    // Créditer l'affilié
    if (affiliate_id && commission > 0) {
      const affIdx = clientDb.affiliates.findIndex(a => a.id === affiliate_id);
      if (affIdx !== -1) {
        clientDb.affiliates[affIdx].commissions_earned += commission;
        clientDb.affiliates[affIdx].conversions += 1;
        
        // Mettre à jour le grade de l'affilié selon ses conversions
        const conv = clientDb.affiliates[affIdx].conversions;
        if (conv >= 20) {
          clientDb.affiliates[affIdx].level = 'Or';
        } else if (conv >= 5) {
          clientDb.affiliates[affIdx].level = 'Argent';
        }
      }
    }
    
    const newOrder: Order = {
      id: 'ord-' + Math.random().toString(36).substring(2, 9),
      reference,
      product_id: params.product_id,
      product_name: prod.name,
      quantity: params.quantity,
      subtotal,
      platform_fee,
      total,
      payment_method: params.payment_method,
      payment_phone: params.payment_phone,
      buyer_id: user.id,
      affiliate_id,
      status: 'Payé',
      created_at: new Date().toISOString()
    };
    
    clientDb.orders.unshift(newOrder);
    saveMockStorage();
    return newOrder;
  },

  async getOrders(): Promise<Order[]> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error("Non authentifié.");
    
    if (isRealSupabase && supabaseClient) {
      // Récupère les commandes pour l'acheteur, ou les produits du vendeur commandés
      if (user.role === 'Vendeur') {
        // Obtenir toutes les commandes de produits de ce vendeur
        const { data: sellerProds } = await supabaseClient.from('products').select('id').eq('seller_id', user.id);
        const prodIds = (sellerProds || []).map(p => p.id);
        const { data, error } = await supabaseClient.from('orders').select('*, products(name)').in('product_id', prodIds);
        if (error) throw error;
        return (data || []).map(o => ({
          ...o,
          product_name: o.products?.name
        })) as Order[];
      } else {
        const { data, error } = await supabaseClient.from('orders').select('*, products(name)').eq('buyer_id', user.id);
        if (error) throw error;
        return (data || []).map(o => ({
          ...o,
          product_name: o.products?.name
        })) as Order[];
      }
    }
    
    // Simulé
    loadMockStorage();
    if (user.role === 'Vendeur') {
      const sellerProdIds = clientDb.products.filter(p => p.seller_id === user.id).map(p => p.id);
      return clientDb.orders.filter(o => sellerProdIds.includes(o.product_id)).map(o => {
        const prod = clientDb.products.find(p => p.id === o.product_id);
        return { ...o, product_name: prod ? prod.name : 'Produit inconnu' };
      });
    } else {
      return clientDb.orders.filter(o => o.buyer_id === user.id).map(o => {
        const prod = clientDb.products.find(p => p.id === o.product_id);
        return { ...o, product_name: prod ? prod.name : 'Produit inconnu' };
      });
    }
  },

  async getOrderById(id: string): Promise<Order> {
    if (isRealSupabase && supabaseClient) {
      const { data, error } = await supabaseClient.from('orders').select('*, products(name)').eq('id', id).single();
      if (error) throw error;
      return {
        ...data,
        product_name: data.products?.name
      } as Order;
    }
    
    // Simulé
    loadMockStorage();
    const order = clientDb.orders.find(o => o.id === id);
    if (!order) throw new Error("Commande introuvable.");
    
    const prod = clientDb.products.find(p => p.id === order.product_id);
    order.product_name = prod ? prod.name : 'Produit inconnu';
    return order;
  },

  // --- KYC ---
  async getKYCDetails(profileId: string): Promise<KYC_Document | null> {
    if (isRealSupabase && supabaseClient) {
      const { data, error } = await supabaseClient.from('kyc_documents').select('*').eq('profile_id', profileId).single();
      if (error && error.code !== 'PGRST116') throw error;
      return data as KYC_Document | null;
    }
    
    // Simulé
    loadMockStorage();
    return clientDb.kyc_documents.find(k => k.profile_id === profileId) || null;
  },

  async submitKYC(params: {
    id_document_url: string;
    selfie_url: string;
    shop_name: string;
    shop_sector: string;
  }): Promise<KYC_Document> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error("Non connecté.");
    
    // Mettre à jour le statut KYC en "En attente" et attribuer le rôle Vendeur s'il soumet une boutique
    await this.updateUserProfile({
      kyc_status: 'En attente',
      role: 'Vendeur' // Devient vendeur en soumettant le KYC
    });
    
    if (isRealSupabase && supabaseClient) {
      const { data, error } = await supabaseClient
        .from('kyc_documents')
        .upsert({
          profile_id: user.id,
          id_document_url: params.id_document_url,
          selfie_url: params.selfie_url,
          shop_name: params.shop_name,
          shop_sector: params.shop_sector,
          submitted_at: new Date().toISOString()
        }, { onConflict: 'profile_id' })
        .select()
        .single();
      if (error) throw error;
      return data as KYC_Document;
    }
    
    // Simulé
    loadMockStorage();
    const docIdx = clientDb.kyc_documents.findIndex(k => k.profile_id === user.id);
    const doc: KYC_Document = {
      id: docIdx !== -1 ? clientDb.kyc_documents[docIdx].id : 'kyc-' + Math.random().toString(36).substring(2, 9),
      profile_id: user.id,
      id_document_url: params.id_document_url,
      selfie_url: params.selfie_url,
      shop_name: params.shop_name,
      shop_sector: params.shop_sector,
      submitted_at: new Date().toISOString()
    };
    
    if (docIdx !== -1) {
      clientDb.kyc_documents[docIdx] = doc;
    } else {
      clientDb.kyc_documents.push(doc);
    }
    
    // Simule une validation KYC automatique au bout de 15 secondes pour le prototype !
    setTimeout(() => {
      loadMockStorage();
      const pIdx = clientDb.profiles.findIndex(p => p.id === user.id);
      if (pIdx !== -1) {
        clientDb.profiles[pIdx].kyc_status = 'Vérifié';
        if (clientDb.currentUser?.id === user.id) {
          clientDb.currentUser.kyc_status = 'Vérifié';
        }
        saveMockStorage();
        console.log("KYC validé automatiquement pour le prototype.");
      }
    }, 15000);
    
    saveMockStorage();
    return doc;
  },

  // --- Outils d'administration pour la démo ---
  async switchDemoRole(role: 'Acheteur' | 'Vendeur' | 'Affilié'): Promise<Profile> {
    loadMockStorage();
    const user = await this.getCurrentUser();
    if (!user) throw new Error("Non connecté.");
    
    const kyc = role === 'Vendeur' ? 'Vérifié' : user.kyc_status;
    
    // Si passage à affilié, lui créer les détails d'affiliation s'il n'en a pas
    if (role === 'Affilié') {
      const aff = clientDb.affiliates.find(a => a.id === user.id);
      if (!aff) {
        const newAff: Affiliate = {
          id: user.id,
          level: 'Bronze',
          clicks: 0,
          conversions: 0,
          commissions_earned: 0,
          referral_code: (user.first_name ? user.first_name.toUpperCase() : 'DEMO') + Math.floor(100 + Math.random() * 900),
          created_at: new Date().toISOString()
        };
        clientDb.affiliates.push(newAff);
      }
    }
    
    const updated = await this.updateUserProfile({ role, kyc_status: kyc });
    saveMockStorage();
    return updated;
  }
};
