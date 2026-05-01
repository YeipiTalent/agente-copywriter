-- ==========================================
-- DASHBOARD: TEAM POINTS BY JORNADA
-- ==========================================

-- 1. VIEW: Team points per jornada (round)
CREATE OR REPLACE VIEW team_jornada_points_v1 AS
SELECT
  mr.id AS round_id,
  mr.round_number,
  mr.status,
  mr.start_date,
  mr.end_date,
  ut.id AS team_id,
  ut.user_id,
  COALESCE(SUM(
    CASE
      WHEN pms.round_id = mr.id THEN pms.points
      ELSE 0
    END
  ), 0) AS round_points,
  COUNT(DISTINCT CASE WHEN pms.round_id = mr.id THEN pms.player_id END) AS players_with_points
FROM match_rounds mr
CROSS JOIN user_teams ut
LEFT JOIN player_match_stats pms
  ON pms.round_id = mr.id
  AND pms.player_id IN (
    SELECT player_id FROM team_players
    WHERE team_id = ut.id
    AND status = 'active'
  )
GROUP BY mr.id, mr.round_number, mr.status, mr.start_date, mr.end_date, ut.id, ut.user_id
ORDER BY ut.id, mr.round_number;

-- 2. VIEW: Cumulative team points through jornada
CREATE OR REPLACE VIEW team_cumulative_points_v1 AS
SELECT
  t1.team_id,
  t1.user_id,
  t1.round_id,
  t1.round_number,
  t1.status,
  t1.round_points,
  SUM(t2.round_points) OVER (
    PARTITION BY t1.team_id
    ORDER BY t1.round_number
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS cumulative_points
FROM team_jornada_points_v1 t1
JOIN team_jornada_points_v1 t2
  ON t1.team_id = t2.team_id
  AND t2.round_number <= t1.round_number
GROUP BY t1.team_id, t1.user_id, t1.round_id, t1.round_number, t1.status, t1.round_points;

-- 3. RPC: Get dashboard data for a specific team
CREATE OR REPLACE FUNCTION get_team_dashboard_data(p_team_id UUID)
RETURNS TABLE (
  round_number INT,
  round_id UUID,
  status TEXT,
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  round_points INT,
  cumulative_points INT,
  players_with_points INT
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    tjp.round_number,
    tjp.round_id,
    tjp.status,
    tjp.start_date,
    tjp.end_date,
    tjp.round_points,
    tcp.cumulative_points::INT,
    tjp.players_with_points
  FROM team_jornada_points_v1 tjp
  LEFT JOIN team_cumulative_points_v1 tcp
    ON tjp.team_id = tcp.team_id
    AND tjp.round_id = tcp.round_id
  WHERE tjp.team_id = p_team_id
  ORDER BY tjp.round_number;
$$;

-- 4. RPC: Get summary stats for dashboard
CREATE OR REPLACE FUNCTION get_team_dashboard_summary(p_team_id UUID)
RETURNS TABLE (
  total_points INT,
  completed_rounds INT,
  current_rank INT,
  next_match_date TIMESTAMP
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_points INT;
  v_completed_rounds INT;
  v_current_rank INT;
  v_next_match TIMESTAMP;
BEGIN
  -- Total points (from cumulative on last round)
  SELECT COALESCE(MAX(cumulative_points), 0)::INT
  INTO v_total_points
  FROM team_cumulative_points_v1
  WHERE team_id = p_team_id;

  -- Rounds completed
  SELECT COUNT(*)::INT
  INTO v_completed_rounds
  FROM match_rounds
  WHERE status = 'finished';

  -- Current rank (by total points)
  WITH ranked AS (
    SELECT
      team_id,
      ROW_NUMBER() OVER (ORDER BY COALESCE(MAX(cumulative_points), 0) DESC) AS rank
    FROM team_cumulative_points_v1
    GROUP BY team_id
  )
  SELECT rank INTO v_current_rank
  FROM ranked
  WHERE team_id = p_team_id;

  -- Next match start
  SELECT start_date INTO v_next_match
  FROM match_rounds
  WHERE status != 'finished'
  ORDER BY round_number
  LIMIT 1;

  RETURN QUERY
  SELECT
    v_total_points,
    v_completed_rounds,
    v_current_rank,
    v_next_match;
END;
$$;

-- 5. Enable RLS on views (if applicable)
ALTER TABLE team_jornada_points_v1 ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_cumulative_points_v1 ENABLE ROW LEVEL SECURITY;

-- Policy: Users can see their own team's jornada points
CREATE POLICY "Users can view own team jornada points" ON team_jornada_points_v1
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM user_teams ut2
      WHERE ut2.id = team_id AND ut2.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view own team cumulative points" ON team_cumulative_points_v1
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM user_teams ut2
      WHERE ut2.id = team_id AND ut2.user_id = auth.uid()
    )
  );
