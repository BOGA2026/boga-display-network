-- Businesses are created only through server-side flows (complete_onboarding RPC and the register-business function), never by direct client inserts.
DROP POLICY IF EXISTS "Authenticated users can create a business" ON public.businesses;

-- The public-assets bucket is private, empty and unused by the app; remove the open read rule on its public/ prefix.
DROP POLICY IF EXISTS "public_assets_read_public_prefix" ON storage.objects;