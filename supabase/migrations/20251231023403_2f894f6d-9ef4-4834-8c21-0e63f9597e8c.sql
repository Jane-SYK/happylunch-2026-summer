-- Add allergy_info and comment columns to menus table
ALTER TABLE public.menus 
ADD COLUMN allergy_info text,
ADD COLUMN comment text;