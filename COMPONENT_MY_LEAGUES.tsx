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
