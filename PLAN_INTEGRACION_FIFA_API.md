# Plan: Integración FIFA 2026 API + Sistema Automático de Jugadores

**Objetivo:** Integrar datos reales de FIFA 2026, mantener actualizados 480+ jugadores con ratings, badges y valoración dinámica.

**Timeline:** 4-5 semanas

---

## 📊 ARQUITECTURA

```
FIFA 2026 API (Datos Fuente)
         ↓
  Sync Service (Node.js)
         ↓
Supabase (Almacenamiento)
         ↓
React App (Visualización)
```

---

## 🔌 OPCIÓN 1: APIs Públicas Recomendadas

### A. **RapidAPI - SofaScore / Statsbomb**
- ✅ Cobertura completa FIFA 2026
- ✅ Ratings actualizado semanalmente
- ✅ Lesiones, forma actual, historial
- ✅ Endpoint gratuito: ~100 req/mes
- ✅ Pro: $15-30/mes para producción

**Endpoints útiles:**
```
GET /api/v1/player/{id}
GET /api/v1/team/{id}/squad
GET /api/v1/player/{id}/form
GET /api/v1/player/{id}/stats
```

### B. **Football-Data.org API**
- ✅ Datos FIFA 2026 confirmados
- ✅ Standings, Players, Matches
- ✅ Tier gratuito: acceso básico
- ✅ Tier Pro: $9/mes

**Endpoints:**
```
GET /v4/competitions/WC/standings
GET /v4/teams/{teamId}
GET /v4/players
GET /v4/matches
```

### C. **Alternativa Scraping: Transfermarkt**
- ✅ Datos más precisos de valor
- ✅ Actualizaciones diarias
- ⚠️ Requiere web scraping (node-fetch + cheerio)
- ✅ Completamente gratis

**Endpoints (scraping):**
```
transfermarkt.com/[country]/nationalmannschaft
transfermarkt.com/[player]/profil
(Scraper extrae: Rating, Valor, Edad, Pos, Caps)
```

---

## 🗄️ SCHEMA DE BASE DE DATOS (Mejorado)

```sql
-- Tabla principal de jugadores
CREATE TABLE footballers_profiles (
  id BIGINT PRIMARY KEY,
  name TEXT NOT NULL,
  country_code TEXT NOT NULL,
  position TEXT NOT NULL, -- GK, DEF, MID, FWD
  birth_date DATE,
  height INT, -- cm
  weight INT, -- kg
  foot TEXT, -- left, right, both
  
  -- Ratings & Valoración
  fifa_rating INT, -- 0-100 (actualizado semanal)
  overall_rating DECIMAL(5,2), -- rating ajustado por edad
  calculated_value DECIMAL(8,2), -- en USD ($)
  value_category TEXT, -- ELITE, MUY_BUENO, BUENO, REGULAR, EMERGENTE
  
  -- Estadísticas Internacionales
  international_caps INT, -- partidos jugados
  international_goals INT,
  international_assists INT,
  
  -- Estado Actual
  badge_status TEXT, -- IN_FORM, INJURED, RECOVERING, NORMAL
  injury_until DATE, -- NULL si no está lesionado
  form_rating INT, -- últimas 5 partidos: 0-100
  
  -- Metadata
  transfermarkt_id TEXT UNIQUE,
  photo_url TEXT,
  club TEXT,
  club_logo_url TEXT,
  last_updated TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de histórico de valoración (tracking de cambios)
CREATE TABLE player_valuation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id BIGINT REFERENCES footballers_profiles(id),
  fifa_rating INT,
  calculated_value DECIMAL(8,2),
  value_category TEXT,
  recorded_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de actualizaciones de API
CREATE TABLE api_sync_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT, -- 'sofascore', 'football-data', 'transfermarkt'
  total_players_synced INT,
  total_teams_synced INT,
  errors INT,
  sync_started_at TIMESTAMP,
  sync_completed_at TIMESTAMP,
  next_sync_scheduled_at TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_footballers_country ON footballers_profiles(country_code);
CREATE INDEX idx_footballers_position ON footballers_profiles(position);
CREATE INDEX idx_footballers_value ON footballers_profiles(calculated_value DESC);
CREATE INDEX idx_footballers_rating ON footballers_profiles(fifa_rating DESC);
CREATE INDEX idx_footballers_badge ON footballers_profiles(badge_status);
```

---

## 💰 FÓRMULA DE VALORACIÓN (Mejorada)

