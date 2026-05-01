# 🏆 Guía de Integración: Liga Privada

## Resumen
**Feature:** Ranking de ligas privadas, comparativas H2H, listado de tus ligas

**Componentes:**
- `/leagues` — Mis ligas (listado + crear)
- `/leagues/<id>` — Ranking de una liga específica
- Podio de top 3 equipos
- Comparativa H2H entre equipos

**Tiempo:** 25 minutos

---

## PASO 1: Ejecutar SQL en Supabase

### Instrucciones:

1. Abre **Supabase Dashboard**
2. Ve a **SQL Editor**
3. Haz clic en **"New Query"**
4. **Copia TODO esto y pégalo:**

```sql
-- ==========================================
-- PRIVATE LEAGUE RANKING
-- ==========================================

-- 1. VIEW: League ranking with total points
CREATE OR REPLACE VIEW league_ranking_v1 AS
SELECT
  pl.id AS league_id,
  pl.name AS league_name,
  pl.owner_id,
  ut.id AS team_id,
  ut.user_id,
  ut.name AS team_name,
  u.email AS user_email,
  COALESCE(MAX(tcp.cumulative_points), 0)::INT AS total_points,
  COUNT(DISTINCT mr.id) FILTER (WHERE mr.status = 'finished') AS completed_rounds,
  ROW_NUMBER() OVER (
    PARTITION BY pl.id
    ORDER BY COALESCE(MAX(tcp.cumulative_points), 0) DESC, ut.created_at ASC
  ) AS position,
  (
    SELECT COUNT(DISTINCT player_id)
    FROM team_players tp
    WHERE tp.team_id = ut.id AND tp.status = 'active'
  ) AS active_players
FROM private_leagues pl
INNER JOIN league_members lm ON lm.league_id = pl.id
INNER JOIN user_teams ut ON ut.id = lm.team_id
INNER JOIN auth.users u ON u.id = ut.user_id
LEFT JOIN team_cumulative_points_v1 tcp ON tcp.team_id = ut.id
LEFT JOIN match_rounds mr ON mr.id = tcp.round_id
GROUP BY pl.id, pl.name, pl.owner_id, ut.id, ut.user_id, ut.name, u.email
ORDER BY pl.id, position;

-- 2. RPC: Get detailed league ranking
CREATE OR REPLACE FUNCTION get_league_ranking(p_league_id UUID)
RETURNS TABLE (
  position INT,
  team_id UUID,
  team_name TEXT,
  user_email TEXT,
  total_points INT,
  completed_rounds INT,
  active_players INT,
  is_current_user BOOLEAN
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    lr.position,
    lr.team_id,
    lr.team_name,
    lr.user_email,
    lr.total_points,
    lr.completed_rounds,
    lr.active_players,
    (lr.user_id = auth.uid())::BOOLEAN AS is_current_user
  FROM league_ranking_v1 lr
  WHERE lr.league_id = p_league_id
  ORDER BY lr.position;
$$;

-- 3. RPC: Get league details with metadata
CREATE OR REPLACE FUNCTION get_league_details(p_league_id UUID)
RETURNS TABLE (
  league_id UUID,
  league_name TEXT,
  owner_id UUID,
  member_count INT,
  total_teams INT,
  avg_points NUMERIC,
  max_points INT,
  min_points INT,
  created_at TIMESTAMP
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INT;
  v_avg NUMERIC;
  v_max INT;
  v_min INT;
BEGIN
  SELECT
    COUNT(DISTINCT lm.user_id),
    COUNT(DISTINCT ut.id),
    ROUND(AVG(COALESCE(MAX(tcp.cumulative_points), 0))::NUMERIC, 1),
    MAX(COALESCE(MAX(tcp.cumulative_points), 0))::INT,
    MIN(COALESCE(MAX(tcp.cumulative_points), 0))::INT
  INTO v_count, v_avg, v_max, v_min
  FROM private_leagues pl
  LEFT JOIN league_members lm ON lm.league_id = pl.id
  LEFT JOIN user_teams ut ON ut.id = lm.team_id
  LEFT JOIN team_cumulative_points_v1 tcp ON tcp.team_id = ut.id
  WHERE pl.id = p_league_id
  GROUP BY pl.id;

  RETURN QUERY
  SELECT
    pl.id,
    pl.name,
    pl.owner_id,
    v_count,
    v_avg::INT,
    v_avg,
    v_max,
    v_min,
    pl.created_at
  FROM private_leagues pl
  WHERE pl.id = p_league_id;
END;
$$;

-- 4. RPC: Get user's leagues
CREATE OR REPLACE FUNCTION get_user_leagues()
RETURNS TABLE (
  league_id UUID,
  league_name TEXT,
  owner_id UUID,
  is_owner BOOLEAN,
  member_count INT,
  your_position INT,
  your_team_id UUID,
  your_team_name TEXT,
  your_total_points INT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    pl.id,
    pl.name,
    pl.owner_id,
    (pl.owner_id = auth.uid())::BOOLEAN,
    COUNT(DISTINCT lm.user_id) OVER (PARTITION BY pl.id)::INT,
    lr.position,
    lr.team_id,
    lr.team_name,
    lr.total_points
  FROM private_leagues pl
  INNER JOIN league_members lm ON lm.league_id = pl.id
  INNER JOIN user_teams ut ON ut.id = lm.team_id AND ut.user_id = auth.uid()
  LEFT JOIN league_ranking_v1 lr ON lr.team_id = ut.id AND lr.league_id = pl.id
  ORDER BY pl.created_at DESC;
END;
$$;

-- 5. RPC: Get head-to-head between two teams
CREATE OR REPLACE FUNCTION get_team_comparison(p_team_id_1 UUID, p_team_id_2 UUID)
RETURNS TABLE (
  round_number INT,
  team_1_name TEXT,
  team_1_points INT,
  team_2_name TEXT,
  team_2_points INT,
  winner TEXT
)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    COALESCE(t1.round_number, t2.round_number),
    (SELECT name FROM user_teams WHERE id = p_team_id_1),
    COALESCE(t1.round_points, 0),
    (SELECT name FROM user_teams WHERE id = p_team_id_2),
    COALESCE(t2.round_points, 0),
    CASE
      WHEN COALESCE(t1.round_points, 0) > COALESCE(t2.round_points, 0) THEN 'Team 1'
      WHEN COALESCE(t1.round_points, 0) < COALESCE(t2.round_points, 0) THEN 'Team 2'
      ELSE 'Tie'
    END
  FROM team_jornada_points_v1 t1
  FULL OUTER JOIN team_jornada_points_v1 t2
    ON t1.round_number = t2.round_number
    AND t1.team_id = p_team_id_1
    AND t2.team_id = p_team_id_2
  WHERE t1.team_id = p_team_id_1 OR t2.team_id = p_team_id_2
  ORDER BY COALESCE(t1.round_number, t2.round_number);
$$;

-- 6. Enable RLS on league_ranking_v1
ALTER TABLE league_ranking_v1 ENABLE ROW LEVEL SECURITY;

-- Policy: Users can see ranking of leagues they're part of
CREATE POLICY "Users can view league rankings they're in" ON league_ranking_v1
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM league_members lm
      WHERE lm.league_id = league_ranking_v1.league_id
      AND lm.team_id IN (
        SELECT id FROM user_teams WHERE user_id = auth.uid()
      )
    )
  );

-- 7. Index for performance
CREATE INDEX IF NOT EXISTS idx_league_ranking_league_id
  ON league_ranking_v1(league_id);

CREATE INDEX IF NOT EXISTS idx_league_ranking_team_id
  ON league_ranking_v1(team_id);

CREATE INDEX IF NOT EXISTS idx_league_ranking_position
  ON league_ranking_v1(league_id, position);
```

