# 🚀 IMPORTAR JUGADORES A SUPABASE - PASO A PASO

**Objetivo:** Cargar 404 jugadores a Supabase en 5 minutos sin errores

---

## 📋 Requisitos

- ✅ Python 3.8+
- ✅ Acceso a Supabase Dashboard
- ✅ Credenciales de Supabase (URL + API Key)

---

## 🔑 PASO 1: Obtener Credenciales de Supabase

### 1a. Abre tu Dashboard

Ve a: **https://app.supabase.com**

Selecciona tu proyecto "World Cup 2026" (o el que uses)

### 1b. Obtén SUPABASE_URL

1. Click en el menú lateral → **Settings**
2. Click en **API** (en el menú izquierdo)
3. Busca **"Project URL"** bajo "API Settings"
4. Copia el valor (será algo como `https://xxxxxxxxxxxxx.supabase.co`)

### 1c. Obtén SUPABASE_KEY

En la misma página (Settings → API):

1. Busca **"anon public"** bajo "API Keys"
2. Copia el valor (será algo como `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

---

## 🛠️ PASO 2: Configurar archivo .env

### 2a. Crear archivo .env

En la carpeta `/Users/juangonzalez/Agente Copywriter/`:

```bash
cp .env.example .env
```

### 2b. Editar .env

Abre el archivo `.env` con tu editor de texto preferido y reemplaza:

```
SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Con los valores que copiaste en el Paso 1.

**Ejemplo (no uses estos valores):**
```
SUPABASE_URL=https://abcdefghijklmnop.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYyODc2NTQzNCwiZXhwIjoyNDMzNDM3NDM0fQ.Sz3L3XZ...
```

---

## ⚡ PASO 3: Ejecutar Import Script

### 3a. Abrir Terminal

En `/Users/juangonzalez/Agente Copywriter/`:

```bash
# Hacer el script ejecutable
chmod +x setup_and_import.sh

# Ejecutar
./setup_and_import.sh
```

### 3b. El script hará automáticamente:

1. ✅ Validar credenciales en .env
2. ✅ Instalar dependencias Python (si faltan)
3. ✅ Leer y validar FIFA2026_PLAYERS_FINAL.csv (404 jugadores)
4. ✅ Limpiar datos viejos (opcional)
5. ✅ Insertar en lotes de 50 (sin timeouts)
6. ✅ Calcular valores automáticamente
7. ✅ Verificar importación
8. ✅ Generar resumen estadístico

### 3c. Salida esperada

```
======================================
FIFA 2026 PLAYERS - IMPORT TO SUPABASE
======================================

✅ Connected to Supabase

📖 Reading and validating CSV: FIFA2026_PLAYERS_FINAL.csv
   ✅ Valid players: 404

🔄 Checking existing data...
   ✅ Table is empty

📤 Inserting 404 players in batches of 50...
   ✅ Batch 1: 50 players inserted (Total: 50)
   ✅ Batch 2: 50 players inserted (Total: 100)
   ✅ Batch 3: 50 players inserted (Total: 150)
   ✅ Batch 4: 50 players inserted (Total: 200)
   ✅ Batch 5: 50 players inserted (Total: 250)
   ✅ Batch 6: 50 players inserted (Total: 300)
   ✅ Batch 7: 50 players inserted (Total: 350)
   ✅ Batch 8: 54 players inserted (Total: 404)

✅ Verifying import...
   Total players: 404
   Table has data: ✅

   Sample players (first 5):
     - Kylian Mbappé: $28.5 (ELITE)
     - Erling Haaland: $27.2 (ELITE)
     - Vinícius Júnior: $26.8 (ELITE)
     - Kevin De Bruyne: $26.4 (ELITE)
     - Rodrygo Goes: $19.2 (MUY_BUENO)

📊 Summary Statistics:
   Total players: 404
   Countries: 20
   Positions: {'GK': 80, 'DEF': 120, 'MID': 120, 'FWD': 84}
   Categories:
     - ELITE: 15
     - MUY_BUENO: 45
     - BUENO: 80
     - REGULAR: 130
     - EMERGENTE: 134
   Value Range: $1.23 - $28.50
   Average Value: $12.45
   Budget Check ($100): 15 ELITE players, 4 cheapest = $98.50 ✅

======================================
✅ IMPORT COMPLETED SUCCESSFULLY!
======================================

📊 Next steps:
  1. Check Supabase Dashboard → footballers_profiles table
  2. Verify 404 players are loaded
  3. Check that calculated_value and value_category are populated
```

---

## ✅ VERIFICACIÓN: Confirmar importación en Supabase

Después de ejecutar el script:

### 1. Abre Supabase Dashboard

https://app.supabase.com → Proyecto → Database → Tables

### 2. Verifica tabla `footballers_profiles`

- [ ] Muestra 404 filas
- [ ] Columnas: name, country_code, position, calculated_value, value_category
- [ ] calculated_value tiene valores ($1-30)
- [ ] value_category tiene categorías (ELITE, MUY_BUENO, etc)

### 3. Ejecuta query de verificación (opcional)

En SQL Editor:

```sql
SELECT 
  COUNT(*) as total,
  COUNT(DISTINCT country_code) as countries,
  ROUND(AVG(calculated_value), 2) as avg_value
FROM footballers_profiles;

-- Resultado esperado:
-- total: 404
-- countries: 20
-- avg_value: 12.45
```

---

## 🐛 TROUBLESHOOTING

### Error: "❌ ERROR: .env file not found"

**Solución:**
```bash
cp .env.example .env
# Edita .env con tus credenciales
./setup_and_import.sh
```

### Error: "Invalid SUPABASE_URL or SUPABASE_KEY"

**Solución:**
1. Verifica que copiaste correctamente en Supabase Dashboard
2. Asegúrate que no hay espacios extras
3. SUPABASE_URL debe empezar con `https://`
4. SUPABASE_KEY debe empezar con `eyJ`

### Error: "table footballers_profiles does not exist"

**Solución:**
1. Verifica que la tabla existe en Supabase Dashboard
2. Si no existe, créala con:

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

### Error: "Network connectivity issues"

**Solución:**
- Verifica tu conexión a internet
- Intenta de nuevo después de 1 minuto
- Comprueba que el SUPABASE_URL es accesible

---

## 📝 Opción B: Importar manualmente (si el script falla)

Si el script tiene problemas, puedes importar manualmente:

### B1. Supabase Dashboard

1. Database → Tables → footballers_profiles
2. Click "Import Data" button
3. Selecciona `FIFA2026_PLAYERS_FINAL.csv`
4. Mapea columnas automáticamente
5. Click Import

### B2. Luego ejecuta SQL para calcular valores

En SQL Editor, copia `SQL_IMPORT_PLAYERS_SIMPLE.sql` y ejecuta.

---

## ✅ CHECKLIST FINAL

- [ ] Credenciales de Supabase obtenidas
- [ ] Archivo .env creado y configurado
- [ ] Script setup_and_import.sh ejecutado exitosamente
- [ ] 404 jugadores importados a Supabase
- [ ] Valores calculados (calculated_value poblado)
- [ ] Categorías asignadas (value_category poblado)
- [ ] Resumen estadístico mostrando distribución de valores
- [ ] Presupuesto $100 verificado (4 ELITE players ≤ $100)

---

## 🎉 ¡LISTO!

Una vez completado el import, tendrás:

✅ 404 jugadores reales del Mundial 2026
✅ 20 países representados
✅ Valores calculados automáticamente
✅ Presupuesto $100 soporta 4 jugadores ELITE
✅ Base de datos lista para frontend

**Próximo paso:** PASO 2 - Crear scraper Transfermarkt para updates automáticos

---

**¿Necesitas ayuda?** Revisa la sección TROUBLESHOOTING arriba.
