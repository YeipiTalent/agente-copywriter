import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth';
import { Calendar, Trophy, Users, TrendingUp, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface TeamDetail {
  team_id: string;
  team_name: string;
  user_email: string;
  avatar_url: string;
  total_points: number;
  completed_rounds: number;
  active_players: number;
  is_current_user: boolean;
}

interface MatchDay {
  match_id: string;
  match_date: string;
  match_time: string;
  team1_name: string;
  team1_flag: string;
  team2_name: string;
  team2_flag: string;
  status: string;
  team1_score?: number;
  team2_score?: number;
  stadium_name: string;
  is_team_1: boolean;
}

interface JornadaPoints {
  jornada: number;
  points: number;
  total_cumulative: number;
}

interface SelectedPlayer {
  player_id: string;
  player_name: string;
  position: string;
  number: number;
  flag_emoji: string;
}

export default function TeamDetail() {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [scrollPosition, setScrollPosition] = useState(0);

  // Fetch team details
  const { data: teamDetail, isLoading: loadingTeam } = useQuery({
    queryKey: ['team-detail', teamId],
    queryFn: async () => {
      if (!teamId) return null;

      const { data, error } = await supabase.rpc('get_team_detail', {
        p_team_id: teamId,
      });

      if (error) throw error;
      return data?.[0] as TeamDetail;
    },
    enabled: !!teamId,
  });

  // Fetch team's selected players (11 players in field positions)
  const { data: selectedPlayers = [] } = useQuery({
    queryKey: ['team-selected-players', teamId],
    queryFn: async () => {
      if (!teamId) return [];

      const { data, error } = await supabase.rpc('get_team_selected_players', {
        p_team_id: teamId,
      });

      if (error) throw error;
      return data as SelectedPlayer[];
    },
    enabled: !!teamId,
  });

  // Fetch matches (yesterday, today, tomorrow)
  const { data: matches = [] } = useQuery({
    queryKey: ['team-matches', teamId],
    queryFn: async () => {
      if (!teamId) return [];

      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const { data, error } = await supabase.rpc('get_team_matches_range', {
        p_team_id: teamId,
        p_start_date: yesterday.toISOString().split('T')[0],
        p_end_date: tomorrow.toISOString().split('T')[0],
      });

      if (error) throw error;
      return data as MatchDay[];
    },
    enabled: !!teamId,
  });

  // Fetch jornada points progression
  const { data: jornadaPoints = [] } = useQuery({
    queryKey: ['team-jornada-points', teamId],
    queryFn: async () => {
      if (!teamId) return [];

      const { data, error } = await supabase.rpc('get_team_jornada_points', {
        p_team_id: teamId,
      });

      if (error) throw error;
      return data as JornadaPoints[];
    },
    enabled: !!teamId,
  });

  if (loadingTeam) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin">⚙️</div>
      </div>
    );
  }

  const groupMatches = (matches: MatchDay[]) => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    return {
      yesterday: matches.filter((m) => m.match_date === yesterdayStr),
      today: matches.filter((m) => m.match_date === today),
      tomorrow: matches.filter((m) => m.match_date === tomorrowStr),
    };
  };

  const grouped = groupMatches(matches);

  // 3D Field Formation (4-3-3)
  const fieldPositions = [
    { x: '50%', y: '10%', position: 'GK' },
    { x: '20%', y: '25%', position: 'LB' },
    { x: '50%', y: '25%', position: 'CB' },
    { x: '50%', y: '25%', position: 'CB' },
    { x: '80%', y: '25%', position: 'RB' },
    { x: '25%', y: '50%', position: 'LM' },
    { x: '50%', y: '50%', position: 'CM' },
    { x: '75%', y: '50%', position: 'RM' },
    { x: '20%', y: '75%', position: 'LW' },
    { x: '50%', y: '75%', position: 'ST' },
    { x: '80%', y: '75%', position: 'RW' },
  ];

  const horizontalScroll = (direction: 'left' | 'right') => {
    const container = document.getElementById('jornada-scroll');
    if (container) {
      const scrollAmount = 300;
      container.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="min-h-screen bg-black p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-900 rounded-lg transition-colors"
              title="Volver"
            >
              <ArrowLeft className="w-6 h-6 text-gray-400" />
            </button>
            <div className="flex items-center gap-3">
              {teamDetail?.avatar_url && (
                <img
                  src={teamDetail.avatar_url}
                  alt={teamDetail.team_name}
                  className="w-12 h-12 rounded-full object-cover"
                />
              )}
              <div>
                <h1 className="text-4xl font-black text-white">
                  {teamDetail?.team_name}
                </h1>
                <p className="text-gray-400">
                  {teamDetail?.user_email.split('@')[0]}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-yellow-900 to-yellow-950 border border-yellow-700 rounded-lg p-4">
            <p className="text-yellow-300 text-sm font-semibold mb-1">PUNTOS TOTALES</p>
            <p className="text-4xl font-black text-yellow-400">{teamDetail?.total_points || 0}</p>
          </div>
        </div>

        {/* 3D Field Visualization */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-400" />
            Equipo en Campo
          </h2>
          <div className="relative w-full bg-gradient-to-b from-green-900 to-green-950 border-4 border-white rounded-lg overflow-hidden aspect-video">
            {/* Field Lines */}
            <div className="absolute inset-0">
              <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/30"></div>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 w-1 h-20 bg-white/30"></div>
              <circle
                cx="50%"
                cy="50%"
                r="15%"
                fill="none"
                stroke="white"
                strokeWidth="0.2%"
                className="absolute inset-0"
              />
            </div>

            {/* Players */}
            <div className="absolute inset-0">
              {selectedPlayers.length > 0 ? (
                selectedPlayers.map((player, idx) => {
                  const pos = fieldPositions[idx % fieldPositions.length];
                  return (
                    <div
                      key={player.player_id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2"
                      style={{ left: pos.x, top: pos.y }}
                    >
                      <div className="flex flex-col items-center">
                        <div className="w-10 h-10 bg-blue-600 border-2 border-white rounded-full flex items-center justify-center text-white font-bold text-xs">
                          {player.number}
                        </div>
                        <span className="text-white text-xs font-semibold mt-1 text-center max-w-12">
                          {player.player_name.split(' ')[0]}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-gray-500 text-lg">No hay jugadores seleccionados</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Jornada Points Progress */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-400" />
            Puntos por Jornada
          </h2>
          <div className="relative">
            <button
              onClick={() => horizontalScroll('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-gray-900 hover:bg-gray-800 rounded-full"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </button>

            <div
              id="jornada-scroll"
              className="overflow-x-auto scroll-smooth"
            >
              <div className="flex gap-4 px-12 pb-4">
                {jornadaPoints.length > 0 ? (
                  jornadaPoints.map((jornada) => (
                    <div
                      key={jornada.jornada}
                      className="flex-shrink-0 bg-gradient-to-b from-blue-900 to-blue-950 border border-blue-700 rounded-lg p-4 w-32"
                    >
                      <p className="text-blue-300 text-xs font-semibold mb-2">J{jornada.jornada}</p>
                      <p className="text-2xl font-black text-blue-400 mb-2">+{jornada.points}</p>
                      <p className="text-xs text-gray-400">
                        Acum: {jornada.total_cumulative}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="flex-shrink-0 w-32 h-24 bg-gray-900/50 rounded-lg flex items-center justify-center">
                    <p className="text-gray-500 text-xs">Sin datos</p>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => horizontalScroll('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-gray-900 hover:bg-gray-800 rounded-full"
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* Calendar Module */}
        <div className="space-y-6">
          {/* Ayer */}
          {grouped.yesterday.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-red-400" />
                Ayer - Resultados
              </h3>
              <div className="space-y-3">
                {grouped.yesterday.map((match) => (
                  <div
                    key={match.match_id}
                    className="bg-gradient-to-r from-red-900/30 to-gray-900 border border-red-700/50 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm text-gray-400">{match.match_time}</span>
                          <span className="text-xs bg-red-600 text-white px-2 py-1 rounded">FINALIZADO</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex-1 text-right">
                            <p className="text-white font-bold">{match.team1_name}</p>
                            <p className="text-xs text-gray-400">{match.team1_flag}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-black text-yellow-400">
                              {match.team1_score} - {match.team2_score}
                            </p>
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-bold">{match.team2_name}</p>
                            <p className="text-xs text-gray-400">{match.team2_flag}</p>
                          </div>
                        </div>
                      </div>
                      {match.is_team_1 && match.team1_score && match.team1_score > match.team2_score && (
                        <div className="ml-4 bg-emerald-500/20 border border-emerald-500 rounded-lg p-3">
                          <p className="text-emerald-400 font-bold text-sm">GANASTE</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hoy */}
          {grouped.today.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-400" />
                Hoy - Próximo Partido
              </h3>
              <div className="space-y-3">
                {grouped.today.map((match) => (
                  <div
                    key={match.match_id}
                    className="bg-gradient-to-r from-amber-900/30 to-gray-900 border border-amber-700/50 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm text-gray-400">{match.match_time}</span>
                          <span className="text-xs bg-amber-600 text-white px-2 py-1 rounded">HOY</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex-1 text-right">
                            <p className="text-white font-bold">{match.team1_name}</p>
                            <p className="text-xs text-gray-400">{match.team1_flag}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-400">vs</p>
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-bold">{match.team2_name}</p>
                            <p className="text-xs text-gray-400">{match.team2_flag}</p>
                          </div>
                        </div>
                      </div>
                      <div className="ml-4">
                        <p className="text-xs text-gray-400 text-right mb-1">{match.stadium_name}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mañana */}
          {grouped.tomorrow.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-400" />
                Mañana - Próximo Encuentro
              </h3>
              <div className="space-y-3">
                {grouped.tomorrow.map((match) => (
                  <div
                    key={match.match_id}
                    className="bg-gradient-to-r from-blue-900/30 to-gray-900 border border-blue-700/50 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm text-gray-400">{match.match_time}</span>
                          <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded">MAÑANA</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex-1 text-right">
                            <p className="text-white font-bold">{match.team1_name}</p>
                            <p className="text-xs text-gray-400">{match.team1_flag}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-400">vs</p>
                          </div>
                          <div className="flex-1">
                            <p className="text-white font-bold">{match.team2_name}</p>
                            <p className="text-xs text-gray-400">{match.team2_flag}</p>
                          </div>
                        </div>
                      </div>
                      <div className="ml-4">
                        <p className="text-xs text-gray-400 text-right mb-1">{match.stadium_name}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No Matches */}
          {matches.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 bg-gray-900/30 rounded-lg border border-gray-800">
              <Calendar className="w-16 h-16 text-gray-700 mb-4" />
              <p className="text-gray-400 text-lg">No hay partidos próximos</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
