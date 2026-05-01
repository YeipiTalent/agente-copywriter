# 🚀 Guía Paso a Paso: Implementar Dashboard de Jornadas

## 📋 Checklist de Implementación

- [ ] Ejecutar SQL en Supabase
- [ ] Crear archivo `my-team.lazy.tsx` en Lovable
- [ ] Pegar componente React
- [ ] Agregar ruta en navegación
- [ ] Instalar dependencias (recharts, date-fns)
- [ ] Testear en el app

---

## PASO 1: Ejecutar SQL en Supabase

### Instrucciones:
1. Abre Supabase Dashboard
2. Ve a **SQL Editor** (sidebar izquierdo)
3. Haz clic en **"New Query"**
4. **Copia TODO esto y pégalo** en el editor:

```sql
-- ==========================================
-- DASHBOARD: TEAM POINTS BY JORNADA
-- ==========================================

-- 1. VIEW: Team points per jornada (round)
CREATE OR REPLACE VIEW team_jornada_points_v1 AS
SELECT
  mr.id AS round_id,
  mr.round_number,
  mr.status,
  mr.start_date,
  mr.end_date,
  ut.id AS team_id,
  ut.user_id,
  COALESCE(SUM(
    CASE
      WHEN pms.round_id = mr.id THEN pms.points
      ELSE 0
    END
  ), 0) AS round_points,
  COUNT(DISTINCT CASE WHEN pms.round_id = mr.id THEN pms.player_id END) AS players_with_points
FROM match_rounds mr
CROSS JOIN user_teams ut
LEFT JOIN player_match_stats pms
  ON pms.round_id = mr.id
  AND pms.player_id IN (
    SELECT player_id FROM team_players
    WHERE team_id = ut.id
    AND status = 'active'
  )
GROUP BY mr.id, mr.round_number, mr.status, mr.start_date, mr.end_date, ut.id, ut.user_id
ORDER BY ut.id, mr.round_number;

-- 2. VIEW: Cumulative team points through jornada
CREATE OR REPLACE VIEW team_cumulative_points_v1 AS
SELECT
  t1.team_id,
  t1.user_id,
  t1.round_id,
  t1.round_number,
  t1.status,
  t1.round_points,
  SUM(t2.round_points) OVER (
    PARTITION BY t1.team_id
    ORDER BY t1.round_number
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS cumulative_points
FROM team_jornada_points_v1 t1
JOIN team_jornada_points_v1 t2
  ON t1.team_id = t2.team_id
  AND t2.round_number <= t1.round_number
GROUP BY t1.team_id, t1.user_id, t1.round_id, t1.round_number, t1.status, t1.round_points;

-- 3. RPC: Get dashboard data for a specific team
CREATE OR REPLACE FUNCTION get_team_dashboard_data(p_team_id UUID)
RETURNS TABLE (
  round_number INT,
  round_id UUID,
  status TEXT,
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  round_points INT,
  cumulative_points INT,
  players_with_points INT
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    tjp.round_number,
    tjp.round_id,
    tjp.status,
    tjp.start_date,
    tjp.end_date,
    tjp.round_points,
    tcp.cumulative_points::INT,
    tjp.players_with_points
  FROM team_jornada_points_v1 tjp
  LEFT JOIN team_cumulative_points_v1 tcp
    ON tjp.team_id = tcp.team_id
    AND tjp.round_id = tcp.round_id
  WHERE tjp.team_id = p_team_id
  ORDER BY tjp.round_number;
$$;

-- 4. RPC: Get summary stats for dashboard
CREATE OR REPLACE FUNCTION get_team_dashboard_summary(p_team_id UUID)
RETURNS TABLE (
  total_points INT,
  completed_rounds INT,
  current_rank INT,
  next_match_date TIMESTAMP
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_points INT;
  v_completed_rounds INT;
  v_current_rank INT;
  v_next_match TIMESTAMP;
BEGIN
  -- Total points (from cumulative on last round)
  SELECT COALESCE(MAX(cumulative_points), 0)::INT
  INTO v_total_points
  FROM team_cumulative_points_v1
  WHERE team_id = p_team_id;

  -- Rounds completed
  SELECT COUNT(*)::INT
  INTO v_completed_rounds
  FROM match_rounds
  WHERE status = 'finished';

  -- Current rank (by total points)
  WITH ranked AS (
    SELECT
      team_id,
      ROW_NUMBER() OVER (ORDER BY COALESCE(MAX(cumulative_points), 0) DESC) AS rank
    FROM team_cumulative_points_v1
    GROUP BY team_id
  )
  SELECT rank INTO v_current_rank
  FROM ranked
  WHERE team_id = p_team_id;

  -- Next match start
  SELECT start_date INTO v_next_match
  FROM match_rounds
  WHERE status != 'finished'
  ORDER BY round_number
  LIMIT 1;

  RETURN QUERY
  SELECT
    v_total_points,
    v_completed_rounds,
    v_current_rank,
    v_next_match;
END;
$$;

-- 5. Enable RLS on views (if applicable)
ALTER TABLE team_jornada_points_v1 ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_cumulative_points_v1 ENABLE ROW LEVEL SECURITY;

-- Policy: Users can see their own team's jornada points
CREATE POLICY "Users can view own team jornada points" ON team_jornada_points_v1
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM user_teams ut2
      WHERE ut2.id = team_id AND ut2.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view own team cumulative points" ON team_cumulative_points_v1
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM user_teams ut2
      WHERE ut2.id = team_id AND ut2.user_id = auth.uid()
    )
  );
```

