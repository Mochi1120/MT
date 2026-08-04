import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { GameMode, MatchRecord } from '../types';
import { Calendar, Layers, UserCheck, Trash2, AlertTriangle, X, RotateCcw } from 'lucide-react';

interface MatchListViewProps {
  matches: MatchRecord[];
  onNavigate: (view: string) => void;
  onDeleteMatch?: (matchId: string) => void;
  onRestoreMatch?: () => void;
  deletedMatchesCount?: number;
}

export const MatchListView: React.FC<MatchListViewProps> = ({
  matches,
  onNavigate,
  onDeleteMatch,
  onRestoreMatch,
  deletedMatchesCount = 0,
}) => {
  const [mode, setMode] = useState<GameMode>('4p');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [matchToDelete, setMatchToDelete] = useState<MatchRecord | null>(null);

  const filteredMatches = matches.filter((m) => m.mode === mode);
  const sortedMatches = [...filteredMatches].sort((a, b) => {
    return sortOrder === 'newest'
      ? b.id.localeCompare(a.id)
      : a.id.localeCompare(b.id);
  });

  const confirmDelete = () => {
    if (matchToDelete && onDeleteMatch) {
      onDeleteMatch(matchToDelete.id);
      setMatchToDelete(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb
        paths={[{ label: '對局成績', view: 'overall' }, { label: '對局一覽' }]}
        onNavigate={onNavigate}
        title="對局一覽"
      />

      {/* Filter Dropdowns & Restore Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          {onRestoreMatch && deletedMatchesCount > 0 && (
            <button
              type="button"
              onClick={onRestoreMatch}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>復原誤刪 ({deletedMatchesCount})</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as GameMode)}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-2xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          >
            <option value="4p">四麻 (四人麻將)</option>
            <option value="3p">三麻 (三人麻將)</option>
          </select>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-2xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          >
            <option value="newest">對局日新數 / 日期最新順</option>
            <option value="oldest">對局日舊數 / 日期由舊到新</option>
          </select>
        </div>
      </div>

      {/* Individual Game Cards */}
      <div className="space-y-4">
        {sortedMatches.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400">
            尚無此模式下的單場對局紀錄。
          </div>
        ) : (
          sortedMatches.map((match) => (
            <div
              key={match.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-emerald-300 transition-all relative group"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                {/* Left side: Date & Rule Tag */}
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-base font-extrabold text-slate-800">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    <span>{match.date}</span>
                    {match.time && (
                      <span className="text-xs font-normal text-slate-400">
                        {match.time}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center space-x-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200/60 px-3 py-1 rounded-full text-xs font-bold">
                      <Layers className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{match.ruleName}</span>
                    </div>

                    {onDeleteMatch && (
                      <button
                        type="button"
                        onClick={() => setMatchToDelete(match)}
                        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/60 transition-colors cursor-pointer"
                        title="刪除對局紀錄"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>刪除紀錄</span>
                      </button>
                    )}
                  </div>

                  {match.note && (
                    <p className="text-xs text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg italic">
                      {match.note}
                    </p>
                  )}
                </div>

                {/* Right side: Player Rankings and Points */}
                <div className="w-full sm:w-64 space-y-1.5 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                  {match.scores.map((s, idx) => {
                    const isMe =
                      s.playerId === 'p1' ||
                      s.playerName === '芒果樹' ||
                      s.playerName === '芒果爹地';

                    return (
                      <div
                        key={idx}
                        className={`flex items-center justify-between text-sm py-1 px-2.5 rounded-lg ${
                          isMe ? 'bg-emerald-50/70 font-black' : ''
                        }`}
                      >
                        <div className="flex items-center space-x-1.5">
                          <span className="text-slate-800 font-bold">
                            {s.playerName}
                          </span>
                          {isMe && (
                            <UserCheck className="w-3.5 h-3.5 text-emerald-600 inline" />
                          )}
                        </div>

                        <div className="flex items-center space-x-3">
                          <span className="text-xs font-mono text-slate-400">
                            {s.rawScore.toLocaleString()}
                          </span>
                          <span
                            className={`font-mono font-extrabold w-16 text-right ${
                              s.point >= 0 ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {s.point >= 0 ? '+' : ''}
                            {s.point.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {matchToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">
                    確定要刪除此筆對局紀錄？
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {matchToDelete.date} {matchToDelete.time ? `(${matchToDelete.time})` : ''} · {matchToDelete.ruleName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setMatchToDelete(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-1 border border-slate-100">
              <div className="font-bold text-slate-700">對局參與成員：</div>
              <div className="text-slate-600 flex flex-wrap gap-2">
                {matchToDelete.scores.map((s, i) => (
                  <span key={i} className="bg-white px-2 py-0.5 rounded border border-slate-200">
                    {s.playerName} ({s.point >= 0 ? '+' : ''}{s.point.toFixed(1)})
                  </span>
                ))}
              </div>
            </div>

            <p className="text-xs text-rose-600 font-semibold bg-rose-50 p-2.5 rounded-xl border border-rose-100">
              ⚠️ 刪除後將自動重新計算所有球員的參賽次數與數據統計，且無法復原。
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setMatchToDelete(null)}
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

