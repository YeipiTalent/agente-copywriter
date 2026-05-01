# PASO 6: Crear Calendario de Partidos - Sección Pública

## ✅ Qué Está Listo

### 1. SQL en Supabase (NEW)
- **Archivo:** `SQL_CALENDAR_RPC.sql`
- **Cambios:**
  - ✅ RPC: `get_all_matches()` → Todos los partidos ordenados por fecha/hora
  - ✅ Índices de performance para queries de calendario

### 2. Componente React (NEW)
- **Archivo:** `COMPONENT_CALENDAR.tsx`
- **Características:**
  - ✅ Header con ícono Calendar + título
  - ✅ Partidos agrupados por fecha
  - ✅ Badge "JORNADA DEL DÍA" para partidos de hoy
  - ✅ Scores dinámicos: `1-2` para finalizados, `_-_` para próximos
  - ✅ Estados visuales: FINALIZADO (rojo), EN VIVO (ámbar)
  - ✅ Información: Hora, Estadio, Jornada
  - ✅ Timezone detection (zona horaria del navegador)
  - ✅ Responsive grid (1/2/3 columnas según pantalla)
  - ✅ Styling Yeipi (amarillo/blanco/negro, no tema oscuro)

---

## 🚀 PASO 6A: Aplicar SQL en Supabase

### Paso 1: Ir a Supabase Console → SQL Editor → New Query

```sql
-- Copiar & Paste todo el contenido de: SQL_CALENDAR_RPC.sql
```

**Qué va a pasar:**
- ✅ Se crea RPC `get_all_matches()` 
- ✅ Se crean índices para performance (fecha, estado)

---

## 🚀 PASO 6B: Crear Ruta en Lovable

### En Lovable, crear nueva ruta:

```
/calendario
```

---

## 🚀 PASO 6C: Agregar Componente a Lovable

### Prompt para Lovable:

**Copia este prompt completo en Lovable:**

```
Necesito agregar un nuevo componente de Calendario de Partidos para la página pública del Mundial 2026.

## Componente a crear:
Nombre: CalendarPage (ruta: /calendario)

## Requisitos:

### 1. Estructura
- Header con gradiente amarillo (yellow-400 a yellow-500), ícono Calendar, título "Calendario de Partidos"
- Subtitle: "Mundial 2026 - Fixture Completa"
- Matches agrupados por fecha (ordenadas ascendentes)
- Para cada día, mostrar:
  - Fecha formateada (ej: "Lunes, 15 de junio de 2026")
  - Badge "JORNADA DEL DÍA" si es hoy (fondo amarillo, texto negro, posición top-right)
  - Línea divisoria amarilla

### 2. Tarjetas de Partidos
Cada partido en una tarjeta con:
- Fondo blanco con bordes sutiles
- Grid responsive: 1 columna mobile, 2 tablets, 3 desktop
- Status badge (FINALIZADO en rojo, EN VIVO en ámbar, nada si futuro)

- Layout central:
  ```
  [Flag] Equipo 1          [Score]          Equipo 2 [Flag]
  ```

- Donde Score es:
  - Para finalizados: "1-2" (ej: score real)
  - Para próximos: "_-_"
  - Score en recuadro blanco con borde negro grueso

### 3. Información Adicional en cada tarjeta:
- Hora del partido (ej: 15:30)
- Estadio (ej: "MetLife Stadium")
- Número de partido (ej: "Partido #15")
- Separado por línea divisoria sutil

### 4. Styling
- Color scheme Yeipi: Amarillo (#FFD700), Negro (#000000), Blanco, Grises
- NO usar tema oscuro
- Bordes negro para mayor contraste
- Font weights: black para títulos, semibold para info
- Hover effect en tarjetas (subtle shadow)

### 5. Data Fetching
- Query: useQuery con key ['world-cup-matches']
- RPC: get_all_matches()
- Campos esperados:
  - id, match_date, match_time
  - team1_name, team1_flag, team2_name, team2_flag
  - status (finished|scheduled|live)
  - team1_score, team2_score
  - stadium_name, match_number

### 6. Lógica de Score
- Si status === 'finished' AND scores existen: mostrar "1-2"
- Si la fecha+hora del partido <= ahora() pero status !== 'finished': mostrar "EN VIVO"
- Sino: mostrar "_-_"

### 7. Timezone
- Detectar timezone del navegador
- Mostrar en footer: "Zona Horaria: America/New_York" (ej)
- Nota: Los horarios se muestran en tu zona horaria local

### 8. Loading State
- Mientras carga: spinner ⚙️ centrado

### 9. Responsiveness
- Mobile: 1 columna, layout compacto
- Tablet: 2 columnas
- Desktop: 3 columnas

---

## Colores Específicos:
- Header gradient: from-yellow-400 to-yellow-500
- Status FINALIZADO: bg-red-200, text-red-800
- Status EN VIVO: bg-amber-200, text-amber-800
- Match card base: bg-white, border-gray-200
- Fecha pasada: bg-red-50
- Fecha próxima: bg-blue-50
- Divisor líneas: black/10 opacity
```

