-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Anyone can view locations" ON public.locations;
DROP POLICY IF EXISTS "Anyone can view menus" ON public.menus;
DROP POLICY IF EXISTS "Anyone can view stores" ON public.stores;
DROP POLICY IF EXISTS "Anyone can view reviews" ON public.reviews;
DROP POLICY IF EXISTS "Anyone can insert reviews" ON public.reviews;

-- Recreate SELECT policies as PERMISSIVE
CREATE POLICY "Anyone can view locations" 
ON public.locations 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can view menus" 
ON public.menus 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can view stores" 
ON public.stores 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can view reviews" 
ON public.reviews 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can insert reviews" 
ON public.reviews 
FOR INSERT 
WITH CHECK (true);

-- Add UPDATE and DELETE policies for service role (used by edge functions)
CREATE POLICY "Service role can update locations" 
ON public.locations 
FOR UPDATE 
USING (true);

CREATE POLICY "Service role can delete locations" 
ON public.locations 
FOR DELETE 
USING (true);

CREATE POLICY "Service role can insert locations" 
ON public.locations 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Service role can update menus" 
ON public.menus 
FOR UPDATE 
USING (true);

CREATE POLICY "Service role can delete menus" 
ON public.menus 
FOR DELETE 
USING (true);

CREATE POLICY "Service role can insert menus" 
ON public.menus 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Service role can update stores" 
ON public.stores 
FOR UPDATE 
USING (true);

CREATE POLICY "Service role can delete stores" 
ON public.stores 
FOR DELETE 
USING (true);

CREATE POLICY "Service role can insert stores" 
ON public.stores 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Service role can update reviews" 
ON public.reviews 
FOR UPDATE 
USING (true);

CREATE POLICY "Service role can delete reviews" 
ON public.reviews 
FOR DELETE 
USING (true);