import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { TrendingUp, Trophy, BarChart3, Users, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface TournamentStats {
  total_matches: number;
  total_goals: number;
  avg_goals_per_match: number;
  minutes_per_goal: number;
  matches_completed: number;
}

interface GoalsByMatchday {
  matchday: string;
  goals: number;
}

interface TopScorer {
  player_id: number;
  player_name: string;
  team_name: string;
  goals: number;
  matches_played: number;
}

interface TeamStat {
  team_name: string;
  team_flag: string;
  matches_played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  points: number;
}

interface PlayerStat {
  player_id: number;
  player_name: string;
  team_name: string;
  player_pos: string;
  goals: number;
  assists: number;
  minutes_played: number;
}

export default function EstadisticasPage() {
  const navigate = useNavigate();
  const [selectedPosition, setSelectedPosition] = useState<string>('');

  // Fetch tournament stats
  const { data: tournamentStats, isLoading: loadingTournament } = useQuery({
    queryKey: ['tournament-stats'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_tournament_stats');
      if (error) throw error;
      return (data?.[0] || {}) as TournamentStats;
    },
  });

  // Fetch goals by matchday
  const { data: goalsByMatchday = [] } = useQuery({
    queryKey: ['goals-by-matchday'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_goals_by_matchday');
      if (error) throw error;
      return (data || []) as GoalsByMatchday[];
    },
  });

  // Fetch top scorers
  const { data: topScorers = [] } = useQuery({
    queryKey: ['top-scorers'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_top_scorers');
      if (error) throw error;
      return (data || []) as TopScorer[];
    },
  });

  // Fetch team stats
  const { data: teamStats = [] } = useQuery({
    queryKey: ['team-stats-tournament'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_team_stats_tournament');
      if (error) throw error;
      return (data || []) as TeamStat[];
    },
  });

  // Fetch player stats by position
  const { data: playerStats = [] } = useQuery({
    queryKey: ['player-stats', selectedPosition],
    queryFn: async () => {
      if (!selectedPosition) return [];
      const { data, error } = await supabase.rpc('get_player_stats_by_position', {
        p_position: selectedPosition,
      });
      if (error) throw error;
      return (data || []) as PlayerStat[];
    },
    enabled: !!selectedPosition,
  });

  if (loadingTournament) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="animate-spin text-4xl">⚙️</div>
      </div>
    );
  }

  const maxGoals = Math.max(...goalsByMatchday.map((m) => m.goals || 0), 1);

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-900 rounded-lg transition-colors"
            title="Volver"
          >
            <ArrowLeft className="w-6 h-6 text-gray-400" />
          </button>
          <h1 className="text-4xl font-black text-white">Estadísticas del Mundial 2026</h1>
        </div>

        {/* Tournament Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-yellow-900 to-yellow-950 border border-yellow-700 rounded-lg p-6">
            <p className="text-yellow-300 text-sm font-semibold mb-1">GOLES TOTALES</p>
            <p className="text-4xl font-black text-yellow-400">{tournamentStats?.total_goals || 0}</p>
          </div>

          <div className="bg-gradient-to-br from-blue-900 to-blue-950 border border-blue-700 rounded-lg p-6">
            <p className="text-blue-300 text-sm font-semibold mb-1">PROMEDIO POR PARTIDO</p>
            <p className="text-4xl font-black text-blue-400">{Number(tournamentStats?.avg_goals_per_match || 0).toFixed(1)}</p>
          </div>

          <div className="bg-gradient-to-br from-purple-900 to-purple-950 border border-purple-700 rounded-lg p-6">
            <p className="text-purple-300 text-sm font-semibold mb-1">MINUTOS POR GOL</p>
            <p className="text-4xl font-black text-purple-400">{Number(tournamentStats?.minutes_per_goal || 0).toFixed(0)}'</p>
          </div>

          <div className="bg-gradient-to-br from-emerald-900 to-emerald-950 border border-emerald-700 rounded-lg p-6">
            <p className="text-emerald-300 text-sm font-semibold mb-1">PARTIDOS JUGADOS</p>
            <p className="text-4xl font-black text-emerald-400">{tournamentStats?.matches_completed || 0}</p>
          </div>
        </div>

        {/* Goles Marcados por Fecha - Gráfico */}
        <div className="mb-8 bg-gradient-to-b from-gray-950 to-black border border-gray-800 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-400" />
            Goles Marcados por Fecha
          </h2>

          <div className="flex items-end justify-between gap-2 h-64">
            {goalsByMatchday.length > 0 ? (
              goalsByMatchday.map((item, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                  <div className="relative w-full flex justify-center">
                    <div
                      className="bg-gradient-to-t from-yellow-500 to-yellow-400 rounded-t w-12"
                      style={{ height: `${((item.goals || 0) / maxGoals) * 200}px` }}
                      title={`${item.goals} goles`}
                    />
                  </div>
                  <p className="text-yellow-400 font-bold text-lg">{item.goals}</p>
                  <p className="text-xs text-gray-400 text-center truncate">{item.matchday}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500">Sin datos</p>
            )}
          </div>
        </div>

        {/* Top 10 Máximos Goleadores */}
        <div className="mb-8 bg-gradient-to-b from-gray-950 to-black border border-gray-800 rounded-lg overflow-hidden">
          <div className="p-6 border-b border-gray-800">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-400" />
              Máximos Goleadores
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-900">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Pos</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Jugador</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Equipo</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Goles</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Partidos</th>
                </tr>
              </thead>
              <tbody>
                {topScorers.map((scorer, idx) => (
                  <tr key={scorer.player_id} className="border-b border-gray-900 hover:bg-gray-900/50">
                    <td className="px-6 py-4">
                      <span className="text-lg font-black">
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-white">{scorer.player_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-400">{scorer.team_name}</td>
                    <td className="px-6 py-4 text-sm text-right font-bold text-yellow-400">{scorer.goals}</td>
                    <td className="px-6 py-4 text-sm text-right text-gray-400">{scorer.matches_played}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Estadísticas por Equipo */}
        <div className="mb-8 bg-gradient-to-b from-gray-950 to-black border border-gray-800 rounded-lg overflow-hidden">
          <div className="p-6 border-b border-gray-800">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-blue-400" />
              Estadísticas por Equipo
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-900">
                  <th className="px-6 py-4 text-left font-semibold text-gray-300">Equipo</th>
                  <th className="px-6 py-4 text-center font-semibold text-gray-300">PJ</th>
                  <th className="px-6 py-4 text-center font-semibold text-gray-300">G</th>
                  <th className="px-6 py-4 text-center font-semibold text-gray-300">E</th>
                  <th className="px-6 py-4 text-center font-semibold text-gray-300">P</th>
                  <th className="px-6 py-4 text-center font-semibold text-gray-300">GF</th>
                  <th className="px-6 py-4 text-center font-semibold text-gray-300">GC</th>
                  <th className="px-6 py-4 text-center font-semibold text-gray-300">DG</th>
                  <th className="px-6 py-4 text-right font-semibold text-gray-300">Pts</th>
                </tr>
              </thead>
              <tbody>
                {teamStats.map((team) => (
                  <tr key={team.team_name} className="border-b border-gray-900 hover:bg-gray-900/50">
                    <td className="px-6 py-4 font-bold text-white">
                      {team.team_flag} {team.team_name}
                    </td>
                    <td className="px-6 py-4 text-center text-gray-300">{team.matches_played}</td>
                    <td className="px-6 py-4 text-center text-emerald-400">{team.wins}</td>
                    <td className="px-6 py-4 text-center text-blue-400">{team.draws}</td>
                    <td className="px-6 py-4 text-center text-red-400">{team.losses}</td>
                    <td className="px-6 py-4 text-center text-white">{team.goals_for}</td>
                    <td className="px-6 py-4 text-center text-white">{team.goals_against}</td>
                    <td className="px-6 py-4 text-center text-yellow-400">{team.goal_difference:+d}</td>
                    <td className="px-6 py-4 text-right font-bold text-yellow-400">{team.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Estadísticas por Jugador */}
        <div className="bg-gradient-to-b from-gray-950 to-black border border-gray-800 rounded-lg overflow-hidden">
          <div className="p-6 border-b border-gray-800">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-400" />
              Estadísticas por Jugador
            </h2>
          </div>

          <div className="p-6 border-b border-gray-800">
            <div className="flex gap-2 flex-wrap">
              {['GK', 'DEF', 'MID', 'FWD'].map((pos) => (
                <button
                  key={pos}
                  onClick={() => setSelectedPosition(selectedPosition === pos ? '' : pos)}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    selectedPosition === pos
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {pos === 'GK' ? 'Porteros' : pos === 'DEF' ? 'Defensas' : pos === 'MID' ? 'Mediocampistas' : 'Delanteros'}
                </button>
              ))}
            </div>
          </div>

          {selectedPosition && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800 bg-gray-900">
                    <th className="px-6 py-4 text-left font-semibold text-gray-300">Jugador</th>
                    <th className="px-6 py-4 text-left font-semibold text-gray-300">Equipo</th>
                    <th className="px-6 py-4 text-right font-semibold text-gray-300">Goles</th>
                    <th className="px-6 py-4 text-right font-semibold text-gray-300">Asistencias</th>
                    <th className="px-6 py-4 text-right font-semibold text-gray-300">Minutos</th>
                  </tr>
                </thead>
                <tbody>
                  {playerStats.map((player) => (
                    <tr key={player.player_id} className="border-b border-gray-900 hover:bg-gray-900/50">
                      <td className="px-6 py-4 font-bold text-white">{player.player_name}</td>
                      <td className="px-6 py-4 text-gray-400">{player.team_name}</td>
                      <td className="px-6 py-4 text-right text-yellow-400">{player.goals}</td>
                      <td className="px-6 py-4 text-right text-blue-400">{player.assists}</td>
                      <td className="px-6 py-4 text-right text-gray-400">{player.minutes_played}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!selectedPosition && (
            <div className="p-6 text-center text-gray-400">
              Selecciona una posición para ver estadísticas de jugadores
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
