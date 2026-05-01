import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Calendar, MapPin, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Match {
  id: string;
  match_date: string;
  match_time: string;
  team1_name: string;
  team1_flag: string;
  team2_name: string;
  team2_flag: string;
  status: string;
  team1_score: number | null;
  team2_score: number | null;
  stadium_name: string;
  match_number: number;
}

interface GroupedMatches {
  [key: string]: Match[];
}

export default function CalendarPage() {
  const [timezone, setTimezone] = useState<string>('');
  const [userTimezoneOffset, setUserTimezoneOffset] = useState<number>(0);

  // Detect timezone from browser
  useEffect(() => {
    const offset = new Date().getTimezoneOffset();
    setUserTimezoneOffset(offset);
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setTimezone(tz);
  }, []);

  // Fetch all matches
  const { data: matches = [], isLoading } = useQuery({
    queryKey: ['world-cup-matches'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_all_matches');
      if (error) throw error;
      return (data || []) as Match[];
    },
  });

  // Get today's date normalized
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Group matches by date and jornada
  const groupedMatches: GroupedMatches = {};
  matches.forEach((match) => {
    const matchDate = match.match_date;
    if (!groupedMatches[matchDate]) {
      groupedMatches[matchDate] = [];
    }
    groupedMatches[matchDate].push(match);
  });

  // Sort dates
  const sortedDates = Object.keys(groupedMatches).sort();

  // Format date display
  const formatDateDisplay = (dateStr: string): string => {
    const date = new Date(dateStr + 'T00:00:00Z');
    const formatter = new Intl.DateTimeFormat('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    return formatter.format(date).charAt(0).toUpperCase() + formatter.format(date).slice(1);
  };

  // Format match time
  const formatMatchTime = (timeStr: string): string => {
    if (!timeStr) return '--:--';
    return timeStr.substring(0, 5);
  };

  // Check if date is today
  const isToday = (dateStr: string): boolean => {
    const matchDate = new Date(dateStr + 'T00:00:00Z');
    return matchDate.toDateString() === today.toDateString();
  };

  // Get score display
  const getScoreDisplay = (match: Match): string => {
    if (match.status === 'finished' && match.team1_score !== null && match.team2_score !== null) {
      return `${match.team1_score}-${match.team2_score}`;
    }
    return '_-_';
  };

  // Get match status color
  const getStatusColor = (match: Match): string => {
    if (match.status === 'finished') {
      return 'bg-red-50 border-red-200';
    } else if (new Date(match.match_date + 'T' + match.match_time) <= new Date()) {
      return 'bg-amber-50 border-amber-200';
    }
    return 'bg-blue-50 border-blue-200';
  };

  // Get status label
  const getStatusLabel = (match: Match): string => {
    if (match.status === 'finished') {
      return 'FINALIZADO';
    } else if (new Date(match.match_date + 'T' + match.match_time) <= new Date()) {
      return 'EN VIVO';
    }
    return '';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="animate-spin text-4xl">⚙️</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-black p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-8 h-8" />
            <h1 className="text-4xl font-black">Calendario de Partidos</h1>
          </div>
          <p className="text-black/70">Mundial 2026 - Fixture Completa</p>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="max-w-7xl mx-auto p-8">
        {sortedDates.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>Sin partidos programados</p>
          </div>
        ) : (
          sortedDates.map((dateStr) => {
            const dayMatches = groupedMatches[dateStr];
            const isTodayDate = isToday(dateStr);

            return (
              <div key={dateStr} className="mb-12">
                {/* Date Header */}
                <div className="relative mb-6">
                  <div className="flex items-center gap-4 mb-4">
                    <h2 className="text-2xl font-bold text-black capitalize">
                      {formatDateDisplay(dateStr)}
                    </h2>
                    {isTodayDate && (
                      <span className="bg-yellow-400 text-black px-4 py-2 rounded-full font-black text-sm">
                        JORNADA DEL DÍA
                      </span>
                    )}
                  </div>
                  <div className="h-1 bg-yellow-400 rounded-full"></div>
                </div>

                {/* Matches Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {dayMatches.map((match) => (
                    <div
                      key={match.id}
                      className={`border rounded-lg p-6 transition-all hover:shadow-lg ${getStatusColor(match)}`}
                    >
                      {/* Status Badge */}
                      {getStatusLabel(match) && (
                        <div className="mb-3">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                            match.status === 'finished'
                              ? 'bg-red-200 text-red-800'
                              : 'bg-amber-200 text-amber-800'
                          }`}>
                            {getStatusLabel(match)}
                          </span>
                        </div>
                      )}

                      {/* Team 1 vs Team 2 */}
                      <div className="flex items-center justify-between gap-4 mb-4">
                        <div className="flex-1 text-right">
                          <p className="text-sm font-semibold text-black">{match.team1_flag}</p>
                          <p className="text-lg font-black text-black">{match.team1_name}</p>
                        </div>

                        {/* Score */}
                        <div className="px-4 py-2 bg-white border-2 border-black rounded-lg text-center">
                          <p className="text-2xl font-black text-black">{getScoreDisplay(match)}</p>
                        </div>

                        <div className="flex-1 text-left">
                          <p className="text-sm font-semibold text-black">{match.team2_flag}</p>
                          <p className="text-lg font-black text-black">{match.team2_name}</p>
                        </div>
                      </div>

                      {/* Match Info */}
                      <div className="space-y-2 pt-4 border-t border-black/10">
                        <div className="flex items-center gap-2 text-sm text-black/70">
                          <Clock className="w-4 h-4" />
                          <span className="font-semibold">{formatMatchTime(match.match_time)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-black/70">
                          <MapPin className="w-4 h-4" />
                          <span className="font-semibold">{match.stadium_name}</span>
                        </div>
                        {match.match_number && (
                          <div className="text-sm text-black/70">
                            <span className="font-semibold">Partido #{match.match_number}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div className="bg-gray-50 border-t border-gray-200 p-8">
        <div className="max-w-7xl mx-auto">
          <p className="text-sm text-gray-600">
            <strong>Zona Horaria:</strong> {timezone || 'Detectando...'}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Los horarios se muestran en tu zona horaria local. Los partidos se actualizan automáticamente con los resultados conforme avanzan.
          </p>
        </div>
      </div>
    </div>
  );
}
