# 📊 Integración: Dashboard de Jornadas

## Resumen
Dashboard que muestra puntos del equipo por jornada con:
- Summary stats (total points, rank, completed rounds, next match)
- Gráficos de puntos por jornada y acumulados
- Tabla detallada con desglose por jornada

## Paso 1: Ejecutar SQL en Supabase

En Supabase → SQL Editor, copia y ejecuta el contenido de:
**`SQL_DASHBOARD_JORNADAS.sql`**

Esto crea:
- `team_jornada_points_v1` — Vista: puntos por jornada
- `team_cumulative_points_v1` — Vista: puntos acumulados
- `get_team_dashboard_data()` — RPC: datos para gráficos y tabla
- `get_team_dashboard_summary()` — RPC: stats resumen

## Paso 2: Agregar Ruta en Lovable

En **`src/routes`**, crea archivo:
**`my-team.lazy.tsx`** o **`dashboard.lazy.tsx`**

Con el contenido de:
**`COMPONENT_DASHBOARD_JORNADAS.tsx`**

**Nota:** Ajusta los imports según tu estructura de Lovable:
```tsx
import { supabase } from '@/lib/supabase';  // O tu ruta correcta
import { useAuthStore } from '@/stores/auth';  // O tu store
```

## Paso 3: Agregar Navegación

En el archivo de navegación principal (probablemente `src/App.tsx` o `src/routes/layout.tsx`):

Agrega link al dashboard:
```tsx
<Link to="/my-team" className="...">
  <BarChart3 className="w-5 h-5" />
  <span>Mi Equipo</span>
</Link>
```

O en el menu del usuario después de login:
```tsx
<NavLink to="/my-team">Puntuaciones</NavLink>
```

## Paso 4: Dependencias Necesarias

Asegúrate de tener en `package.json`:
```json
{
  "recharts": "^2.10.0",
  "date-fns": "^2.30.0",
  "lucide-react": "^0.263.0"
}
```

Si no las tienes, en Lovable:
1. Abre el terminal en la interfaz
2. Ejecuta: `npm install recharts date-fns lucide-react`

## Paso 5: Testing

### Test Checklist:
- [ ] Navega a `/my-team` después de login
- [ ] Verifica que carga el equipo actual
- [ ] Mira los 4 cards de summary (total pts, rank, jornadas, próxima)
- [ ] Comprueba que los gráficos se renderizan sin errores
- [ ] Abre la tabla y verifica datos
- [ ] Responsive: prueba en mobile

### Datos Esperados:
- Si no hay jornadas: "Aún no hay datos de jornadas"
- Si hay jornadas completadas: gráficos con datos
- Summary rank debe aumentar conforme ganes puntos

## Paso 6: Mejoras Opcionales (Fase 2)

### A. Exportar CSV
```tsx
const exportCSV = () => {
  const csv = dashboardData.map(d => 
    `${d.round_number},${d.round_points},${d.cumulative_points}`
  ).join('\n');
  // ... crear download
};
```

### B. Comparativa con otros equipos
```tsx
// Agregar vista que compare ranking vs otros en liga privada
const leagueRanking = useQuery({
  queryKey: ['league-ranking', currentLeague?.id],
  queryFn: () => supabase.rpc('get_league_ranking', {
    p_league_id: currentLeague?.id
  })
});
```

### C. Predicción de puntos siguientes
```tsx
// Basado en forma de jugadores y próximos rivales
const predictedPoints = calculatePrediction(currentTeam.players);
```

## Troubleshooting

### "No data shows"
- Verifica que `match_rounds` tiene datos
- Asegúrate que `player_match_stats` tiene filas
- Chequea que `team_players` tiene jugadores asignados

### "RPC not found"
- Ejecutaste el SQL_DASHBOARD_JORNADAS.sql?
- Verifica en Supabase → Database → Functions que existan:
  - `get_team_dashboard_data`
  - `get_team_dashboard_summary`

### "Gráficos vacíos"
- Abre dev tools (F12 → Console)
- Busca errores de Recharts
- Verifica que `chartData` no es undefined

### "Perfil no carga"
- ¿Está autenticado el usuario?
- ¿`currentTeam?.id` existe?
- Verifica RLS policies en views

## URLs después de integración
- Dashboard: `/my-team`
- Crear equipo: `/team-builder`
- Admin stats: `/admin/stats` (ya existe)

## Próximas Fases Recomendadas

1. **Comparativa en Liga Privada** — Ver ranking vs amigos
2. **Notificaciones** — Alertar cambios de precio, MVP, puntos
3. **Análisis Jugador** — Histórico de puntos por jugador
4. **Predicciones** — Basadas en forma y próximos rivales
5. **Mobile App** — Versión nativa iOS/Android
