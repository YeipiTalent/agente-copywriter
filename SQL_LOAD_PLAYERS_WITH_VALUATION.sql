-- ==========================================
-- LOAD FIFA 2026 PLAYERS WITH VALUATION
-- ==========================================

-- Step 1: Clear existing data (optional, comment if you want to keep history)
-- DELETE FROM footballers_profiles WHERE id > 0;

-- Step 2: Load players from CSV and calculate values
-- This uses a COPY statement or INSERT SELECT depending on your needs

-- For Supabase, we'll use INSERT with the calculated values
INSERT INTO footballers_profiles (
  name,
  country_code,
  position,
  birth_date,
  fifa_rating,
  international_caps,
  international_goals,
  club,
  height_cm,
  weight_kg,
  foot,
  calculated_value,
  value_category,
  form_rating,
  badge_status,
  last_updated,
  created_at
)
SELECT
  name,
  country_code,
  position,
  birth_date,
  fifa_rating,
  international_caps,
  international_goals,
  club,
  height_cm,
  weight_kg,
  foot,
  -- Valuation Formula
  -- base_value = fifa_rating * 0.35
  -- age_multiplier: 1.1 (22-24), 1.0 (25-32), 0.9 (<22 or >33)
  -- experience_multiplier: 1 + (caps / 200)
  -- position_multiplier: FWD=1.2, MID=1.0, DEF=0.9, GK=0.8
  ROUND(
    (fifa_rating * 0.35) *
    CASE
      WHEN DATE_PART('year', AGE(birth_date)) BETWEEN 22 AND 24 THEN 1.1
      WHEN DATE_PART('year', AGE(birth_date)) BETWEEN 25 AND 32 THEN 1.0
      ELSE 0.9
    END *
    (1 + (international_caps::NUMERIC / 200)) *
    CASE
      WHEN position = 'FWD' THEN 1.2
      WHEN position = 'MID' THEN 1.0
      WHEN position = 'DEF' THEN 0.9
      WHEN position = 'GK' THEN 0.8
      ELSE 1.0
    END,
    2
  ) as calculated_value,
  -- Value Category Assignment
  CASE
    WHEN (fifa_rating * 0.35) *
         CASE
           WHEN DATE_PART('year', AGE(birth_date)) BETWEEN 22 AND 24 THEN 1.1
           WHEN DATE_PART('year', AGE(birth_date)) BETWEEN 25 AND 32 THEN 1.0
           ELSE 0.9
         END *
         (1 + (international_caps::NUMERIC / 200)) *
         CASE
           WHEN position = 'FWD' THEN 1.2
           WHEN position = 'MID' THEN 1.0
           WHEN position = 'DEF' THEN 0.9
           WHEN position = 'GK' THEN 0.8
           ELSE 1.0
         END >= 24 THEN 'ELITE'
    WHEN (fifa_rating * 0.35) *
         CASE
           WHEN DATE_PART('year', AGE(birth_date)) BETWEEN 22 AND 24 THEN 1.1
           WHEN DATE_PART('year', AGE(birth_date)) BETWEEN 25 AND 32 THEN 1.0
           ELSE 0.9
         END *
         (1 + (international_caps::NUMERIC / 200)) *
         CASE
           WHEN position = 'FWD' THEN 1.2
           WHEN position = 'MID' THEN 1.0
           WHEN position = 'DEF' THEN 0.9
           WHEN position = 'GK' THEN 0.8
           ELSE 1.0
         END >= 18 THEN 'MUY_BUENO'
    WHEN (fifa_rating * 0.35) *
         CASE
           WHEN DATE_PART('year', AGE(birth_date)) BETWEEN 22 AND 24 THEN 1.1
           WHEN DATE_PART('year', AGE(birth_date)) BETWEEN 25 AND 32 THEN 1.0
           ELSE 0.9
         END *
         (1 + (international_caps::NUMERIC / 200)) *
         CASE
           WHEN position = 'FWD' THEN 1.2
           WHEN position = 'MID' THEN 1.0
           WHEN position = 'DEF' THEN 0.9
           WHEN position = 'GK' THEN 0.8
           ELSE 1.0
         END >= 12 THEN 'BUENO'
    WHEN (fifa_rating * 0.35) *
         CASE
           WHEN DATE_PART('year', AGE(birth_date)) BETWEEN 22 AND 24 THEN 1.1
           WHEN DATE_PART('year', AGE(birth_date)) BETWEEN 25 AND 32 THEN 1.0
           ELSE 0.9
         END *
         (1 + (international_caps::NUMERIC / 200)) *
         CASE
           WHEN position = 'FWD' THEN 1.2
           WHEN position = 'MID' THEN 1.0
           WHEN position = 'DEF' THEN 0.9
           WHEN position = 'GK' THEN 0.8
           ELSE 1.0
         END >= 6 THEN 'REGULAR'
    ELSE 'EMERGENTE'
  END as value_category,
  75 as form_rating,
  'NORMAL' as badge_status,
  NOW() as last_updated,
  NOW() as created_at
FROM (
  -- CSV DATA - Replace with actual values from FIFA2026_PLAYERS.csv
  SELECT
    'Kylian Mbappé'::TEXT as name,
    'FR'::TEXT as country_code,
    'FWD'::TEXT as position,
    '1998-12-20'::DATE as birth_date,
    92::INT as fifa_rating,
    87::INT as international_caps,
    44::INT as international_goals,
    'Paris Saint-Germain'::TEXT as club,
    178::INT as height_cm,
    73::INT as weight_kg,
    'right'::TEXT as foot
  -- Additional rows would follow the same pattern
) temp_players
ON CONFLICT (name, country_code) DO NOTHING;

-- Step 3: Verify data was loaded
SELECT
  COUNT(*) as total_players,
  COUNT(DISTINCT country_code) as countries,
  COUNT(DISTINCT position) as positions,
  MIN(calculated_value) as min_value,
  MAX(calculated_value) as max_value,
  ROUND(AVG(calculated_value), 2) as avg_value
FROM footballers_profiles;

-- Step 4: Check value distribution by category
SELECT
  value_category,
  COUNT(*) as count,
  MIN(calculated_value) as min_value,
  MAX(calculated_value) as max_value,
  ROUND(AVG(calculated_value), 2) as avg_value
FROM footballers_profiles
GROUP BY value_category
ORDER BY MAX(calculated_value) DESC;

-- Step 5: Verify budget feasibility - Can we buy 4 ELITE players with $100?
SELECT
  value_category,
  COUNT(*) as count,
  MIN(calculated_value) as min_value,
  ROUND(MIN(calculated_value) * 4, 2) as cost_4_players
FROM footballers_profiles
WHERE value_category = 'ELITE'
GROUP BY value_category;

-- Step 6: Check top 10 valued players by position
SELECT
  name,
  country_code,
  position,
  fifa_rating,
  international_caps,
  calculated_value,
  value_category
FROM footballers_profiles
ORDER BY calculated_value DESC
LIMIT 10;
