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
  avatar_url: string;
  total_points: number;
  current_round_points: number;
  completed_rounds: number;
  active_players: number;
  is_current_user: boolean;
}

interface LeagueDetails {
  league_id: string;
  league_name: string;
  owner_id: string;
  is_private: boolean;
  member_count: number;
  total_teams: number;
  avg_points: number;
  max_points: number;
  min_points: number;
  created_at: string;
}

export default function LeagueRankingDetail() {
  const { leagueId } = useParams<{ leagueId: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);

  // Fetch league ranking with current round points
  const { data: ranking = [], isLoading: loadingRanking } = useQuery({
    queryKey: ['league-ranking-v2', leagueId],
    queryFn: async () => {
      if (!leagueId) return [];

      const { data, error } = await supabase.rpc('get_league_ranking_v2', {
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
            <p className="text-gray-400">
              {details?.member_count} miembros {details?.is_private && '• Liga privada'}
            </p>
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
                    <div className="flex gap-4 mb-4">
                      <div className="text-4xl">{medals[idx]}</div>
                      {team.avatar_url && (
                        <img
                          src={team.avatar_url}
                          alt={team.team_name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      )}
                    </div>
                    <p className="text-sm font-semibold text-gray-300 mb-1">
                      {team.team_name}
                    </p>
                    <p className="text-xs text-gray-400 mb-3">
                      {team.user_email.split('@')[0]}
                    </p>
                    <div className="space-y-1 mb-2">
                      <p className="text-3xl font-black">
                        {team.total_points}
                      </p>
                      <p className="text-xs text-gray-400">
                        Total • +{team.current_round_points} esta jornada
                      </p>
                    </div>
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
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Totales</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Esta Jornada</th>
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
                      <div className="flex items-center gap-2">
                        {team.avatar_url && (
                          <img
                            src={team.avatar_url}
                            alt={team.team_name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        )}
                        <span>
                          {team.team_name}
                          {team.is_current_user && <span className="ml-2 text-xs bg-emerald-500 text-black px-2 py-1 rounded">TÚ</span>}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {team.user_email.split('@')[0]}
                    </td>
                    <td className="px-6 py-4 text-sm text-right font-bold text-yellow-400">
                      {team.total_points}
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-blue-400">
                      +{team.current_round_points}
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
