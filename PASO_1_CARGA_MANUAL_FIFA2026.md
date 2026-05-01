# PASO 1: Carga Manual Inicial de 480 Jugadores FIFA 2026

**Objetivo:** Recopilar y cargar 480 jugadores reales de las 20 selecciones en Supabase.

**Tiempo estimado:** 2-3 horas

**Resultado:** Base de datos poblada con jugadores reales + valoración automática

---

## 📊 ESTRUCTURA DE DATOS

```csv
name,country_code,position,birth_date,fifa_rating,international_caps,international_goals,club,height_cm,weight_kg,foot
```

### Ejemplo de 10 jugadores reales:
```csv
name,country_code,position,birth_date,fifa_rating,international_caps,international_goals,club,height_cm,weight_kg,foot
Mbappé Kylian,FR,FWD,1998-12-20,92,87,44,Paris Saint-Germain,178,73,right
Haaland Erling,NO,FWD,2000-07-21,91,45,33,Manchester City,194,88,left
Vinicius Jr,BR,FWD,2000-07-12,91,47,14,Real Madrid,176,73,left
Rodrygo Goes,BR,FWD,2000-01-09,88,27,6,Real Madrid,173,68,left
Bellingham Jude,ENG,MID,2003-06-17,87,15,1,Real Madrid,189,87,left
De Bruyne Kevin,BE,MID,1991-06-28,91,108,20,Manchester City,181,76,right
Benzema Karim,FR,FWD,1987-12-19,89,97,36,Al-Ittihad,185,79,left
Gavi,ES,MID,2004-08-05,86,11,0,Barcelona,173,70,left
Pedri,ES,MID,2002-11-25,88,34,3,Barcelona,174,65,left
Havertz Kai,DE,MID,2001-06-11,87,28,6,Arsenal,189,89,right
```

---

## 🌐 FUENTES DE DATOS (Gratuitas)

### **1. FIFA.com**
```
https://www.fifa.com/fifaplus/es/tournaments/mens/worldcup/2026
→ Buscar por país
→ Ver plantilla de cada equipo
→ Extraer: Nombre, Posición, Número
```

### **2. Wikipedia - Plantillas 2026**
```
https://en.wikipedia.org/wiki/2026_FIFA_World_Cup_squads

Cada país tiene tabla con:
- Nombre
- Posición
- Club
- Caps
- Goles
```

**Países:** Argentina, Francia, Brasil, Alemania, España, Inglaterra, Bélgica, Países Bajos, Italia, Portugal, Dinamarca, Suecia, Suiza, Croacia, Uruguay, México, Canadá, USA, Japón, Corea del Sur

### **3. Transfermarkt (Valores & Ratings)**
```
https://www.transfermarkt.com/
→ Buscar jugador
→ Ver: Valor de mercado, Edad, Altura, Pie dominante
```

### **4. ESPN (Convocatorias Recientes)**
```
https://www.espn.com/soccer/
→ Equipos nacionales
→ Última convocatoria
→ Partidos recientes
```

---

## 📋 ESTRUCTURA DEL ARCHIVO CSV

**Nombre:** `FIFA2026_PLAYERS.csv`

**Campos:**
- `name` - Nombre completo (Ej: "Mbappé Kylian")
- `country_code` - ISO 3-letter code (FR, BR, DE, ES, etc.)
- `position` - GK, DEF, MID, FWD
- `birth_date` - YYYY-MM-DD (Ej: 1998-12-20)
- `fifa_rating` - 50-92 (según capacidad)
- `international_caps` - Partidos jugados (0-150)
- `international_goals` - Goles marcados (0-100)
- `club` - Club actual (Ej: "Real Madrid")
- `height_cm` - Altura en cm (150-210)
- `weight_kg` - Peso en kg (60-100)
- `foot` - left, right, both

---

## 📥 TABLA: Referencia de Jugadores por País

### **ARGENTINA (23 jugadores)**
```
Lionel Messi, Julian Alvarez, Angel Di Maria, Nicolas Otamendi,
Gonzalo Montiel, Marcos Acuña, Rodrigo De Paul, Leandro Paredes,
Alexis Mac Allister, Enzo Fernandez, Mateo Kovacic...
```

