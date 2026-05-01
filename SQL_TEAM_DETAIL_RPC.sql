-- ==========================================
-- TEAM DETAIL RPC FUNCTIONS
-- ==========================================

-- 1. Get Team Details
CREATE OR REPLACE FUNCTION get_team_detail(p_team_id BIGINT)
RETURNS TABLE (
  team_id BIGINT,
  team_name TEXT,
  user_email TEXT,
  avatar_url TEXT,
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
    ut.id,
    ut.name,
    u.email,
    COALESCE(u.raw_user_meta_data->>'avatar_url', '')::TEXT,
    COALESCE(MAX(tcp.cumulative_points), 0)::INT,
    COUNT(DISTINCT mr.id) FILTER (WHERE mr.status = 'finished')::INT,
    (
      SELECT COUNT(DISTINCT player_id)
      FROM team_players tp
      WHERE tp.team_id = ut.id
    )::INT,
    (ut.user_id = auth.uid())::BOOLEAN
  FROM teams ut
  INNER JOIN auth.users u ON u.id = ut.user_id
  LEFT JOIN team_cumulative_points_v1 tcp ON tcp.team_id = ut.id
  LEFT JOIN match_rounds mr ON mr.id = tcp.round_id
  WHERE ut.id = p_team_id
  GROUP BY ut.id, ut.name, u.email, u.raw_user_meta_data;
$$;

-- 2. Get Team Selected Players (11 players in formation)
CREATE OR REPLACE FUNCTION get_team_selected_players(p_team_id BIGINT)
RETURNS TABLE (
  player_id BIGINT,
  player_name TEXT,
  position TEXT,
  number INT,
  flag_emoji TEXT
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    fp.id,
    fp.name,
    COALESCE(tp.position_field, 'MID')::TEXT,
    ROW_NUMBER() OVER (ORDER BY CASE tp.position_field
      WHEN 'GK' THEN 1
      WHEN 'DEF' THEN 2
      WHEN 'MID' THEN 3
      WHEN 'FWD' THEN 4
      ELSE 5
    END)::INT,
    '🟦'::TEXT
  FROM team_players tp
  INNER JOIN footballers_profiles fp ON fp.id = tp.player_id
  WHERE tp.team_id = p_team_id
  AND tp.status = 'active'
  ORDER BY CASE tp.position_field
    WHEN 'GK' THEN 1
    WHEN 'DEF' THEN 2
    WHEN 'MID' THEN 3
    WHEN 'FWD' THEN 4
    ELSE 5
  END
  LIMIT 11;
$$;

-- 3. Get Team Matches by Date Range
CREATE OR REPLACE FUNCTION get_team_matches_range(
  p_team_id BIGINT,
  p_start_date DATE,
  p_end_date DATE
)
RETURNS TABLE (
  match_id UUID,
  match_date DATE,
  match_time TIME,
  team1_name TEXT,
  team1_flag TEXT,
  team2_name TEXT,
  team2_flag TEXT,
  status TEXT,
  team1_score INT,
  team2_score INT,
  stadium_name TEXT,
  is_team_1 BOOLEAN
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    wcm.id,
    wcm.match_date,
    wcm.match_time,
    wct1.team_name,
    wct1.flag_emoji,
    wct2.team_name,
    wct2.flag_emoji,
    wcm.status,
    wcmr.team1_score,
    wcmr.team2_score,
    COALESCE(wcs.stadium_name, 'TBD')::TEXT,
    (wcm.team1_id = (
      SELECT wct_team.id FROM world_cup_teams wct_team
      WHERE wct_team.country_code = (
        SELECT SUBSTRING(p_team_id::TEXT, 1, 3)
      )
      LIMIT 1
    ))::BOOLEAN
  FROM world_cup_matches wcm
  INNER JOIN world_cup_teams wct1 ON wct1.id = wcm.team1_id
  INNER JOIN world_cup_teams wct2 ON wct2.id = wcm.team2_id
  LEFT JOIN world_cup_match_results wcmr ON wcmr.match_id = wcm.id
  LEFT JOIN world_cup_stadiums wcs ON wcs.id = wcm.stadium_id
  WHERE wcm.match_date BETWEEN p_start_date AND p_end_date
  ORDER BY wcm.match_date, wcm.match_time;
$$;

-- 4. Get Team Jornada Points Progression
CREATE OR REPLACE FUNCTION get_team_jornada_points(p_team_id BIGINT)
RETURNS TABLE (
  jornada INT,
  points INT,
  total_cumulative INT
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH ranked_jornadas AS (
    SELECT
      tcpv.round_number::INT AS jornada,
      tcpv.round_points::INT AS points,
      tcpv.cumulative_points::INT AS total_cumulative,
      ROW_NUMBER() OVER (ORDER BY tcpv.round_number) AS rn
    FROM team_jornada_points_v1 tcpv
    WHERE tcpv.team_id = p_team_id
    ORDER BY tcpv.round_number
  )
  SELECT
    rj.jornada,
    rj.points,
    rj.total_cumulative
  FROM ranked_jornadas rj
  ORDER BY rj.jornada;
$$;

-- ==========================================
-- HELPER FUNCTIONS FOR TEAM MANAGEMENT
-- ==========================================

-- Get team's league memberships
CREATE OR REPLACE FUNCTION get_team_leagues(p_team_id BIGINT)
RETURNS TABLE (
  league_id UUID,
  league_name TEXT,
  is_private BOOLEAN,
  member_count INT,
  position INT
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    pl.id,
    pl.name,
    COALESCE(pl.is_private, TRUE),
    COUNT(DISTINCT lm.user_id) OVER (PARTITION BY pl.id)::INT,
    lr.position::INT
  FROM private_leagues pl
  INNER JOIN league_members lm ON lm.league_id = pl.id
  LEFT JOIN league_ranking_v2 lr ON lr.team_id = p_team_id AND lr.league_id = pl.id
  WHERE lm.team_id = p_team_id
  ORDER BY pl.created_at DESC;
$$;

-- Get all teams in a league (for comparison)
CREATE OR REPLACE FUNCTION get_league_teams_for_comparison(p_league_id UUID)
RETURNS TABLE (
  team_id BIGINT,
  team_name TEXT,
  user_email TEXT,
  avatar_url TEXT,
  total_points INT,
  position INT
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    lr.team_id,
    lr.team_name,
    lr.user_email,
    lr.avatar_url,
    lr.total_points,
    lr.position
  FROM league_ranking_v2 lr
  WHERE lr.league_id = p_league_id
  ORDER BY lr.position;
$$;

-- ==========================================
-- CREATE INDEXES FOR PERFORMANCE
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_team_players_team_id_status
  ON team_players(team_id, status);

CREATE INDEX IF NOT EXISTS idx_team_cumulative_points_team_id
  ON team_cumulative_points_v1(team_id);

CREATE INDEX IF NOT EXISTS idx_team_jornada_points_team_id
  ON team_jornada_points_v1(team_id);