5. Haz clic en **"Run"** (botón azul arriba a la derecha)
6. **Deberías ver**: "Success" sin errores rojos

---

## PASO 2: Crear Archivo en Lovable

### Instrucciones:
1. Abre tu proyecto en **Lovable.dev**
2. En la sidebar izquierda, bajo **`src/routes`**
3. Haz clic en **"+"** o **"New File"**
4. Nombra el archivo: **`my-team.lazy.tsx`**
5. **Copia TODO esto y pégalo** en el archivo:

```tsx
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ComposedChart } from 'recharts';
import { Trophy, TrendingUp, Zap, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

interface DashboardData {
  round_number: number;
  round_id: string;
  status: 'upcoming' | 'active' | 'finished';
  start_date: string;
  end_date: string;
  round_points: number;
  cumulative_points: number;
  players_with_points: number;
}

interface DashboardSummary {
  total_points: number;
  completed_rounds: number;
  current_rank: number;
  next_match_date: string | null;
}

export default function DashboardJornadas() {
  const user = useAuthStore((state) => state.user);
  const currentTeam = useAuthStore((state) => state.currentTeam);

  // Fetch team dashboard data
  const { data: dashboardData = [], isLoading: loadingData } = useQuery({
    queryKey: ['team-dashboard', currentTeam?.id],
    queryFn: async () => {
      if (!currentTeam?.id) return [];

      const { data, error } = await supabase.rpc('get_team_dashboard_data', {
        p_team_id: currentTeam.id,
      });

      if (error) throw error;
      return data as DashboardData[];
    },
    enabled: !!currentTeam?.id,
  });

  // Fetch dashboard summary
  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ['team-dashboard-summary', currentTeam?.id],
    queryFn: async () => {
      if (!currentTeam?.id) return null;

      const { data, error } = await supabase.rpc('get_team_dashboard_summary', {
        p_team_id: currentTeam.id,
      });

      if (error) throw error;
      return data?.[0] as DashboardSummary;
    },
    enabled: !!currentTeam?.id,
  });

  if (loadingData || loadingSummary) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin">⚙️</div>
      </div>
    );
  }

  const chartData = dashboardData.map((d) => ({
    round: `J${d.round_number}`,
    roundPoints: d.round_points,
    cumulativePoints: d.cumulative_points,
    status: d.status,
  }));

  const nextMatchFormatted = summary?.next_match_date
    ? formatDistanceToNow(new Date(summary.next_match_date), { addSuffix: true, locale: es })
    : 'No hay próxima jornada';

  return (
    <div className="min-h-screen bg-black p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-black text-white mb-2">
            {currentTeam?.name || 'Mi Equipo'}
          </h1>
          <p className="text-gray-400">Seguimiento de puntos por jornada</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {/* Total Points */}
          <div className="bg-gradient-to-br from-emerald-900 to-emerald-950 border border-emerald-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-300 text-sm font-semibold mb-1">PUNTOS TOTALES</p>
                <p className="text-4xl font-black text-emerald-400">{summary?.total_points || 0}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-emerald-500 opacity-20" />
            </div>
          </div>

          {/* Current Rank */}
          <div className="bg-gradient-to-br from-yellow-900 to-yellow-950 border border-yellow-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-300 text-sm font-semibold mb-1">POSICIÓN</p>
                <p className="text-4xl font-black text-yellow-400">#{summary?.current_rank || '-'}</p>
              </div>
              <Trophy className="w-12 h-12 text-yellow-500 opacity-20" />
            </div>
          </div>

          {/* Completed Rounds */}
          <div className="bg-gradient-to-br from-blue-900 to-blue-950 border border-blue-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-300 text-sm font-semibold mb-1">JORNADAS</p>
                <p className="text-4xl font-black text-blue-400">{summary?.completed_rounds || 0}</p>
              </div>
              <Zap className="w-12 h-12 text-blue-500 opacity-20" />
            </div>
          </div>

          {/* Next Match */}
          <div className="bg-gradient-to-br from-purple-900 to-purple-950 border border-purple-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-semibold mb-1">PRÓXIMA</p>
                <p className="text-sm text-purple-400 leading-tight">
                  {nextMatchFormatted}
                </p>
              </div>
              <Calendar className="w-12 h-12 text-purple-500 opacity-20" />
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Bar Chart: Points per Round */}
          <div className="bg-gradient-to-b from-gray-950 to-black border border-gray-800 rounded-lg p-6">
            <h2 className="text-lg font-bold text-white mb-6">Puntos por Jornada</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="round" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #00e05a' }}
                  labelStyle={{ color: '#00e05a' }}
                />
                <Bar dataKey="roundPoints" fill="#00e05a" name="Puntos" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Line Chart: Cumulative Points */}
          <div className="bg-gradient-to-b from-gray-950 to-black border border-gray-800 rounded-lg p-6">
            <h2 className="text-lg font-bold text-white mb-6">Puntos Acumulados</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="round" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #f5c518' }}
                  labelStyle={{ color: '#f5c518' }}
                />
                <Line
                  type="monotone"
                  dataKey="cumulativePoints"
                  stroke="#f5c518"
                  strokeWidth={3}
                  dot={{ fill: '#f5c518', r: 5 }}
                  activeDot={{ r: 7 }}
                  name="Acumulados"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed Table */}
        <div className="bg-gradient-to-b from-gray-950 to-black border border-gray-800 rounded-lg overflow-hidden">
          <div className="p-6 border-b border-gray-800">
            <h2 className="text-lg font-bold text-white">Desglose por Jornada</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-900">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Jornada</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Estado</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Puntos</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Acumulado</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Jugadores</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {dashboardData.map((row) => (
                  <tr
                    key={row.round_id}
                    className="border-b border-gray-900 hover:bg-gray-900/50 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-bold text-white">
                      J{row.round_number}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          row.status === 'finished'
                            ? 'bg-green-900/50 text-green-300'
                            : row.status === 'active'
                            ? 'bg-blue-900/50 text-blue-300'
                            : 'bg-gray-700/50 text-gray-300'
                        }`}
                      >
                        {row.status === 'finished'
                          ? 'Finalizada'
                          : row.status === 'active'
                          ? 'En curso'
                          : 'Próxima'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-right font-semibold text-emerald-400">
                      +{row.round_points}
                    </td>
                    <td className="px-6 py-4 text-sm text-right font-bold text-yellow-400">
                      {row.cumulative_points}
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-gray-400">
                      {row.players_with_points}/15
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(row.start_date).toLocaleDateString('es-ES', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {dashboardData.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12">
            <p className="text-gray-400 text-lg">Aún no hay datos de jornadas</p>
            <p className="text-gray-500 text-sm mt-2">Los puntos aparecerán cuando comience la primera jornada</p>
          </div>
        )}
      </div>
    </div>
  );
}
```

6. Presiona **Ctrl+S** o **Cmd+S** para guardar

---

## PASO 3: Agregar Ruta en Navegación

### Ubica tu archivo de rutas

En Lovable, busca el archivo principal que define rutas. Probablemente sea:
- **`src/App.tsx`**, o
- **`src/routes/layout.tsx`**, o  
- **`src/main.tsx`**

### Ejemplo: Agregar ruta en `src/App.tsx` o similar

Busca donde importas otras rutas lazy (probablemente algo así):

```tsx
const TeamBuilder = lazy(() => import('./routes/team-builder.lazy'));
const Admin = lazy(() => import('./routes/admin.lazy'));
```

**Agrega esta línea:**
```tsx
const MyTeam = lazy(() => import('./routes/my-team.lazy'));
```

Luego busca el `<Router>` o `<Routes>` y agrega:

```tsx
<Route path="/my-team" element={<MyTeam />} />
```

### Ejemplo completo (si tu estructura es diferente):

Si usas React Router v6:
```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ... otras rutas ... */}
        <Route path="/my-team" element={<MyTeam />} />
      </Routes>
    </BrowserRouter>
  );
}
```

---

## PASO 4: Agregar Dependencias (si no las tienes)

### Verifica que tienes en `package.json`:

Abre **`package.json`** y busca estas líneas en `"dependencies"`:

```json
"recharts": "^2.10.0",
"date-fns": "^2.30.0",
"lucide-react": "^0.263.0"
```

**Si no las ves:**
1. Abre la terminal en Lovable (si está disponible)
2. Ejecuta:
```bash
npm install recharts date-fns lucide-react
```

---

## PASO 5: Testear en el App

### Vuelve a ejecutar:

1. En Lovable, haz clic en **"Preview"** o **"Run"**
2. Una vez que el app está ejecutándose, navega a: **`/my-team`**
3. Deberías ver:
   - Header con nombre del equipo
   - 4 cards con stats (puntos totales, posición, jornadas, próxima)
   - Gráficos vacíos (si no hay jornadas) o con datos
   - Tabla vacía o con datos según jornadas

### ✅ Signos de éxito:
- Página carga sin errores rojos
- Stats mostranlos valores (aunque sean 0)
- Gráficos se renderizan
- Tabla visible

### ❌ Errores comunes:

| Error | Solución |
|-------|----------|
| "Cannot find module 'recharts'" | Ejecuta `npm install recharts` |
| "RPC function not found" | Revisión Paso 1: ejecutaste el SQL? |
| "currentTeam is undefined" | ¿Estás autenticado? ¿Creaste un equipo? |
| "No data shows" | Normal si no hay jornadas. Crea una en admin. |

---

## 🎯 Siguiente paso

Una vez que el dashboard esté funcionando, puedes:

**A) Crear una vista de competidor** — Comparar tu equipo vs otros en liga privada
**B) Agregar alertas** — Notificaciones cuando cambien precios o haya cambios de posición
**C) Análisis de jugadores** — Ver histórico de puntos por jugador
**D) Predicciones** — Estimar puntos basados en forma y próximos rivales

¿Cuál prefieres?