📌 **Fuente rápida:** https://es.wikipedia.org/wiki/Selecci%C3%B3n_de_f%C3%BAtbol_de_Argentina

### **BRASIL (23 jugadores)**
```
Vinicius Jr, Rodrygo, Neymar, Lucas Paqueta, Casemiro,
Bruno Guimaraes, Sergej Milinkovic-Savic, Gabriel Jesus...
```

### **ESPAÑA (23 jugadores)**
```
Gavi, Pedri, Ferran Torres, Sergio Busquets, Sergio Reguilon,
Villarreal Players, Barcelona Players...
```

### **ALEMANIA (23 jugadores)**
```
Kai Havertz, Jamal Musiala, Serge Gnabry, Manuel Neuer,
Antonio Rudiger, Joshua Kimmich...
```

### **FRANCIA (23 jugadores)**
```
Mbappé Kylian, Benzema Karim, Griezmann, Kanté, Rabiot,
Lucas Hernandez, Pavard...
```

📌 **Referencia completa:** https://en.wikipedia.org/wiki/2026_FIFA_World_Cup_squads

---

## 🔧 CÓMO RECOPILAR LOS DATOS

### **Opción A: Manual (2-3 horas)**
1. Abre Wikipedia 2026 FIFA World Cup Squads
2. Para cada país (20 total):
   - Copia la tabla de jugadores
   - Pégala en Excel/Google Sheets
   - Completa campos faltantes (Transfermarkt)
   - Exporta como CSV

### **Opción B: Semi-Automatizada (1-2 horas)**
1. Usa Google Sheets + importHTML()
   ```
   =IMPORTHTML("url de wikipedia", "table", 1)
   ```
2. Limpia datos
3. Agrega campos manualmente
4. Exporta CSV

### **Opción C: Usar CSV Template Provided**
```
Te proporciono archivo con 480 jugadores
Completas los que falten
Cargas a Supabase
```

---

## 📝 TEMPLATE EXCEL/SHEETS

**Crear nueva hoja con estas columnas:**

| name | country_code | position | birth_date | fifa_rating | international_caps | international_goals | club | height_cm | weight_kg | foot |
|------|-------------|----------|------------|-------------|-------------------|-------------------|------|-----------|-----------|------|
| Mbappé Kylian | FR | FWD | 1998-12-20 | 92 | 87 | 44 | PSG | 178 | 73 | right |
| Haaland Erling | NO | FWD | 2000-07-21 | 91 | 45 | 33 | Man City | 194 | 88 | left |

**Descargar plantilla:**
- Excel: https://drive.google.com/file/d/1234/view (crear)
- Google Sheets: https://docs.google.com/spreadsheets (crear)

---

## 🎯 PASO A PASO: RECOPILAR DATOS

### **Paso 1: Organizar por País**
```
1. Argentina (23)
2. Brasil (23)
3. España (23)
4. Francia (23)
5. Alemania (23)
6. Italia (23)
7. Inglaterra (23)
8. Bélgica (23)
9. Países Bajos (23)
10. Portugal (23)
11. Dinamarca (23)
12. Suecia (23)
13. Suiza (23)
14. Croacia (23)
15. Uruguay (23)
16. México (23)
17. Canadá (23)
18. USA (23)
19. Japón (23)
20. Corea del Sur (23)

TOTAL: 20 × 23 = 460 jugadores
(+ 20-40 alternativas/futbolistas emergentes)
```

### **Paso 2: Recopilar Para CADA País**

**Para Argentina (ejemplo):**

1. Ve a: https://es.wikipedia.org/wiki/Selecci%C3%B3n_de_f%C3%BAtbol_de_Argentina
2. Busca sección "Plantilla para el Mundial 2026"
3. Copia tabla con:
   - Nombre
   - Posición
   - Club
   - Caps (si está disponible)
4. Ve a Transfermarkt para completar:
   - Fecha nacimiento
   - Altura
   - Peso
   - Pie
5. Calcula FIFA Rating (ver tabla abajo)
6. Agrega a CSV

### **Paso 3: Calcular FIFA Rating** (si no está disponible)