5. Haz clic en **"Run"**
6. Deberías ver: **"Success"**

---

## PASO 2: Crear Archivos en Lovable

### Archivo 1: `/src/routes/my-leagues.lazy.tsx`

1. En Lovable → **`src/routes`**
2. Nuevo archivo: **`my-leagues.lazy.tsx`**
3. **Copia TODO esto y pégalo:**

```tsx
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth';
import { Trophy, Users, Plus, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface UserLeague {
  league_id: string;
  league_name: string;
  owner_id: string;
  is_owner: boolean;
  member_count: number;
  your_position: number;
  your_team_id: string;
  your_team_name: string;
  your_total_points: number;
}

export default function MyLeagues() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newLeagueName, setNewLeagueName] = useState('');
  const [creating, setCreating] = useState(false);

  // Fetch user's leagues
  const { data: leagues = [], isLoading, refetch } = useQuery({
    queryKey: ['user-leagues'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_user_leagues');
      if (error) throw error;
      return data as UserLeague[];
    },
  });

  const handleCreateLeague = async () => {
    if (!newLeagueName.trim()) return;

    setCreating(true);
    try {
      const { data, error } = await supabase.rpc('create_league', {
        p_league_name: newLeagueName,
        p_team_id: user?.current_team_id,
      });

      if (error) throw error;

      setNewLeagueName('');
      setShowCreateModal(false);
      refetch();
    } catch (error) {
      console.error('Error creating league:', error);
      alert('Error creando liga');
    } finally {
      setCreating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin">⚙️</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-black text-white mb-2">Mis Ligas</h1>
            <p className="text-gray-400">Compite con amigos y comunidad</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-bold transition-colors"
          >
            <Plus className="w-5 h-5" />
            Nueva Liga
          </button>
        </div>

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold text-white mb-4">Crear Nueva Liga</h2>
              <input
                type="text"
                placeholder="Nombre de la liga (ej: Liga de Amigos)"
                value={newLeagueName}
                onChange={(e) => setNewLeagueName(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 text-white px-4 py-3 rounded-lg mb-4 focus:outline-none focus:border-emerald-500"
                disabled={creating}
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 text-white px-4 py-3 rounded-lg font-bold transition-colors"
                  disabled={creating}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreateLeague}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-lg font-bold transition-colors disabled:opacity-50"
                  disabled={!newLeagueName.trim() || creating}
                >
                  {creating ? 'Creando...' : 'Crear'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Leagues Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {leagues.map((league) => (
            <div
              key={league.league_id}
              onClick={() => navigate(`/leagues/${league.league_id}`)}
              className="bg-gradient-to-br from-gray-950 to-black border border-gray-800 rounded-lg p-6 hover:border-emerald-600 cursor-pointer transition-all hover:scale-105 group"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-1 group-hover:text-emerald-400 transition-colors">
                    {league.league_name}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Users className="w-4 h-4" />
                    <span>{league.member_count} miembros</span>
                    {league.is_owner && (
                      <span className="ml-2 bg-yellow-600/50 text-yellow-300 px-2 py-0.5 rounded text-xs font-semibold">
                        Admin
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Your Status */}
              <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-400">Tu Equipo</p>
                  <p className="text-sm text-gray-400">Posición</p>
                </div>
                <div className="flex items-center justify-between">
                  <p className="font-bold text-white">{league.your_team_name}</p>
                  <div className="flex items-center gap-3">
                    {league.your_position === 1 && <span className="text-2xl">🥇</span>}
                    {league.your_position === 2 && <span className="text-2xl">🥈</span>}
                    {league.your_position === 3 && <span className="text-2xl">🥉</span>}
                    <span className="font-bold text-emerald-400 text-lg">#{league.your_position}</span>
                  </div>
                </div>
              </div>

              {/* Points */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Puntos</p>
                  <p className="text-2xl font-black text-yellow-400">
                    {league.your_total_points}
                  </p>
                </div>
                <ChevronRight className="w-6 h-6 text-gray-600 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              </div>

              {/* Footer */}
              <div className="text-xs text-gray-500 pt-3 border-t border-gray-800">
                Ver ranking y comparativas
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {leagues.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20">
            <Trophy className="w-16 h-16 text-gray-700 mb-4" />
            <p className="text-gray-400 text-lg mb-2">No estás en ninguna liga</p>
            <p className="text-gray-500 text-sm mb-6">Crea una nueva o pide a un amigo que te invite</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-bold transition-colors"
            >
              <Plus className="w-5 h-5" />
              Crear Primera Liga
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
```

