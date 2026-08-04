import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { GameMode, MahjongRule, League, Player } from '../types';
import {
  Info,
  HelpCircle,
  Check,
  ArrowRight,
  Trash2,
  UserPlus,
  Share2,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  Settings,
  CheckCircle2,
  ArrowLeft,
  Users,
} from 'lucide-react';

interface LeagueCreateViewProps {
  rules: MahjongRule[];
  players: Player[];
  onSaveLeague: (league: League) => void;
  onSavePlayers?: (players: Player[]) => void;
  onNavigate: (view: string) => void;
}

export const LeagueCreateView: React.FC<LeagueCreateViewProps> = ({
  rules,
  players,
  onSaveLeague,
  onSavePlayers,
  onNavigate,
}) => {
  const [step, setStep] = useState<'info' | 'players'>('info');

  // Step 1: Basic Info State
  const [name, setName] = useState('測量測試1');
  const [type, setType] = useState<'individual' | 'team'>('individual');
  const [mode, setMode] = useState<GameMode>('4p');

  const availableRules = rules.filter((r) => r.mode === mode);
  const [selectedRuleId, setSelectedRuleId] = useState<string>(
    availableRules[0]?.id || rules[0]?.id || ''
  );

  const [participantCount, setParticipantCount] = useState<number>(4);
  const [description, setDescription] = useState('');
  const [showRuleInfo, setShowRuleInfo] = useState(false);
  const [error, setError] = useState('');

  // Step 2: Player Selection State
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([]);
  const [showPastPlayers, setShowPastPlayers] = useState(true);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [createPlayerError, setCreatePlayerError] = useState('');

  const currentRule =
    rules.find((r) => r.id === selectedRuleId) || availableRules[0] || rules[0];

  // Proceed from Info to Player Selection
  const handleNextToPlayers = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('請輸入聯賽名稱');
      return;
    }

    // Default select initial players if none selected yet
    if (selectedPlayerIds.length === 0) {
      const initialSelected = players.slice(0, participantCount).map((p) => p.id);
      setSelectedPlayerIds(initialSelected);
    }

    setStep('players');
  };

  // Add existing player to league
  const handleSelectPlayer = (playerId: string) => {
    if (!selectedPlayerIds.includes(playerId)) {
      setSelectedPlayerIds((prev) => [...prev, playerId]);
    }
  };

  // Remove player from league
  const handleRemovePlayer = (playerId: string) => {
    setSelectedPlayerIds((prev) => prev.filter((id) => id !== playerId));
  };

  // Create new player inline
  const handleCreateNewPlayer = () => {
    const trimmed = newPlayerName.trim();
    if (!trimmed) {
      setCreatePlayerError('請輸入玩家名稱');
      return;
    }
    if (trimmed.length > 8) {
      setCreatePlayerError('玩家名稱需在 8 個字元以內');
      return;
    }

    const newPlayer: Player = {
      id: `p_${Date.now()}`,
      name: trimmed,
      matchCount: 0,
      createdAt: new Date().toISOString().split('T')[0].replace(/-/g, '/'),
      avatar: '🀄',
    };

    if (onSavePlayers) {
      onSavePlayers([...players, newPlayer]);
    }

    // Automatically add to selected player list
    setSelectedPlayerIds((prev) => [...prev, newPlayer.id]);
    setNewPlayerName('');
    setCreatePlayerError('');
  };

  // Complete league creation
  const handleCompleteLeagueCreation = () => {
    const newLeague: League = {
      id: `l_${Date.now()}`,
      name: name.trim(),
      type,
      mode,
      ruleId: currentRule ? currentRule.id : 'r1',
      ruleName: currentRule ? currentRule.name : 'Mリーグルール',
      participantCount: selectedPlayerIds.length || participantCount,
      description,
      createdAt: new Date().toISOString().split('T')[0].replace(/-/g, '/'),
      playerIds: selectedPlayerIds,
    };

    onSaveLeague(newLeague);
    onNavigate('league_detail');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      {step === 'info' ? (
        /* STEP 1: LEAGUE BASIC INFO FORM */
        <>
          <Breadcrumb
            paths={[
              { label: '聯賽列表', view: 'league_list' },
              { label: '建立聯賽' },
            ]}
            onNavigate={onNavigate}
            title="建立聯賽"
          />

          <div className="flex justify-end">
            <button
              onClick={() =>
                alert('聯賽功能可建立多輪對局賽事，自動累算各選手聯賽積分 (pt) 並排序排行榜。')
              }
              className="text-xs text-slate-500 hover:text-emerald-600 flex items-center space-x-1 font-semibold"
            >
              <HelpCircle className="w-4 h-4 text-emerald-600" />
              <span>什麼是聯賽？</span>
            </button>
          </div>

          {/* Info Notification Box */}
          <div className="p-4 bg-emerald-50 border border-emerald-200/80 rounded-2xl flex items-center space-x-3 text-emerald-800 text-sm font-semibold">
            <Info className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>請填寫聯賽基本資訊，填寫完成後可進行參賽球員選擇</span>
          </div>

          {/* Main Form */}
          <form
            onSubmit={handleNextToPlayers}
            className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6"
          >
            {/* League Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                <span className="border-l-4 border-emerald-500 pl-2 mr-2"></span>
                聯賽名稱 <span className="text-emerald-600">必填</span> (20字以內)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (e.target.value.trim()) setError('');
                }}
                maxLength={20}
                placeholder="例如：測量測試1"
                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
                  error ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                }`}
              />
              {error && <p className="text-xs text-rose-500 font-semibold mt-1">{error}</p>}
            </div>

            {/* League Type: Individual vs Team */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                <span className="border-l-4 border-emerald-500 pl-2 mr-2"></span>
                聯賽形式 <span className="text-emerald-600">必填</span>
              </label>
              <div className="flex items-center space-x-6 text-sm font-semibold text-slate-700">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="type"
                    checked={type === 'individual'}
                    onChange={() => setType('individual')}
                    className="text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  <span>個人戰</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="type"
                    checked={type === 'team'}
                    onChange={() => setType('team')}
                    className="text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  <span>團體戰</span>
                </label>
              </div>
            </div>

            {/* Game Mode: 4P vs 3P */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                <span className="border-l-4 border-emerald-500 pl-2 mr-2"></span>
                對戰形式 <span className="text-emerald-600">必填</span>
              </label>
              <div className="flex items-center space-x-6 text-sm font-semibold text-slate-700">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="mode"
                    checked={mode === '4p'}
                    onChange={() => {
                      setMode('4p');
                      const r = rules.find((item) => item.mode === '4p');
                      if (r) setSelectedRuleId(r.id);
                    }}
                    className="text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  <span>四人麻將</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="mode"
                    checked={mode === '3p'}
                    onChange={() => {
                      setMode('3p');
                      const r = rules.find((item) => item.mode === '3p');
                      if (r) setSelectedRuleId(r.id);
                    }}
                    className="text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  <span>三人麻將</span>
                </label>
              </div>
            </div>

            {/* Rule Selection */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  <span className="border-l-4 border-emerald-500 pl-2 mr-2"></span>
                  競賽規則 <span className="text-emerald-600">必填</span>
                </label>
                <button
                  type="button"
                  onClick={() => onNavigate('rule_register')}
                  className="text-xs text-emerald-600 font-bold hover:underline flex items-center space-x-0.5"
                >
                  <span>新增規則</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <select
                value={selectedRuleId}
                onChange={(e) => setSelectedRuleId(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white cursor-pointer"
              >
                {availableRules.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setShowRuleInfo(!showRuleInfo)}
                className="text-xs text-slate-500 font-semibold mt-1.5 hover:text-emerald-600 inline-block"
              >
                ▶ 查看規則詳細資訊
              </button>

              {showRuleInfo && currentRule && (
                <div className="mt-2 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1">
                  <div>原點: {currentRule.startingScore.toLocaleString()} / 返點: {currentRule.returnScore.toLocaleString()}</div>
                  <div>順位點 (Uma): {currentRule.uma.join(' / ')}</div>
                  <div>說明: {currentRule.description}</div>
                </div>
              )}
            </div>

            {/* Participant Count Target */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                <span className="border-l-4 border-emerald-500 pl-2 mr-2"></span>
                預計參賽人數 (最大50人) ※後續可再微調
              </label>
              <select
                value={participantCount}
                onChange={(e) => setParticipantCount(parseInt(e.target.value, 10))}
                className="w-32 px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white cursor-pointer"
              >
                {Array.from({ length: 47 }, (_, i) => i + 4).map((num) => (
                  <option key={num} value={num}>
                    {num} 人
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                <span className="border-l-4 border-emerald-500 pl-2 mr-2"></span>
                聯賽簡介 (50字以內)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={50}
                rows={3}
                placeholder="請輸入聯賽簡介或備註..."
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none resize-none"
              />
            </div>

            {/* Next Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-base rounded-2xl shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer active:scale-98"
              >
                <span>下一步：選擇參賽球員</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </form>
        </>
      ) : (
        /* STEP 2: PLAYER SELECTION (球員選擇) - Matching the Exact Mockup Image */
        <>
          <Breadcrumb
            paths={[
              { label: '聯賽列表', view: 'league_list' },
              { label: name || '聯賽' },
              { label: '球員選擇' },
            ]}
            onNavigate={onNavigate}
            title="球員選擇"
          />

          {/* Centered Page Title */}
          <div className="text-center space-y-1 pt-1">
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">球員選擇</h1>
            <div className="w-12 h-1 bg-emerald-500 rounded-full mx-auto"></div>
          </div>

          {/* Top Banner Alert Notice */}
          <div className="p-4 bg-emerald-50/90 border border-emerald-200/80 rounded-2xl space-y-1 text-emerald-900">
            <div className="flex items-center space-x-2 font-bold text-xs sm:text-sm">
              <Info className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>選擇球員加入聯賽！（{selectedPlayerIds.length} 名球員）</span>
            </div>
            <p className="text-xs text-emerald-700 leading-relaxed pl-6">
              首次將玩家新增至您的牌桌時，您可以透過「建立新玩家」或「邀請」的方式進行操作。參賽者名單可以稍後編輯。
            </p>
          </div>

          {/* Section 1: Selected Players Card (參賽選手) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-extrabold text-slate-800 text-center pb-2 border-b border-slate-100">
              參賽選手
            </h2>

            {/* List of selected players with input-box styling & Trash button */}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {selectedPlayerIds.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl text-xs text-slate-400">
                  尚無選擇參賽選手，請從下方「新增一名玩家」或選擇過去交手玩家加入。
                </div>
              ) : (
                selectedPlayerIds.map((pid) => {
                  const player = players.find((p) => p.id === pid);
                  return (
                    <div
                      key={pid}
                      className="flex items-center justify-between border border-slate-200 rounded-xl px-4 py-2.5 bg-white shadow-2xs hover:border-slate-300 transition-colors"
                    >
                      <span className="text-sm font-bold text-slate-800">
                        {player ? player.name : '未知玩家'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePlayer(pid)}
                        className="text-slate-400 hover:text-rose-500 transition-colors p-1 rounded-lg cursor-pointer"
                        title="移除此球員"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Confirmation / Save Button */}
            <div className="pt-2 text-center space-y-1">
              <button
                type="button"
                onClick={handleCompleteLeagueCreation}
                className="w-full py-3 bg-emerald-500/90 hover:bg-emerald-600 text-white font-extrabold text-sm rounded-2xl shadow-sm transition-all flex items-center justify-center space-x-1.5 cursor-pointer active:scale-98"
              >
                <Check className="w-4 h-4" />
                <span>球員選擇</span>
              </button>
              <div className="text-xs text-slate-500 font-bold">
                ( {selectedPlayerIds.length} / {participantCount} )
              </div>
            </div>
          </div>

          {/* Section 2: Add Player Card (新增一名玩家) */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
            <h2 className="text-base font-extrabold text-slate-800 text-center">
              新增一名玩家
            </h2>

            {/* Subsection 1: Select from past players */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
                  <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs inline-block shrink-0"></span>
                  <span>從你過去交手過的玩家中選擇。</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPastPlayers(!showPastPlayers)}
                  className="text-xs text-emerald-700 font-bold flex items-center space-x-1 hover:underline cursor-pointer"
                >
                  <span>{showPastPlayers ? '關閉' : '展開'}</span>
                  {showPastPlayers ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {showPastPlayers && (
                <div className="space-y-3 animate-in fade-in duration-150">
                  <p className="text-xs text-slate-500 leading-relaxed">
                    以下是我目前一起玩過並錄製過比賽的玩家（按最近比賽的順序排列）：
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {players.map((p) => {
                      const isSelected = selectedPlayerIds.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() =>
                            isSelected ? handleRemovePlayer(p.id) : handleSelectPlayer(p.id)
                          }
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center space-x-1 cursor-pointer ${
                            isSelected
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-800 shadow-2xs'
                              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                          <span className="truncate">{p.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate('players')}
                      className="text-xs font-bold text-slate-600 hover:text-emerald-600 flex items-center space-x-1 underline underline-offset-2"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      <span>球員管理</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Subsection 2: Create a new player */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
                <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs inline-block shrink-0"></span>
                <span>創建一個新的 ( 8 個字元以內 )</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                我正在創建我的第一個玩家，以便將我的分數記錄在 M-T 上。
              </p>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="text"
                  value={newPlayerName}
                  onChange={(e) => {
                    setNewPlayerName(e.target.value);
                    if (e.target.value.trim()) setCreatePlayerError('');
                  }}
                  maxLength={8}
                  placeholder="請輸入您的玩家名稱"
                  className="flex-1 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                />
                <button
                  type="button"
                  onClick={handleCreateNewPlayer}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-extrabold text-slate-700 bg-white hover:bg-slate-50 flex items-center space-x-1 shrink-0 cursor-pointer transition-colors shadow-2xs"
                >
                  <span>創造</span>
                  <UserPlus className="w-3.5 h-3.5 text-slate-600" />
                </button>
              </div>
              {createPlayerError && (
                <p className="text-xs text-rose-500 font-semibold">{createPlayerError}</p>
              )}
            </div>

            {/* Subsection 3: Invite M-T users */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center space-x-2 text-xs font-bold text-slate-800">
                <span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs inline-block shrink-0"></span>
                <span>邀請 M-T 用戶</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                如果你想和擁有 M-T 帳戶的人一起玩牌，請在這裡添加他們。
              </p>

              {/* Instructions Box */}
              <div className="p-3.5 bg-emerald-50/60 border border-emerald-200/60 rounded-xl text-xs text-emerald-900 space-y-1.5">
                <div className="font-bold flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>如何邀請</span>
                </div>
                <ol className="list-decimal list-inside pl-1 space-y-0.5 text-slate-600 leading-relaxed">
                  <li>發送邀請鏈接，讓他們登入（鏈接有效期為 10 分鐘）。</li>
                  <li>更新此頁面</li>
                </ol>
                <p className="text-slate-500 pt-1 text-[11px]">
                  *更新後，您將被加入到「參與玩家」清單中。
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(`https://m-t.app/invite/league_${Date.now()}`);
                    alert('已複製邀請連結至剪貼簿！');
                  }}
                  className="w-full py-2.5 border border-slate-300 bg-white hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer transition-colors shadow-2xs"
                >
                  <span>1. 分享邀請鏈接</span>
                  <Share2 className="w-3.5 h-3.5 text-slate-500" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    alert('已刷新頁面球員名單！');
                  }}
                  className="w-full py-2.5 border border-slate-300 bg-white hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center space-x-1.5 cursor-pointer transition-colors shadow-2xs"
                >
                  <span>2. 頁面刷新</span>
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                </button>
              </div>
            </div>
          </div>

          {/* Navigation Back to Info */}
          <div className="flex justify-start pt-2">
            <button
              type="button"
              onClick={() => setStep('info')}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center space-x-1 py-1 px-2 rounded-lg"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>返回修改聯賽基本資訊</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};
