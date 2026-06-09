-- Schema de base de donnees pour SoukAfrique
-- Devise : Franc CFA (XAF)
-- Zone : CEMAC (Cameroun, Gabon, Congo, RCA, Tchad, Guinee Equatoriale)

-- 1. ENUMS ET TYPES PERSONALISES
CREATE TYPE user_role AS ENUM ('Acheteur', 'Vendeur', 'Affilié');
CREATE TYPE kyc_status_type AS ENUM ('Non soumis', 'En attente', 'Vérifié', 'Rejeté');
CREATE TYPE order_status_type AS ENUM ('En attente', 'Payé', 'Livré', 'Annulé');

-- 2. TABLE PROFILES (liee a auth.users de Supabase)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    phone TEXT UNIQUE NOT NULL,
    first_name TEXT,
    last_name TEXT,
    role user_role DEFAULT 'Acheteur'::user_role NOT NULL,
    kyc_status kyc_status_type DEFAULT 'Non soumis'::kyc_status_type NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Active RLS sur profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour profiles
CREATE POLICY "Les profils sont visibles par tout le monde" ON public.profiles
    FOR SELECT USING (true);

CREATE POLICY "Les utilisateurs peuvent modifier leur propre profil" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- 3. TABLE PRODUCTS (produits mis en vente)
CREATE TABLE public.products (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC NOT NULL CHECK (price >= 0),
    stock INTEGER NOT NULL DEFAULT 1 CHECK (stock >= 0),
    city TEXT NOT NULL,
    category TEXT NOT NULL,
    delivery_status TEXT DEFAULT 'Disponible' NOT NULL,
    seller_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    image_urls TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Active RLS sur products
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour products
CREATE POLICY "Les produits actifs sont visibles par tous" ON public.products
    FOR SELECT USING (is_active = true);

CREATE POLICY "Les vendeurs peuvent tout faire sur leurs propres produits" ON public.products
    FOR ALL USING (auth.uid() = seller_id);

-- 4. TABLE ORDERS (commandes de produits)
CREATE TABLE public.orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    reference TEXT UNIQUE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE RESTRICT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    subtotal NUMERIC NOT NULL CHECK (subtotal >= 0),
    platform_fee NUMERIC NOT NULL CHECK (platform_fee >= 0), -- 2%
    total NUMERIC NOT NULL CHECK (total >= 0),
    payment_method TEXT NOT NULL, -- 'Airtel Money' ou 'Moov Money'
    payment_phone TEXT NOT NULL,
    buyer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL NOT NULL,
    affiliate_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    status order_status_type DEFAULT 'En attente'::order_status_type NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Active RLS sur orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour orders
CREATE POLICY "Les acheteurs peuvent voir leurs propres commandes" ON public.orders
    FOR SELECT USING (auth.uid() = buyer_id);

CREATE POLICY "Les acheteurs peuvent creer des commandes" ON public.orders
    FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Les vendeurs peuvent voir les commandes de leurs produits" ON public.orders
    FOR SELECT USING (
        auth.uid() IN (
            SELECT seller_id FROM public.products WHERE id = product_id
        )
    );

CREATE POLICY "Les affilies peuvent voir les commandes liees a leur code" ON public.orders
    FOR SELECT USING (auth.uid() = affiliate_id);

-- 5. TABLE KYC_DOCUMENTS (soumission des documents)
CREATE TABLE public.kyc_documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
    id_document_url TEXT NOT NULL, -- Lien vers le storage Supabase
    selfie_url TEXT NOT NULL, -- Selfie
    shop_name TEXT,
    shop_sector TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Active RLS sur kyc_documents
ALTER TABLE public.kyc_documents ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour kyc_documents
CREATE POLICY "Les utilisateurs peuvent voir leur propre KYC" ON public.kyc_documents
    FOR SELECT USING (auth.uid() = profile_id);

CREATE POLICY "Les utilisateurs peuvent soumettre leur propre KYC" ON public.kyc_documents
    FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- 6. TABLE AFFILIATES (statistiques et gestion des affilies)
CREATE TABLE public.affiliates (
    id UUID REFERENCES public.profiles(id) ON DELETE CASCADE PRIMARY KEY,
    level TEXT DEFAULT 'Bronze' NOT NULL, -- Bronze, Argent, Or
    clicks INTEGER DEFAULT 0 NOT NULL,
    conversions INTEGER DEFAULT 0 NOT NULL,
    commissions_earned NUMERIC DEFAULT 0 NOT NULL CHECK (commissions_earned >= 0),
    referral_code TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Active RLS sur affiliates
ALTER TABLE public.affiliates ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour affiliates
CREATE POLICY "Tout le monde peut voir les infos d'affilie (pour verification)" ON public.affiliates
    FOR SELECT USING (true);

CREATE POLICY "Les utilisateurs peuvent modifier leur propre affiliation" ON public.affiliates
    FOR UPDATE USING (auth.uid() = id);

-- 7. TRIGGER AUTOMATIQUE POUR CREER LE PROFIL LORS DE L'INSCRIPTION
-- Cette fonction insere un profil public a partir de la table auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, phone, first_name, last_name, role, kyc_status)
    VALUES (
        new.id,
        COALESCE(new.phone, new.email, new.id::text), -- fallback si pas de telephone
        COALESCE(new.raw_user_meta_data->>'first_name', ''),
        COALESCE(new.raw_user_meta_data->>'last_name', ''),
        'Acheteur'::user_role,
        'Non soumis'::kyc_status_type
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
