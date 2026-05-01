-- NUEVA VALUACIÓN: Basada en FIFA Rating (fuente confiable)
-- Distribución correcta de categorías

UPDATE footballers_profiles
SET
  -- Asignar categoría basada en FIFA Rating (fuente de verdad)
  value_category = CASE
    WHEN fifa_rating >= 88 THEN 'ELITE'
    WHEN fifa_rating >= 86 THEN 'MUY_BUENO'
    WHEN fifa_rating >= 84 THEN 'BUENO'
    WHEN fifa_rating >= 81 THEN 'REGULAR'
    ELSE 'EMERGENTE'
  END,

  -- Calcular precio dentro de cada categoría
  calculated_value = ROUND(
    CASE
      -- ELITE: $22-30 (basado en FIFA rating 88-93)
      WHEN fifa_rating >= 88 THEN
        20 + ((fifa_rating - 88) * 2.0) +
        CASE WHEN position = 'FWD' THEN 2 ELSE 0 END +
        CASE WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 23 AND 28 THEN 1.5 ELSE 0 END +
        CASE WHEN international_caps >= 50 THEN 1 ELSE 0 END

      -- MUY_BUENO: $16-22 (FIFA 86-87)
      WHEN fifa_rating >= 86 THEN
        14 + ((fifa_rating - 86) * 3.0) +
        CASE WHEN position = 'FWD' THEN 1.5 ELSE 0 END +
        CASE WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 23 AND 29 THEN 1 ELSE 0 END +
        CASE WHEN international_caps >= 40 THEN 0.5 ELSE 0 END

      -- BUENO: $11-16 (FIFA 84-85)
      WHEN fifa_rating >= 84 THEN
        9 + ((fifa_rating - 84) * 3.5) +
        CASE WHEN position = 'FWD' THEN 1 ELSE 0 END +
        CASE WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 23 AND 30 THEN 0.8 ELSE 0 END +
        CASE WHEN international_caps >= 30 THEN 0.3 ELSE 0 END

      -- REGULAR: $6-11 (FIFA 81-83)
      WHEN fifa_rating >= 81 THEN
        5 + ((fifa_rating - 81) * 2.0) +
        CASE WHEN position = 'FWD' THEN 0.8 ELSE 0 END +
        CASE WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 24 AND 31 THEN 0.5 ELSE 0 END

      -- EMERGENTE: $1-6 (FIFA < 81)
      ELSE
        1 + ((fifa_rating - 70) * 0.35) +
        CASE WHEN position = 'FWD' THEN 0.5 ELSE 0 END
    END,
    2
  ),

  form_rating = 75,
  badge_status = 'NORMAL',
  last_updated = NOW();

-- Verificar resultados
SELECT
  value_category,
  COUNT(*) as count,
  MIN(calculated_value) as min_price,
  ROUND(AVG(calculated_value), 2) as avg_price,
  MAX(calculated_value) as max_price
FROM footballers_profiles
GROUP BY value_category
ORDER BY
  CASE
    WHEN value_category = 'ELITE' THEN 1
    WHEN value_category = 'MUY_BUENO' THEN 2
    WHEN value_category = 'BUENO' THEN 3
    WHEN value_category = 'REGULAR' THEN 4
    ELSE 5
  END;
