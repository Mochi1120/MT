import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { League, Player, MatchRecord } from '../types';
import { Award, Plus, Users, Calendar, Trophy, ChevronRight, Trash2, AlertTriangle, X } from 'lucide-react';

interface LeagueListViewProps {
  leagues: League[];
  players: Player[];
  matches: MatchRecord[];
  onNavigate: (view: string) => void;
  onSelectLeague?: (leagueId: string) => void;
  onDeleteLeague?: (leagueId: string) => void;
}

export const LeagueListView: React.FC<LeagueListViewProps> = ({
  leagues,
  players,
  matches,
  onNavigate,
  onSelectLeague,
  onDeleteLeague,
}) => {
  const [leagueToDelete, setLeagueToDelete] = useState<League | null>(null);

  const confirmDelete = () => {
    if (leagueToDelete && onDeleteLeague) {
      onDeleteLeague(leagueToDelete.id);
      setLeagueToDelete(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb
        paths={[{ label: '聯賽一覽' }]}
        onNavigate={onNavigate}
        title="聯賽一覽與排行榜"
      />

      <div className="flex justify-between items-center">
        <h2 className="text-lg font-extrabold text-slate-800">所有現行聯賽 ({leagues.length})</h2>
        <button
          onClick={() => onNavigate('league_create')}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ 新增聯賽</span>
        </button>
      </div>

      <div className="space-y-4">
        {leagues.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400">
            目前尚無創立的聯賽。點擊上方「+ 新增聯賽」開始吧！
          </div>
        ) : (
          leagues.map((lg) => {
            // Compute standings for league players based on matches
            const leaguePlayers = (lg.playerIds && lg.playerIds.length > 0)
              ? players.filter((p) => lg.playerIds!.includes(p.id))
              : players.slice(0, lg.participantCount || 4);

            const standings = leaguePlayers.map((p) => {
              const pScores = matches.flatMap((m) =>
                m.scores.filter((s) => s.playerId === p.id || s.playerName === p.name)
              );
              const totalPt = pScores.reduce((acc, curr) => acc + curr.point, 0);
              const games = pScores.length;
              return {
                player: p,
                totalPt,
                games,
              };
            });

            standings.sort((a, b) => b.totalPt - a.totalPt);

            return (
              <div
                key={lg.id}
                onClick={() => {
                  if (onSelectLeague) onSelectLeague(lg.id);
                  onNavigate('league_detail');
                }}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4 relative group hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs">
                        {lg.mode === '4p' ? '四人麻將' : '三人麻將'}
                      </span>
                      <h3 className="text-xl font-extrabold text-slate-800">{lg.name}</h3>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      規則: <strong className="text-slate-700">{lg.ruleName}</strong> | 建立日期: {lg.createdAt}
                    </p>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-1 text-xs text-slate-500">
                      <Users className="w-4 h-4 text-emerald-600" />
                      <span>參賽人數: <strong>{lg.playerIds?.length || lg.participantCount}人</strong></span>
                    </div>

                    {onDeleteLeague && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLeagueToDelete(lg);
                        }}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/60 transition-colors cursor-pointer"
                        title="刪除聯賽"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>刪除聯賽</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Standings Table Preview */}
                <div>
                  <h4 className="text-xs font-bold text-slate-600 mb-2 flex items-center space-x-1">
                    <Trophy className="w-3.5 h-3.5 text-amber-500" />
                    <span>聯賽即時積分排行榜</span>
                  </h4>
                  <div className="space-y-1.5">
                    {standings.slice(0, 5).map((st, rankIdx) => (
                      <div
                        key={st.player.id}
                        className="flex items-center justify-between p-2 rounded-xl text-xs bg-slate-50 font-semibold"
                      >
                        <div className="flex items-center space-x-3">
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                              rankIdx === 0
                                ? 'bg-amber-400 text-amber-950'
                                : rankIdx === 1
                                ? 'bg-slate-300 text-slate-800'
                                : rankIdx === 2
                                ? 'bg-amber-700 text-white'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {rankIdx + 1}
                          </span>
                          <span className="font-extrabold text-slate-800">{st.player.name}</span>
                        </div>
                        <div className="space-x-4">
                          <span className="text-slate-400">{st.games} 對局</span>
                          <span
                            className={`font-mono font-extrabold text-sm ${
                              st.totalPt >= 0 ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {st.totalPt >= 0 ? '+' : ''}
                            {st.totalPt.toFixed(1)} pt
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {leagueToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">
                    確定要刪除聯賽？
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {leagueToDelete.name} ({leagueToDelete.ruleName})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setLeagueToDelete(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-rose-600 font-semibold bg-rose-50 p-2.5 rounded-xl border border-rose-100">
              ⚠️ 刪除後此聯賽紀錄將會移除，但個別玩家的過往對局戰績不會受影響。
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setLeagueToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                取消
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition-colors flex items-center space-x-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>確定刪除</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
