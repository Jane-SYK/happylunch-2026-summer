
-- Step 1: Drop foreign key constraint
ALTER TABLE public.menus DROP CONSTRAINT IF EXISTS menus_location_id_fkey;

-- Step 2: Add new integer columns
ALTER TABLE public.locations ADD COLUMN new_id BIGINT;
ALTER TABLE public.menus ADD COLUMN new_location_id BIGINT;

-- Step 3: Populate new columns with sequential IDs based on existing UUIDs
UPDATE public.locations SET new_id = 1 WHERE id = '11111111-1111-1111-1111-111111111111';
UPDATE public.locations SET new_id = 2 WHERE id = '22222222-2222-2222-2222-222222222222';
UPDATE public.locations SET new_id = 3 WHERE id = '33333333-3333-3333-3333-333333333333';

-- Step 4: Update menus to reference new IDs
UPDATE public.menus SET new_location_id = 1 WHERE location_id = '11111111-1111-1111-1111-111111111111';
UPDATE public.menus SET new_location_id = 2 WHERE location_id = '22222222-2222-2222-2222-222222222222';
UPDATE public.menus SET new_location_id = 3 WHERE location_id = '33333333-3333-3333-3333-333333333333';

-- Step 5: Drop old UUID columns
ALTER TABLE public.menus DROP COLUMN location_id;
ALTER TABLE public.locations DROP COLUMN id;

-- Step 6: Rename new columns to original names
ALTER TABLE public.locations RENAME COLUMN new_id TO id;
ALTER TABLE public.menus RENAME COLUMN new_location_id TO location_id;

-- Step 7: Add primary key and not null constraints
ALTER TABLE public.locations ALTER COLUMN id SET NOT NULL;
ALTER TABLE public.locations ADD PRIMARY KEY (id);
ALTER TABLE public.menus ALTER COLUMN location_id SET NOT NULL;

-- Step 8: Re-add foreign key with cascade
ALTER TABLE public.menus 
ADD CONSTRAINT menus_location_id_fkey 
FOREIGN KEY (location_id) REFERENCES public.locations(id) 
ON UPDATE CASCADE ON DELETE CASCADE;