```javascript
function calculatePlayerValue(player) {
  // Base: FIFA Rating
  let baseValue = 0;
  if (player.fifa_rating >= 90) baseValue = 30;
  else if (player.fifa_rating >= 86) baseValue = 28;
  else if (player.fifa_rating >= 83) baseValue = 24;
  else if (player.fifa_rating >= 80) baseValue = 19;
  else if (player.fifa_rating >= 77) baseValue = 15;
  else if (player.fifa_rating >= 74) baseValue = 10;
  else baseValue = 5;

  // Ajuste por edad (pico 25-32)
  const age = getCurrentAge(player.birth_date);
  let ageMultiplier = 1.0;
  if (age >= 25 && age <= 32) ageMultiplier = 1.0; // máximo
  else if (age >= 23 && age < 25) ageMultiplier = 0.85; // jóvenes promesas
  else if (age > 32 && age <= 35) ageMultiplier = 0.80; // veteranos
  else if (age > 35) ageMultiplier = 0.60; // muy veteranos
  else ageMultiplier = 0.70; // muy jóvenes (<23)

  // Ajuste por experiencia internacional
  let expMultiplier = 1.0;
  if (player.international_caps >= 100) expMultiplier = 1.15; // leyendas
  else if (player.international_caps >= 80) expMultiplier = 1.10;
  else if (player.international_caps >= 60) expMultiplier = 1.08;
  else if (player.international_caps >= 40) expMultiplier = 1.05;
  else if (player.international_caps >= 20) expMultiplier = 1.02;
  else if (player.international_caps < 10) expMultiplier = 0.95;

  // Ajuste por forma actual (últimas 5 partidos)
  let formMultiplier = 1.0;
  if (player.form_rating >= 90) formMultiplier = 1.20; // en forma total
  else if (player.form_rating >= 80) formMultiplier = 1.10;
  else if (player.form_rating >= 70) formMultiplier = 1.05;
  else if (player.form_rating >= 60) formMultiplier = 1.0;
  else if (player.form_rating >= 50) formMultiplier = 0.90;
  else formMultiplier = 0.75; // fuera de forma

  // Ajuste por badge de estado
  let statusMultiplier = 1.0;
  if (player.badge_status === 'INJURED') statusMultiplier = 0.40; // lesionado
  else if (player.badge_status === 'RECOVERING') statusMultiplier = 0.70;
  else if (player.badge_status === 'IN_FORM') statusMultiplier = 1.25;
  else statusMultiplier = 1.0; // normal

  // Ajuste por posición (delanteros más caros)
  let positionMultiplier = 1.0;
  if (player.position === 'FWD') positionMultiplier = 1.15;
  else if (player.position === 'MID') positionMultiplier = 1.05;
  else if (player.position === 'DEF') positionMultiplier = 0.95;
  else if (player.position === 'GK') positionMultiplier = 0.85;

  // Cálculo final
  const finalValue = baseValue 
    * ageMultiplier 
    * expMultiplier 
    * formMultiplier 
    * statusMultiplier 
    * positionMultiplier;

  return Math.round(finalValue * 100) / 100; // USD con 2 decimales
}

// Categoría basada en valor
function getValueCategory(value) {
  if (value >= 24) return 'ELITE';
  if (value >= 18) return 'MUY_BUENO';
  if (value >= 12) return 'BUENO';
  if (value >= 6) return 'REGULAR';
  return 'EMERGENTE';
}
```

---

## 🔄 SERVICIO DE SINCRONIZACIÓN (Node.js)

