-- locations 테이블에 id 자동 증가 설정
CREATE SEQUENCE IF NOT EXISTS locations_id_seq START WITH 4;
ALTER TABLE public.locations ALTER COLUMN id SET DEFAULT nextval('locations_id_seq');
ALTER SEQUENCE locations_id_seq OWNED BY public.locations.id;