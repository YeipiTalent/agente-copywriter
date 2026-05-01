-- ==========================================
-- IMPORT FIFA 2026 PLAYERS TO SUPABASE
-- ==========================================
--
-- PASO 1: Import CSV via Supabase UI
-- 1. Go to Supabase Dashboard
-- 2. Select table: footballers_profiles
-- 3. Click "Import Data" button
-- 4. Select FIFA2026_PLAYERS.csv
-- 5. Map columns:
--    - name → name
--    - country_code → country_code
--    - position → position
--    - birth_date → birth_date
--    - fifa_rating → fifa_rating
--    - international_caps → international_caps
--    - international_goals → international_goals
--    - club → club
--    - height_cm → height_cm
--    - weight_kg → weight_kg
--    - foot → foot
-- 6. Import
--
-- PASO 2: Run this SQL script to calculate values and categories

-- ==========================================
-- STEP 1: Calculate Player Values
-- ==========================================
-- This updates all players with calculated_value and value_category

UPDATE footballers_profiles
SET
  calculated_value = ROUND(
    (fifa_rating * 0.35) *
    CASE
      -- Age multiplier: peak 25-32 (1.0), young 22-24 (1.1), other (0.9)
      WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 22 AND 24 THEN 1.1
      WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 25 AND 32 THEN 1.0
      ELSE 0.9
    END *
    (1.0 + (international_caps::NUMERIC / 200.0)) *
    CASE
      -- Position multiplier: FWD=1.2, MID=1.0, DEF=0.9, GK=0.8
      WHEN position = 'FWD' THEN 1.2
      WHEN position = 'MID' THEN 1.0
      WHEN position = 'DEF' THEN 0.9
      WHEN position = 'GK' THEN 0.8
      ELSE 1.0
    END,
    2
  ),
  value_category = CASE
    WHEN (fifa_rating * 0.35) *
         CASE
           WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 22 AND 24 THEN 1.1
           WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 25 AND 32 THEN 1.0
           ELSE 0.9
         END *
         (1.0 + (international_caps::NUMERIC / 200.0)) *
         CASE
           WHEN position = 'FWD' THEN 1.2
           WHEN position = 'MID' THEN 1.0
           WHEN position = 'DEF' THEN 0.9
           WHEN position = 'GK' THEN 0.8
           ELSE 1.0
         END >= 24 THEN 'ELITE'
    WHEN (fifa_rating * 0.35) *
         CASE
           WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 22 AND 24 THEN 1.1
           WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 25 AND 32 THEN 1.0
           ELSE 0.9
         END *
         (1.0 + (international_caps::NUMERIC / 200.0)) *
         CASE
           WHEN position = 'FWD' THEN 1.2
           WHEN position = 'MID' THEN 1.0
           WHEN position = 'DEF' THEN 0.9
           WHEN position = 'GK' THEN 0.8
           ELSE 1.0
         END >= 18 THEN 'MUY_BUENO'
    WHEN (fifa_rating * 0.35) *
         CASE
           WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 22 AND 24 THEN 1.1
           WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 25 AND 32 THEN 1.0
           ELSE 0.9
         END *
         (1.0 + (international_caps::NUMERIC / 200.0)) *
         CASE
           WHEN position = 'FWD' THEN 1.2
           WHEN position = 'MID' THEN 1.0
           WHEN position = 'DEF' THEN 0.9
           WHEN position = 'GK' THEN 0.8
           ELSE 1.0
         END >= 12 THEN 'BUENO'
    WHEN (fifa_rating * 0.35) *
         CASE
           WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 22 AND 24 THEN 1.1
           WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 25 AND 32 THEN 1.0
           ELSE 0.9
         END *
         (1.0 + (international_caps::NUMERIC / 200.0)) *
         CASE
           WHEN position = 'FWD' THEN 1.2
           WHEN position = 'MID' THEN 1.0
           WHEN position = 'DEF' THEN 0.9
           WHEN position = 'GK' THEN 0.8
           ELSE 1.0
         END >= 6 THEN 'REGULAR'
    ELSE 'EMERGENTE'
  END,
  form_rating = 75,
  badge_status = 'NORMAL',
  last_updated = NOW()
WHERE calculated_value IS NULL OR calculated_value = 0;

-- ==========================================
-- STEP 2: Verify Import Summary
-- ==========================================

SELECT
  COUNT(*) as total_players,
  COUNT(DISTINCT country_code) as unique_countries,
  COUNT(DISTINCT position) as unique_positions,
  MIN(calculated_value) as min_value,
  MAX(calculated_value) as max_value,
  ROUND(AVG(calculated_value), 2) as avg_value
FROM footballers_profiles;

-- ==========================================
-- STEP 3: Value Distribution by Category
-- ==========================================

SELECT
  value_category,
  COUNT(*) as player_count,
  MIN(calculated_value) as min_value,
  MAX(calculated_value) as max_value,
  ROUND(AVG(calculated_value), 2) as avg_value
FROM footballers_profiles
GROUP BY value_category
ORDER BY MAX(calculated_value) DESC;

-- ==========================================
-- STEP 4: Budget Feasibility Check ($100)
-- ==========================================
-- Check if we can buy 4 ELITE players with $100

SELECT
  value_category,
  COUNT(*) as elite_count,
  MIN(calculated_value) as cheapest,
  ROUND(MIN(calculated_value) * 4, 2) as cost_4_cheapest
FROM footballers_profiles
WHERE value_category = 'ELITE'
GROUP BY value_category;

-- ==========================================
-- STEP 5: Top 10 Players by Value
-- ==========================================

SELECT
  RANK() OVER (ORDER BY calculated_value DESC) as rank,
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

-- ==========================================
-- STEP 6: Top Players by Position
-- ==========================================

SELECT
  position,
  name,
  country_code,
  fifa_rating,
  calculated_value,
  value_category
FROM footballers_profiles
WHERE (position, calculated_value) IN (
  SELECT position, MAX(calculated_value)
  FROM footballers_profiles
  GROUP BY position
)
ORDER BY calculated_value DESC;

-- ==========================================
-- STEP 7: Players by Country
-- ==========================================

SELECT
  country_code,
  COUNT(*) as player_count,
  ROUND(AVG(calculated_value), 2) as avg_value,
  MAX(calculated_value) as max_value,
  MIN(calculated_value) as min_value
FROM footballers_profiles
GROUP BY country_code
ORDER BY player_count DESC;
