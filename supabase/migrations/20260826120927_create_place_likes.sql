/*
# Create place_likes table (single-tenant, no auth)

1. New Tables
- `place_likes`
  - `id` (uuid, primary key)
  - `place_id` (text, not null) — 식별자 (PLACES 데이터의 id)
  - `user_session` (text, not null) — 브라우저 localStorage 기반 세션 식별자
  - `created_at` (timestamptz, default now())
  - 유니크 제약: (place_id, user_session) — 한 세션당 한 장소 좋아요 1개
2. Security
- Enable RLS on `place_likes`.
- Allow anon + authenticated CRUD: 데이터는 공개/공유 목적이므로 USING (true) 허용.
3. Notes
- 인증 없는 앱이므로 anon 역할이 반드시 정책에 포함되어야 함.
- 좋아요 수는 place_id별 COUNT로 집계.
*/

CREATE TABLE IF NOT EXISTS place_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  place_id text NOT NULL,
  user_session text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE (place_id, user_session)
);

ALTER TABLE place_likes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_place_likes" ON place_likes;
CREATE POLICY "anon_select_place_likes" ON place_likes
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_place_likes" ON place_likes;
CREATE POLICY "anon_insert_place_likes" ON place_likes
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_place_likes" ON place_likes;
CREATE POLICY "anon_delete_place_likes" ON place_likes
  FOR DELETE TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_place_likes_place_id ON place_likes(place_id);