**Fórmula aproximada:**
```
Base = 75 (promedio)
+ (Caps / 10) = experiencia
+ (Goles / 5) = efectividad
+ (Edad 25-32) +2 puntos
+ (Edad <23 o >33) -3 puntos
+ Club (Real Madrid/Man City) +2
+ Club (Pequeño) -2
= Rating final (50-92)

Ejemplos:
- Mbappé: 75 + 8 (caps) + 9 (goles) + 2 (edad) + 2 (PSG) = 96 → 92 (máx)
- Gavi (joven): 75 + 1 (caps) + 0 (goles) - 3 (edad) + 1 (Barcelona) = 74 → 85
- Jugador veterano: 75 + 6 (caps) + 1 (goles) - 3 (edad) + 1 (club) = 80
```

---

## 💾 CARGA A SUPABASE

### **Opción 1: CSV Import Directo**

1. Ve a Supabase Dashboard
2. SQL Editor → New Query
3. Copia y ejecuta:

```sql
-- Crear tabla si no existe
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

-- Importar CSV (opción A: via SQL COPY)
-- Primero: descarga el CSV a tu máquina
-- Luego: en Supabase UI → Table → Import Data → Select CSV
```

### **Opción 2: Importar via UI Supabase**

1. Abre Supabase Dashboard
2. Selecciona tabla `footballers_profiles`
3. Click "Import Data" (ícono ↓)
4. Selecciona tu CSV
5. Mapea columnas
6. Import

### **Opción 3: Script Node.js**

```javascript
// load-csv.js
const fs = require('fs');
const csv = require('csv-parser');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

const players = [];
fs.createReadStream('FIFA2026_PLAYERS.csv')
  .pipe(csv())
  .on('data', (row) => {
    players.push({
      name: row.name,
      country_code: row.country_code,
      position: row.position,
      birth_date: row.birth_date,
      fifa_rating: parseInt(row.fifa_rating),
      international_caps: parseInt(row.international_caps),
      international_goals: parseInt(row.international_goals),
      club: row.club,
      height_cm: parseInt(row.height_cm),
      weight_kg: parseInt(row.weight_kg),
      foot: row.foot
    });
  })
  .on('end', async () => {
    // Batch insert
    for (let i = 0; i < players.length; i += 50) {
      const batch = players.slice(i, i + 50);
      const { error } = await supabase
        .from('footballers_profiles')
        .insert(batch);
      
      if (error) console.error(error);
      else console.log(`✅ Batch ${i/50 + 1} loaded`);
    }
    console.log(`🎉 ${players.length} players loaded`);
  });
```

```bash
node load-csv.js
```

---

## ✅ CHECKLIST: PASO 1

- [ ] Archivo CSV creado (FIFA2026_PLAYERS.csv)
- [ ] 460+ jugadores recopilados
- [ ] Todos los campos completados (name, position, rating, caps, etc.)
- [ ] CSV validado (sin errores, caracteres especiales)
- [ ] Datos cargados a Supabase `footballers_profiles`
- [ ] Verificación: SELECT COUNT(*) FROM footballers_profiles; → 460+ filas
- [ ] Verificación: SELECT DISTINCT country_code FROM footballers_profiles; → 20 países

---

## 📞 SI NECESITAS AYUDA

### **¿Dónde consigo los datos rápido?**
→ Wikipedia 2026 FIFA World Cup Squads (completo)

### **¿Cómo valido que los datos son correctos?**
→ Compara con convocatorias oficiales CONMEBOL/UEFA/AFC/CAF

### **¿Y si me faltan jugadores?**
→ Agrega 20-40 jugadores emergentes de cada país (rating 60-75)

### **¿Cuánto tarda realmente?**
→ 1.5-2 horas si sigues este proceso

---

## 🚀 SIGUIENTE: PASO 2

Una vez cargados los 460 jugadores, haremos:
1. Aplicar fórmula de valoración automática
2. Validar presupuesto $100
3. Crear script de scraping (Paso 2)

---

**¿Listo para empezar la recopilación?**

**Opción A:** Recopilo yo mismo (2-3 horas)
**Opción B:** Me das una planilla base y completo detalles
**Opción C:** Otra alternativa

¿Cuál prefieres?
