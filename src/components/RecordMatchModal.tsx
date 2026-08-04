import React, { useState } from 'react';
import { X, Check, Calculator, AlertCircle, Plus, Edit3, RotateCcw } from 'lucide-react';
import { MahjongRule, Player, MatchRecord, GameMode } from '../types';
import { calculateMatchPoints, validateTotalScore } from '../utils/mahjongCalc';
import confetti from 'canvas-confetti';

interface RecordMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  rules: MahjongRule[];
  players: Player[];
  onSaveMatch: (match: MatchRecord, newPlayers?: Player[]) => void;
}

export const RecordMatchModal: React.FC<RecordMatchModalProps> = ({
  isOpen,
  onClose,
  rules,
  players,
  onSaveMatch,
}) => {
  if (!isOpen) return null;

  const [mode, setMode] = useState<GameMode>('4p');
  const availableRules = rules.filter((r) => r.mode === mode);
  const [selectedRuleId, setSelectedRuleId] = useState<string>(
    availableRules[0]?.id || rules[0]?.id || ''
  );
  const currentRule =
    rules.find((r) => r.id === selectedRuleId) || availableRules[0] || rules[0];

  const today = new Date().toISOString().split('T')[0].replace(/-/g, '/');
  const [date, setDate] = useState<string>(today);
  const [note, setNote] = useState<string>('');

  // Seats & player selection state
  const count = mode === '4p' ? 4 : 3;
  const defaultSeats: ('east' | 'south' | 'west' | 'north')[] = ['east', 'south', 'west', 'north'];

  const [seatWinds, setSeatWinds] = useState<('east' | 'south' | 'west' | 'north')[]>(() => {
    return ['east', 'south', 'west', 'north'];
  });

  const [selectedPlayers, setSelectedPlayers] = useState<string[]>(() => {
    return players.slice(0, count).map((p) => p.id);
  });

  const [rawScores, setRawScores] = useState<string[]>(() => {
    return new Array(count).fill('');
  });

  const [isDirectPtMode, setIsDirectPtMode] = useState<boolean>(false);
  const [customPt, setCustomPt] = useState<string[]>(['0.0', '0.0', '0.0', '0.0']);

  const [newPlayerName, setNewPlayerName] = useState('');
  const [addingPlayerForIndex, setAddingPlayerForIndex] = useState<number | null>(null);

  // Switch mode handler
  const handleModeChange = (newMode: GameMode) => {
    setMode(newMode);
    const newRule = rules.find((r) => r.mode === newMode) || rules[0];
    if (newRule) setSelectedRuleId(newRule.id);

    const newCount = newMode === '4p' ? 4 : 3;
    setSelectedPlayers(players.slice(0, newCount).map((p) => p.id));
    setRawScores(new Array(newCount).fill(''));
    setSeatWinds(newMode === '4p' ? ['east', 'south', 'west', 'north'] : ['east', 'south', 'west']);
    setCustomPt(new Array(newCount).fill('0.0'));
  };

  const handleSeatWindChange = (index: number, newWind: 'east' | 'south' | 'west' | 'north') => {
    const updated = [...seatWinds];
    updated[index] = newWind;
    setSeatWinds(updated);
  };

  const handleResetScores = () => {
    setRawScores(new Array(count).fill(''));
    setCustomPt(new Array(count).fill('0.0'));
  };

  const handleCustomPtChange = (index: number, val: string) => {
    const updated = [...customPt];
    updated[index] = val;
    setCustomPt(updated);
  };

  const numericScores = rawScores.map((s) => {
    const val = parseInt(s, 10);
    if (isNaN(val)) return 0;
    const absVal = Math.abs(val);
    if (absVal <= 1000) return val * 100;
    if (absVal < 10000) return val * 10;
    return val;
  });
  const isTotalValid = isDirectPtMode ? true : (currentRule ? validateTotalScore(numericScores, currentRule) : true);
  const currentTotal = numericScores.reduce((a, b) => a + b, 0);
  const expectedTotal = currentRule ? currentRule.startingScore * count : 100000;

  // Live calculation of preview
  const previewInputs = selectedPlayers.map((pId, idx) => {
    const p = players.find((pl) => pl.id === pId);
    return {
      playerId: pId,
      playerName: p ? p.name : `玩家 ${idx + 1}`,
      rawScore: numericScores[idx] || 0,
      seat: seatWinds[idx] || defaultSeats[idx],
    };
  });

  const calculatedPoints = currentRule
    ? calculateMatchPoints(previewInputs, currentRule).map((item, idx) => {
        if (isDirectPtMode) {
          return {
            ...item,
            point: parseFloat(customPt[idx]) || 0,
          };
        }
        return item;
      })
    : [];

  const handleScoreChange = (index: number, val: string) => {
    const updated = [...rawScores];
    updated[index] = val;
    setRawScores(updated);
  };

  const handlePlayerSelect = (index: number, pId: string) => {
    const updated = [...selectedPlayers];
    updated[index] = pId;
    setSelectedPlayers(updated);
  };

  const handleAddNewPlayer = (index: number) => {
    if (!newPlayerName.trim()) return;
    const newId = `p_${Date.now()}`;
    const newP: Player = {
      id: newId,
      name: newPlayerName.trim(),
      matchCount: 0,
      createdAt: new Date().toISOString().split('T')[0].replace(/-/g, '/'),
      avatar: '🀄',
    };
    players.push(newP);
    const updated = [...selectedPlayers];
    updated[index] = newId;
    setSelectedPlayers(updated);
    setNewPlayerName('');
    setAddingPlayerForIndex(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentRule) return;

    const finalCalculated = calculateMatchPoints(previewInputs, currentRule);

    const newMatch: MatchRecord = {
      id: `m_${Date.now()}`,
      date: date || today,
      time: new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' }),
      mode,
      ruleId: currentRule.id,
      ruleName: currentRule.name,
      scores: finalCalculated,
      note,
    };

    onSaveMatch(newMatch);

    // Fire confetti celebration!
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore if unavailable
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-800">對局成績登入</h2>
              <p className="text-xs text-slate-500">輸入終局點數，系統自動核算馬數與 pt 積分</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Mode Toggle & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">對局形式</label>
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => handleModeChange('4p')}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                    mode === '4p'
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  四人麻將 (四麻)
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('3p')}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                    mode === '3p'
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  三人麻將 (三麻)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">對局日期</label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="2026/8/3"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Rule Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">套用競賽規則</label>
            <select
              value={selectedRuleId}
              onChange={(e) => setSelectedRuleId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
            >
              {availableRules.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} (原點 {r.startingScore.toLocaleString()} / 返點 {r.returnScore.toLocaleString()} | 順位點 {r.uma.join('/')})
                </option>
              ))}
            </select>
          </div>

          {/* Player Score Inputs */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700">對局選手與終局點數</span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  isTotalValid
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                目前總計: {currentTotal.toLocaleString()} / 應為 {expectedTotal.toLocaleString()}
              </span>
            </div>

            <div className="space-y-4">
              {Array.from({ length: count }).map((_, idx) => {
                const pId = selectedPlayers[idx];
                const selectedPlayerObj = players.find((pl) => pl.id === pId);
                const calcResult = calculatedPoints.find((item) => item.playerId === pId);
                const ptValue = calcResult?.point ?? 0.0;
                const isPositive = ptValue >= 0;

                return (
                  <div key={idx} className="space-y-1.5">
                    {/* Player Name Display & Selector */}
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-extrabold text-slate-900">
                        {addingPlayerForIndex === idx ? (
                          <div className="flex items-center space-x-1">
                            <input
                              type="text"
                              placeholder="新選手姓名"
                              value={newPlayerName}
                              onChange={(e) => setNewPlayerName(e.target.value)}
                              className="px-2 py-0.5 text-xs border border-emerald-300 rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddNewPlayer(idx)}
                              className="px-2 py-0.5 bg-emerald-600 text-white text-xs rounded-lg font-bold cursor-pointer"
                            >
                              新增
                            </button>
                          </div>
                        ) : (
                          <select
                            value={pId || ''}
                            onChange={(e) => {
                              if (e.target.value === 'NEW') {
                                setAddingPlayerForIndex(idx);
                              } else {
                                handlePlayerSelect(idx, e.target.value);
                              }
                            }}
                            className="font-extrabold text-slate-900 text-sm bg-transparent cursor-pointer focus:outline-none hover:text-emerald-700"
                          >
                            {players.map((pl) => (
                              <option key={pl.id} value={pl.id}>
                                {pl.name}
                              </option>
                            ))}
                            <option value="NEW">+ 新增新玩家...</option>
                          </select>
                        )}
                      </div>
                    </div>

                    {/* Inputs Row matching Image 2 */}
                    <div className="flex items-center justify-between gap-2 sm:gap-4 flex-wrap sm:flex-nowrap">
                      {/* Wind Seat Selector */}
                      <div className="flex items-center space-x-1">
                        <div className="flex items-center border border-slate-200 rounded-full px-2.5 py-1 text-xs font-extrabold text-slate-700 bg-white shadow-2xs">
                          <select
                            value={seatWinds[idx] || defaultSeats[idx]}
                            onChange={(e) => handleSeatWindChange(idx, e.target.value as any)}
                            className="bg-transparent font-extrabold text-slate-800 cursor-pointer focus:outline-none pr-0.5"
                          >
                            <option value="east">東</option>
                            <option value="south">南</option>
                            <option value="west">西</option>
                            <option value="north">北</option>
                          </select>
                          <span className="text-slate-500 font-bold">家</span>
                        </div>
                      </div>

                      {/* Main Score Input */}
                      <div className="flex items-center space-x-1.5 flex-1 justify-center">
                        {isDirectPtMode ? (
                          <div className="flex items-center space-x-1">
                            <input
                              type="number"
                              step="0.1"
                              value={customPt[idx] ?? '0.0'}
                              onChange={(e) => handleCustomPtChange(idx, e.target.value)}
                              placeholder="0.0"
                              className="w-28 px-3 py-1.5 text-sm border-2 border-emerald-500 rounded-2xl font-mono text-center font-extrabold text-emerald-800 bg-white shadow-2xs focus:ring-2 focus:ring-emerald-400 focus:outline-none"
                            />
                            <span className="text-xs font-bold text-slate-700">pt</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-1">
                            <input
                              type="number"
                              step="100"
                              value={rawScores[idx] || ''}
                              onChange={(e) => handleScoreChange(idx, e.target.value)}
                              placeholder=""
                              className="w-28 px-3 py-1.5 text-sm border-2 border-emerald-500 rounded-2xl font-mono text-center font-extrabold text-slate-800 bg-white shadow-2xs focus:ring-2 focus:ring-emerald-400 focus:outline-none"
                            />
                            <span className="text-xs font-bold text-slate-700 shrink-0">00點</span>
                          </div>
                        )}
                      </div>

                      {/* Pt Result Badge matching Image 2 */}
                      <div className="flex items-center space-x-1">
                        <div className="w-28 px-3 py-1.5 border border-slate-200 rounded-2xl bg-white text-center shadow-2xs">
                          <span
                            className={`font-mono text-sm font-extrabold ${
                              isPositive ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {isPositive ? '+' : ''}
                            {ptValue.toFixed(1)}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-slate-700">pt</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sub Controls: pt recording mode & reset */}
            <div className="flex items-center space-x-2 pt-3">
              <button
                type="button"
                onClick={() => setIsDirectPtMode(!isDirectPtMode)}
                className={`px-3.5 py-1.5 rounded-full border text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                  isDirectPtMode
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                    : 'bg-white text-emerald-700 border-emerald-400 hover:bg-emerald-50'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>pt記錄模式</span>
              </button>
              <button
                type="button"
                onClick={handleResetScores}
                className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer shadow-2xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>得點・ptリセット</span>
              </button>
            </div>

            {!isTotalValid && (
              <div className="mt-2 text-xs text-rose-600 flex items-center space-x-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>點數總合與規則不符（相差 {(currentTotal - expectedTotal).toLocaleString()} 點），請檢查輸入。</span>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">備註 / 役滿特別紀錄 (選填)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="例如：國士無雙達成 / 莊家連六"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Footer Submit */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={!isTotalValid}
              className={`px-5 py-2.5 rounded-xl font-bold text-sm text-white flex items-center space-x-1.5 transition-all shadow-md ${
                isTotalValid
                  ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-95 cursor-pointer'
                  : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>儲存對局紀錄</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
