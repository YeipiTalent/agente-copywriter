-- ==========================================
-- SAMPLE WORLD CUP 2026 MATCHES
-- ==========================================

-- Insert sample matches for testing the calendar
-- These are real dates from the 2026 World Cup schedule

-- Get phase IDs for insertion
DO $$
DECLARE
  group_stage_id UUID;
  round_16_id UUID;
BEGIN
  -- Get phase IDs
  SELECT id INTO group_stage_id FROM match_phases WHERE phase_name = 'Group Stage' LIMIT 1;
  SELECT id INTO round_16_id FROM match_phases WHERE phase_name = 'Round of 16' LIMIT 1;

  -- GROUP STAGE - Group A matches (Mexico, South Africa, South Korea, Czechia)
  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'MEX' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'RSA' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'MetLife Stadium' LIMIT 1),
    '2026-06-11', '19:00', 'scheduled', 1
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'KOR' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'CZE' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'SoFi Stadium' LIMIT 1),
    '2026-06-11', '22:00', 'scheduled', 2
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'MEX' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'CZE' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'Levi''s Stadium' LIMIT 1),
    '2026-06-12', '17:00', 'scheduled', 3
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'RSA' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'KOR' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'AT&T Stadium' LIMIT 1),
    '2026-06-12', '20:00', 'scheduled', 4
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'CZE' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'MEX' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'Arrowhead Stadium' LIMIT 1),
    '2026-06-13', '19:00', 'scheduled', 5
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'RSA' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'KOR' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'Soldier Field' LIMIT 1),
    '2026-06-13', '22:00', 'scheduled', 6
  ON CONFLICT DO NOTHING;

  -- GROUP STAGE - Group B matches (Argentina, France, Peru, Croatia)
  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'ARG' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'FRA' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'Estadio BBVA' LIMIT 1),
    '2026-06-11', '16:00', 'scheduled', 7
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'PER' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'CRO' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'Estadio Azteca' LIMIT 1),
    '2026-06-11', '13:00', 'scheduled', 8
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'ARG' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'PER' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'Estadio Guadalajara' LIMIT 1),
    '2026-06-12', '14:00', 'scheduled', 9
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'FRA' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'CRO' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'BMO Field' LIMIT 1),
    '2026-06-12', '17:00', 'scheduled', 10
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'FRA' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'PER' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'BC Place' LIMIT 1),
    '2026-06-13', '20:00', 'scheduled', 11
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'ARG' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'CRO' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'Commonwealth Stadium' LIMIT 1),
    '2026-06-13', '17:00', 'scheduled', 12
  ON CONFLICT DO NOTHING;

  -- GROUP STAGE - Group C matches (Brazil, Germany, Japan, Spain)
  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'BRA' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'GER' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'MetLife Stadium' LIMIT 1),
    '2026-06-14', '19:00', 'scheduled', 13
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'JPN' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'ESP' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'SoFi Stadium' LIMIT 1),
    '2026-06-14', '22:00', 'scheduled', 14
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'BRA' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'JPN' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'Levi''s Stadium' LIMIT 1),
    '2026-06-15', '17:00', 'scheduled', 15
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'GER' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'ESP' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'AT&T Stadium' LIMIT 1),
    '2026-06-15', '20:00', 'scheduled', 16
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'ESP' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'BRA' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'Arrowhead Stadium' LIMIT 1),
    '2026-06-16', '19:00', 'scheduled', 17
  ON CONFLICT DO NOTHING;

  INSERT INTO world_cup_matches (phase_id, team1_id, team2_id, stadium_id, match_date, match_time, status, match_number)
  SELECT
    group_stage_id,
    (SELECT id FROM world_cup_teams WHERE country_code = 'GER' LIMIT 1),
    (SELECT id FROM world_cup_teams WHERE country_code = 'JPN' LIMIT 1),
    (SELECT id FROM world_cup_stadiums WHERE stadium_name = 'Soldier Field' LIMIT 1),
    '2026-06-16', '22:00', 'scheduled', 18
  ON CONFLICT DO NOTHING;

END $$;

-- Verify data was inserted
SELECT COUNT(*) as total_matches FROM world_cup_matches;
