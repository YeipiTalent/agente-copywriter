# PASO 5: Crear Ruta /mi-equipo (Team Detail Dashboard)

## ✅ Qué Está Listo

### 1. SQL en Supabase (NEW)
- **Archivo:** `SQL_WORLDCUP_2026_SCHEMA.sql`
- **Cambios:**
  - ✅ World Cup 2026 data schema con 48 teams, 12 groups
  - ✅ Tables: `world_cup_groups`, `world_cup_teams`, `world_cup_stadiums`, `match_phases`, `world_cup_matches`, `world_cup_match_results`, `match_round_points`
  - ✅ Helper RPC: `get_matches_by_date_range()` para consultar partidos por rango de fechas
  - ✅ Índices para performance

- **Archivo:** `SQL_TEAM_DETAIL_RPC.sql`
- **Cambios:**
  - ✅ RPC: `get_team_detail()` → Datos del equipo (nombre, avatar, puntos, jornadas, jugadores)
  - ✅ RPC: `get_team_selected_players()` → 11 jugadores en formación (GK, DEF, MID, FWD)
  - ✅ RPC: `get_team_matches_range()` → Partidos ayer/hoy/mañana con scores
  - ✅ RPC: `get_team_jornada_points()` → Progresión de puntos por jornada
  - ✅ Helper RPCs para ligues y comparaciones

### 2. Componente React (NEW)
- **Archivo:** `COMPONENT_TEAM_DETAIL.tsx`
- **Cambios:**
  - ✅ Header con avatar, nombre equipo, puntos totales (arriba derecha)
  - ✅ 3D Field visualization (4-3-3 formación) con 11 jugadores
  - ✅ Scroll horizontal de jornadas (puntos por jornada + acumulado)
  - ✅ Calendar module:
    - Partidos de ayer con resultado final
    - Partidos de hoy próximos a disputarse
    - Partidos de mañana
  - ✅ Colores por estado: rojo ayer, ámbar hoy, azul mañana

---

## 🚀 PASO 5A: Aplicar SQL en Supabase

### Paso 1: Ir a Supabase Console → SQL Editor → New Query

```sql
-- Copiar & Paste todo el contenido de: SQL_WORLDCUP_2026_SCHEMA.sql
```

**Qué va a pasar:**
- ✅ Se crean tables: `world_cup_groups`, `world_cup_teams`, `world_cup_stadiums`, etc.
- ✅ Se insertan 12 grupos (A-L) con 48 equipos
- ✅ Se insertan 12 estadios
- ✅ Se insertan 5 fases (Group Stage, Round of 16, QF, SF, Final)
- ✅ Se crea helper RPC `get_matches_by_date_range()`

### Paso 2: Ir a Supabase Console → SQL Editor → New Query

```sql
-- Copiar & Paste todo el contenido de: SQL_TEAM_DETAIL_RPC.sql
```

**Qué va a pasar:**
- ✅ Se crean 4 RPCs principales para Team Detail:
  - `get_team_detail()` → Datos equipo
  - `get_team_selected_players()` → 11 jugadores formación
  - `get_team_matches_range()` → Partidos rango fechas
  - `get_team_jornada_points()` → Progresión puntos
- ✅ Se crean helper RPCs
- ✅ Se crean índices

---

## 🚀 PASO 5B: Crear Ruta en la App Real (Lovable)

### En Lovable, agregar nueva ruta:

```
/mi-equipo/$teamId
```

**Estructura:**
```
Router Configuration:
  /leagues (ya existe - listado)
  /leagues/$leagueId (ya existe - detalle + ranking)
  /mi-equipo/$teamId (NUEVA - detalle equipo + campo + calendar)
```

### Componente a usar:
- **Renombrar** `COMPONENT_TEAM_DETAIL.tsx` → `TeamDetail.tsx`
- **Copiar contenido** a la app
- **Ruta:** `/app/routes/team.$teamId.tsx` (TanStack Router)

---

## 🚀 PASO 5C: Integración con Mi Equipo

### En la página actual de "Mi Equipo":

**Cambio:**
- Agregar botón "Ver Detalle" que navega a `/mi-equipo/{tu_team_id}`
- O hacer click en el avatar/nombre para ir al detalle

**Estructura:**
```
Mi Equipo (Pantalla actual)
  └─ Ver Detalle (click)
     └─ /mi-equipo/$teamId (NEW - Team Detail Dashboard)
        ├─ Header con avatar + nombre + puntos totales
        ├─ 3D Field con 11 jugadores
        ├─ Jornada points scroll
        └─ Calendar (ayer/hoy/mañana)
```

