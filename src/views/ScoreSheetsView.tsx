import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { GameMode, MatchRecord } from '../types';
import { FileText, ChevronRight, Layers, Trash2, AlertTriangle, X } from 'lucide-react';

interface ScoreSheetsViewProps {
  matches: MatchRecord[];
  onNavigate: (view: string) => void;
  onDeleteMatchesByDate?: (date: string, mode: GameMode) => void;
}

export const ScoreSheetsView: React.FC<ScoreSheetsViewProps> = ({
  matches,
  onNavigate,
  onDeleteMatchesByDate,
}) => {
  const [mode, setMode] = useState<GameMode>('4p');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [dateToDelete, setDateToDelete] = useState<string | null>(null);

  // Filter matches by mode
  const filteredMatches = matches.filter((m) => m.mode === mode);

  // Group matches by date
  const groupedByDate: Record<string, MatchRecord[]> = {};
  filteredMatches.forEach((m) => {
    if (!groupedByDate[m.date]) {
      groupedByDate[m.date] = [];
    }
    groupedByDate[m.date].push(m);
  });

  const datesList = Object.keys(groupedByDate).sort((a, b) => {
    return sortOrder === 'newest' ? b.localeCompare(a) : a.localeCompare(b);
  });

  const confirmDelete = () => {
    if (dateToDelete && onDeleteMatchesByDate) {
      onDeleteMatchesByDate(dateToDelete, mode);
      setDateToDelete(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb
        paths={[{ label: '對局成績', view: 'overall' }, { label: '成績表一覧' }]}
        onNavigate={onNavigate}
        title="成績表一覧"
      />

      {/* Filter Dropdowns (Image 6) */}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value as GameMode)}
          className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-2xs focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
        >
          <option value="4p">四麻 (四人麻將)</option>
          <option value="3p">三麻 (三人麻將)</option>
        </select>

        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
          className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-2xs focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
        >
          <option value="newest">對局日新數 / 日期最新順</option>
          <option value="oldest">對局日舊數 / 日期由舊到新</option>
        </select>
      </div>

      {/* Date-grouped Score Sheet Cards */}
      <div className="space-y-4">
        {datesList.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400">
            尚無{mode === '4p' ? '四人麻將' : '三人麻將'}成績對局紀錄。點擊上方「+ 紀錄對局」新增！
          </div>
        ) : (
          datesList.map((dateStr) => {
            const dateMatches = groupedByDate[dateStr];
            const ruleName = dateMatches[0]?.ruleName || 'Mリーグルール';

            // Collect all unique players on that day
            const playerNames = Array.from(
              new Set(dateMatches.flatMap((m) => m.scores.map((s) => s.playerName)))
            );

            return (
              <div
                key={dateStr}
                onClick={() => onNavigate('match_list')}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer group relative"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-xl font-black text-slate-800">
                      <FileText className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform" />
                      <span>{dateStr}</span>
                      <span className="text-sm font-semibold text-slate-400">
                        ( {dateMatches.length}對局 )
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center space-x-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200/60 px-3 py-1 rounded-full text-xs font-bold">
                        <Layers className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{ruleName}</span>
                      </div>

                      {onDeleteMatchesByDate && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDateToDelete(dateStr);
                          }}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/60 transition-colors cursor-pointer"
                          title="刪除當日所有成績單對局"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>刪除當日成績單</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Player Names List on Right */}
                  <div className="text-left sm:text-right space-y-0.5 text-sm font-semibold text-slate-600 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                    {playerNames.map((name, i) => (
                      <div key={i} className="hover:text-emerald-700">
                        {name}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end items-center text-xs text-emerald-600 font-bold group-hover:underline">
                  <span>檢視該日全場詳細分表</span>
                  <ChevronRight className="w-4 h-4 ml-0.5" />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {dateToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-5 shadow-2xl border border-slate-100">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">
                    確定要刪除當日所有對局成績單？
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    對局日期: {dateToDelete} ({mode === '4p' ? '四人麻將' : '三人麻將'})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDateToDelete(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-rose-600 font-semibold bg-rose-50 p-2.5 rounded-xl border border-rose-100">
              ⚠️ 此操作將刪除當日共 {groupedByDate[dateToDelete]?.length || 0} 筆對局紀錄，相關球員的戰績統計將同步扣除且無法復原。
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDateToDelete(null)}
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
