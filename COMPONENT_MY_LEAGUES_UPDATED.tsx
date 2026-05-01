import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth';
import { Trophy, Users, Plus, ChevronRight, Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface UserLeague {
  league_id: string;
  league_name: string;
  owner_id: string;
  owner_name: string;
  invite_code: string;
  is_owner: boolean;
  is_private: boolean;
  member_count: number;
  your_position: number | null;
  your_team_id: number;
  your_team_name: string;
  your_total_points: number;
}

interface CreateResponse {
  success: boolean;
  league_id: string;
  invite_code: string;
  owner_name: string;
  error: string | null;
}

interface JoinResponse {
  success: boolean;
  league_id: string;
  league_name: string;
  owner_name: string;
  error: string | null;
}

export default function MyLeagues() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const user = useAuthStore((state) => state.user);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [newLeagueName, setNewLeagueName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [createdLeague, setCreatedLeague] = useState<CreateResponse | null>(null);

  // Fetch user's leagues
  const { data: leagues = [], isLoading } = useQuery({
    queryKey: ['user-leagues'],
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc('get_user_leagues');
      if (error) throw new Error(error.message);
      return (data || []) as UserLeague[];
    },
  });

  // Create league mutation
  const createMutation = useMutation({
    mutationFn: async (name: string) => {
      const { data, error } = await (supabase as any).rpc('create_league', {
        p_league_name: name
      });
      if (error) throw new Error(error.message);
      if (!data?.[0]?.success) throw new Error(data?.[0]?.error || 'Error creando liga');
      return data[0] as CreateResponse;
    },
    onSuccess: (data) => {
      setCreatedLeague(data);
      setNewLeagueName('');
      qc.invalidateQueries({ queryKey: ['user-leagues'] });
    },
  });

  // Join league mutation
  const joinMutation = useMutation({
    mutationFn: async (code: string) => {
      const { data, error } = await (supabase as any).rpc('join_league_by_code', {
        p_code: code
      });
      if (error) throw new Error(error.message);
      if (!data?.[0]?.success) throw new Error(data?.[0]?.error || 'Error uniéndote');
      return data[0] as JoinResponse;
    },
    onSuccess: () => {
      setJoinCode('');
      setShowJoinModal(false);
      qc.invalidateQueries({ queryKey: ['user-leagues'] });
      alert('¡Te uniste a la liga!');
    },
    onError: (error: Error) => {
      alert(`Error: ${error.message}`);
    },
  });

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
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
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-black text-white mb-2">Mis Ligas</h1>
            <p className="text-gray-400">Crea o únete a ligas privadas con amigos</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 bg-yeipi-amarillo text-yeipi-negro hover:bg-yeipi-amarillo/90 px-6 py-3 rounded-lg font-bold transition-colors"
            >
              <Plus className="w-5 h-5" />
              Nueva Liga
            </button>
            <button
              onClick={() => setShowJoinModal(true)}
              className="flex items-center gap-2 border border-gray-600 text-white hover:bg-gray-900/50 px-6 py-3 rounded-lg font-bold transition-colors"
            >
              <Users className="w-5 h-5" />
              Unirme
            </button>
          </div>
        </div>

        {/* Create Success Message */}
        {createdLeague && (
          <div className="mb-6 bg-emerald-900/30 border border-emerald-600 rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-emerald-400 mb-2">
                  ✅ Liga creada exitosamente
                </h3>
                <p className="text-gray-300 mb-4">
                  Comparte este código con tus amigos para que se unan:
                </p>
                <div className="flex items-center gap-2 bg-gray-900/50 border border-gray-700 rounded px-4 py-3 w-fit">
                  <code className="font-mono font-bold text-xl text-yeipi-amarillo">
                    {createdLeague.invite_code}
                  </code>
                  <button
                    onClick={() => copyToClipboard(createdLeague.invite_code)}
                    className="ml-2 p-2 hover:bg-gray-800 rounded transition-colors"
                  >
                    {copiedCode === createdLeague.invite_code ? (
                      <Check className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Copy className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>
              <button
                onClick={() => setCreatedLeague(null)}
                className="text-gray-500 hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Leagues Grid */}
        {leagues.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Trophy className="w-16 h-16 text-gray-700 mb-4" />
            <p className="text-gray-400 text-lg mb-2">No estás en ninguna liga</p>
            <p className="text-gray-500 text-sm mb-6">
              Crea una nueva liga e invita a tus amigos con el código, o únete con un código.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 bg-yeipi-amarillo text-yeipi-negro hover:bg-yeipi-amarillo/90 px-6 py-3 rounded-lg font-bold transition-colors"
            >
              <Plus className="w-5 h-5" />
              Crear Primera Liga
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {leagues.map((league) => (
              <div
                key={league.league_id}
                onClick={() => navigate(`/leagues/${league.league_id}`)}
                className="bg-gradient-to-br from-gray-950 to-black border border-gray-800 rounded-lg p-6 hover:border-yeipi-amarillo cursor-pointer transition-all hover:scale-105 group"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white mb-1 group-hover:text-yeipi-amarillo transition-colors">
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

                {/* Privacy Notice */}
                {league.is_private && (
                  <div className="bg-blue-900/20 border border-blue-700/30 rounded p-3 mb-4 text-xs text-blue-300">
                    <strong>Liga privada.</strong> Creada por {league.owner_name}.
                    {!league.is_owner && (
                      <div className="mt-1">
                        Para invitar a otros, comparte el código con ellos.
                      </div>
                    )}
                  </div>
                )}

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
                      <span className="font-bold text-yeipi-amarillo text-lg">
                        {league.your_position ? `#${league.your_position}` : '—'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Points */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs text-gray-500 uppercase">Puntos</p>
                    <p className="text-2xl font-black text-yeipi-amarillo">
                      {league.your_total_points}
                    </p>
                  </div>
                  <ChevronRight className="w-6 h-6 text-gray-600 group-hover:text-yeipi-amarillo group-hover:translate-x-1 transition-all" />
                </div>

                {/* Footer */}
                <div className="text-xs text-gray-500 pt-3 border-t border-gray-800">
                  Ver ranking y comparativas
                </div>

                {/* Owner Code Display */}
                {league.is_owner && (
                  <div className="mt-4 pt-4 border-t border-gray-800">
                    <p className="text-xs text-gray-500 mb-2">Código para invitar:</p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        copyToClipboard(league.invite_code);
                      }}
                      className="w-full flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-sm font-mono font-bold text-yeipi-amarillo transition-colors"
                    >
                      {copiedCode === league.invite_code ? (
                        <>
                          <Check className="w-4 h-4" />
                          ¡Copiado!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          {league.invite_code}
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold text-white mb-2">Crear Nueva Liga</h2>
              <p className="text-gray-400 text-sm mb-4">
                Recibirás un código único para invitar a tus amigos.
              </p>
              <input
                type="text"
                placeholder="Nombre de la liga (ej: Liga de Amigos)"
                value={newLeagueName}
                onChange={(e) => setNewLeagueName(e.target.value)}
                maxLength={40}
                className="w-full bg-gray-800 border border-gray-700 text-white px-4 py-3 rounded-lg mb-4 focus:outline-none focus:border-yeipi-amarillo"
                disabled={createMutation.isPending}
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 text-white px-4 py-3 rounded-lg font-bold transition-colors"
                  disabled={createMutation.isPending}
                >
                  Cancelar
                </button>
                <button
                  onClick={() => createMutation.mutate(newLeagueName)}
                  className="flex-1 bg-yeipi-amarillo text-yeipi-negro hover:bg-yeipi-amarillo/90 px-4 py-3 rounded-lg font-bold transition-colors disabled:opacity-50"
                  disabled={!newLeagueName.trim() || createMutation.isPending}
                >
                  {createMutation.isPending ? 'Creando...' : 'Crear'}
                </button>
              </div>
              {createMutation.isError && (
                <p className="text-red-400 text-sm mt-3">
                  Error: {(createMutation.error as Error).message}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Join Modal */}
        {showJoinModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold text-white mb-2">Unirme a una Liga</h2>
              <p className="text-gray-400 text-sm mb-4">
                Pega el código de 6 caracteres que te compartieron.
              </p>
              <input
                type="text"
                placeholder="XXXXXX"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="w-full bg-gray-800 border border-gray-700 text-white px-4 py-3 rounded-lg mb-4 focus:outline-none focus:border-yeipi-amarillo font-mono uppercase tracking-widest text-center text-lg font-bold"
                disabled={joinMutation.isPending}
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setShowJoinModal(false)}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 text-white px-4 py-3 rounded-lg font-bold transition-colors"
                  disabled={joinMutation.isPending}
                >
                  Cancelar
                </button>
                <button
                  onClick={() => joinMutation.mutate(joinCode)}
                  className="flex-1 bg-yeipi-amarillo text-yeipi-negro hover:bg-yeipi-amarillo/90 px-4 py-3 rounded-lg font-bold transition-colors disabled:opacity-50"
                  disabled={joinCode.length !== 6 || joinMutation.isPending}
                >
                  {joinMutation.isPending ? 'Uniéndome...' : 'Unirme'}
                </button>
              </div>
              {joinMutation.isError && (
                <p className="text-red-400 text-sm mt-3">
                  Error: {(joinMutation.error as Error).message}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
