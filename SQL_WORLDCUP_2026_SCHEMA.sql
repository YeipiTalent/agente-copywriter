-- ==========================================
-- WORLD CUP 2026 DATA SCHEMA
-- ==========================================

-- 1. Groups Table (12 groups, 4 teams each)
CREATE TABLE IF NOT EXISTS world_cup_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_name TEXT NOT NULL UNIQUE, -- A, B, C, ... L
  created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Teams Table (48 teams in the tournament)
CREATE TABLE IF NOT EXISTS world_cup_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_name TEXT NOT NULL,
  country_code TEXT NOT NULL UNIQUE, -- e.g., MEX, ARG, BRA
  flag_emoji TEXT NOT NULL, -- e.g., 🇲🇽
  group_id UUID NOT NULL REFERENCES world_cup_groups(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 3. Stadiums Table (12 stadiums for 2026)
CREATE TABLE IF NOT EXISTS world_cup_stadiums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stadium_name TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  capacity INT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 4. Match Phases (Group Stage, Round of 16, QF, SF, Final)
CREATE TABLE IF NOT EXISTS match_phases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phase_name TEXT NOT NULL UNIQUE, -- "Group Stage", "Round of 16", etc.
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 5. Matches Table (104 total matches)
CREATE TABLE IF NOT EXISTS world_cup_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phase_id UUID NOT NULL REFERENCES match_phases(id),
  team1_id UUID NOT NULL REFERENCES world_cup_teams(id),
  team2_id UUID NOT NULL REFERENCES world_cup_teams(id),
  stadium_id UUID REFERENCES world_cup_stadiums(id),
  match_date DATE NOT NULL,
  match_time TIME NOT NULL,
  status TEXT DEFAULT 'scheduled', -- scheduled, live, completed
  match_number INT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 6. Match Results Table
CREATE TABLE IF NOT EXISTS world_cup_match_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL UNIQUE REFERENCES world_cup_matches(id),
  team1_score INT,
  team2_score INT,
  team1_penalties INT,
  team2_penalties INT,
  winner_id UUID REFERENCES world_cup_teams(id),
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 7. Match Round Points (jornada points for teams)
CREATE TABLE IF NOT EXISTS match_round_points (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES world_cup_matches(id),
  team_id UUID NOT NULL REFERENCES world_cup_teams(id),
  points_earned INT NOT NULL, -- 3 for win, 1 for draw, 0 for loss
  created_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- INSERT WORLD CUP 2026 DATA
-- ==========================================

-- Insert Groups
INSERT INTO world_cup_groups (group_name) VALUES
  ('A'), ('B'), ('C'), ('D'), ('E'), ('F'),
  ('G'), ('H'), ('I'), ('J'), ('K'), ('L')
ON CONFLICT DO NOTHING;

-- Insert Stadiums (12 stadiums across USA, Mexico, Canada)
INSERT INTO world_cup_stadiums (stadium_name, city, country, capacity) VALUES
  ('MetLife Stadium', 'New Jersey', 'USA', 82500),
  ('Levi''s Stadium', 'Santa Clara', 'USA', 68500),
  ('SoFi Stadium', 'Los Angeles', 'USA', 70240),
  ('AT&T Stadium', 'Arlington', 'USA', 80000),
  ('Arrowhead Stadium', 'Kansas City', 'USA', 76416),
  ('Soldier Field', 'Chicago', 'USA', 61500),
  ('Estadio BBVA', 'Monterrey', 'Mexico', 72000),
  ('Estadio Azteca', 'Mexico City', 'Mexico', 87000),
  ('Estadio Guadalajara', 'Guadalajara', 'Mexico', 48000),
  ('BMO Field', 'Toronto', 'Canada', 45000),
  ('BC Place', 'Vancouver', 'Canada', 54500),
  ('Commonwealth Stadium', 'Edmonton', 'Canada', 56400)
ON CONFLICT (stadium_name) DO NOTHING;

-- Insert Teams by Group
-- Group A: Mexico, South Africa, South Korea, Czechia
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Mexico', 'MEX', '🇲🇽', id FROM world_cup_groups WHERE group_name = 'A'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'South Africa', 'RSA', '🇿🇦', id FROM world_cup_groups WHERE group_name = 'A'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'South Korea', 'KOR', '🇰🇷', id FROM world_cup_groups WHERE group_name = 'A'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Czechia', 'CZE', '🇨🇿', id FROM world_cup_groups WHERE group_name = 'A'
ON CONFLICT (country_code) DO NOTHING;

-- Group B: Argentina, France, Peru, Croatia
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Argentina', 'ARG', '🇦🇷', id FROM world_cup_groups WHERE group_name = 'B'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'France', 'FRA', '🇫🇷', id FROM world_cup_groups WHERE group_name = 'B'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Peru', 'PER', '🇵🇪', id FROM world_cup_groups WHERE group_name = 'B'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Croatia', 'CRO', '🇭🇷', id FROM world_cup_groups WHERE group_name = 'B'
ON CONFLICT (country_code) DO NOTHING;

-- Group C: Brazil, Germany, Japan, Spain
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Brazil', 'BRA', '🇧🇷', id FROM world_cup_groups WHERE group_name = 'C'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Germany', 'GER', '🇩🇪', id FROM world_cup_groups WHERE group_name = 'C'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Japan', 'JPN', '🇯🇵', id FROM world_cup_groups WHERE group_name = 'C'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Spain', 'ESP', '🇪🇸', id FROM world_cup_groups WHERE group_name = 'C'
ON CONFLICT (country_code) DO NOTHING;

-- Group D: Belgium, England, Netherlands, Poland
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Belgium', 'BEL', '🇧🇪', id FROM world_cup_groups WHERE group_name = 'D'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'England', 'ENG', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', id FROM world_cup_groups WHERE group_name = 'D'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Netherlands', 'NED', '🇳🇱', id FROM world_cup_groups WHERE group_name = 'D'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Poland', 'POL', '🇵🇱', id FROM world_cup_groups WHERE group_name = 'D'
ON CONFLICT (country_code) DO NOTHING;

-- Group E: Portugal, Italy, Uruguay, Iceland
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Portugal', 'POR', '🇵🇹', id FROM world_cup_groups WHERE group_name = 'E'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Italy', 'ITA', '🇮🇹', id FROM world_cup_groups WHERE group_name = 'E'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Uruguay', 'URY', '🇺🇾', id FROM world_cup_groups WHERE group_name = 'E'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Iceland', 'ISL', '🇮🇸', id FROM world_cup_groups WHERE group_name = 'E'
ON CONFLICT (country_code) DO NOTHING;

-- Group F: Switzerland, Denmark, Slovakia, Romania
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Switzerland', 'SUI', '🇨🇭', id FROM world_cup_groups WHERE group_name = 'F'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Denmark', 'DEN', '🇩🇰', id FROM world_cup_groups WHERE group_name = 'F'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Slovakia', 'SVK', '🇸🇰', id FROM world_cup_groups WHERE group_name = 'F'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Romania', 'ROU', '🇷🇴', id FROM world_cup_groups WHERE group_name = 'F'
ON CONFLICT (country_code) DO NOTHING;

-- Group G: Greece, Canada, Australia, Morocco
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Greece', 'GRE', '🇬🇷', id FROM world_cup_groups WHERE group_name = 'G'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Canada', 'CAN', '🇨🇦', id FROM world_cup_groups WHERE group_name = 'G'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Australia', 'AUS', '🇦🇺', id FROM world_cup_groups WHERE group_name = 'G'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Morocco', 'MAR', '🇲🇦', id FROM world_cup_groups WHERE group_name = 'G'
ON CONFLICT (country_code) DO NOTHING;

-- Group H: Serbia, Norway, New Zealand, Cameroon
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Serbia', 'SRB', '🇷🇸', id FROM world_cup_groups WHERE group_name = 'H'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Norway', 'NOR', '🇳🇴', id FROM world_cup_groups WHERE group_name = 'H'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'New Zealand', 'NZL', '🇳🇿', id FROM world_cup_groups WHERE group_name = 'H'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Cameroon', 'CMR', '🇨🇲', id FROM world_cup_groups WHERE group_name = 'H'
ON CONFLICT (country_code) DO NOTHING;

-- Group I: Senegal, Ireland, Hungary, Luxembourg
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Senegal', 'SEN', '🇸🇳', id FROM world_cup_groups WHERE group_name = 'I'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Ireland', 'IRL', '🇮🇪', id FROM world_cup_groups WHERE group_name = 'I'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Hungary', 'HUN', '🇭🇺', id FROM world_cup_groups WHERE group_name = 'I'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Luxembourg', 'LUX', '🇱🇺', id FROM world_cup_groups WHERE group_name = 'I'
ON CONFLICT (country_code) DO NOTHING;

-- Group J: Russia, Ukraine, Wales, Finland
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Russia', 'RUS', '🇷🇺', id FROM world_cup_groups WHERE group_name = 'J'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Ukraine', 'UKR', '🇺🇦', id FROM world_cup_groups WHERE group_name = 'J'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Wales', 'WAL', '🏴󠁧󠁢󠁷󠁬󠁳󠁿', id FROM world_cup_groups WHERE group_name = 'J'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Finland', 'FIN', '🇫🇮', id FROM world_cup_groups WHERE group_name = 'J'
ON CONFLICT (country_code) DO NOTHING;

-- Group K: Saudi Arabia, Turkey, Egypt, Syria
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Saudi Arabia', 'SAU', '🇸🇦', id FROM world_cup_groups WHERE group_name = 'K'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Turkey', 'TUR', '🇹🇷', id FROM world_cup_groups WHERE group_name = 'K'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Egypt', 'EGY', '🇪🇬', id FROM world_cup_groups WHERE group_name = 'K'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Syria', 'SYR', '🇸🇾', id FROM world_cup_groups WHERE group_name = 'K'
ON CONFLICT (country_code) DO NOTHING;

-- Group L: Uzbekistan, Costa Rica, Panama, Thailand
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Uzbekistan', 'UZB', '🇺🇿', id FROM world_cup_groups WHERE group_name = 'L'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Costa Rica', 'CRC', '🇨🇷', id FROM world_cup_groups WHERE group_name = 'L'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Panama', 'PAN', '🇵🇦', id FROM world_cup_groups WHERE group_name = 'L'
ON CONFLICT (country_code) DO NOTHING;
INSERT INTO world_cup_teams (team_name, country_code, flag_emoji, group_id)
SELECT 'Thailand', 'THA', '🇹🇭', id FROM world_cup_groups WHERE group_name = 'L'
ON CONFLICT (country_code) DO NOTHING;

-- Insert Match Phases
INSERT INTO match_phases (phase_name, start_date, end_date) VALUES
  ('Group Stage', '2026-06-11', '2026-06-27'),
  ('Round of 16', '2026-06-28', '2026-07-03'),
  ('Quarterfinals', '2026-07-04', '2026-07-07'),
  ('Semifinals', '2026-07-14', '2026-07-15'),
  ('Final', '2026-07-19', '2026-07-19')
ON CONFLICT (phase_name) DO NOTHING;

-- ==========================================
-- HELPER FUNCTION: Get matches for a date range
-- ==========================================
CREATE OR REPLACE FUNCTION get_matches_by_date_range(
  p_start_date DATE,
  p_end_date DATE
)
RETURNS TABLE (
  match_id UUID,
  phase_name TEXT,
  team1_name TEXT,
  team1_flag TEXT,
  team2_name TEXT,
  team2_flag TEXT,
  match_date DATE,
  match_time TIME,
  status TEXT,
  team1_score INT,
  team2_score INT,
  winner_name TEXT,
  stadium_name TEXT
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    wcm.id,
    mp.phase_name,
    wct1.team_name,
    wct1.flag_emoji,
    wct2.team_name,
    wct2.flag_emoji,
    wcm.match_date,
    wcm.match_time,
    wcm.status,
    wcmr.team1_score,
    wcmr.team2_score,
    wct_winner.team_name,
    wcs.stadium_name
  FROM world_cup_matches wcm
  INNER JOIN match_phases mp ON mp.id = wcm.phase_id
  INNER JOIN world_cup_teams wct1 ON wct1.id = wcm.team1_id
  INNER JOIN world_cup_teams wct2 ON wct2.id = wcm.team2_id
  LEFT JOIN world_cup_match_results wcmr ON wcmr.match_id = wcm.id
  LEFT JOIN world_cup_teams wct_winner ON wct_winner.id = wcmr.winner_id
  LEFT JOIN world_cup_stadiums wcs ON wcs.id = wcm.stadium_id
  WHERE wcm.match_date BETWEEN p_start_date AND p_end_date
  ORDER BY wcm.match_date, wcm.match_time;
$$;

-- ==========================================
-- CREATE INDEXES FOR PERFORMANCE
-- ==========================================
CREATE INDEX IF NOT EXISTS idx_world_cup_teams_group_id
  ON world_cup_teams(group_id);

CREATE INDEX IF NOT EXISTS idx_world_cup_matches_phase_id
  ON world_cup_matches(phase_id);

CREATE INDEX IF NOT EXISTS idx_world_cup_matches_date
  ON world_cup_matches(match_date);

CREATE INDEX IF NOT EXISTS idx_world_cup_match_results_match_id
  ON world_cup_match_results(match_id);

CREATE INDEX IF NOT EXISTS idx_match_round_points_team_id
  ON match_round_points(team_id);
