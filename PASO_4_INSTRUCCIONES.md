# PASO 4: Crear Ruta /leagues/$leagueId (Detalle con Ranking)

## ✅ Qué Está Listo

### 1. SQL en Supabase (NEW)
- **Archivo:** `SQL_LEAGUE_RANKING_IMPROVED.sql`
- **Cambios:**
  - ✅ New view: `league_ranking_v2` (incluye `current_round_points` + `avatar_url`)
  - ✅ New RPC: `get_league_ranking_v2()` (v2 con puntos jornada actual)
  - ✅ RLS automático: Solo miembros de ligas privadas pueden ver ranking
  - ✅ Ligas públicas: Cualquiera las ve

### 2. Componente React (UPDATED)
- **Archivo:** `COMPONENT_LEAGUE_RANKING_UPDATED.tsx`
- **Cambios:**
  - ✅ Usa nuevo RPC `get_league_ranking_v2()`
  - ✅ Muestra avatar en podio + tabla
  - ✅ Columna "Esta Jornada" → `current_round_points`
  - ✅ Columna "Totales" → `total_points`
  - ✅ Indicador "Liga privada" en header
  - ✅ H2H historial completo (sin cambios)

---

## 🚀 PASO 4A: Aplicar SQL en Supabase

### Ir a Supabase Console → SQL Editor → New Query

```sql
-- Copy & Paste todo el contenido de: SQL_LEAGUE_RANKING_IMPROVED.sql
```

**Qué va a pasar:**
- ✅ Se crea view `league_ranking_v2`
- ✅ Se crea RPC `get_league_ranking_v2()`
- ✅ Se aplica RLS automático

---

## 🚀 PASO 4B: Crear Ruta en la App Real (Lovable)

### En Lovable, agregar nueva ruta:

```
/leagues/$leagueId
```

**Estructura:**
```
Router Configuration:
  /leagues (ya existe - listado)
  /leagues/$leagueId (NUEVA - detalle + ranking)
```

### Componente a usar:
- **Renombrar** `COMPONENT_LEAGUE_RANKING_UPDATED.tsx` → `LeagueRankingDetail.tsx`
- **Copiar contenido** a la app
- **Ruta:** `/app/routes/leagues.$leagueId.tsx` (TanStack Router)

---

## 🚀 PASO 4C: Verificar Acceso

Cuando el usuario visite `/leagues/[leagueId]`:

### Liga Privada:
- ✅ Miembro: Ve ranking + podio + H2H
- ❌ No miembro: Error 403 o redirige a /leagues

### Liga Pública:
- ✅ Cualquiera: Ve ranking + podio + H2H

---

## 📊 Data Flow

```
Usuario abre /leagues/$leagueId
  ↓
Supabase RLS check (get_league_ranking_v2)
  ↓
Si privada + no miembro → Error
Si privada + miembro → OK
Si pública → OK
  ↓
Componente renderiza:
  1. Stats cards (miembros, promedio, máx, diferencia)
  2. Podio (🥇🥈🥉 con avatar + puntos jornada actual)
  3. Ranking table (pos, avatar, nombre, totales, esta jornada, jugadores)
  4. H2H (si hace click en otro equipo)
```

---

## 🔍 Testing Checklist

### [ ] Crear liga privada
- [ ] Ver ranking en /leagues/$leagueId
- [ ] Ver código + podio + tabla
- [ ] Columna "Esta Jornada" muestra puntos correctos
- [ ] Avatar visible en podio + tabla

### [ ] Invitar amigo (mismo code)
- [ ] Amigo ve ranking
- [ ] Amigo aparece en tabla

### [ ] Usuario no miembro
- [ ] Intenta acceder /leagues/$leagueId
- [ ] ❌ Error 403 o redirige

### [ ] H2H (click en otro equipo)
- [ ] Tabla jornada a jornada
- [ ] Ganador por jornada correcto

---

## 📁 Files

| Archivo | Estado | Uso |
|---------|--------|-----|
| `SQL_LEAGUE_RANKING_IMPROVED.sql` | ✅ Ready | Supabase |
| `COMPONENT_LEAGUE_RANKING_UPDATED.tsx` | ✅ Ready | App React |
| `PASO_4_INSTRUCCIONES.md` | ✅ You're here | Reference |

---

## 🔜 Próximos Pasos

1. **PASO 4A:** Aplicar SQL en Supabase ← AQUÍ
2. **PASO 4B:** Crear ruta en Lovable
3. **PASO 4C:** Prueba e2e
4. **PASO 5:** Agregar navegación /leagues → /leagues/$leagueId
5. **PASO 6:** Prueba final completa

---

**¿Listo para PASO 4A?**