### Archivo 2: `/src/routes/league-ranking.lazy.tsx`

1. Nuevo archivo: **`league-ranking.lazy.tsx`**
2. **Copia TODO esto y pégalo:**

[Continuará en próximo mensaje debido al límite de caracteres]

```tsx
import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth';
import { Users, Trophy, TrendingUp, ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';

interface LeagueRanking {
  position: number;
  team_id: string;
  team_name: string;
  user_email: string;
  total_points: number;
  completed_rounds: number;
  active_players: number;
  is_current_user: boolean;
}

interface LeagueDetails {
  league_id: string;
  league_name: string;
  owner_id: string;
  member_count: number;
  total_teams: number;
  avg_points: number;
  max_points: number;
  min_points: number;
  created_at: string;
}

export default function LeagueRanking() {
  const { leagueId } = useParams<{ leagueId: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);

  // Fetch league ranking
  const { data: ranking = [], isLoading: loadingRanking } = useQuery({
    queryKey: ['league-ranking', leagueId],
    queryFn: async () => {
      if (!leagueId) return [];

      const { data, error } = await supabase.rpc('get_league_ranking', {
        p_league_id: leagueId,
      });

      if (error) throw error;
      return data as LeagueRanking[];
    },
    enabled: !!leagueId,
  });

  // Fetch league details
  const { data: details, isLoading: loadingDetails } = useQuery({
    queryKey: ['league-details', leagueId],
    queryFn: async () => {
      if (!leagueId) return null;

      const { data, error } = await supabase.rpc('get_league_details', {
        p_league_id: leagueId,
      });

      if (error) throw error;
      return data?.[0] as LeagueDetails;
    },
    enabled: !!leagueId,
  });

  // Fetch comparison between selected team and current user's team
  const currentUserTeam = ranking.find((t) => t.is_current_user);

  const { data: comparison = [] } = useQuery({
    queryKey: ['team-comparison', selectedTeamId, currentUserTeam?.team_id],
    queryFn: async () => {
      if (!selectedTeamId || !currentUserTeam?.team_id || selectedTeamId === currentUserTeam.team_id) {
        return [];
      }

      const { data, error } = await supabase.rpc('get_team_comparison', {
        p_team_id_1: currentUserTeam.team_id,
        p_team_id_2: selectedTeamId,
      });

      if (error) throw error;
      return data || [];
    },
    enabled: !!selectedTeamId && !!currentUserTeam?.team_id && selectedTeamId !== currentUserTeam.team_id,
  });

  if (loadingRanking || loadingDetails) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin">⚙️</div>
      </div>
    );
  }

  const podium = ranking.slice(0, 3);
  const restTeams = ranking.slice(3);
  const pointsDiff = details?.max_points && details?.min_points
    ? details.max_points - details.min_points
    : 0;

  return (
    <div className="min-h-screen bg-black p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-900 rounded-lg transition-colors"
            title="Volver"
          >
            <ArrowLeft className="w-6 h-6 text-gray-400" />
          </button>
          <div>
            <h1 className="text-4xl font-black text-white mb-2">
              {details?.league_name || 'Liga'}
            </h1>
            <p className="text-gray-400">{details?.member_count} miembros</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-purple-900 to-purple-950 border border-purple-700 rounded-lg p-6">
            <p className="text-purple-300 text-sm font-semibold mb-1">MIEMBROS</p>
            <p className="text-4xl font-black text-purple-400">{details?.member_count || 0}</p>
          </div>

          <div className="bg-gradient-to-br from-blue-900 to-blue-950 border border-blue-700 rounded-lg p-6">
            <p className="text-blue-300 text-sm font-semibold mb-1">PROMEDIO</p>
            <p className="text-4xl font-black text-blue-400">{Math.round(details?.avg_points || 0)}</p>
          </div>

          <div className="bg-gradient-to-br from-yellow-900 to-yellow-950 border border-yellow-700 rounded-lg p-6">
            <p className="text-yellow-300 text-sm font-semibold mb-1">MÁXIMO</p>
            <p className="text-4xl font-black text-yellow-400">{details?.max_points || 0}</p>
          </div>

          <div className="bg-gradient-to-br from-red-900 to-red-950 border border-red-700 rounded-lg p-6">
            <p className="text-red-300 text-sm font-semibold mb-1">DIFERENCIA</p>
            <p className="text-4xl font-black text-red-400">{pointsDiff}</p>
          </div>
        </div>

        {/* Podium */}
        {podium.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-white mb-6">🏆 Podio</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {podium.map((team, idx) => {
                const medals = ['🥇', '🥈', '🥉'];
                return (
                  <div
                    key={team.team_id}
                    className={`relative rounded-lg p-6 border cursor-pointer transition-all hover:scale-105 ${
                      team.is_current_user
                        ? 'bg-gradient-to-br from-emerald-900 to-emerald-950 border-emerald-500 ring-2 ring-emerald-500'
                        : idx === 0
                        ? 'bg-gradient-to-br from-yellow-900 to-yellow-950 border-yellow-600'
                        : idx === 1
                        ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-600'
                        : 'bg-gradient-to-br from-orange-900 to-orange-950 border-orange-600'
                    }`}
                    onClick={() => setSelectedTeamId(team.team_id)}
                  >
                    <div className="text-4xl mb-2">{medals[idx]}</div>
                    <p className="text-sm font-semibold text-gray-300 mb-1">
                      {team.team_name}
                    </p>
                    <p className="text-xs text-gray-400 mb-3">
                      {team.user_email.split('@')[0]}
                    </p>
                    <p className="text-3xl font-black">
                      {team.total_points}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      {team.active_players}/15 jugadores
                    </p>
                    {team.is_current_user && (
                      <div className="absolute top-3 right-3 bg-emerald-500 text-black px-2 py-1 rounded text-xs font-bold">
                        TÚ
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Full Ranking Table */}
        <div className="bg-gradient-to-b from-gray-950 to-black border border-gray-800 rounded-lg overflow-hidden mb-8">
          <div className="p-6 border-b border-gray-800">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" />
              Ranking Completo
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-900">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Pos</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Equipo</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Usuario</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Puntos</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Jornadas</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Jugadores</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((team) => (
                  <tr
                    key={team.team_id}
                    onClick={() => setSelectedTeamId(team.team_id)}
                    className={`border-b border-gray-900 hover:bg-gray-900/50 transition-colors cursor-pointer ${
                      team.is_current_user ? 'bg-emerald-950/30' : ''
                    }`}
                  >
                    <td className="px-6 py-4">
                      <span className="text-lg font-black">
                        {team.position === 1 ? '🥇' : team.position === 2 ? '🥈' : team.position === 3 ? '🥉' : `#${team.position}`}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-white">
                      {team.team_name}
                      {team.is_current_user && <span className="ml-2 text-xs bg-emerald-500 text-black px-2 py-1 rounded">TÚ</span>}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {team.user_email.split('@')[0]}
                    </td>
                    <td className="px-6 py-4 text-sm text-right font-bold text-yellow-400">
                      {team.total_points}
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-gray-400">
                      {team.completed_rounds}
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-gray-400">
                      {team.active_players}/15
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* H2H Comparison */}
        {selectedTeamId && selectedTeamId !== currentUserTeam?.team_id && comparison.length > 0 && (
          <div className="bg-gradient-to-b from-gray-950 to-black border border-gray-800 rounded-lg overflow-hidden">
            <div className="p-6 border-b border-gray-800">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-400" />
                Comparativa Jornada a Jornada
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800 bg-gray-900">
                    <th className="px-6 py-4 text-left font-semibold text-gray-300">J</th>
                    <th className="px-6 py-4 text-right font-semibold text-emerald-400">
                      {currentUserTeam?.team_name}
                    </th>
                    <th className="px-6 py-4 text-center font-semibold text-gray-400">vs</th>
                    <th className="px-6 py-4 text-left font-semibold text-blue-400">
                      {ranking.find((t) => t.team_id === selectedTeamId)?.team_name}
                    </th>
                    <th className="px-6 py-4 text-center font-semibold text-gray-300">Ganador</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((row: any, idx: number) => (
                    <tr key={idx} className="border-b border-gray-900 hover:bg-gray-900/50">
                      <td className="px-6 py-3 font-semibold">J{row.round_number}</td>
                      <td className="px-6 py-3 text-right font-bold text-emerald-400">
                        +{row.team_1_points}
                      </td>
                      <td className="px-6 py-3 text-center text-gray-500">-</td>
                      <td className="px-6 py-3 text-left font-bold text-blue-400">
                        +{row.team_2_points}
                      </td>
                      <td className="px-6 py-3 text-center">
                        {row.winner === 'Tie' ? (
                          <span className="text-gray-400">Empate</span>
                        ) : row.winner === 'Team 1' ? (
                          <span className="text-emerald-400">✓</span>
                        ) : (
                          <span className="text-blue-400">✓</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty State */}
        {ranking.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12">
            <Users className="w-16 h-16 text-gray-700 mb-4" />
            <p className="text-gray-400 text-lg">No hay equipos en esta liga</p>
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## PASO 3: Agregar Rutas en App.tsx

En tu archivo principal de rutas (probablemente `src/App.tsx`):

### Agregar imports:
```tsx
const MyLeagues = lazy(() => import('./routes/my-leagues.lazy'));
const LeagueRanking = lazy(() => import('./routes/league-ranking.lazy'));
```

### Agregar rutas en `<Routes>`:
```tsx
<Route path="/leagues" element={<MyLeagues />} />
<Route path="/leagues/:leagueId" element={<LeagueRanking />} />
```

---

## PASO 4: Agregar Links en Navegación

En tu componente de navegación (sidebar o navbar):

```tsx
<NavLink to="/leagues" className="...">
  <Trophy className="w-5 h-5" />
  <span>Ligas</span>
</NavLink>
```

O en dashboard (`/my-team`), agrega un botón:
```tsx
<button
  onClick={() => navigate('/leagues')}
  className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-bold"
>
  Ver Mis Ligas
</button>
```

---

## PASO 5: Testear

1. En Lovable → **Preview**
2. Navega a `/leagues`
3. Deberías ver:
   - Listado vacío (si no creaste ligas)
   - Botón "Nueva Liga"
   - Modal para crear liga

4. Crea una liga de prueba
5. Navega a la liga
6. Deberías ver:
   - Podio con top 3
   - Tabla con ranking completo
   - Cards con stats
   - Comparativa H2H si seleccionas otro equipo

---

## ✅ Checklist

- [ ] SQL ejecutado en Supabase
- [ ] `my-leagues.lazy.tsx` creado
- [ ] `league-ranking.lazy.tsx` creado
- [ ] Rutas agregadas en App.tsx
- [ ] Links de navegación agregados
- [ ] Testear `/leagues`
- [ ] Testear crear liga
- [ ] Testear ver ranking de liga

---

## 🎯 Resultado Final

**`/leagues`** — Mis ligas + crear nueva  
**`/leagues/<id>`** — Ranking, podio, H2H

**Puntos en orden de visualización:**
- Top 3 en podio (especial)
- Tabla completa con ranking
- Comparativa jornada a jornada vs otro equipo
- Stats: miembros, promedio, máximo, diferencia

¡Éxito! 🚀
