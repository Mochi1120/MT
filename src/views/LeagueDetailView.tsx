import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { League, Player, MatchRecord, MahjongRule } from '../types';
import {
  Trophy,
  Plus,
  Download,
  Settings,
  Info,
  Calendar,
  Layers,
  FileText,
  Trash2,
  ChevronRight,
  TrendingUp,
  RotateCcw,
} from 'lucide-react';

interface LeagueDetailViewProps {
  league: League;
  players: Player[];
  matches: MatchRecord[];
  rules: MahjongRule[];
  onNavigate: (view: string) => void;
  onOpenRecordMatch: () => void;
  onDeleteMatch?: (matchId: string) => void;
  onRestoreMatch?: () => void;
  deletedMatchesCount?: number;
}

export const LeagueDetailView: React.FC<LeagueDetailViewProps> = ({
  league,
  players,
  matches,
  rules,
  onNavigate,
  onOpenRecordMatch,
  onDeleteMatch,
  onRestoreMatch,
  deletedMatchesCount = 0,
}) => {
  const [chartMode, setChartMode] = useState<'match' | 'date'>('match');
  const [sortOrder, setSortOrder] = useState<'oldest' | 'newest'>('oldest');
  const [hoveredStepIndex, setHoveredStepIndex] = useState<number | null>(null);

  // Filter players for this league
  const leaguePlayers =
    league.playerIds && league.playerIds.length > 0
      ? players.filter((p) => league.playerIds!.includes(p.id))
      : players.slice(0, league.participantCount || 4);

  // Filter matches for this league (matches containing scores of league players or with rule/mode match)
  const leagueMatches = matches.filter((m) => {
    if (m.mode !== league.mode) return false;
    // Check if match players intersect with league players
    const matchPlayerNames = new Set(m.scores.map((s) => s.playerName || s.playerId));
    const leaguePlayerNames = new Set(leaguePlayers.map((p) => p.name));
    let matchCount = 0;
    matchPlayerNames.forEach((name) => {
      if (leaguePlayerNames.has(name)) matchCount++;
    });
    return matchCount >= 2;
  });

  // Calculate Standings
  const standings = leaguePlayers.map((p) => {
    const pScores = leagueMatches.flatMap((m) =>
      m.scores.filter((s) => s.playerId === p.id || s.playerName === p.name)
    );
    const totalPt = pScores.reduce((acc, curr) => acc + curr.point, 0);
    const totalGames = pScores.length;
    const rank1Count = pScores.filter((s) => s.rank === 1).length;
    const rank2Count = pScores.filter((s) => s.rank === 2).length;
    const rank3Count = pScores.filter((s) => s.rank === 3).length;
    const rank4Count = pScores.filter((s) => s.rank === 4).length;
    const maxScore = pScores.reduce((max, curr) => Math.max(max, curr.rawScore), 0);

    return {
      player: p,
      totalPt,
      totalGames,
      rank1Count,
      rank2Count,
      rank3Count,
      rank4Count,
      maxScore,
    };
  });

  standings.sort((a, b) => b.totalPt - a.totalPt);

  // Sort matches for League matches history table
  const sortedLeagueMatches = [...leagueMatches].sort((a, b) => {
    return sortOrder === 'oldest'
      ? a.id.localeCompare(b.id)
      : b.id.localeCompare(a.id);
  });

  // Color palette for chart lines
  const playerColors = ['#ef4444', '#3b82f6', '#eab308', '#22c55e', '#a855f7', '#ec4899'];

  // Compute chart trend data for each player
  const sortedMatchesChronological = [...leagueMatches].sort((a, b) =>
    a.id.localeCompare(b.id)
  );

  const playerTrends = leaguePlayers.map((p) => {
    let currentCumulative = 0;
    const history = [0]; // Start at 0 pt
    sortedMatchesChronological.forEach((m) => {
      const scoreObj = m.scores.find(
        (s) => s.playerId === p.id || s.playerName === p.name
      );
      if (scoreObj) {
        currentCumulative += scoreObj.point;
      }
      history.push(currentCumulative);
    });
    return {
      player: p,
      history,
    };
  });

  // Calculate min and max pt values for chart scaling
  const allPts: number[] = [0];
  playerTrends.forEach((pt) => {
    allPts.push(...pt.history);
  });
  let maxPt = Math.max(30, Math.ceil(Math.max(...allPts) / 10) * 10);
  let minPt = Math.min(-30, Math.floor(Math.min(...allPts) / 10) * 10);
  if (maxPt === minPt) {
    maxPt += 20;
    minPt -= 20;
  }
  const ptRange = maxPt - minPt;

  // SVG Chart dimensions
  const svgWidth = 500;
  const svgHeight = 180;
  const padLeft = 45;
  const padRight = 25;
  const padTop = 20;
  const padBottom = 30;
  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  const stepsCount = sortedMatchesChronological.length;

  const getY = (ptVal: number) => {
    return padTop + chartH * (1 - (ptVal - minPt) / ptRange);
  };

  const getX = (stepIndex: number) => {
    if (stepsCount === 0) return padLeft + chartW / 2;
    return padLeft + (stepIndex / stepsCount) * chartW;
  };

  const zeroY = getY(0);

  const activeStep = hoveredStepIndex;

  const activeStepScores =
    activeStep !== null
      ? playerTrends
          .map((pt, pIdx) => ({
            playerName: pt.player.name,
            color: playerColors[pIdx % playerColors.length],
            pt: pt.history[activeStep] !== undefined ? pt.history[activeStep] : 0,
          }))
          .sort((a, b) => b.pt - a.pt)
      : [];

  // Compute title stats
  const topScorePlayer = standings.reduce(
    (prev, curr) => (curr.maxScore > prev.maxScore ? curr : prev),
    { maxScore: 0, player: { name: '-' } }
  );

  const topAvoidLastPlayer = standings.reduce(
    (prev, curr) => {
      if (curr.totalGames === 0) return prev;
      const rate = ((curr.totalGames - curr.rank4Count) / curr.totalGames) * 100;
      return rate > prev.rate ? { rate, player: curr.player } : prev;
    },
    { rate: -1, player: { name: '-' } }
  );

  const topRenteiPlayer = standings.reduce(
    (prev, curr) => {
      if (curr.totalGames === 0) return prev;
      const rate = ((curr.rank1Count + curr.rank2Count) / curr.totalGames) * 100;
      return rate > prev.rate ? { rate, player: curr.player } : prev;
    },
    { rate: -1, player: { name: '-' } }
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      {/* Breadcrumb */}
      <Breadcrumb
        paths={[
          { label: '聯賽一覽', view: 'league_list' },
          { label: league.name },
        ]}
        onNavigate={onNavigate}
        title={league.name}
      />

      {/* Header Banner Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs text-center space-y-3 relative">
        <h1 className="text-2xl font-black text-slate-800 tracking-tight">{league.name}</h1>
        <div className="flex items-center justify-center space-x-4 text-xs font-semibold text-slate-500">
          <span className="flex items-center space-x-1">
            <Layers className="w-3.5 h-3.5 text-emerald-600" />
            <span>對戰數: {leagueMatches.length}</span>
          </span>
          <span>|</span>
          <span className="flex items-center space-x-1">
            <FileText className="w-3.5 h-3.5 text-emerald-600" />
            <span>{league.ruleName}</span>
          </span>
        </div>

        {/* Primary Action Button: Record Match Score & Restore Button */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenRecordMatch}
            className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-sm rounded-2xl shadow-md transition-all flex items-center space-x-2 cursor-pointer active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>+ 新增對局紀錄</span>
          </button>

          {onRestoreMatch && deletedMatchesCount > 0 && (
            <button
              type="button"
              onClick={onRestoreMatch}
              className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm rounded-2xl shadow-md transition-all flex items-center space-x-2 cursor-pointer active:scale-98 animate-in fade-in"
              title="復原最近刪除的對局紀錄"
            >
              <RotateCcw className="w-4 h-4" />
              <span>復原誤刪 ({deletedMatchesCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Section 1: 順位表 (Standings Table) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-emerald-500 pb-2">
          <h2 className="text-base font-extrabold text-slate-800 flex items-center space-x-2">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>順位表</span>
          </h2>
          <div className="flex items-center space-x-3 text-xs font-semibold text-slate-500">
            <span>總對局數: {leagueMatches.length}</span>
            <button
              onClick={() => alert('導出順位表數據')}
              className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600"
              title="下載/導出數據"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-bold bg-slate-50/50">
                <th className="py-2.5 px-3 text-center">順位</th>
                <th className="py-2.5 px-3">プレイヤー</th>
                <th className="py-2.5 px-3 text-right">綜合pt</th>
                <th className="py-2.5 px-3 text-center">1位</th>
                <th className="py-2.5 px-3 text-center">2位</th>
                <th className="py-2.5 px-3 text-center">3位</th>
                {league.mode === '4p' && <th className="py-2.5 px-3 text-center">4位</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {standings.map((st, idx) => (
                <tr key={st.player.id} className="hover:bg-slate-50/80 transition-colors font-medium">
                  <td className="py-2.5 px-3 text-center font-bold text-slate-700">
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-3 font-extrabold text-slate-800">
                    {st.player.name}
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right font-mono font-extrabold text-sm ${
                      st.totalPt >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {st.totalPt >= 0 ? '+' : ''}
                    {st.totalPt.toFixed(1)}
                  </td>
                  <td className="py-2.5 px-3 text-center font-bold text-slate-700">{st.rank1Count}</td>
                  <td className="py-2.5 px-3 text-center font-bold text-slate-700">{st.rank2Count}</td>
                  <td className="py-2.5 px-3 text-center font-bold text-slate-700">{st.rank3Count}</td>
                  {league.mode === '4p' && (
                    <td className="py-2.5 px-3 text-center font-bold text-slate-700">{st.rank4Count}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center space-x-1 text-[11px] text-slate-400 font-medium pt-1">
          <Info className="w-3.5 h-3.5 text-slate-400" />
          <span>點擊球員名稱可顯示個人戰績 (Last迴避率)</span>
        </div>
      </div>

      {/* Section 2: 綜合pt推移 (Cumulative pt Trend) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-emerald-500 pb-2">
          <h2 className="text-base font-extrabold text-slate-800 flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span>綜合pt推移</span>
          </h2>
          <div className="flex items-center space-x-1 bg-slate-100 p-0.5 rounded-xl text-xs font-bold">
            <button
              onClick={() => setChartMode('match')}
              className={`px-3 py-1 rounded-lg transition-all ${
                chartMode === 'match'
                  ? 'bg-emerald-500 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              對局
            </button>
            <button
              onClick={() => setChartMode('date')}
              className={`px-3 py-1 rounded-lg transition-all ${
                chartMode === 'date'
                  ? 'bg-emerald-500 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              日付
            </button>
          </div>
        </div>

        {/* Chart Visualization */}
        <div className="h-52 w-full bg-slate-50/50 rounded-xl border border-slate-100 flex flex-col items-center justify-center p-2 relative overflow-hidden">
          {leagueMatches.length === 0 ? (
            <div className="text-center text-xs text-slate-400">
              對局數據不足，尚無法繪製走勢圖。新增對局紀錄後即時更新！
            </div>
          ) : (
            <div className="w-full h-full relative">
              <svg
                className="w-full h-full"
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                onMouseLeave={() => setHoveredStepIndex(null)}
              >
                {/* Grid horizontal lines */}
                <line
                  x1={padLeft}
                  y1={zeroY}
                  x2={svgWidth - padRight}
                  y2={zeroY}
                  stroke="#cbd5e1"
                  strokeDasharray="4 4"
                  strokeWidth="1.5"
                />
                <text
                  x={padLeft - 6}
                  y={zeroY + 4}
                  textAnchor="end"
                  className="text-[10px] fill-slate-400 font-bold"
                >
                  0
                </text>
                <text
                  x={padLeft - 6}
                  y={getY(maxPt) + 4}
                  textAnchor="end"
                  className="text-[10px] fill-slate-400 font-bold"
                >
                  {maxPt > 0 ? `+${maxPt.toFixed(0)}` : maxPt.toFixed(0)}
                </text>
                <text
                  x={padLeft - 6}
                  y={getY(minPt) + 4}
                  textAnchor="end"
                  className="text-[10px] fill-slate-400 font-bold"
                >
                  {minPt.toFixed(0)}
                </text>

                {/* Vertical line for active step */}
                {activeStep !== null && (
                  <line
                    x1={getX(activeStep)}
                    y1={padTop}
                    x2={getX(activeStep)}
                    y2={svgHeight - padBottom}
                    stroke="#94a3b8"
                    strokeDasharray="3 3"
                    strokeWidth="1.5"
                  />
                )}

                {/* X Axis Step Labels */}
                <text
                  x={padLeft}
                  y={svgHeight - 8}
                  textAnchor="middle"
                  className="text-[10px] fill-slate-400 font-bold"
                >
                  Start
                </text>
                {sortedMatchesChronological.map((m, idx) => (
                  <text
                    key={m.id}
                    x={getX(idx + 1)}
                    y={svgHeight - 8}
                    textAnchor="middle"
                    className="text-[10px] fill-slate-400 font-bold"
                  >
                    {chartMode === 'date' ? m.date : `局${idx + 1}`}
                  </text>
                ))}

                {/* Polylines and points for ALL players */}
                {playerTrends.map((pt, pIdx) => {
                  const color = playerColors[pIdx % playerColors.length];
                  const pointsStr = pt.history
                    .map((val, stepIdx) => `${getX(stepIdx)},${getY(val)}`)
                    .join(' ');

                  return (
                    <g key={pt.player.id}>
                      <polyline
                        fill="none"
                        stroke={color}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={pointsStr}
                      />
                      {pt.history.map((val, stepIdx) => {
                        const isHighlighted = activeStep === stepIdx;
                        return (
                          <circle
                            key={stepIdx}
                            cx={getX(stepIdx)}
                            cy={getY(val)}
                            r={isHighlighted ? '5' : '3.5'}
                            fill={color}
                            stroke="#ffffff"
                            strokeWidth={isHighlighted ? '2' : '1.5'}
                          />
                        );
                      })}
                    </g>
                  );
                })}

                {/* Hover Hit Areas */}
                {Array.from({ length: stepsCount + 1 }).map((_, stepIdx) => {
                  const x = getX(stepIdx);
                  const stepW = stepsCount > 0 ? chartW / stepsCount : chartW;
                  return (
                    <rect
                      key={stepIdx}
                      x={x - stepW / 2}
                      y={0}
                      width={stepW}
                      height={svgHeight}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredStepIndex(stepIdx)}
                    />
                  );
                })}
              </svg>

              {/* Floating Tooltip Popup Card */}
              {activeStep !== null && activeStepScores.length > 0 && (
                <div
                  className="absolute bg-white/95 backdrop-blur-xs rounded-2xl p-3 border border-slate-200/90 shadow-xl z-10 pointer-events-none transition-all duration-150 min-w-[130px]"
                  style={{
                    left: `${Math.min(
                      Math.max((getX(activeStep) / svgWidth) * 100, 22),
                      78
                    )}%`,
                    top: '38%',
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <div className="text-xs font-black text-slate-800 border-b border-slate-100 pb-1 mb-1.5">
                    {activeStep === 0 ? '對局開始' : `${activeStep}對局目`}
                  </div>
                  <div className="space-y-1 text-xs">
                    {activeStepScores.map((item) => (
                      <div
                        key={item.playerName}
                        className="flex items-center space-x-1.5 text-slate-700 font-bold"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                          style={{ backgroundColor: item.color }}
                        ></span>
                        <span className="font-bold text-slate-800">{item.playerName}:</span>
                        <span className="font-mono font-extrabold ml-auto text-slate-900">
                          {item.pt > 0 ? `${item.pt.toFixed(1)}pt` : `${item.pt.toFixed(1)}pt`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-slate-700 pt-1">
          {leaguePlayers.map((p, i) => (
            <div key={p.id} className="flex items-center space-x-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block shadow-2xs"
                style={{ backgroundColor: playerColors[i % playerColors.length] }}
              ></span>
              <span>{p.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: タイトル (Titles & Highlights) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-emerald-500 pb-2">
          <h2 className="text-base font-extrabold text-slate-800">タイトル</h2>
          <button
            onClick={() => alert('聯賽標題設定')}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center space-x-1"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>設定</span>
          </button>
        </div>

        <div className="space-y-3 text-xs font-semibold">
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-slate-700">最高得點</span>
            <div className="flex items-center space-x-2">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-slate-800 font-extrabold">
                {topScorePlayer.maxScore > 0 ? `${topScorePlayer.player.name} (${topScorePlayer.maxScore.toLocaleString()} 点)` : '- 点'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-slate-700">Last迴避率</span>
            <div className="flex items-center space-x-2">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-slate-800 font-extrabold">
                {topAvoidLastPlayer.rate >= 0 ? `${topAvoidLastPlayer.player.name} (${topAvoidLastPlayer.rate.toFixed(1)}%)` : '- %'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between py-2">
            <span className="text-slate-700">連對率</span>
            <div className="flex items-center space-x-2">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-slate-800 font-extrabold">
                {topRenteiPlayer.rate >= 0 ? `${topRenteiPlayer.player.name} (${topRenteiPlayer.rate.toFixed(1)}%)` : '- %'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: リーグ戰一覽 (League Match List) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-emerald-500 pb-2 flex-wrap gap-2">
          <h2 className="text-base font-extrabold text-slate-800">リーグ戰一覽</h2>
          <div className="flex items-center space-x-2">
            {onRestoreMatch && deletedMatchesCount > 0 && (
              <button
                type="button"
                onClick={onRestoreMatch}
                className="px-3 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200/80 rounded-xl text-xs font-extrabold transition-all flex items-center space-x-1 cursor-pointer"
                title="復原最近刪除的對局紀錄"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>復原誤刪紀錄 ({deletedMatchesCount})</span>
              </button>
            )}
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'oldest' | 'newest')}
              className="px-3 py-1 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="oldest">對局日由舊到新</option>
              <option value="newest">對局日最新順</option>
            </select>
          </div>
        </div>

        {sortedLeagueMatches.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400">
            對局成績なし
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500 font-bold bg-slate-50/50">
                  <th className="py-2.5 px-3 text-center">No</th>
                  <th className="py-2.5 px-3">對局日</th>
                  {leaguePlayers.map((p) => (
                    <th key={p.id} className="py-2.5 px-3 text-right">
                      {p.name}
                    </th>
                  ))}
                  <th className="py-2.5 px-3 text-center">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedLeagueMatches.map((m, idx) => (
                  <tr key={m.id} className="hover:bg-slate-50/80 font-medium">
                    <td className="py-2.5 px-3 text-center text-slate-500 font-bold">{idx + 1}</td>
                    <td className="py-2.5 px-3 text-slate-700 font-bold">{m.date}</td>
                    {leaguePlayers.map((p) => {
                      const scoreObj = m.scores.find((s) => s.playerId === p.id || s.playerName === p.name);
                      return (
                        <td
                          key={p.id}
                          className={`py-2.5 px-3 text-right font-mono font-bold ${
                            scoreObj
                              ? scoreObj.point >= 0
                                ? 'text-emerald-600'
                                : 'text-rose-600'
                              : 'text-slate-300'
                          }`}
                        >
                          {scoreObj
                            ? `${scoreObj.point >= 0 ? '+' : ''}${scoreObj.point.toFixed(1)}`
                            : '-'}
                        </td>
                      );
                    })}
                    <td className="py-2.5 px-3 text-center">
                      {onDeleteMatch && (
                        <button
                          onClick={() => onDeleteMatch(m.id)}
                          className="p-1 text-rose-500 hover:text-rose-700 rounded-md hover:bg-rose-50 cursor-pointer"
                          title="刪除對局紀錄"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Floating Restore Deleted Toast Notification */}
      {onRestoreMatch && deletedMatchesCount > 0 && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900/90 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center space-x-3 backdrop-blur-md animate-in slide-in-from-bottom-5 duration-200 border border-slate-700">
          <span className="text-xs font-bold text-slate-200">
            已有刪除的對局紀錄
          </span>
          <button
            type="button"
            onClick={onRestoreMatch}
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold rounded-xl shadow-xs transition-all flex items-center space-x-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>復原誤刪 ({deletedMatchesCount})</span>
          </button>
        </div>
      )}
    </div>
  );
};
