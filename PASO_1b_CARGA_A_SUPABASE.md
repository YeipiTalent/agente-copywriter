# PASO 1b: Carga de Jugadores a Supabase con Valoración

**Estado:** 319 jugadores recopilados en `FIFA2026_PLAYERS.csv`

**Objetivo:** Cargar los 319 jugadores a Supabase y calcular sus valores automáticamente

**Tiempo:** 10 minutos

---

## 📋 Opción A: Importar CSV via Supabase UI (RECOMENDADO)

### Paso 1: Preparar el archivo

El archivo `FIFA2026_PLAYERS_FINAL.csv` está listo:
```
- Ubicación: /Users/juangonzalez/Agente Copywriter/FIFA2026_PLAYERS_FINAL.csv
- Total: 404 jugadores
- Países: 20 (todos representados)
- Columnas: name, country_code, position, birth_date, fifa_rating, international_caps, international_goals, club, height_cm, weight_kg, foot
```

### Paso 2: Abrir Supabase Dashboard

1. Ve a: https://app.supabase.com
2. Selecciona tu proyecto World Cup 2026
3. En el menú lateral, ve a **Database** → **Tables**
4. Busca la tabla `footballers_profiles`

### Paso 3: Importar CSV

1. Click en la tabla `footballers_profiles`
2. Click en el botón **"Import Data"** (esquina superior derecha, ícono ↓)
3. Selecciona `FIFA2026_PLAYERS.csv` de tu computadora

### Paso 4: Mapear columnas

Supabase debería detectar automáticamente las columnas. Verifica:

```
CSV Column           → Table Column
name                 → name
country_code         → country_code
position             → position
birth_date           → birth_date
fifa_rating          → fifa_rating
international_caps   → international_caps
international_goals  → international_goals
club                 → club
height_cm            → height_cm
weight_kg            → weight_kg
foot                 → foot
```

### Paso 5: Importar

1. Click **"Import Data"**
2. Espera a que se complete (debería tardar < 1 minuto)
3. Verás confirmación: "319 rows inserted"

---

## 🧮 Calcular Valoraciones

Una vez importados los datos, ejecuta las queries SQL para calcular `calculated_value` y `value_category`:

### Paso 1: Abrir SQL Editor

1. En Supabase Dashboard, ve a **SQL Editor**
2. Click **"New Query"**

### Paso 2: Ejecutar queries de valoración

Copia y ejecuta el contenido de `SQL_IMPORT_PLAYERS_SIMPLE.sql`:

```sql
-- PASO 2: Calcular valores
UPDATE footballers_profiles
SET
  calculated_value = ROUND(
    (fifa_rating * 0.35) *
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
    END,
    2
  ),
  value_category = CASE
    WHEN (fifa_rating * 0.35) * CASE WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 22 AND 24 THEN 1.1 WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 25 AND 32 THEN 1.0 ELSE 0.9 END * (1.0 + (international_caps::NUMERIC / 200.0)) * CASE WHEN position = 'FWD' THEN 1.2 WHEN position = 'MID' THEN 1.0 WHEN position = 'DEF' THEN 0.9 WHEN position = 'GK' THEN 0.8 ELSE 1.0 END >= 24 THEN 'ELITE'
    WHEN (fifa_rating * 0.35) * CASE WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 22 AND 24 THEN 1.1 WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 25 AND 32 THEN 1.0 ELSE 0.9 END * (1.0 + (international_caps::NUMERIC / 200.0)) * CASE WHEN position = 'FWD' THEN 1.2 WHEN position = 'MID' THEN 1.0 WHEN position = 'DEF' THEN 0.9 WHEN position = 'GK' THEN 0.8 ELSE 1.0 END >= 18 THEN 'MUY_BUENO'
    ELSE 'BUENO'
  END,
  form_rating = 75,
  badge_status = 'NORMAL',
  last_updated = NOW()
WHERE calculated_value IS NULL OR calculated_value = 0;
```

### Paso 3: Verificar resultados

Ejecuta estas queries una a una para validar:

#### 3a. Resumen total
```sql
SELECT
  COUNT(*) as total_players,
  COUNT(DISTINCT country_code) as countries,
  MIN(calculated_value) as min_value,
  MAX(calculated_value) as max_value,
  ROUND(AVG(calculated_value), 2) as avg_value
FROM footballers_profiles;
```

**Resultado esperado:**
```
total_players: 404
countries: 20
min_value: ~1.5
max_value: ~30+
avg_value: ~12-15
```

