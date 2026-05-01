-- ==========================================
-- IMPROVED PRIVATE LEAGUE RANKING
-- Includes current round points + RLS for private leagues
-- ==========================================

-- 1. Modified VIEW: League ranking with current round points
CREATE OR REPLACE VIEW league_ranking_v2 AS
SELECT
  pl.id AS league_id,
  pl.name AS league_name,
  pl.owner_id,
  pl.is_private,
  ut.id AS team_id,
  ut.user_id,
  ut.name AS team_name,
  u.email AS user_email,
  COALESCE(u.raw_user_meta_data->>'avatar_url', '')::TEXT AS avatar_url,
  COALESCE(MAX(tcp.cumulative_points), 0)::INT AS total_points,
  COALESCE(
    (SELECT round_points FROM team_jornada_points_v1
     WHERE team_id = ut.id
     ORDER BY round_number DESC LIMIT 1),
    0
  )::INT AS current_round_points,
  COUNT(DISTINCT mr.id) FILTER (WHERE mr.status = 'finished') AS completed_rounds,
  ROW_NUMBER() OVER (
    PARTITION BY pl.id
    ORDER BY COALESCE(MAX(tcp.cumulative_points), 0) DESC, ut.created_at ASC
  ) AS position,
  (
    SELECT COUNT(DISTINCT player_id)
    FROM team_players tp
    WHERE tp.team_id = ut.id AND tp.status = 'active'
  ) AS active_players
FROM private_leagues pl
INNER JOIN league_members lm ON lm.league_id = pl.id
INNER JOIN teams ut ON ut.id = lm.team_id
INNER JOIN auth.users u ON u.id = ut.user_id
LEFT JOIN team_cumulative_points_v1 tcp ON tcp.team_id = ut.id
LEFT JOIN match_rounds mr ON mr.id = tcp.round_id
GROUP BY pl.id, pl.name, pl.owner_id, pl.is_private, ut.id, ut.user_id, ut.name, u.email, u.raw_user_meta_data
ORDER BY pl.id, position;

-- 2. Improved RPC: Get detailed league ranking with current round points
CREATE OR REPLACE FUNCTION get_league_ranking_v2(p_league_id UUID)
RETURNS TABLE (
  position INT,
  team_id BIGINT,
  team_name TEXT,
  user_email TEXT,
  avatar_url TEXT,
  total_points INT,
  current_round_points INT,
  completed_rounds INT,
  active_players INT,
  is_current_user BOOLEAN
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    lr.position,
    lr.team_id,
    lr.team_name,
    lr.user_email,
    lr.avatar_url,
    lr.total_points,
    lr.current_round_points,
    lr.completed_rounds,
    lr.active_players,
    (lr.user_id = auth.uid())::BOOLEAN AS is_current_user
  FROM league_ranking_v2 lr
  WHERE lr.league_id = p_league_id
  ORDER BY lr.position;
$$;

-- 3. RLS: Enable on view
ALTER TABLE league_ranking_v2 ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policy: Users can see ranking of leagues they're part of (enforces private league access)
CREATE POLICY "Users can view league rankings they're in" ON league_ranking_v2
  FOR SELECT
  USING (
    -- Allow access if:
    -- 1. League is public OR
    -- 2. User is a member of the league
    NOT is_private
    OR
    EXISTS (
      SELECT 1 FROM league_members lm
      WHERE lm.league_id = league_ranking_v2.league_id
      AND lm.user_id = auth.uid()
    )
  );

-- 5. Index for performance
CREATE INDEX IF NOT EXISTS idx_league_ranking_v2_league_id
  ON league_ranking_v2(league_id);

CREATE INDEX IF NOT EXISTS idx_league_ranking_v2_team_id
  ON league_ranking_v2(team_id);

CREATE INDEX IF NOT EXISTS idx_league_ranking_v2_position
  ON league_ranking_v2(league_id, position);