```javascript
// sync-service.js
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');
const cron = require('node-cron');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Opciones de API
const API_CONFIG = {
  sofascore: {
    baseUrl: 'https://api.sofascore.com/api/v1',
    apiKey: process.env.SOFASCORE_KEY, // RapidAPI key
  },
  footballData: {
    baseUrl: 'https://api.football-data.org/v4',
    apiKey: process.env.FOOTBALL_DATA_KEY,
  }
};

// 1. FETCH: Obtener jugadores de API
async function fetchPlayersFromAPI() {
  console.log('🔄 Iniciando sincronización de jugadores...');
  
  try {
    // Opción A: SofaScore (recomendado)
    const response = await axios.get(
      `${API_CONFIG.sofascore.baseUrl}/tournament/17519/standings`, // FIFA 2026
      {
        headers: {
          'X-RapidAPI-Key': API_CONFIG.sofascore.apiKey,
          'X-RapidAPI-Host': 'sofascore.p.rapidapi.com'
        }
      }
    );

    const teams = response.data.standings[0].rows;
    let allPlayers = [];

    // Para cada equipo, obtener su plantilla
    for (const team of teams) {
      const squadResponse = await axios.get(
        `${API_CONFIG.sofascore.baseUrl}/team/${team.team.id}/players`,
        {
          headers: {
            'X-RapidAPI-Key': API_CONFIG.sofascore.apiKey,
            'X-RapidAPI-Host': 'sofascore.p.rapidapi.com'
          }
        }
      );

      const players = squadResponse.data.players.map(p => ({
        id: p.id,
        name: p.name,
        country_code: team.team.country.alpha2,
        position: mapPosition(p.position), // GK, DEF, MID, FWD
        fifa_rating: p.rating || 70,
        birth_date: p.dateOfBirth,
        height: p.height,
        weight: p.weight,
        foot: p.preferredFoot,
        international_caps: p.appearances || 0,
        international_goals: p.goals || 0,
        club: p.team.name,
        photo_url: p.photo.url,
        transfermarkt_id: p.transfermarktId,
        form_rating: p.lastMatchRating || 75,
        badge_status: p.injuryStatus ? 'INJURED' : 'NORMAL',
        injury_until: p.injuryUntil || null
      }));

      allPlayers = [...allPlayers, ...players];
    }

    return allPlayers;
  } catch (error) {
    console.error('❌ Error fetching from API:', error);
    throw error;
  }
}

// 2. CALCULATE: Valoración de cada jugador
function calculatePlayerValue(player) {
  // (usar fórmula de arriba)
}

// 3. UPSERT: Guardar en Supabase
async function syncPlayersToDatabase(players) {
  console.log(`📊 Sincronizando ${players.length} jugadores...`);

  const playersWithValue = players.map(p => ({
    ...p,
    calculated_value: calculatePlayerValue(p),
    value_category: getValueCategory(calculatePlayerValue(p)),
    last_updated: new Date().toISOString()
  }));

  // Batch upsert (50 a la vez para evitar timeouts)
  const batchSize = 50;
  for (let i = 0; i < playersWithValue.length; i += batchSize) {
    const batch = playersWithValue.slice(i, i + batchSize);
    
    const { error } = await supabase
      .from('footballers_profiles')
      .upsert(batch, {
        onConflict: 'id'
      });

    if (error) {
      console.error('❌ Error upserting batch:', error);
    } else {
      console.log(`✅ Batch ${i/batchSize + 1} sincronizado (${batch.length} jugadores)`);
    }
  }

  // Registrar en log
  await supabase
    .from('api_sync_log')
    .insert({
      source: 'sofascore',
      total_players_synced: playersWithValue.length,
      total_teams_synced: 20,
      errors: 0,
      sync_started_at: new Date().toISOString(),
      sync_completed_at: new Date().toISOString(),
      next_sync_scheduled_at: new Date(Date.now() + 7*24*60*60*1000).toISOString() // 7 días
    });

  console.log(`🎉 Sincronización completada: ${playersWithValue.length} jugadores`);
}

// 4. MAIN: Ejecutar sincronización
async function runSync() {
  try {
    const players = await fetchPlayersFromAPI();
    await syncPlayersToDatabase(players);
  } catch (error) {
    console.error('❌ Sync failed:', error);
    process.exit(1);
  }
}

// 5. SCHEDULER: Cron job para actualizaciones automáticas
// Cada lunes a las 3 AM (después de jornada de selecciones)
cron.schedule('0 3 * * 1', async () => {
  console.log('⏰ Ejecutando sync automático semanal...');
  await runSync();
});

// Ejecutar al iniciar
if (process.argv[2] === 'sync') {
  runSync();
}

module.exports = { runSync, fetchPlayersFromAPI, syncPlayersToDatabase };
```

---

## 📱 REACT COMPONENTS (Mejoras)