---

## 📊 Data Flow

```
Usuario abre /mi-equipo/$teamId
  ↓
Supabase queries (3 en paralelo):
  1. get_team_detail($teamId) → avatar, nombre, totales
  2. get_team_selected_players($teamId) → 11 players
  3. get_team_matches_range($teamId, yesterday, tomorrow) → matches
  4. get_team_jornada_points($teamId) → points progression
  ↓
Componente renderiza:
  1. Header con avatar + nombre + total_points (arriba derecha)
  2. 3D Field (4-3-3) con 11 jugadores en posiciones
  3. Jornada scroll con puntos por jornada (left/right chevrons)
  4. Calendar module:
     - Ayer: resultados finales (rojo)
     - Hoy: próximos partidos (ámbar)
     - Mañana: encuentros (azul)
```

---

## 🔍 Testing Checklist

### [ ] Setup básico
- [ ] Aplicar SQL_WORLDCUP_2026_SCHEMA.sql en Supabase
- [ ] Aplicar SQL_TEAM_DETAIL_RPC.sql en Supabase
- [ ] Crear ruta /mi-equipo/$teamId en Lovable
- [ ] Agregar componente TeamDetail.tsx

### [ ] Header
- [ ] Avatar visible y correcta
- [ ] Nombre equipo visible
- [ ] Puntos totales en esquina superior derecha

### [ ] 3D Field
- [ ] Campo verde con líneas blancas visible
- [ ] 11 jugadores en posiciones de formación 4-3-3
- [ ] Números y nombres de jugadores visibles
- [ ] Colores uniforme correcto (azul por defecto)

### [ ] Jornada Points
- [ ] Scroll horizontal funciona (left/right chevrons)
- [ ] Muestra J1, J2, J3... etc
- [ ] Muestra puntos de esa jornada (+X)
- [ ] Muestra acumulado correctamente

### [ ] Calendar
- [ ] Ayer: muestra resultados en rojo
  - [ ] Score visible (1-0, 2-1, etc)
  - [ ] Sellos FINALIZADO
  - [ ] Ganaste/Perdiste/Empate indicado
- [ ] Hoy: muestra próximos en ámbar
  - [ ] Hora del partido
  - [ ] Sello HOY
  - [ ] vs estado (no score)
- [ ] Mañana: muestra encuentros en azul
  - [ ] Hora del partido
  - [ ] Sello MAÑANA

### [ ] Responsivo
- [ ] Mobile: stacked layout correcto
- [ ] Tablet: 2-columnas si aplica
- [ ] Desktop: todos los elementos visibles

---

## 📁 Files

| Archivo | Estado | Uso |
|---------|--------|-----|
| `SQL_WORLDCUP_2026_SCHEMA.sql` | ✅ Ready | Supabase - World Cup data |
| `SQL_TEAM_DETAIL_RPC.sql` | ✅ Ready | Supabase - Team Detail RPCs |
| `COMPONENT_TEAM_DETAIL.tsx` | ✅ Ready | App React - Team Dashboard |
| `PASO_5_INSTRUCCIONES.md` | ✅ You're here | Reference |

---

## 🔜 Próximos Pasos

1. **PASO 5A:** Aplicar SQL_WORLDCUP_2026_SCHEMA.sql en Supabase ← AQUÍ
2. **PASO 5A-2:** Aplicar SQL_TEAM_DETAIL_RPC.sql en Supabase
3. **PASO 5B:** Crear ruta /mi-equipo/$teamId en Lovable
4. **PASO 5C:** Integración desde página actual "Mi Equipo"
5. **PASO 5D:** Prueba e2e
6. **PASO 6:** Prueba final completa (todas las features)

---

## 🎯 Datos World Cup 2026

**Fases:**
- Group Stage: 11 Jun - 27 Jun 2026
- Round of 16: 28 Jun - 3 Jul 2026
- Quarterfinals: 4 Jul - 7 Jul 2026
- Semifinals: 14 Jul - 15 Jul 2026
- Final: 19 Jul 2026

**Equipos:** 48 (12 grupos × 4 equipos)

**Partidos:** 104 total
- Group Stage: 64 partidos
- Knockout: 40 partidos

**Estadios:** 12 en USA, Mexico, Canada

---

**¿Listo para PASO 5A?**
