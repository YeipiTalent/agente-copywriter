-- ==========================================
-- CALENDAR RPC - Get All Matches
-- ==========================================

-- Get all matches for calendar display
CREATE OR REPLACE FUNCTION get_all_matches()
RETURNS TABLE (
  id UUID,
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
  match_number INT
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
    COALESCE(wcmr.team1_score, NULL)::INT,
    COALESCE(wcmr.team2_score, NULL)::INT,
    COALESCE(wcs.stadium_name, 'Por definir')::TEXT,
    wcm.match_number::INT
  FROM world_cup_matches wcm
  INNER JOIN world_cup_teams wct1 ON wct1.id = wcm.team1_id
  INNER JOIN world_cup_teams wct2 ON wct2.id = wcm.team2_id
  LEFT JOIN world_cup_match_results wcmr ON wcmr.match_id = wcm.id
  LEFT JOIN world_cup_stadiums wcs ON wcs.id = wcm.stadium_id
  ORDER BY wcm.match_date ASC, wcm.match_time ASC;
$$;

-- Create index for calendar queries
CREATE INDEX IF NOT EXISTS idx_world_cup_matches_date_time
  ON world_cup_matches(match_date, match_time);

CREATE INDEX IF NOT EXISTS idx_world_cup_matches_status
  ON world_cup_matches(status);