#### 3b. Distribución por categoría
```sql
SELECT
  value_category,
  COUNT(*) as player_count,
  ROUND(AVG(calculated_value), 2) as avg_value
FROM footballers_profiles
GROUP BY value_category
ORDER BY MAX(calculated_value) DESC;
```

**Resultado esperado:**
```
ELITE:        ~5-10 jugadores  ($24+)
MUY_BUENO:    ~15-25 jugadores ($18-23)
BUENO:        ~50-80 jugadores ($12-17)
REGULAR:      ~100+ jugadores  ($6-11)
EMERGENTE:    ~100+ jugadores  (<$6)
```

#### 3c. Verificar presupuesto ($100)
```sql
SELECT
  COUNT(*) as elite_players,
  ROUND(MIN(calculated_value) * 4, 2) as cost_4_cheapest
FROM footballers_profiles
WHERE value_category = 'ELITE';
```

**Resultado esperado:**
```
elite_players: 5-15
cost_4_cheapest: $80-100 (debe cumplir presupuesto)
```

#### 3d. Top 10 jugadores
```sql
SELECT
  ROW_NUMBER() OVER (ORDER BY calculated_value DESC) as rank,
  name,
  country_code,
  position,
  calculated_value,
  value_category
FROM footballers_profiles
ORDER BY calculated_value DESC
LIMIT 10;
```

**Resultado esperado:** Los mejores jugadores del mundo (Mbappé, Haaland, etc.)

#### 3e. Jugadores por país
```sql
SELECT
  country_code,
  COUNT(*) as players,
  ROUND(AVG(calculated_value), 2) as avg_value
FROM footballers_profiles
GROUP BY country_code
ORDER BY players DESC;
```

**Resultado esperado:** 20 países × ~20 jugadores = 404 total

---

## ✅ Checklist: PASO 1b

- [ ] CSV importado (404 filas)
- [ ] Valores calculados (calculated_value poblado)
- [ ] Categorías asignadas (value_category poblado)
- [ ] Total de jugadores: 404
- [ ] Total de países: 20
- [ ] Presupuesto $100 verificado (4 ELITE players caben)
- [ ] Sin errores en SQL
- [ ] Top 10 jugadores listados correctamente

---

## 📊 Fórmula de Valoración

```
calculated_value = (fifa_rating * 0.35) × age_mult × exp_mult × pos_mult

Donde:
- base = fifa_rating * 0.35 (normaliza rating 50-92 a rango $17.50-$32.20)
- age_mult = 1.1 (edad 22-24), 1.0 (edad 25-32), 0.9 (otro)
- exp_mult = 1 + (caps / 200) [multiplica por experiencia internacional]
- pos_mult = FWD(1.2), MID(1.0), DEF(0.9), GK(0.8)

Categorías resultantes:
- ELITE:      $24.00+
- MUY_BUENO:  $18.00-$23.99
- BUENO:      $12.00-$17.99
- REGULAR:    $6.00-$11.99
- EMERGENTE:  $0.01-$5.99
```

---

## 🚀 Próximos Pasos

1. ✅ **PASO 1a:** Recopilación de 319 jugadores + expansión a 404 (COMPLETADO)
2. ⏳ **PASO 1b:** Carga a Supabase con valoración (EN PROGRESO)
3. ✅ **PASO 1c:** Expandir a 404 jugadores con 20 países (COMPLETADO)
4. **PASO 2:** Crear scraper Transfermarkt para updates automáticos
5. **PASO 3:** Implementar cron para sincronización semanal
6. **PASO 4:** Frontend con cards de jugadores y filtros
7. **PASO 5:** Sistema de draft y presupuesto

---

## 🔧 Troubleshooting

### Error: "Column 'calculated_value' does not exist"
→ Asegúrate que la tabla `footballers_profiles` tiene las columnas requeridas

### Error: "Duplicate key value"
→ Si reintentas el import, primero borra datos viejos:
```sql
DELETE FROM footballers_profiles WHERE country_code IN (
  SELECT DISTINCT country_code FROM footballers_profiles
);
```

### Los valores salen demasiado bajos ($1-2)
→ Revisa que `fifa_rating` está siendo parseado como INT, no STRING

### No se actualizan los valores
→ Verifica que la condición `WHERE calculated_value IS NULL` es correcta

---

**¿Listo para ejecutar?** 🚀
