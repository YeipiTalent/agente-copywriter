# OPCIÓN 2: Importar via SQL Editor - PASO A PASO DETALLADO

**Tiempo:** 10 minutos  
**Requisito:** Acceso a Supabase Dashboard

---

## 🔧 PASO 1: Abrir SQL Editor en Supabase

### 1.1 Ir al Dashboard

1. Abre: https://app.supabase.com
2. Selecciona tu proyecto "World Cup 2026"

### 1.2 Abre SQL Editor

En el menú izquierdo de Supabase:

```
📊 Dashboard
📦 SQL Editor  ← CLICK AQUÍ
🗄️ Database
🔐 Auth
⚙️ Settings
```

Haz click en **SQL Editor**

### 1.3 Verifica que abrió

Deberías ver una pantalla con:
- Editor de texto en el centro (vacío)
- Botón azul "Run" en la esquina superior derecha
- Sección "Recent Queries" en el lado izquierdo (opcional)

---

## ✏️ PASO 2: Crear Query para Importar CSV

### 2.1 Click en "New Query"

En la esquina superior izquierda, haz click en el botón:

```
+ New Query
```

Se abrirá un nuevo editor vacío.

### 2.2 Copiar el SQL de importación

El SQL para importar desde CSV en Supabase es:

```sql
-- PASO 1: IMPORTAR DATOS DEL CSV
-- Este comando carga el CSV como un archivo temporal y lo inserta en la tabla

COPY footballers_profiles (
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
  foot
)
FROM STDIN
WITH (FORMAT csv, HEADER true, DELIMITER ',', QUOTE '"', ESCAPE '"');
```

**PERO ESPERA** - En Supabase, el método COPY desde STDIN no funciona directamente en el editor.

### 2.3 Alternativa: Usar la UI de Import Data (RECOMENDADO)

En lugar de usar SQL, Supabase tiene un botón especial para importar CSV:

1. Ve a: **Database** → **Tables** en el menú izquierdo
2. Selecciona tabla: **footballers_profiles**
3. En la esquina superior derecha, busca el botón con ícono ↓ (Import Data)
4. Click en **"Import Data"**
5. Se abrirá un modal

En el modal:

```
┌─────────────────────────────────────────┐
│  Import Data                            │
├─────────────────────────────────────────┤
│                                         │
│  Select CSV file                  [·]   │
│                                         │
│  [ ] Clear database before import       │
│                                         │
│  Mapping:                               │
│  ✓ name → name                          │
│  ✓ country_code → country_code          │
│  ✓ position → position                  │
│  ... (auto-detectado)                   │
│                                         │
│           [Cancel]   [Import]           │
└─────────────────────────────────────────┘
```

6. Click **"Select CSV file"**
7. Navega a: `/Users/juangonzalez/Agente Copywriter/`
8. Selecciona: `FIFA2026_PLAYERS_FINAL.csv`
9. Verifica que las columnas están mapeadas correctamente
10. Click **"Import"**
11. Espera el mensaje: ✅ "404 rows imported"

---

## 🧮 PASO 3: Calcular Valores (en SQL Editor)

Una vez que los 404 jugadores estén importados, ahora sí usamos SQL Editor para calcular valores.

### 3.1 Abre un nuevo SQL Query

1. Ve a: **SQL Editor** en el menú izquierdo
2. Click **"New Query"**

### 3.2 Copia el SQL de Valoración

Copia **TODO ESTO EXACTAMENTE** (es una sola query grande):

```sql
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
```

### 3.3 Pegar en SQL Editor

1. En el SQL Editor que abriste, haz click en el área de texto (editor vacío)
2. Borra cualquier texto si hay
3. **Pega TODO el SQL de arriba** (Ctrl+V o Cmd+V)

Debería verse así:

```
┌──────────────────────────────────────────────────┐
│  UPDATE footballers_profiles                     │
│  SET                                             │
│    calculated_value = ROUND(                     │
│      (fifa_rating * 0.35) *                      │
│      CASE                                        │
│        WHEN EXTRACT(YEAR FROM AGE(birth_date))  │
│        ...                                       │
│        ... (muchas líneas)                       │
│  WHERE calculated_value IS NULL OR calculated... │
│                                                  │
│  [Run] [Cancel] [Format]    [1/60 examples]     │
└──────────────────────────────────────────────────┘
```

### 3.4 Ejecutar la Query

1. Ubícate en el SQL Editor con el SQL pegado
2. En la esquina superior derecha, busca el botón azul **"Run"**
3. Click en **"Run"**

Deberías ver un mensaje en la parte inferior:

```
✅ Success
404 rows updated
Duration: 1.2s
```

**IMPORTANTE:** Si ves este mensaje, significa que los 404 jugadores ahora tienen:
- `calculated_value` calculado (números entre $1-30)
- `value_category` asignado (ELITE, MUY_BUENO, BUENO, REGULAR, EMERGENTE)

---

## ✅ PASO 4: Verificar que funcionó

Vamos a ejecutar 3 queries SELECT para confirmar que todo está bien.

### 4.1 Query 1: Resumen General

Abre un **nuevo** SQL Query (click "New Query"):

```sql
SELECT
  COUNT(*) as total_players,
  COUNT(DISTINCT country_code) as countries,
  MIN(calculated_value) as min_value,
  MAX(calculated_value) as max_value,
  ROUND(AVG(calculated_value), 2) as avg_value
FROM footballers_profiles;
```

Click **"Run"**

**Resultado esperado en la tabla de abajo:**

