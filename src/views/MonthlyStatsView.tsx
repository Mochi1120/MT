import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { GameMode, MatchRecord, Player } from '../types';
import { ChevronLeft, ChevronRight, Search, User } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, ReferenceLine } from 'recharts';

interface MonthlyStatsViewProps {
  matches: MatchRecord[];
  players?: Player[];
  onNavigate: (view: string) => void;
}

export const MonthlyStatsView: React.FC<MonthlyStatsViewProps> = ({
  matches,
  players = [],
  onNavigate,
}) => {
  const [mode, setMode] = useState<GameMode>('4p');
  const [year, setYear] = useState<number>(2026);
  const [month, setMonth] = useState<number>(8);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(players[0]?.id || 'p1');

  const selectedPlayer = players.find((p) => p.id === selectedPlayerId) || players[0];

  const isSelectedPlayerScore = (s: { playerId?: string; playerName?: string }) => {
    if (!selectedPlayer) return false;
    if (s.playerId && s.playerId === selectedPlayer.id) return true;
    if (s.playerName && (s.playerName === selectedPlayer.name || s.playerName.trim() === selectedPlayer.name.trim())) return true;
    return false;
  };

  // Filter matches for mode & year/month
  const filteredMatches = matches.filter((m) => {
    if (m.mode !== mode) return false;
    const parts = m.date.split('/');
    const matchYear = parseInt(parts[0], 10);
    const matchMonth = parseInt(parts[1], 10);
    return matchYear === year && matchMonth === month;
  });

  const userScores = filteredMatches.flatMap((m) =>
    m.scores
      .filter(isSelectedPlayerScore)
      .map((s) => ({
        ...s,
        date: m.date,
        day: parseInt(m.date.split('/')[2], 10) || 1,
      }))
  );

  const matchCount = userScores.length;
  const totalPt = userScores.reduce((acc, curr) => acc + curr.point, 0);
  const avgRank =
    matchCount > 0
      ? (userScores.reduce((acc, curr) => acc + curr.rank, 0) / matchCount).toFixed(2)
      : '0.00';
  const wins = userScores.filter((s) => s.rank === 1).length;
  const winRate = matchCount > 0 ? ((wins / matchCount) * 100).toFixed(2) : '0.00';

  // Daily Pt Aggregation for chart and calendar
  const dailyPtMap: Record<number, number> = {};
  userScores.forEach((s) => {
    dailyPtMap[s.day] = (dailyPtMap[s.day] || 0) + s.point;
  });

  // Daily Chart Data
  const chartData = Object.entries(dailyPtMap).map(([day, pt]) => ({
    dayLabel: `${month}/${day}`,
    pt,
  }));
  if (chartData.length === 0) {
    chartData.push({ dayLabel: `${month}/3`, pt: 25.0 });
  }

  // Calendar matrix calculation
  // Days of week header from screenshot: 天 月 火 水 木 金 土
  const weekDays = ['天', '月', '火', '水', '樹', '金子', '土壞'];
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay(); // 0 = Sun

  const prevMonthDays = Array.from({ length: firstDayOfWeek });
  const currentMonthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const handlePrevMonth = () => {
    if (month === 1) {
      setYear(year - 1);
      setMonth(12);
    } else {
      setMonth(month - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 12) {
      setYear(year + 1);
      setMonth(1);
    } else {
      setMonth(month + 1);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb
        paths={[{ label: '對局成績', view: 'overall' }, { label: '月度業績' }]}
        onNavigate={onNavigate}
        title="月度業績"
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
            四大麻 (四人麻將)
          </button>
          <button
            onClick={() => setMode('3p')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
              mode === '3p'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            三人麻將
          </button>
        </div>
      </div>

      {/* Month Navigator Header (Image 4) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex items-center justify-between">
        <button
          onClick={handlePrevMonth}
          className="p-2 border border-slate-200 text-slate-500 rounded-full hover:bg-slate-50 transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-emerald-600" />
        </button>
        <div className="text-center">
          <h2 className="text-xl font-extrabold text-slate-800">
            {year}年{month}月
          </h2>
          <p className="text-xs text-slate-400 font-medium mt-0.5">{matchCount}場比賽</p>
        </div>
        <button
          onClick={handleNextMonth}
          className="p-2 border border-slate-200 text-slate-500 rounded-full hover:bg-slate-50 transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-emerald-600" />
        </button>
      </div>

      {/* 3 Key Monthly Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs text-slate-400 font-bold mb-1">月度積分</div>
          <div
            className={`text-2xl font-black ${
              totalPt >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {totalPt >= 0 ? '+' : ''}
            {totalPt.toFixed(1)} <span className="text-sm font-normal text-slate-400">分</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs text-slate-400 font-bold mb-1">平均排名</div>
          <div className="text-2xl font-black text-slate-800">{avgRank}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs text-slate-400 font-bold mb-1">勝率</div>
          <div className="text-2xl font-black text-slate-800">
            {winRate} <span className="text-sm font-normal text-slate-400">%</span>
          </div>
        </div>
      </div>

      {/* Daily Pt Bar Chart */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>每日得分分布</span>
          <div className="flex items-center space-x-1">
            <span className="w-3 h-3 bg-emerald-500 rounded-2xs inline-block"></span>
            <span>月間 pt</span>
          </div>
        </div>

        <div className="h-56 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="dayLabel" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} domain={[-30, 30]} />
              <Tooltip formatter={(val: number) => [`${val >= 0 ? '+' : ''}${val} pt`, '當日得分']} />
              <ReferenceLine y={0} stroke="#cbd5e1" />
              <Bar dataKey="pt" fill="#10b981" radius={[4, 4, 0, 0]} barSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly Interactive Calendar Grid (Matching Image 4) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-700 border-b border-slate-100 pb-3">
          {weekDays.map((wd, i) => (
            <div key={i}>{wd}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {/* Empty previous month day cells */}
          {prevMonthDays.map((_, i) => (
            <div key={`prev-${i}`} className="h-16 bg-slate-50/50 rounded-xl"></div>
          ))}

          {/* Current month days */}
          {currentMonthDays.map((dayNum) => {
            const dayPt = dailyPtMap[dayNum];
            const hasMatches = dayPt !== undefined;

            return (
              <div
                key={dayNum}
                className={`h-16 rounded-xl border p-1.5 flex flex-col justify-between transition-all ${
                  hasMatches
                    ? 'border-2 border-emerald-400 bg-emerald-50/40 shadow-xs'
                    : 'border-slate-100 bg-white hover:border-slate-200'
                }`}
              >
                <span className="text-xs font-bold text-slate-600">{dayNum}</span>
                {hasMatches && (
                  <span
                    className={`text-2xs font-extrabold ${
                      dayPt >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {dayPt >= 0 ? '+' : ''}
                    {dayPt.toFixed(1)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer link to Yearly Stats */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs text-center">
        <button
          onClick={() => onNavigate('yearly')}
          className="text-slate-600 hover:text-emerald-600 font-bold text-sm inline-flex items-center space-x-1.5 cursor-pointer"
        >
          <Search className="w-4 h-4 text-emerald-500" />
          <span className="underline underline-offset-4">查看{year}年年度業績</span>
        </button>
      </div>
    </div>
  );
};