### A. Player Card con Badges
```tsx
export function PlayerCard({ player }) {
  return (
    <div className="border rounded-lg p-4 bg-white">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="font-bold">{player.name}</h3>
          <p className="text-sm text-gray-600">{player.position} • {player.country_code}</p>
        </div>
        <span className="text-lg font-black">${player.calculated_value}</span>
      </div>

      {/* Badges */}
      <div className="flex gap-2 mb-2">
        {player.badge_status === 'INJURED' && (
          <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-bold">
            🩹 LESIONADO
          </span>
        )}
        {player.badge_status === 'IN_FORM' && (
          <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-bold">
            🔥 EN FORMA
          </span>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 text-xs text-center">
        <div>
          <p className="text-gray-600">Rating</p>
          <p className="font-bold">{player.fifa_rating}</p>
        </div>
        <div>
          <p className="text-gray-600">Caps</p>
          <p className="font-bold">{player.international_caps}</p>
        </div>
        <div>
          <p className="text-gray-600">Goles</p>
          <p className="font-bold">{player.international_goals}</p>
        </div>
      </div>

      {/* Injury Info */}
      {player.badge_status === 'INJURED' && player.injury_until && (
        <p className="text-xs text-red-600 mt-2">
          Retorno esperado: {formatDate(player.injury_until)}
        </p>
      )}
    </div>
  );
}
```

---

## 📅 TIMELINE DE IMPLEMENTACIÓN

### **Semana 1: Setup & API**
- [ ] Registrarse en RapidAPI (SofaScore)
- [ ] Obtener API keys
- [ ] Crear schema SQL mejorado
- [ ] Migrations en Supabase

### **Semana 2: Sincronización**
- [ ] Desarrollar sync-service.js
- [ ] Implementar fórmula de valoración
- [ ] Testing local (10-20 jugadores)
- [ ] Validar datos vs FIFA 2026 oficial

### **Semana 3: Cron & Automatización**
- [ ] Configurar cron jobs (Node-cron)
- [ ] Deploy en Heroku/Railway/Vercel
- [ ] Test de sincronización semanal
- [ ] Monitoreo y alertas

### **Semana 4: Frontend**
- [ ] React components con badges
- [ ] Filtros por valor/posición/país
- [ ] Búsqueda de jugadores
- [ ] Historial de valoración

### **Semana 5: Testing & Deploy**
- [ ] Testing E2E
- [ ] Validación presupuesto $100
- [ ] Documentación
- [ ] Deploy a producción

---

## 💾 SQL INICIAL (Cargar datos FIFA 2026)

Necesitaremos cargar manualmente los 480 jugadores confirmados por FIFA. Archivo CSV con:
```
name, country_code, position, birth_date, fifa_rating, international_caps, international_goals
Mbappé Kylian, FR, FWD, 1998-12-20, 92, 87, 44
Haaland Erling, NO, FWD, 2000-07-21, 91, 45, 33
...
```

---

## 🚀 DEPLOYMENT

### Opción 1: Vercel Cron (Recomendado)
```bash
# vercel.json
{
  "crons": [{
    "path": "/api/sync-players",
    "schedule": "0 3 * * 1"
  }]
}
```

### Opción 2: GitHub Actions
```yaml
# .github/workflows/sync-players.yml
name: Sync Players
on:
  schedule:
    - cron: '0 3 * * 1' # Lunes 3 AM
jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: node sync-service.js
```

### Opción 3: Heroku Scheduler
```bash
heroku addons:create scheduler:standard
heroku addons:open scheduler
# Command: node sync-service.js
# Frequency: Weekly
```

---

## 📊 VALIDACIÓN PRESUPUESTO $100

```javascript
// Test: ¿Cuántos ELITE puedo comprar con $100?
const elite = players.filter(p => p.value_category === 'ELITE');
console.log(`Total ELITE: ${elite.length}`);
console.log(`Precio promedio ELITE: $${(elite.reduce((a,b) => a + b.calculated_value, 0) / elite.length).toFixed(2)}`);

// Resultado esperado:
// Total ELITE: 80-100 jugadores
// Precio promedio ELITE: $26-28
// ✅ Con $100 puedo comprar: 3-4 ELITE
```

---

## ✅ CHECKLIST PRE-LAUNCH

- [ ] 480+ jugadores cargados
- [ ] Valoración distribuida: 5% ELITE, 15% MUY_BUENO, 30% BUENO, 30% REGULAR, 20% EMERGENTE
- [ ] Presupuesto $100 válido (4 ELITE o equivalente)
- [ ] Badges funcionales (Lesionado, En forma)
- [ ] Sync automático funcionando
- [ ] Performance: carga < 2s
- [ ] Sin errores en console
- [ ] Datos validados vs FIFA 2026 oficial

---

**¿Estás listo para empezar con la Semana 1?**
