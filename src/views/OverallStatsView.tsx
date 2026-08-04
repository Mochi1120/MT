import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { GameMode, MatchRecord, Player } from '../types';
import { User, Edit3, ExternalLink } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';

interface OverallStatsViewProps {
  matches: MatchRecord[];
  players: Player[];
  onNavigate: (view: string) => void;
}

export const OverallStatsView: React.FC<OverallStatsViewProps> = ({
  matches,
  players,
  onNavigate,
}) => {
  const [mode, setMode] = useState<GameMode>('4p');
  const [timeFilter, setTimeFilter] = useState<'3m' | '6m' | '12m' | 'all'>('all');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(players[0]?.id || 'p1');

  const selectedPlayer = players.find((p) => p.id === selectedPlayerId) || players[0];

  const isSelectedPlayerScore = (s: { playerId?: string; playerName?: string }) => {
    if (!selectedPlayer) return false;
    if (s.playerId && s.playerId === selectedPlayer.id) return true;
    if (s.playerName && (s.playerName === selectedPlayer.name || s.playerName.trim() === selectedPlayer.name.trim())) return true;
    return false;
  };

  // Filter matches by mode (4p vs 3p)
  const filteredMatches = matches.filter((m) => m.mode === mode);

  // Extract selected player's game scores
  const userScores = filteredMatches.flatMap((m) =>
    m.scores
      .filter(isSelectedPlayerScore)
      .map((s) => ({
        ...s,
        matchId: m.id,
        date: m.date,
        time: m.time,
        ruleName: m.ruleName,
        allScores: m.scores,
      }))
  );

  const matchCount = userScores.length;
  const totalPt = userScores.reduce((acc, curr) => acc + curr.point, 0);
  const avgRankNum =
    matchCount > 0
      ? userScores.reduce((acc, curr) => acc + curr.rank, 0) / matchCount
      : 0;
  const avgRank = avgRankNum > 0 ? avgRankNum.toFixed(2) : '-';

  const rank1Count = userScores.filter((s) => s.rank === 1).length;
  const rank2Count = userScores.filter((s) => s.rank === 2).length;
  const rank3Count = userScores.filter((s) => s.rank === 3).length;
  const rank4Count = userScores.filter((s) => s.rank === 4).length;

  const winRate =
    matchCount > 0 ? ((rank1Count / matchCount) * 100).toFixed(2) : '0.00';

  // Overall Pt Trend Data
  let runningPt = 0;
  const trendData = userScores.map((s, idx) => {
    runningPt += s.point;
    return {
      index: idx + 1,
      date: s.date,
      pt: runningPt,
    };
  });
  if (trendData.length === 0) {
    trendData.push({ index: 0, date: '開始', pt: 0 });
  }

  // Rank Pie Data
  const pieData = [
    { name: '第一名', value: rank1Count, color: '#059669' },
    { name: '第二名', value: rank2Count, color: '#10b981' },
    { name: '第三名', value: rank3Count, color: '#f59e0b' },
    { name: '第四名', value: rank4Count, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  // Seats statistics
  const seatsMap = {
    east: { label: '東方', count: 0, totalRank: 0, totalPt: 0 },
    south: { label: '南方', count: 0, totalRank: 0, totalPt: 0 },
    west: { label: '西方', count: 0, totalRank: 0, totalPt: 0 },
    north: { label: '北方', count: 0, totalRank: 0, totalPt: 0 },
  };

  userScores.forEach((s) => {
    const seatKey = s.seat || 'north';
    if (seatsMap[seatKey]) {
      seatsMap[seatKey].count += 1;
      seatsMap[seatKey].totalRank += s.rank;
      seatsMap[seatKey].totalPt += s.point;
    }
  });

  const radarData = [
    { seat: '東', value: seatsMap.east.count },
    { seat: '南', value: seatsMap.south.count },
    { seat: '西', value: seatsMap.west.count },
    { seat: '北', value: seatsMap.north.count },
  ];

  // Highest / Lowest Raw Score
  const rawScoresList = userScores.map((s) => ({ score: s.rawScore, date: s.date }));
  rawScoresList.sort((a, b) => b.score - a.score);
  const highest = rawScoresList[0] || { score: 60000, date: '2026/8/3' };
  const lowest = rawScoresList[rawScoresList.length - 1] || { score: 5000, date: '2026/8/3' };

  // Calculate dynamic rival statistics against selected player
  const rivalStatsMap: Record<string, { name: string; games: number; pt: number }> = {};
  filteredMatches.forEach((m) => {
    const hasSelected = m.scores.some(isSelectedPlayerScore);
    if (hasSelected) {
      m.scores.forEach((s) => {
        if (!isSelectedPlayerScore(s)) {
          const rName = s.playerName || '未知選手';
          if (!rivalStatsMap[rName]) {
            rivalStatsMap[rName] = { name: rName, games: 0, pt: 0 };
          }
          rivalStatsMap[rName].games += 1;
          rivalStatsMap[rName].pt += s.point;
        }
      });
    }
  });
  const rivalData = Object.values(rivalStatsMap).sort((a, b) => b.pt - a.pt);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb
        paths={[{ label: '對局成績', view: 'overall' }, { label: '整體結果' }]}
        onNavigate={onNavigate}
        title={mode === '4p' ? '四人麻將比賽結果' : '三人麻將比賽結果'}
      />

      {/* Mode Selector & Player Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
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

        <div className="inline-flex bg-slate-100 p-1 rounded-xl">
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

      {/* User Info Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-full bg-emerald-50 border-2 border-emerald-500/30 flex items-center justify-center text-slate-400 text-2xl font-black text-emerald-600">
            {selectedPlayer?.name ? selectedPlayer.name.slice(0, 1) : <User className="w-7 h-7 text-slate-500" />}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-slate-800">{selectedPlayer?.name}</h2>
              <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-2xs font-extrabold rounded-full">
                目前選擇
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              報名日期：{selectedPlayer?.createdAt || '2026年8月3日'}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedPlayerId}
            onChange={(e) => setSelectedPlayerId(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {players.map((p) => (
              <option key={p.id} value={p.id}>
                切換選手: {p.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => onNavigate('players')}
            className="p-2 text-slate-400 hover:text-emerald-600 rounded-xl hover:bg-slate-50 transition-colors"
            title="選手管理"
          >
            <Edit3 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 4 Key Stat Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs text-slate-400 font-semibold mb-1">歷史對局半莊總數</div>
          <div className="text-xl sm:text-2xl font-black text-slate-800">
            {matchCount} <span className="text-xs font-normal text-slate-400">對局</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs text-slate-400 font-semibold mb-1">總得分</div>
          <div
            className={`text-xl sm:text-2xl font-black ${
              totalPt >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {totalPt >= 0 ? '+' : ''}
            {totalPt.toFixed(1)} <span className="text-xs font-normal text-slate-400">pt</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs text-slate-400 font-semibold mb-1">平均排名</div>
          <div className="text-xl sm:text-2xl font-black text-slate-800">
            {avgRank} <span className="text-xs font-normal text-slate-400">位</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="text-xs text-slate-400 font-semibold mb-1">勝率</div>
          <div className="text-xl sm:text-2xl font-black text-slate-800">
            {winRate} <span className="text-xs font-normal text-slate-400">%</span>
          </div>
        </div>
      </div>

      {/* 整體得分趨勢 (Line Chart) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-slate-800 text-base">整體得分趨勢</h3>
          <div className="flex space-x-1 text-xs">
            {(['3m', '6m', '12m', 'all'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setTimeFilter(filter)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                  timeFilter === filter
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {filter === '3m'
                  ? '3個月'
                  : filter === '6m'
                  ? '6個月'
                  : filter === '12m'
                  ? '12個月'
                  : '所有期間'}
              </button>
            ))}
          </div>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <ReferenceLine y={0} stroke="#cbd5e1" strokeDasharray="3 3" />
              <XAxis dataKey="index" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
              <Tooltip
                formatter={(val: number) => [`${val >= 0 ? '+' : ''}${typeof val === 'number' ? val.toFixed(1) : val} pt`, '累積分數']}
                labelFormatter={(lbl) => `對局第 ${lbl} 場`}
                contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}
              />
              <Line
                type="linear"
                dataKey="pt"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#059669', stroke: '#ffffff', strokeWidth: 1.5 }}
                activeDot={{ r: 7, fill: '#047857' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 排名和結果 (Donut & Ranking List) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <h3 className="font-extrabold text-slate-800 text-base">排名和結果</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* Donut Chart */}
          <div className="h-48 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData.length > 0 ? pieData : [{ name: '無對局', value: 1, color: '#e2e8f0' }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xs text-slate-400">平均順位</span>
              <span className="text-2xl font-black text-slate-800">{avgRank}</span>
            </div>
          </div>

          {/* Ranking Details Table */}
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-600 font-medium">第一名</span>
              <span className="font-bold text-slate-800">
                {matchCount > 0 ? ((rank1Count / matchCount) * 100).toFixed(1) : '0.0'}% ({rank1Count} 次)
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-600 font-medium">第二名</span>
              <span className="font-bold text-slate-800">
                {matchCount > 0 ? ((rank2Count / matchCount) * 100).toFixed(1) : '0.0'}% ({rank2Count} 次)
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-600 font-medium">第三名</span>
              <span className="font-bold text-slate-800">
                {matchCount > 0 ? ((rank3Count / matchCount) * 100).toFixed(1) : '0.0'}% ({rank3Count} 次)
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-600 font-medium">第四名</span>
              <span className="font-bold text-slate-800">
                {matchCount > 0 ? ((rank4Count / matchCount) * 100).toFixed(1) : '0.0'}% ({rank4Count} 次)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 家庭表演 / 座位成績 (Seating radar and 4 seat cards) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <h3 className="font-extrabold text-slate-800 text-base">座位與門風對局成績</h3>

        <div className="h-48 w-full max-w-sm mx-auto">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="seat" stroke="#64748b" />
              <PolarRadiusAxis />
              <Radar dataKey="value" stroke="#10b981" fill="#10b981" fillOpacity={0.4} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {Object.entries(seatsMap).map(([key, item]) => {
            const avg =
              item.count > 0 ? (item.totalRank / item.count).toFixed(2) : '-';
            return (
              <div
                key={key}
                className="p-3 border border-slate-100 rounded-xl bg-slate-50/50 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-extrabold text-slate-800 text-sm mr-2">{item.label}</span>
                  <span className="text-slate-400">{item.count} 場比賽</span>
                  <div className="text-slate-500 mt-1">
                    平均排名: <span className="font-bold text-slate-800">{avg !== '-' ? `第${avg}名` : '-'}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-slate-400">總分</div>
                  <div className="font-bold text-emerald-600 text-sm">
                    {item.totalPt >= 0 ? '+' : ''}
                    {item.totalPt.toFixed(1)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 前五名逐場紀錄 / 對手戰績排行榜 */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <h3 className="font-extrabold text-slate-800 text-base">同桌對手戰績總計</h3>

        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={rivalData}>
              <XAxis type="number" stroke="#94a3b8" fontSize={12} />
              <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={12} width={60} />
              <Tooltip />
              <Bar dataKey="pt" fill="#10b981" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2 pt-2 text-xs">
          {rivalData.map((r, i) => (
            <div key={i} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg">
              <span className="font-bold text-slate-800">{r.name}</span>
              <div className="space-x-4 text-slate-500">
                <span>對局數 {r.games}</span>
                <span className="font-bold text-emerald-600">+{r.pt.toFixed(1)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 最高分 / 最低分 */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
        <h3 className="font-extrabold text-slate-800 text-base">最高分 / 最低分紀錄</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/30 flex items-center justify-between">
            <div>
              <div className="text-xs text-emerald-800 font-bold">最高分 (點數)</div>
              <div className="text-xl font-black text-emerald-600 mt-1">
                {highest.score.toLocaleString()} <span className="text-xs font-normal">分</span>
              </div>
              <div className="text-2xs text-slate-400 mt-0.5">{highest.date}</div>
            </div>
            <button
              onClick={() => onNavigate('match_list')}
              className="text-xs text-emerald-700 font-semibold hover:underline flex items-center space-x-0.5"
            >
              <span>觀察對局</span>
              <ExternalLink className="w-3 h-3 ml-0.5" />
            </button>
          </div>

          <div className="p-4 rounded-xl border border-rose-100 bg-rose-50/30 flex items-center justify-between">
            <div>
              <div className="text-xs text-rose-800 font-bold">最低分 (點數)</div>
              <div className="text-xl font-black text-rose-600 mt-1">
                {lowest.score.toLocaleString()} <span className="text-xs font-normal">分</span>
              </div>
              <div className="text-2xs text-slate-400 mt-0.5">{lowest.date}</div>
            </div>
            <button
              onClick={() => onNavigate('match_list')}
              className="text-xs text-rose-700 font-semibold hover:underline flex items-center space-x-0.5"
            >
              <span>觀察對局</span>
              <ExternalLink className="w-3 h-3 ml-0.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
