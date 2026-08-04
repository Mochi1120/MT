import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { League, Player, MahjongRule, MatchRecord, PlayerGameScore } from '../types';
import { calculateMatchPoints } from '../utils/mahjongCalc';
import {
  HelpCircle,
  RotateCcw,
  Edit3,
  Check,
  AlertTriangle,
  ChevronRight,
  Info,
} from 'lucide-react';

interface LeagueMatchRecordViewProps {
  league: League;
  players: Player[];
  rules: MahjongRule[];
  onSaveMatch: (match: MatchRecord) => void;
  onNavigate: (view: string) => void;
}

export const LeagueMatchRecordView: React.FC<LeagueMatchRecordViewProps> = ({
  league,
  players,
  rules,
  onSaveMatch,
  onNavigate,
}) => {
  // Get league rule or default
  const defaultRule = rules.find((r) => r.id === league.ruleId) || rules[0];

  const [selectedRuleId, setSelectedRuleId] = useState<string>(
    defaultRule ? defaultRule.id : ''
  );
  const [matchDate, setMatchDate] = useState<string>(
    new Date().toISOString().split('T')[0].replace(/-/g, '/')
  );
  const [showRuleDetails, setShowRuleDetails] = useState<boolean>(false);
  const [isDirectPtMode, setIsDirectPtMode] = useState<boolean>(false);

  // League players
  const leaguePlayers =
    league.playerIds && league.playerIds.length > 0
      ? players.filter((p) => league.playerIds!.includes(p.id))
      : players.slice(0, league.mode === '3p' ? 3 : 4);

  // Player positions & raw score states
  const winds = ['東', '南', '西', '北'];

  const [scores, setScores] = useState<
    { playerId: string; name: string; wind: string; rawScore: number | ''; directPt: number | '' }[]
  >(
    leaguePlayers.map((p, idx) => ({
      playerId: p.id,
      name: p.name,
      wind: winds[idx] || '東',
      rawScore: '',
      directPt: '',
    }))
  );

  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);

  const currentRule = rules.find((r) => r.id === selectedRuleId) || defaultRule;

  // Target total points (e.g. 25000 * 4 = 100000)
  const targetTotalScore = (currentRule ? currentRule.startingScore : 25000) * (league.mode === '3p' ? 3 : 4);
  const currentTotalScore = scores.reduce((sum, s) => sum + (typeof s.rawScore === 'number' ? s.rawScore : 0), 0);
  const remainingPoints = targetTotalScore - currentTotalScore;

  // Calculate points and ranks based on standard mahjong formula
  const calculatedScores = (): PlayerGameScore[] => {
    if (isDirectPtMode) {
      const sorted = [...scores].sort((a, b) => {
        const aVal = typeof a.rawScore === 'number' ? a.rawScore : 0;
        const bVal = typeof b.rawScore === 'number' ? b.rawScore : 0;
        return bVal - aVal;
      });

      return scores.map((s) => {
        const numRaw = typeof s.rawScore === 'number' ? s.rawScore : 0;
        const numPt = typeof s.directPt === 'number' ? s.directPt : 0;
        const rank = sorted.findIndex((item) => item.playerId === s.playerId) + 1;
        return {
          playerId: s.playerId,
          playerName: s.name,
          rawScore: numRaw,
          point: numPt,
          rank,
        };
      });
    }

    if (!currentRule) return [];

    const rawScoresInput = scores.map((s) => ({
      playerId: s.playerId,
      playerName: s.name,
      rawScore: typeof s.rawScore === 'number' ? s.rawScore : 0,
    }));

    return calculateMatchPoints(rawScoresInput, currentRule);
  };

  const handleWindChange = (index: number, newWind: string) => {
    setScores((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], wind: newWind };
      return next;
    });
  };

  const handleScoreChange = (index: number, valStr: string) => {
    if (valStr === '') {
      setScores((prev) => {
        const next = [...prev];
        next[index] = { ...next[index], rawScore: '' };
        return next;
      });
      return;
    }
    const val = parseInt(valStr, 10);
    if (isNaN(val)) return;
    const realVal = val < 1000 ? val * 100 : val;
    setScores((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], rawScore: realVal };
      return next;
    });
  };

  const handlePtChange = (index: number, valStr: string) => {
    if (valStr === '') {
      setScores((prev) => {
        const next = [...prev];
        next[index] = { ...next[index], directPt: '' };
        return next;
      });
      return;
    }
    const val = parseFloat(valStr);
    if (isNaN(val)) return;
    setScores((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], directPt: val };
      return next;
    });
  };

  const handleReset = () => {
    setScores((prev) =>
      prev.map((s) => ({
        ...s,
        rawScore: '',
        directPt: '',
      }))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalScores = calculatedScores();

    const newMatch: MatchRecord = {
      id: `m_${Date.now()}`,
      date: matchDate,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode: league.mode,
      ruleId: currentRule.id,
      ruleName: currentRule.name,
      scores: finalScores,
    };

    onSaveMatch(newMatch);
    onNavigate('league_detail');
  };

  const computedScoresList = calculatedScores();

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb
        paths={[
          { label: '聯賽一覽', view: 'league_list' },
          { label: league.name, view: 'league_detail' },
          { label: '對局成績登錄' },
        ]}
        onNavigate={onNavigate}
        title="對局成績登錄"
      />

      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h1 className="text-xl font-black text-slate-800 tracking-tight">對局成績登錄</h1>
        <button
          type="button"
          onClick={() => alert('輸入方法：請填寫各家得分，系統將自動計算 Uma 順位點數。')}
          className="text-xs font-semibold text-slate-500 hover:text-emerald-600 flex items-center space-x-1"
        >
          <HelpCircle className="w-4 h-4 text-emerald-600" />
          <span>輸入方法</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
        {/* 1. Rule Selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            <span className="border-l-4 border-emerald-500 pl-2 mr-2"></span>
            ルール <span className="text-emerald-600">必填</span>
          </label>
          <select
            value={selectedRuleId}
            onChange={(e) => setSelectedRuleId(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white cursor-pointer"
          >
            {rules
              .filter((r) => r.mode === league.mode)
              .map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
          </select>

          <button
            type="button"
            onClick={() => setShowRuleDetails(!showRuleDetails)}
            className="text-xs text-slate-500 font-semibold mt-1.5 hover:text-emerald-600 inline-block"
          >
            ▶ 查看規則詳細資訊
          </button>

          {showRuleDetails && currentRule && (
            <div className="mt-2 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
              <div>原點: {currentRule.startingScore.toLocaleString()} / 返點: {currentRule.returnScore.toLocaleString()}</div>
              <div>順位點: {currentRule.uma.join(' / ')}</div>
            </div>
          )}
        </div>

        {/* 2. Match Date */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            <span className="border-l-4 border-emerald-500 pl-2 mr-2"></span>
            對局日 <span className="text-emerald-600">必填</span>
          </label>
          <input
            type="text"
            value={matchDate}
            onChange={(e) => setMatchDate(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        {/* 3. 得點 (Scores) */}
        <div className="space-y-4 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-slate-700">
              <span className="border-l-4 border-emerald-500 pl-2 mr-2"></span>
              得點 ❓ <span className="text-emerald-600">必填</span>
            </label>
            <div
              className={`text-xs font-bold ${
                remainingPoints === 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              ✕ 殘得點: {remainingPoints.toLocaleString()}
            </div>
          </div>

          {/* Player Score Inputs */}
          <div className="space-y-3.5">
            {scores.map((s, idx) => {
              const computed = computedScoresList.find((c) => c.playerId === s.playerId);
              // Calculate hundred value for score box (e.g. 250 for 25000)
              const scoreHundredVal =
                typeof s.rawScore === 'number'
                  ? s.rawScore % 100 === 0
                    ? Math.floor(s.rawScore / 100)
                    : s.rawScore
                  : '';

              return (
                <div key={s.playerId} className="space-y-1.5">
                  <div className="text-xs font-extrabold text-slate-800">{s.name}</div>
                  <div className="flex items-center space-x-2">
                    {/* Wind select: [ 東 ▾ ] 家 */}
                    <div className="flex items-center">
                      <select
                        value={s.wind}
                        onChange={(e) => handleWindChange(idx, e.target.value)}
                        className="py-1 px-1.5 border border-slate-200 bg-white rounded-xl text-xs font-black text-slate-800 text-center shadow-2xs focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
                      >
                        {winds.map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </select>
                      <span className="text-xs font-bold text-slate-600 ml-1.5 mr-2">家</span>
                    </div>

                    {!isDirectPtMode ? (
                      <>
                        {/* Score input: [  ] 00點 */}
                        <div className="flex items-center space-x-1">
                          <input
                            type="number"
                            step="1"
                            value={scoreHundredVal}
                            onChange={(e) => handleScoreChange(idx, e.target.value)}
                            placeholder=""
                            className="w-24 px-2.5 py-1.5 border border-emerald-500 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 rounded-xl text-sm font-extrabold text-slate-800 text-center focus:outline-none bg-white"
                          />
                          <span className="text-xs font-bold text-slate-600">00點</span>
                        </div>

                        {/* Pt display box: [ +45.0 ] pt */}
                        <div className="flex items-center space-x-1 ml-2">
                          <div className="w-24 px-2.5 py-1.5 border border-slate-200 rounded-xl text-sm font-mono font-black text-center bg-white shadow-2xs">
                            <span className={computed && computed.point >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                              {computed ? (computed.point >= 0 ? `+${computed.point.toFixed(1)}` : computed.point.toFixed(1)) : '0.0'}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-slate-600">pt</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center space-x-1">
                          <input
                            type="number"
                            step="0.1"
                            value={s.directPt}
                            onChange={(e) => handlePtChange(idx, e.target.value)}
                            className="w-28 px-2.5 py-1.5 border border-emerald-500 focus:border-emerald-600 rounded-xl text-sm font-black text-slate-800 text-center focus:outline-none bg-white"
                          />
                          <span className="text-xs font-bold text-slate-600">pt</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mode Toggles / Reset */}
          <div className="flex items-center space-x-3 pt-2">
            <button
              type="button"
              onClick={() => setIsDirectPtMode(!isDirectPtMode)}
              className="px-3 py-1.5 border border-emerald-500 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl text-xs font-bold flex items-center space-x-1 cursor-pointer transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isDirectPtMode ? '分數記錄模式' : 'pt記錄模式'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 rounded-xl text-xs font-bold flex items-center space-x-1 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>得點・ptリセット</span>
            </button>
          </div>
        </div>

        {/* 4. 其他 */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-700">
            <span className="border-l-4 border-emerald-500 pl-2 mr-2"></span>
            其他
          </label>

          <button
            type="button"
            onClick={() => setShowNotes(!showNotes)}
            className="text-xs font-semibold text-slate-600 hover:text-emerald-600 flex items-center space-x-1"
          >
            <span>對局備註 (50字以內) ▶</span>
          </button>

          {showNotes && (
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={50}
              rows={2}
              placeholder="請輸入備註..."
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          )}
        </div>

        {/* Validation Warning */}
        {remainingPoints !== 0 && !isDirectPtMode && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center space-x-1.5 text-xs font-extrabold text-amber-700">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>⚠️ 殘得點0ではありません ({remainingPoints.toLocaleString()})</span>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-base rounded-2xl shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer active:scale-98"
          >
            <Edit3 className="w-4 h-4" />
            <span>登錄</span>
          </button>
        </div>
      </form>
    </div>
  );
};