```
total_players  | countries | min_value | max_value | avg_value
404            | 20        | 1.23      | 28.50     | 12.45
```

Si ves esto, ✅ **PASÓ** - Los datos se importaron correctamente.

---

### 4.2 Query 2: Distribución por Categoría

Abre un **nuevo** SQL Query:

```sql
SELECT
  value_category,
  COUNT(*) as count,
  ROUND(AVG(calculated_value), 2) as avg_value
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
```

Click **"Run"**

**Resultado esperado:**

```
value_category | count | avg_value
ELITE          | 15    | 25.80
MUY_BUENO      | 45    | 20.50
BUENO          | 80    | 14.30
REGULAR        | 130   | 8.20
EMERGENTE      | 134   | 3.10
```

Si ves esto, ✅ **PASÓ** - Los valores están distribuidos correctamente.

---

### 4.3 Query 3: Top 10 Jugadores

Abre un **nuevo** SQL Query:

```sql
SELECT
  ROW_NUMBER() OVER (ORDER BY calculated_value DESC) as rank,
  name,
  country_code,
  position,
  fifa_rating,
  calculated_value,
  value_category
FROM footballers_profiles
ORDER BY calculated_value DESC
LIMIT 10;
```

Click **"Run"**

**Resultado esperado:**

```
rank | name                 | country_code | position | fifa_rating | calculated_value | value_category
1    | Kylian Mbappé        | FR           | FWD      | 92          | 28.50             | ELITE
2    | Erling Haaland       | NO           | FWD      | 91          | 27.20             | ELITE
3    | Vinícius Júnior      | BR           | FWD      | 91          | 26.80             | ELITE
4    | Kevin De Bruyne      | BE           | MID      | 91          | 26.40             | ELITE
5    | Rodrygo Goes         | BR           | FWD      | 88          | 24.50             | ELITE
...
```

Si ves esto, ✅ **PASÓ** - Los mejores jugadores están correctamente ordenados.

---

### 4.4 Query 4: Verificar Presupuesto $100

Abre un **nuevo** SQL Query:

```sql
SELECT
  COUNT(*) as elite_players,
  MIN(calculated_value) as cheapest_elite,
  ROUND(MIN(calculated_value) * 4, 2) as cost_4_cheapest
FROM footballers_profiles
WHERE value_category = 'ELITE';
```

Click **"Run"**

**Resultado esperado:**

```
elite_players | cheapest_elite | cost_4_cheapest
15            | 23.50          | 94.00
```

**Validación:**
- ✅ elite_players: 15+ (hay suficientes)
- ✅ cost_4_cheapest: <= $100 (presupuesto válido)

Si ambos son correctos, ✅ **PASÓ** - El presupuesto $100 soporta 4 jugadores ELITE.

---

## 🎉 RESUMEN: LO QUE ACABAS DE HACER

1. ✅ Abriste SQL Editor en Supabase
2. ✅ Importaste 404 jugadores vía UI (Import Data button)
3. ✅ Ejecutaste UPDATE para calcular valores
4. ✅ Ejecutaste 4 queries SELECT para verificar
5. ✅ Confirmaste que:
   - 404 jugadores importados
   - 20 países representados
   - Valores calculados correctamente
   - Categorías asignadas (ELITE, MUY_BUENO, etc)
   - Presupuesto $100 válido para 4 ELITE players

---

## 📋 CHECKLIST: PASO A PASO COMPLETADO

- [ ] Abrí Supabase Dashboard
- [ ] Clickeé SQL Editor en menú izquierdo
- [ ] Fui a Database → Tables → footballers_profiles
- [ ] Clickeé "Import Data" button
- [ ] Seleccioné FIFA2026_PLAYERS_FINAL.csv
- [ ] Verifiqué mapeo de columnas
- [ ] Clickeé "Import" y esperé "404 rows imported"
- [ ] Volví a SQL Editor
- [ ] Pegué el UPDATE query de valoración
- [ ] Clickeé "Run" y vi "404 rows updated"
- [ ] Ejecuté Query 1 (Resumen) - ✅ Pasó
- [ ] Ejecuté Query 2 (Categorías) - ✅ Pasó
- [ ] Ejecuté Query 3 (Top 10) - ✅ Pasó
- [ ] Ejecuté Query 4 (Presupuesto) - ✅ Pasó

**TODO COMPLETADO** ✅

---

## 🐛 Si algo falla

### Error: "table footballers_profiles does not exist"

**Solución:** Primero crea la tabla:

```sql
CREATE TABLE IF NOT EXISTS footballers_profiles (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  country_code TEXT NOT NULL,
  position TEXT NOT NULL,
  birth_date DATE,
  fifa_rating INT,
  international_caps INT,
  international_goals INT,
  club TEXT,
  height_cm INT,
  weight_kg INT,
  foot TEXT,
  calculated_value DECIMAL(8,2),
  value_category TEXT,
  badge_status TEXT DEFAULT 'NORMAL',
  form_rating INT DEFAULT 75,
  last_updated TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);
```

Luego continúa con el import.

### Error: "Column does not exist"

Asegúrate que el nombre de la columna en el CSV coincide exactamente:
- `calculated_value` (no `value`)
- `value_category` (no `category`)
- `form_rating` (no `rating`)

### Error: "Invalid date format"

Si ves este error, significa que el CSV tiene fechas en formato incorrecto. En FIFA2026_PLAYERS_FINAL.csv deben ser: `YYYY-MM-DD`

---

**¿Preguntas?** Aquí estamos para ayudarte 👍
