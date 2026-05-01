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
