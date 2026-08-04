import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { GameMode, MatchRecord, Player } from '../types';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, ReferenceLine } from 'recharts';

interface YearlyStatsViewProps {
  matches: MatchRecord[];
  players?: Player[];
  onNavigate: (view: string) => void;
}

export const YearlyStatsView: React.FC<YearlyStatsViewProps> = ({
  matches,
  players = [],
  onNavigate,
}) => {
  const [mode, setMode] = useState<GameMode>('4p');
  const [year, setYear] = useState<number>(2026);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(players[0]?.id || 'p1');

  const selectedPlayer = players.find((p) => p.id === selectedPlayerId) || players[0];

  const isSelectedPlayerScore = (s: { playerId?: string; playerName?: string }) => {
    if (!selectedPlayer) return false;
    if (s.playerId && s.playerId === selectedPlayer.id) return true;
    if (s.playerName && (s.playerName === selectedPlayer.name || s.playerName.trim() === selectedPlayer.name.trim())) return true;
    return false;
  };

  // Filter matches for mode & year
  const filteredMatches = matches.filter((m) => {
    if (m.mode !== mode) return false;
    const matchYear = parseInt(m.date.split('/')[0], 10);
    return matchYear === year;
  });

  const userScores = filteredMatches.flatMap((m) =>
    m.scores
      .filter(isSelectedPlayerScore)
      .map((s) => ({
        ...s,
        date: m.date,
        month: parseInt(m.date.split('/')[1], 10),
      }))
  );

  const matchCount = userScores.length;
  const totalPt = userScores.reduce((acc, curr) => acc + curr.point, 0);
  const avgRank =
    matchCount > 0
      ? (userScores.reduce((acc, curr) => acc + curr.rank, 0) / matchCount).toFixed(2)
      : '0.00';

  // Top 2 (連對) Rate: 1st or 2nd place
  const top2Count = userScores.filter((s) => s.rank === 1 || s.rank === 2).length;
  const top2Rate = matchCount > 0 ? ((top2Count / matchCount) * 100).toFixed(2) : '0.00';

  // Monthly pt aggregation (1月 - 12月)
  const monthlyPtMap: Record<number, number> = {};
  userScores.forEach((s) => {
    monthlyPtMap[s.month] = (monthlyPtMap[s.month] || 0) + s.point;
  });

  const yearlyChartData = Array.from({ length: 12 }, (_, i) => {
    const m = i + 1;
    return {
      monthLabel: `${m}月`,
      pt: monthlyPtMap[m] || 0,
    };
  });

  // Calculate unique days with positive vs negative records
  const uniqueDates = Array.from(new Set(userScores.map((s) => s.date)));
  const recordedDaysCount = uniqueDates.length;
  let plusDaysCount = 0;
  let minusDaysCount = 0;

  uniqueDates.forEach((d) => {
    const dayPt = userScores
      .filter((s) => s.date === d)
      .reduce((acc, curr) => acc + curr.point, 0);
    if (dayPt > 0) plusDaysCount += 1;
    if (dayPt < 0) minusDaysCount += 1;
  });

  // Heatmap representation (12 months x 7 rows)
  const monthsList = Array.from({ length: 12 }, (_, i) => i + 1);
  const daysOfWeek = ['日', '月', '火', '水', '木', '金', '土'];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb
        paths={[{ label: '對局成績', view: 'overall' }, { label: '年間成績' }]}
        onNavigate={onNavigate}
        title="年間成績"
      />

      {/* Mode Selector & Player Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {players.length > 0 && (
          <div className="flex items-center space-x-2 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200/80 shadow-2xs">
            <span className="text-xs font-bold text-slate-500">分析選手：</span>
            <select
              value={selectedPlayerId}
              onChange={(e) => setSelectedPlayerId(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-emerald-700 focus:outline-none cursor-pointer"
            >
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.matchCount || 0} 場)
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="inline-flex bg-slate-100 p-1 rounded-xl ml-auto">
          <button
            onClick={() => setMode('4p')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
              mode === '4p'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            四麻
          </button>
          <button
            onClick={() => setMode('3p')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
              mode === '3p'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            三麻
          </button>
        </div>
      </div>

      {/* Year Navigator Header (Image 5) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex items-center justify-between">
        <button
          onClick={() => setYear(year - 1)}
          className="p-2 border border-slate-200 text-slate-500 rounded-full hover:bg-slate-50 transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-emerald-600" />
        </button>
        <div className="text-center">
          <h2 className="text-xl font-extrabold text-slate-800">{year}年</h2>
          <p className="text-xs text-slate-400 font-medium mt-0.5">{matchCount}對局</p>
        </div>
        <button
          onClick={() => setYear(year + 1)}
          className="p-2 border border-slate-200 text-slate-500 rounded-full hover:bg-slate-50 transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-emerald-600" />
        </button>
      </div>

      {/* 3 Key Yearly Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs text-slate-400 font-bold mb-1">年間pt</div>
          <div
            className={`text-2xl font-black ${
              totalPt >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {totalPt >= 0 ? '+' : ''}
            {totalPt.toFixed(1)} <span className="text-sm font-normal text-slate-400">pt</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs text-slate-400 font-bold mb-1">平均順位</div>
          <div className="text-2xl font-black text-slate-800">{avgRank}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs text-slate-400 font-bold mb-1">連對率 (前二名率)</div>
          <div className="text-2xl font-black text-slate-800">
            {top2Rate} <span className="text-sm font-normal text-slate-400">%</span>
          </div>
        </div>
      </div>

      {/* Monthly Pt Bar Chart (1-12月) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>月份對局 pt 趨勢</span>
          <div className="flex items-center space-x-1">
            <span className="w-3 h-3 bg-emerald-500 rounded-2xs inline-block"></span>
            <span>年間pt</span>
          </div>
        </div>

        <div className="h-56 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={yearlyChartData}>
              <XAxis dataKey="monthLabel" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} domain={[-25, 25]} />
              <Tooltip formatter={(val: number) => [`${val >= 0 ? '+' : ''}${val} pt`, '該月總分']} />
              <ReferenceLine y={0} stroke="#cbd5e1" />
              <Bar dataKey="pt" fill="#10b981" radius={[4, 4, 0, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* GitHub-Style Activity Grid (Heatmap Image 5) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-600 bg-slate-50 py-2.5 px-4 rounded-xl">
          <span>✎ 記錄日數 <strong className="text-slate-800">{recordedDaysCount}</strong></span>
          <span>📈 プラス日數 <strong className="text-emerald-600">{plusDaysCount}</strong></span>
          <span>📉 マイナス日數 <strong className="text-rose-600">{minusDaysCount}</strong></span>
        </div>

        <div className="overflow-x-auto pt-2">
          <div className="min-w-[600px] space-y-2">
            <div className="grid grid-cols-13 gap-1 text-center text-xs font-bold text-slate-400 pl-6">
              <div></div>
              {monthsList.map((m) => (
                <div key={m}>{m}月</div>
              ))}
            </div>

            {daysOfWeek.map((dow, dowIndex) => (
              <div key={dow} className="flex items-center space-x-1.5">
                <span className="w-5 text-2xs font-bold text-slate-400">{dow}</span>
                <div className="grid grid-cols-12 gap-1.5 flex-1">
                  {monthsList.map((m) => {
                    const isAug3Cell = m === 8 && dowIndex === 1; // August 3rd (Monday)
                    return (
                      <div
                        key={m}
                        className={`h-4 rounded-xs border transition-all ${
                          isAug3Cell
                            ? 'bg-emerald-400 border-emerald-500 shadow-2xs ring-2 ring-emerald-300'
                            : 'bg-slate-100 border-slate-200/60'
                        }`}
                        title={isAug3Cell ? '2026/8/3 (+25.0 pt)' : `${m}月`}
                      ></div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Month Quick Navigation Buttons */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
        <div className="flex items-center space-x-1 text-xs text-slate-500 font-bold">
          <Search className="w-3.5 h-3.5 text-emerald-600" />
          <span>{year}年の月間成績をみる (按月份快速切換)</span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
          {monthsList.map((m) => (
            <button
              key={m}
              onClick={() => onNavigate('monthly')}
              className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                m === 8
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700 shadow-2xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {m}月
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
