import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { GameMode, MahjongRule } from '../types';
import { Wrench, RotateCcw, Check } from 'lucide-react';

interface RuleRegisterViewProps {
  onSaveRule: (rule: MahjongRule) => void;
  onNavigate: (view: string) => void;
}

export const RuleRegisterView: React.FC<RuleRegisterViewProps> = ({
  onSaveRule,
  onNavigate,
}) => {
  const [mode, setMode] = useState<GameMode>('4p');
  const [name, setName] = useState('Mリーグルール');
  const [startingScore, setStartingScore] = useState<number>(25); // in thousands
  const [returnScore, setReturnScore] = useState<number>(30);   // in thousands
  const [umaMode, setUmaMode] = useState<'fixed' | 'floating'>('fixed');
  const [uma1, setUma1] = useState<number>(30);
  const [uma2, setUma2] = useState<number>(10);
  const [uma3, setUma3] = useState<number>(-10);
  const [uma4, setUma4] = useState<number>(-30);

  const [decimalMode, setDecimalMode] = useState<'valid' | 'round' | 'floor'>('valid');
  const [tieBreakRule, setTieBreakRule] = useState<'east' | 'split'>('split');
  const [hasChip, setHasChip] = useState(false);
  const [chipPt, setChipPt] = useState(0);
  const [description, setDescription] = useState('');

  // Preset fill template handlers matching Image 9
  const applyPreset = (presetKey: string) => {
    if (presetKey === 'mleague') {
      setName('Mリーグルール');
      setMode('4p');
      setStartingScore(25);
      setReturnScore(30);
      setUma1(30);
      setUma2(10);
      setUma3(-10);
      setUma4(-30);
      setDecimalMode('valid');
      setTieBreakRule('split');
    } else if (presetKey === 'jpml') {
      setName('連盟公式ルール');
      setMode('4p');
      setStartingScore(30);
      setReturnScore(30);
      setUma1(8);
      setUma2(4);
      setUma3(-4);
      setUma4(-8);
      setDecimalMode('valid');
      setTieBreakRule('east');
    } else if (presetKey === 'saikouou') {
      setName('最高位戦ルール');
      setMode('4p');
      setStartingScore(30);
      setReturnScore(30);
      setUma1(30);
      setUma2(10);
      setUma3(-10);
      setUma4(-30);
      setDecimalMode('valid');
      setTieBreakRule('east');
    } else if (presetKey === 'npm') {
      setName('協会公式ルール');
      setMode('4p');
      setStartingScore(25);
      setReturnScore(30);
      setUma1(50);
      setUma2(10);
      setUma3(-10);
      setUma4(-30);
      setDecimalMode('valid');
      setTieBreakRule('east');
    } else if (presetKey === 'wrc') {
      setName('WRCルール');
      setMode('4p');
      setStartingScore(25);
      setReturnScore(30);
      setUma1(15);
      setUma2(5);
      setUma3(-5);
      setUma4(-15);
      setDecimalMode('valid');
      setTieBreakRule('east');
    }
  };

  const handleReset = () => {
    setName('');
    setStartingScore(25);
    setReturnScore(30);
    setUma1(20);
    setUma2(10);
    setUma3(-10);
    setUma4(-20);
    setDescription('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newRule: MahjongRule = {
      id: `r_${Date.now()}`,
      name: name.trim(),
      mode,
      startingScore: startingScore * 1000,
      returnScore: returnScore * 1000,
      uma: mode === '4p' ? [uma1, uma2, uma3, uma4] : [uma1, uma2, uma3],
      umaMode,
      decimalMode,
      tieBreakRule,
      hasChip,
      chipPt,
      description,
    };

    onSaveRule(newRule);
    onNavigate('rule_list');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200 pb-12">
      <Breadcrumb
        paths={[
          { label: 'ルール一覧', view: 'rule_list' },
          { label: 'ルール登録' },
        ]}
        onNavigate={onNavigate}
        title="ルール登録"
      />

      {/* Preset Fill Template Box (Image 9 top bar) */}
      <div className="p-4 bg-emerald-50/80 border border-emerald-200/80 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-emerald-900 font-bold text-xs">
            <Wrench className="w-4 h-4 text-emerald-600" />
            <span>テンプレートから自動入力 (一鍵套用公式賽事範本)</span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="text-2xs text-slate-500 hover:text-slate-800 flex items-center space-x-1 font-semibold bg-white border border-slate-200 px-2 py-1 rounded-lg"
          >
            <RotateCcw className="w-3 h-3" />
            <span>リセット</span>
          </button>
        </div>

        <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => applyPreset('mleague')}
            className="px-3 py-1.5 bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold shrink-0 shadow-2xs transition-colors"
          >
            Mリーグルール
          </button>
          <button
            type="button"
            onClick={() => applyPreset('jpml')}
            className="px-3 py-1.5 bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold shrink-0 shadow-2xs transition-colors"
          >
            連盟公式ルール
          </button>
          <button
            type="button"
            onClick={() => applyPreset('saikouou')}
            className="px-3 py-1.5 bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold shrink-0 shadow-2xs transition-colors"
          >
            最高位戦ルール
          </button>
          <button
            type="button"
            onClick={() => applyPreset('npm')}
            className="px-3 py-1.5 bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold shrink-0 shadow-2xs transition-colors"
          >
            協会公式ルール
          </button>
          <button
            type="button"
            onClick={() => applyPreset('wrc')}
            className="px-3 py-1.5 bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold shrink-0 shadow-2xs transition-colors"
          >
            WRCルール
          </button>
        </div>
        <p className="text-2xs text-emerald-700">タップで自動入力・適用後も編集できます</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
        {/* 基本情報 */}
        <div className="space-y-4">
          <h3 className="font-extrabold text-slate-800 text-sm flex items-center">
            <span className="w-1.5 h-4 bg-emerald-500 rounded-full mr-2"></span>
            基本情報
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">対戦形式</label>
            <div className="flex items-center space-x-6 text-sm font-semibold text-slate-700">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="mode"
                  checked={mode === '4p'}
                  onChange={() => setMode('4p')}
                  className="text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span>四人麻雀</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="mode"
                  checked={mode === '3p'}
                  onChange={() => setMode('3p')}
                  className="text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span>三人麻雀</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">ルール名 (15文字以内)</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={15}
              placeholder="Mリーグルール"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* 得點設定 */}
        <div className="space-y-4 border-t border-slate-100 pt-5">
          <h3 className="font-extrabold text-slate-800 text-sm flex items-center">
            <span className="w-1.5 h-4 bg-emerald-500 rounded-full mr-2"></span>
            得点設定
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">持ち点 (原點)</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={startingScore}
                  onChange={(e) => setStartingScore(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-emerald-500"
                />
                <span className="text-xs text-slate-500 font-bold shrink-0">千点</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">返し点 (返點/原點計算基準)</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={returnScore}
                  onChange={(e) => setReturnScore(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-emerald-500"
                />
                <span className="text-xs text-slate-500 font-bold shrink-0">千点</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">順位点モード</label>
            <div className="flex items-center space-x-6 text-sm font-semibold text-slate-700">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="umaMode"
                  checked={umaMode === 'fixed'}
                  onChange={() => setUmaMode('fixed')}
                  className="text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span>固定順位点</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="umaMode"
                  checked={umaMode === 'floating'}
                  onChange={() => setUmaMode('floating')}
                  className="text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span>浮き変動式</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">順位点 (pt)</label>
            <div className={`grid gap-2 ${mode === '4p' ? 'grid-cols-4' : 'grid-cols-3'}`}>
              <div className="p-2 bg-emerald-50/50 rounded-xl border border-emerald-100 text-center">
                <span className="text-2xs font-bold text-slate-500 block">1位</span>
                <input
                  type="number"
                  value={uma1}
                  onChange={(e) => setUma1(parseInt(e.target.value, 10) || 0)}
                  className="w-full text-center font-black text-sm bg-white border border-slate-200 rounded-lg py-1 mt-1"
                />
              </div>
              <div className="p-2 bg-emerald-50/50 rounded-xl border border-emerald-100 text-center">
                <span className="text-2xs font-bold text-slate-500 block">2位</span>
                <input
                  type="number"
                  value={uma2}
                  onChange={(e) => setUma2(parseInt(e.target.value, 10) || 0)}
                  className="w-full text-center font-black text-sm bg-white border border-slate-200 rounded-lg py-1 mt-1"
                />
              </div>
              <div className="p-2 bg-emerald-50/50 rounded-xl border border-emerald-100 text-center">
                <span className="text-2xs font-bold text-slate-500 block">3位</span>
                <input
                  type="number"
                  value={uma3}
                  onChange={(e) => setUma3(parseInt(e.target.value, 10) || 0)}
                  className="w-full text-center font-black text-sm bg-white border border-slate-200 rounded-lg py-1 mt-1"
                />
              </div>
              {mode === '4p' && (
                <div className="p-2 bg-emerald-50/50 rounded-xl border border-emerald-100 text-center">
                  <span className="text-2xs font-bold text-slate-500 block">4位</span>
                  <input
                    type="number"
                    value={uma4}
                    onChange={(e) => setUma4(parseInt(e.target.value, 10) || 0)}
                    className="w-full text-center font-black text-sm bg-white border border-slate-200 rounded-lg py-1 mt-1"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 計算設定 */}
        <div className="space-y-4 border-t border-slate-100 pt-5">
          <h3 className="font-extrabold text-slate-800 text-sm flex items-center">
            <span className="w-1.5 h-4 bg-emerald-500 rounded-full mr-2"></span>
            計算設定
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">小数点以下の計算方法</label>
            <select
              value={decimalMode}
              onChange={(e) => setDecimalMode(e.target.value as 'valid' | 'round' | 'floor')}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 bg-white"
            >
              <option value="valid">小数点有効 (保留小數)</option>
              <option value="round">四捨五入</option>
              <option value="floor">切り捨て (直接無條件捨去)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">同点時の順位</label>
            <div className="flex flex-col sm:flex-row gap-3 text-sm font-semibold text-slate-700">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="tieBreak"
                  checked={tieBreakRule === 'east'}
                  onChange={() => setTieBreakRule('east')}
                  className="text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span>上家を上位にする (起莊順)</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="tieBreak"
                  checked={tieBreakRule === 'split'}
                  onChange={() => setTieBreakRule('split')}
                  className="text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span>同順位で順位点を分配する (平分馬數)</span>
              </label>
            </div>
          </div>
        </div>

        {/* オプション */}
        <div className="space-y-4 border-t border-slate-100 pt-5">
          <h3 className="font-extrabold text-slate-800 text-sm flex items-center">
            <span className="w-1.5 h-4 bg-emerald-500 rounded-full mr-2"></span>
            オプション (籌碼設定)
          </h3>

          <div className="grid grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">チップ有無</label>
              <div className="flex items-center space-x-4 text-sm font-semibold text-slate-700">
                <label className="flex items-center space-x-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="chip"
                    checked={!hasChip}
                    onChange={() => setHasChip(false)}
                    className="text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>なし</span>
                </label>
                <label className="flex items-center space-x-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="chip"
                    checked={hasChip}
                    onChange={() => setHasChip(true)}
                    className="text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>あり</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">チップpt / 枚</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  disabled={!hasChip}
                  value={chipPt}
                  onChange={(e) => setChipPt(parseInt(e.target.value, 10) || 0)}
                  className={`w-full px-3 py-1.5 border rounded-xl text-sm font-bold ${
                    hasChip ? 'border-slate-200 bg-white' : 'border-slate-100 bg-slate-100 text-slate-400'
                  }`}
                />
                <span className="text-xs text-slate-400 font-bold">pt</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">ルール説明 任意 (50文字以内)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={50}
              rows={2}
              placeholder="說明..."
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-base rounded-2xl shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer active:scale-98"
          >
            <Check className="w-5 h-5" />
            <span>登録 (儲存競賽規則)</span>
          </button>
        </div>
      </form>
    </div>
  );
};
