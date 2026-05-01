-- ==========================================
-- PRIVATE LEAGUE RANKING
-- ==========================================

-- 1. VIEW: League ranking with total points
CREATE OR REPLACE VIEW league_ranking_v1 AS
SELECT
  pl.id AS league_id,
  pl.name AS league_name,
  pl.owner_id,
  ut.id AS team_id,
  ut.user_id,
  ut.name AS team_name,
  u.email AS user_email,
  COALESCE(MAX(tcp.cumulative_points), 0)::INT AS total_points,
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
INNER JOIN user_teams ut ON ut.id = lm.team_id
INNER JOIN auth.users u ON u.id = ut.user_id
LEFT JOIN team_cumulative_points_v1 tcp ON tcp.team_id = ut.id
LEFT JOIN match_rounds mr ON mr.id = tcp.round_id
GROUP BY pl.id, pl.name, pl.owner_id, ut.id, ut.user_id, ut.name, u.email
ORDER BY pl.id, position;

-- 2. RPC: Get detailed league ranking
CREATE OR REPLACE FUNCTION get_league_ranking(p_league_id UUID)
RETURNS TABLE (
  position INT,
  team_id UUID,
  team_name TEXT,
  user_email TEXT,
  total_points INT,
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
    lr.total_points,
    lr.completed_rounds,
    lr.active_players,
    (lr.user_id = auth.uid())::BOOLEAN AS is_current_user
  FROM league_ranking_v1 lr
  WHERE lr.league_id = p_league_id
  ORDER BY lr.position;
$$;

-- 3. RPC: Get league details with metadata
CREATE OR REPLACE FUNCTION get_league_details(p_league_id UUID)
RETURNS TABLE (
  league_id UUID,
  league_name TEXT,
  owner_id UUID,
  member_count INT,
  total_teams INT,
  avg_points NUMERIC,
  max_points INT,
  min_points INT,
  created_at TIMESTAMP
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INT;
  v_avg NUMERIC;
  v_max INT;
  v_min INT;
BEGIN
  SELECT
    COUNT(DISTINCT lm.user_id),
    COUNT(DISTINCT ut.id),
    ROUND(AVG(COALESCE(MAX(tcp.cumulative_points), 0))::NUMERIC, 1),
    MAX(COALESCE(MAX(tcp.cumulative_points), 0))::INT,
    MIN(COALESCE(MAX(tcp.cumulative_points), 0))::INT
  INTO v_count, v_avg, v_max, v_min
  FROM private_leagues pl
  LEFT JOIN league_members lm ON lm.league_id = pl.id
  LEFT JOIN user_teams ut ON ut.id = lm.team_id
  LEFT JOIN team_cumulative_points_v1 tcp ON tcp.team_id = ut.id
  WHERE pl.id = p_league_id
  GROUP BY pl.id;

  RETURN QUERY
  SELECT
    pl.id,
    pl.name,
    pl.owner_id,
    v_count,
    v_avg::INT,
    v_avg,
    v_max,
    v_min,
    pl.created_at
  FROM private_leagues pl
  WHERE pl.id = p_league_id;
END;
$$;

-- 4. RPC: Get user's leagues
CREATE OR REPLACE FUNCTION get_user_leagues()
RETURNS TABLE (
  league_id UUID,
  league_name TEXT,
  owner_id UUID,
  is_owner BOOLEAN,
  member_count INT,
  your_position INT,
  your_team_id UUID,
  your_team_name TEXT,
  your_total_points INT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    pl.id,
    pl.name,
    pl.owner_id,
    (pl.owner_id = auth.uid())::BOOLEAN,
    COUNT(DISTINCT lm.user_id) OVER (PARTITION BY pl.id)::INT,
    lr.position,
    lr.team_id,
    lr.team_name,
    lr.total_points
  FROM private_leagues pl
  INNER JOIN league_members lm ON lm.league_id = pl.id
  INNER JOIN user_teams ut ON ut.id = lm.team_id AND ut.user_id = auth.uid()
  LEFT JOIN league_ranking_v1 lr ON lr.team_id = ut.id AND lr.league_id = pl.id
  ORDER BY pl.created_at DESC;
END;
$$;

-- 5. RPC: Get head-to-head between two teams
CREATE OR REPLACE FUNCTION get_team_comparison(p_team_id_1 UUID, p_team_id_2 UUID)
RETURNS TABLE (
  round_number INT,
  team_1_name TEXT,
  team_1_points INT,
  team_2_name TEXT,
  team_2_points INT,
  winner TEXT
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    COALESCE(t1.round_number, t2.round_number),
    (SELECT name FROM user_teams WHERE id = p_team_id_1),
    COALESCE(t1.round_points, 0),
    (SELECT name FROM user_teams WHERE id = p_team_id_2),
    COALESCE(t2.round_points, 0),
    CASE
      WHEN COALESCE(t1.round_points, 0) > COALESCE(t2.round_points, 0) THEN 'Team 1'
      WHEN COALESCE(t1.round_points, 0) < COALESCE(t2.round_points, 0) THEN 'Team 2'
      ELSE 'Tie'
    END
  FROM team_jornada_points_v1 t1
  FULL OUTER JOIN team_jornada_points_v1 t2
    ON t1.round_number = t2.round_number
    AND t1.team_id = p_team_id_1
    AND t2.team_id = p_team_id_2
  WHERE t1.team_id = p_team_id_1 OR t2.team_id = p_team_id_2
  ORDER BY COALESCE(t1.round_number, t2.round_number);
$$;

-- 6. Enable RLS on league_ranking_v1
ALTER TABLE league_ranking_v1 ENABLE ROW LEVEL SECURITY;

-- Policy: Users can see ranking of leagues they're part of
CREATE POLICY "Users can view league rankings they're in" ON league_ranking_v1
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM league_members lm
      WHERE lm.league_id = league_ranking_v1.league_id
      AND lm.team_id IN (
        SELECT id FROM user_teams WHERE user_id = auth.uid()
      )
    )
  );

-- 7. Index for performance
CREATE INDEX IF NOT EXISTS idx_league_ranking_league_id
  ON league_ranking_v1(league_id);

CREATE INDEX IF NOT EXISTS idx_league_ranking_team_id
  ON league_ranking_v1(team_id);

CREATE INDEX IF NOT EXISTS idx_league_ranking_position
  ON league_ranking_v1(league_id, position);