---

## 🚀 PASO 6D: Agregar Navegación

### Opción 1: Navbar/Menu
En el menú principal, agregar link a `/calendario`:
- Ícono: Calendar
- Texto: "Calendario"

### Opción 2: Hero Section
En la página principal, agregar botón:
- "Ver Calendario de Partidos"
- Navega a `/calendario`

---

## 🔍 Testing Checklist

### [ ] SQL Deployment
- [ ] Ejecutar SQL_CALENDAR_RPC.sql en Supabase
- [ ] Verificar RPC `get_all_matches()` existe
- [ ] Probar RPC manualmente (debe retornar matches)

### [ ] Componente Visual
- [ ] Header amarillo visible
- [ ] Partidos agrupados por fecha
- [ ] "JORNADA DEL DÍA" aparece para hoy
- [ ] Scores mostrados correctamente (_-_ vs 1-2)
- [ ] Status badges mostrados (FINALIZADO/EN VIVO)
- [ ] Hora y estadio visibles
- [ ] Jornada number visible

### [ ] Responsiveness
- [ ] Mobile (375px): 1 columna, layout compacto
- [ ] Tablet (768px): 2 columnas
- [ ] Desktop (1280px): 3 columnas

### [ ] Funcionamiento
- [ ] No hay console errors
- [ ] Timezone detectable en footer
- [ ] Hover effects en tarjetas
- [ ] Carga rápida (< 2 seg)

### [ ] Styling
- [ ] Colores match Yeipi brand
- [ ] No hay tema oscuro
- [ ] Bordes negros visible
- [ ] Spacing consistente con resto de app

---

## 📊 Data Flow

```
Usuario accede /calendario
  ↓
useQuery(['world-cup-matches']) → get_all_matches()
  ↓
Matches retornadas y agrupadas por fecha
  ↓
Componente renderiza:
  ├─ Header amarillo
  ├─ Para cada fecha:
  │  ├─ Fecha formateada
  │  ├─ Badge "JORNADA DEL DÍA" (si es hoy)
  │  └─ Grid de tarjetas de partidos
  │     └─ Cada tarjeta con score, info, status
  └─ Footer con timezone info
```

---

## 📁 Files

| Archivo | Status | Uso |
|---------|--------|-----|
| `SQL_CALENDAR_RPC.sql` | ✅ Ready | Supabase - get_all_matches() RPC |
| `COMPONENT_CALENDAR.tsx` | ✅ Ready | Reference para componente en Lovable |
| `PASO_6_CALENDARIO_INSTRUCCIONES.md` | ✅ You're here | Este archivo |

---

## 🔜 Próximos Pasos

1. **PASO 6A:** Ejecutar SQL_CALENDAR_RPC.sql en Supabase ← PRIMERO
2. **PASO 6B:** Crear ruta `/calendario` en Lovable
3. **PASO 6C:** Agregar componente CalendarPage con el prompt anterior
4. **PASO 6D:** Agregar navegación (navbar link o hero button)
5. **PASO 6E:** Testear y validar

---

**¿Listo para PASO 6A?**
